import { randomBytes, timingSafeEqual } from "node:crypto"
import { chmod, lstat, rm } from "node:fs/promises"
import { Effect } from "effect"
import type { Budget } from "./config.ts"

export type Lease = {
  readonly token: string
  readonly model: string
  readonly routes: ReadonlySet<string>
  readonly budget: Budget
}

export const issueLease = (model: string, routes: readonly string[], budget: Budget): Lease => ({
  token: randomBytes(24).toString("hex"), model, routes: new Set(routes), budget,
})

export type BrokerOptions = {
  readonly socket: string
  readonly upstream: string
  readonly upstreamToken: string
  readonly lease: Lease
}

export type Denied = { readonly method: string; readonly path: string; readonly model: string | undefined; readonly why: string }

export type Forwarded = { readonly path: string; readonly model: string; readonly status: number }

export type BrokerFailure = "budget_exceeded" | "upstream_incomplete"

export type BrokerState = {
  readonly requests: number
  readonly requestBytes: number
  readonly responseBytes: number
  readonly inFlight: number
  readonly tokens: Readonly<Tokens> | "unknown"
  readonly denied: ReadonlyArray<Denied>
  readonly forwarded: ReadonlyArray<Forwarded>
  readonly failure: BrokerFailure | undefined
}

const FORWARDED_HEADERS = ["content-type", "accept", "anthropic-version"]

const DENIED_BETA = /mcp|code-execution|files-api|web-fetch|web-search|computer-use|skills/i

const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const deniedCapability = (body: Record<string, unknown>): string | undefined => {
  if ("mcp_servers" in body) return "mcp_servers"
  if ("container" in body) return "container"
  const tools = body.tools
  if (tools === undefined) return undefined
  if (!Array.isArray(tools)) return "tools"
  for (const tool of tools) {
    if (!record(tool)) return "tools"
    if (tool.type !== undefined && tool.type !== "custom" && tool.type !== "function") return "server tool"
  }
  return undefined
}

const same = (a: string, b: string) => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

const presented = (headers: Headers): string | undefined => {
  const auth = headers.get("authorization")
  const key = headers.get("x-api-key")
  if (auth !== null && key === null && !auth.includes(",")) return auth.startsWith("Bearer ") ? auth.slice(7) : undefined
  if (key !== null && auth === null && !key.includes(",")) return key
  return undefined
}

const json = (status: number, message: string) =>
  Response.json({ error: { message } }, { status, headers: { "cache-control": "no-store" } })

type Tokens = { input: number; cache_creation_input: number; cache_read_input: number; output: number }

const count = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0

const observe = (tokens: Partial<Tokens>, data: string) => {
  let value: unknown
  try {
    value = JSON.parse(data)
  } catch {
    return false
  }
  if (!record(value)) return false
  const usage = record(value.message) ? value.message.usage : value.usage
  if (record(usage)) {
    if (count(usage.input_tokens)) tokens.input = usage.input_tokens
    if (count(usage.cache_creation_input_tokens)) tokens.cache_creation_input = usage.cache_creation_input_tokens
    if (count(usage.cache_read_input_tokens)) tokens.cache_read_input = usage.cache_read_input_tokens
    if (count(usage.output_tokens)) tokens.output = usage.output_tokens
  }
  return value.type === "message_stop"
}

