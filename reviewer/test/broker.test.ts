import { afterAll, expect, test } from "bun:test"
import { existsSync } from "node:fs"
import { mkdtemp, rm, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { Effect, Exit } from "effect"
import { type BrokerState, type Lease, serveBroker } from "../src/broker.ts"
import { serveRelay } from "../src/relay.ts"
import { type MockMode, QUIET_MS, startMockProvider } from "./mock-provider.ts"

const dir = await mkdtemp("/tmp/prq-broker-")
afterAll(() => rm(dir, { recursive: true, force: true }))
let n = 0

const budget = { requests: 10, request_bytes: 100_000, response_bytes: 100_000, in_flight: 4, deadline_seconds: 30 }
const lease = (over: Partial<Lease["budget"]> = {}): Lease => ({
  token: "lease-123",
  model: "claude-review",
  routes: new Set(["/v1/messages"]),
  budget: { ...budget, ...over },
})

type Call = (path: string, init?: { body?: unknown; headers?: Record<string, string>; method?: string; signal?: AbortSignal }) => Promise<Response>

const withBroker = async (
  mode: MockMode,
  l: Lease,
  body: (call: Call, snapshot: () => BrokerState, received: ReturnType<typeof startMockProvider>["received"]) => Promise<void>,
  delayMs = 0,
) => {
  const mock = startMockProvider(() => mode, delayMs)
  const socket = join(dir, `b${n++}.sock`)
  try {
    await Effect.runPromise(
      Effect.scoped(
        Effect.gen(function* () {
          const broker = yield* serveBroker({ socket, upstream: mock.url, upstreamToken: "upstream-secret", lease: l })
          const call: Call = (path, init = {}) =>
            fetch(`http://broker${path}`, {
              unix: socket,
              method: init.method ?? "POST",
              headers: init.headers ?? { "x-api-key": "lease-123", "content-type": "application/json" },
              ...(init.body === undefined ? {} : { body: typeof init.body === "string" ? init.body : JSON.stringify(init.body) }),
              ...(init.signal ? { signal: init.signal } : {}),
            })
          yield* Effect.promise(() => body(call, broker.snapshot, mock.received))
        }),
      ),
    )
  } finally {
    await mock.server.stop(true)
    expect(existsSync(socket)).toBe(false)
  }
}

const message = { model: "claude-review", max_tokens: 64, messages: [{ role: "user", content: "hi" }] }

// AI-written.
test("an allowed request reaches the upstream with the upstream token only", async () => {
  await withBroker("json", lease(), async (call, snapshot, received) => {
    const response = await call("/v1/messages", { body: message })
    expect(response.status).toBe(200)
    await response.json()
    expect(received.map((r) => r.authorization)).toEqual(["Bearer upstream-secret"])
    expect(snapshot().tokens).toEqual({ input: 11, cache_creation_input: 0, cache_read_input: 0, output: 7 })
  })
})

// AI-written.
test("a wrong lease token reaches nothing", async () => {
  await withBroker("json", lease(), async (call, snapshot, received) => {
    expect((await call("/v1/messages", { body: message, headers: { "x-api-key": "lease-124" } })).status).toBe(401)
    expect(received).toHaveLength(0)
    expect(snapshot().denied[0]?.why).toBe("lease rejected")
  })
})

// AI-written.
test("two credentials in one request are refused", async () => {
  await withBroker("json", lease(), async (call) => {
    const headers = { "x-api-key": "lease-123", authorization: "Bearer lease-123" }
    expect((await call("/v1/messages", { body: message, headers })).status).toBe(401)
  })
})

// AI-written.
test("a route outside the profile is denied and logged without its body", async () => {
  await withBroker("json", lease(), async (call, snapshot, received) => {
    expect((await call("/v1/files", { body: message })).status).toBe(403)
    expect(received).toHaveLength(0)
    expect(snapshot().denied).toEqual([{ method: "POST", path: "/v1/files", model: undefined, why: "route rejected" }])
  })
})

// AI-written.
test("a model outside the lease is denied and named in the log", async () => {
  await withBroker("json", lease(), async (call, snapshot, received) => {
    expect((await call("/v1/messages", { body: { ...message, model: "claude-opus" } })).status).toBe(403)
    expect(received).toHaveLength(0)
    expect(snapshot().denied[0]?.model).toBe("claude-opus")
  })
})

// AI-written.
test("discovery outside the profile is refused", async () => {
  await withBroker("json", lease(), async (call, snapshot, received) => {
    expect((await call("/v1/models", { method: "GET" })).status).toBe(403)
    expect(received).toHaveLength(0)
    expect(snapshot().tokens).toBe("unknown")
  })
})

// AI-written.
test("the request budget ends the review", async () => {
  await withBroker("json", lease({ requests: 2 }), async (call, snapshot, received) => {
    for (const _ of [1, 2]) await (await call("/v1/messages", { body: message })).text()
    expect((await call("/v1/messages", { body: message })).status).toBe(429)
    expect(received).toHaveLength(2)
    expect(snapshot().failure).toBe("budget_exceeded")
  })
})

// AI-written.
test("a body over the request budget never reaches the upstream", async () => {
  await withBroker("json", lease({ request_bytes: 512 }), async (call, _snapshot, received) => {
    const big = { ...message, messages: [{ role: "user", content: "x".repeat(2048) }] }
    expect((await call("/v1/messages", { body: big })).status).toBe(413)
    expect(received).toHaveLength(0)
  })
})

// AI-written.
test("the response budget cuts a stream", async () => {
  await withBroker("stream-large", lease({ response_bytes: 1024 }), async (call, snapshot) => {
    const response = await call("/v1/messages", { body: { ...message, stream: true } })
    expect((await response.text()).length).toBeLessThanOrEqual(1024)
    expect(snapshot().failure).toBe("budget_exceeded")
  }, 5)
})

// AI-written.
test("streamed usage is summed from the terminal events", async () => {
  await withBroker("stream", lease(), async (call, snapshot) => {
    await (await call("/v1/messages", { body: { ...message, stream: true } })).text()
    await (await call("/v1/messages", { body: { ...message, stream: true } })).text()
    expect(snapshot().tokens).toEqual({ input: 40, cache_creation_input: 0, cache_read_input: 0, output: 18 })
    expect(snapshot().failure).toBeUndefined()
  })
})

// AI-written.
test("a multiline terminal event completes the stream with usage", async () => {
  await withBroker("stream-multiline", lease(), async (call, snapshot) => {
    await (await call("/v1/messages", { body: { ...message, stream: true } })).text()
    expect(snapshot().failure).toBeUndefined()
    expect(snapshot().tokens).toEqual({ input: 5, cache_creation_input: 1632, cache_read_input: 12804, output: 9 })
  }, 5)
})

// AI-written.
test("cache writes and reads accumulate separately across Anthropic turns", async () => {
  await withBroker("stream-cache", lease(), async (call, snapshot) => {
    for (const _ of [1, 2]) await (await call("/v1/messages", { body: { ...message, stream: true } })).text()
    expect(snapshot().tokens).toEqual({ input: 10, cache_creation_input: 3264, cache_read_input: 25608, output: 18 })
  })
})

// AI-written.
test("a stream without its terminal event is incomplete", async () => {
  await withBroker("stream-no-terminal", lease(), async (call, snapshot) => {
    await (await call("/v1/messages", { body: { ...message, stream: true } })).text()
    expect(snapshot().failure).toBe("upstream_incomplete")
  })
})

// AI-written.
test("a stream survives a pause longer than the default idle timeout of Bun.serve", async () => {
  await withBroker("stream-quiet", lease(), async (call, snapshot) => {
    const response = await call("/v1/messages", { body: { ...message, stream: true } })
    expect(await response.text()).toContain("message_stop")
    expect(snapshot().failure).toBeUndefined()
    expect(snapshot().tokens).toEqual({ input: 20, cache_creation_input: 0, cache_read_input: 0, output: 9 })
  })
}, QUIET_MS + 5_000)

// AI-written.
test("a response without usage makes the total unknown", async () => {
  await withBroker("no-usage", lease(), async (call, snapshot) => {
    await (await call("/v1/messages", { body: message })).text()
    expect(snapshot().tokens).toBe("unknown")
  })
})

// AI-written.
test("requests above the in-flight limit are refused, and a cancelled stream frees its slot", async () => {
  await withBroker("stream", lease({ in_flight: 1 }), async (call, snapshot) => {
    const abort = new AbortController()
    const first = await call("/v1/messages", { body: { ...message, stream: true }, signal: abort.signal })
    expect(first.status).toBe(200)
    expect((await call("/v1/messages", { body: message })).status).toBe(429)
    abort.abort()
    const end = Date.now() + 2000
    while (snapshot().inFlight && Date.now() < end) await Bun.sleep(10)
    expect(snapshot().inFlight).toBe(0)
  }, 200)
})

// AI-written.
test("the relay carries a loopback request to the socket", async () => {
  await withBroker("json", lease(), async () => {
    const socket = join(dir, `b${n - 1}.sock`)
    const relay = serveRelay(socket, 0)
    try {
      const response = await fetch(`http://127.0.0.1:${relay.port}/v1/messages`, {
        method: "POST",
        headers: { authorization: "Bearer lease-123", "content-type": "application/json", "x-forwarded-for": "evil" },
        body: JSON.stringify(message),
      })
      expect(response.status).toBe(200)
    } finally {
      relay.stop(true)
    }
  })
})

// AI-written.
test("an existing file at the socket path is never replaced", async () => {
  const socket = join(dir, "taken.sock")
  await writeFile(socket, "keep")
  const exit = await Effect.runPromiseExit(
    Effect.scoped(serveBroker({ socket, upstream: "http://127.0.0.1:9", upstreamToken: "t", lease: lease() })),
  )
  expect(Exit.isFailure(exit)).toBe(true)
  expect(await Bun.file(socket).text()).toBe("keep")
})

// AI-written.
test("a duplicated model key cannot smuggle a second model past the allowlist", async () => {
  await withBroker("json", lease(), async (call, _snapshot, received) => {
    const raw = `{"model":"claude-opus","model":"claude-review","max_tokens":8,"messages":[]}`
    expect((await call("/v1/messages", { body: raw })).status).toBe(200)
    expect(received[0]?.raw).not.toContain("claude-opus")
  })
})

// AI-written.
test("concurrent requests cannot pass the in-flight limit together", async () => {
  await withBroker("stream", lease({ in_flight: 1 }), async (call) => {
    const responses = await Promise.all(Array.from({ length: 5 }, () => call("/v1/messages", { body: { ...message, stream: true } })))
    expect(responses.map((r) => r.status).sort()).toEqual([200, 429, 429, 429, 429])
    await Promise.all(responses.map((r) => r.text()))
  }, 50)
})

for (const [name, extra] of [
  ["a server-side web search tool", { tools: [{ type: "web_search_20250305", name: "web_search" }] }],
  ["a remote MCP server", { mcp_servers: [{ type: "url", url: "https://example.com/mcp", name: "x" }] }],
  ["a code execution container", { container: "container_1" }],
] as const) {
  // AI-written.
  test(`${name} is denied before the upstream`, async () => {
    await withBroker("json", lease(), async (call, snapshot, received) => {
      expect((await call("/v1/messages", { body: { ...message, ...extra } })).status).toBe(403)
      expect(received).toHaveLength(0)
      expect(snapshot().inFlight).toBe(0)
    })
  })
}

// AI-written.
test("a custom tool passes", async () => {
  await withBroker("json", lease(), async (call) => {
    const tools = [{ name: "Read", description: "read a file", input_schema: { type: "object" } }]
    expect((await call("/v1/messages", { body: { ...message, tools } })).status).toBe(200)
  })
})

// AI-written.
test("betas that open remote capabilities are dropped from the forwarded header", async () => {
  await withBroker("json", lease(), async (call, _snapshot, received) => {
    const headers = { "x-api-key": "lease-123", "content-type": "application/json", "anthropic-beta": "claude-code-20250219, mcp-client-2025-04-04,code-execution-2025-05-22" }
    await (await call("/v1/messages", { body: message, headers })).text()
    expect(received[0]?.beta).toBe("claude-code-20250219")
  })
})

// AI-written.
test("a provider refusal closes the lease and keeps the upstream message private", async () => {
  await withBroker("rate-limited", lease(), async (call, snapshot, received) => {
    const response = await call("/v1/messages", { body: message })
    expect(response.status).toBe(429)
    expect(await response.text()).not.toContain("upstream-secret")
    expect((await call("/v1/messages", { body: message })).status).toBe(410)
    expect(received).toHaveLength(1)
    expect(snapshot().tokens).toBe("unknown")
  })
})

// AI-written.
test("partial usage cannot imply zero output tokens", async () => {
  await withBroker("partial-usage", lease(), async (call, snapshot) => {
    await (await call("/v1/messages", { body: message })).text()
    expect(snapshot().tokens).toBe("unknown")
  })
})

// AI-written.
test("lease expiry stops new requests", async () => {
  await withBroker("json", lease({ deadline_seconds: 1 }), async (call, snapshot, received) => {
    await Bun.sleep(1010)
    expect((await call("/v1/messages", { body: message })).status).toBe(410)
    expect(received).toHaveLength(0)
    expect(snapshot().failure).toBe("budget_exceeded")
  })
})