export const serveBroker = (options: BrokerOptions) =>
  Effect.acquireRelease(
    Effect.tryPromise(async () => {
      const { lease } = options
      const deadline = Date.now() + lease.budget.deadline_seconds * 1000
      const totals: Tokens = { input: 0, cache_creation_input: 0, cache_read_input: 0, output: 0 }
      let usageKnown = true
      let reported = false
      const denied: Denied[] = []
      const forwarded: Forwarded[] = []
      let failure: BrokerFailure | undefined
      const state = {
        requests: 0,
        requestBytes: 0,
        responseBytes: 0,
        inFlight: 0,
      }
      const fail = (reason: BrokerFailure) => {
        failure ??= reason
      }
      const deny = (request: Request, status: number, why: string, model?: string) => {
        if (denied.length < 32) denied.push({ method: request.method, path: new URL(request.url).pathname, model, why })
        return json(status, why)
      }

      const handle = async (request: Request): Promise<Response> => {
        const url = new URL(request.url)
        if (Date.now() >= deadline) {
          fail("budget_exceeded")
          return deny(request, 410, "lease expired")
        }
        const token = presented(request.headers)
        if (token === undefined || !same(token, lease.token)) return deny(request, 401, "lease rejected")
        if (failure) return deny(request, 410, "lease closed")
        if (url.search !== "" && url.search !== "?beta=true") return deny(request, 403, "query rejected")
        if (request.method !== "POST" || !lease.routes.has(url.pathname)) return deny(request, 403, "route rejected")
        if (state.inFlight >= lease.budget.in_flight) return deny(request, 429, "in-flight limit")
        state.inFlight += 1
        const release = (response: Response) => {
          state.inFlight -= 1
          return response
        }

        let body: string
        let parsed: Record<string, unknown>
        let bytes: number
        try {
          const raw = await request.text()
          bytes = Buffer.byteLength(raw)
          const value: unknown = JSON.parse(raw)
          if (!record(value)) return release(deny(request, 400, "invalid JSON"))
          parsed = value
          body = JSON.stringify(parsed)
        } catch {
          return release(deny(request, 400, "invalid JSON"))
        }
        const model = parsed.model
        if (typeof model !== "string" || model !== lease.model) {
          return release(deny(request, 403, "model rejected", typeof model === "string" ? model : undefined))
        }
        const capability = deniedCapability(parsed)
        if (capability !== undefined) return release(deny(request, 403, `${capability} rejected`, model))
        bytes = Math.max(bytes, Buffer.byteLength(body))
        if (Date.now() >= deadline || state.requests + 1 > lease.budget.requests || state.requestBytes + bytes > lease.budget.request_bytes) {
          fail("budget_exceeded")
          return release(deny(request, 429, "lease budget exhausted", model))
        }
        state.requests += 1
        state.requestBytes += bytes

        const headers = new Headers({ authorization: `Bearer ${options.upstreamToken}` })
        for (const name of FORWARDED_HEADERS) {
          const value = request.headers.get(name)
          if (value !== null) headers.set(name, value)
        }
        const betas = request.headers.get("anthropic-beta")
        if (betas !== null) {
          const kept = betas.split(",").map((b) => b.trim()).filter((b) => b !== "" && !DENIED_BETA.test(b))
          if (kept.length > 0) headers.set("anthropic-beta", kept.join(","))
          else headers.delete("anthropic-beta")
        }
        const timeout = AbortSignal.timeout(Math.max(1, deadline - Date.now()))
        const signal = AbortSignal.any([request.signal, timeout])
        let upstream: Response
        try {
          upstream = await fetch(new URL(url.pathname + url.search, options.upstream), {
            method: "POST",
            headers,
            body,
            redirect: "manual",
            signal,
          })
        } catch {
          fail(timeout.aborted ? "budget_exceeded" : "upstream_incomplete")
          return release(json(502, "upstream unavailable"))
        }
        if (forwarded.length < 64) forwarded.push({ path: url.pathname, model, status: upstream.status })
        if (!upstream.ok) {
          void upstream.body?.cancel()
          fail("upstream_incomplete")
          return release(json(upstream.status >= 400 ? upstream.status : 502, "upstream refused"))
        }

        const sse = (upstream.headers.get("content-type") ?? "").startsWith("text/event-stream")
        const tokens: Partial<Tokens> = {}
        const decoder = new TextDecoder()
        let pending = ""
        let event: string | undefined
        const data: string[] = []
        let terminal = !sse && parsed.stream !== true
        let settled = false
        const settle = (complete: boolean) => {
          if (settled) return
          settled = true
          state.inFlight -= 1
          if (timeout.aborted) fail("budget_exceeded")
          if (!complete || !terminal) fail("upstream_incomplete")
          if (!sse) observe(tokens, pending)
          if (complete && terminal && tokens.input !== undefined && tokens.output !== undefined) {
            reported = true
            totals.input += tokens.input
            totals.cache_creation_input += tokens.cache_creation_input ?? 0
            totals.cache_read_input += tokens.cache_read_input ?? 0
            totals.output += tokens.output
          } else if (url.pathname !== "/v1/messages/count_tokens") usageKnown = false
        }
        const scan = (text: string) => {
          pending += text
          if (!sse) return
          let newline = pending.indexOf("\n")
          while (newline !== -1) {
            const line = pending.slice(0, newline).replace(/\r$/, "")
            pending = pending.slice(newline + 1)
            if (line === "") {
              if (data.length && observe(tokens, data.join("\n")) && (!event || event === "message_stop")) terminal = true
              event = undefined
              data.length = 0
            } else if (line.startsWith("event:")) event = line.slice(6).trim()
            else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""))
            else if (line === "data") data.push("")
            newline = pending.indexOf("\n")
          }
        }
        const reader = upstream.body?.getReader()
        if (!reader) {
          settle(false)
          return json(502, "empty upstream response")
        }
        signal.addEventListener("abort", () => settle(false), { once: true })
        const counted = new ReadableStream<Uint8Array>({
          async pull(controller) {
            const next = await reader.read().catch(() => undefined)
            if (!next || next.done) {
              settle(next !== undefined)
              controller.close()
              return
            }
            const chunk = next.value
            if (state.responseBytes + chunk.byteLength > lease.budget.response_bytes) {
              fail("budget_exceeded")
              settle(false)
              controller.close()
              await reader.cancel()
              return
            }
            state.responseBytes += chunk.byteLength
            scan(decoder.decode(chunk, { stream: true }))
            controller.enqueue(chunk)
          },
          cancel() {
            settle(false)
            return reader.cancel()
          },
        })
        const responseHeaders = new Headers({ "cache-control": "no-store" })
        const type = upstream.headers.get("content-type")
        if (type !== null) responseHeaders.set("content-type", type)
        return new Response(counted, { status: upstream.status, headers: responseHeaders })
      }

      if (await lstat(options.socket).catch(() => undefined)) throw new Error(`${options.socket} already exists`)
      const server = Bun.serve({
        unix: options.socket,
        idleTimeout: 0,
        fetch: handle,
        maxRequestBodySize: lease.budget.request_bytes,
        error: () => json(502, "broker unavailable"),
      })
      try {
        await chmod(options.socket, 0o666)
      } catch (error) {
        await server.stop(true)
        throw error
      }
      const snapshot = (): BrokerState => ({
        requests: state.requests,
        requestBytes: state.requestBytes,
        responseBytes: state.responseBytes,
        inFlight: state.inFlight,
        tokens: !failure && usageKnown && reported && state.inFlight === 0 ? { ...totals } : "unknown",
        denied: [...denied],
        forwarded: [...forwarded],
        failure,
      })
      return { server, snapshot }
    }),
    ({ server }) =>
      Effect.promise(async () => {
        await server.stop(true)
        const stat = await lstat(options.socket).catch(() => undefined)
        if (stat?.isSocket()) await rm(options.socket)
      }),
  )
