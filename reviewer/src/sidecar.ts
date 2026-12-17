import { randomBytes } from "node:crypto"
import { writeFileSync } from "node:fs"
import { chmod, mkdir, mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { Data, Effect, Redacted, Schema } from "effect"
import { issueLease, serveBroker } from "./broker.ts"
import type { Budget } from "./config.ts"

export type Access =
  | { readonly _tag: "subscription"; readonly login?: Redacted.Redacted<string> }
  | {
      readonly _tag: "synthetic"
      readonly providerPort: number
      readonly status: "active" | "renewal_pending" | "refused"
      readonly expiresAt: number
    }

export type Inference = {
  readonly executable:
    | { readonly _tag: "fixture"; readonly binary: string }
    | { readonly _tag: "release"; readonly archive: string }
  readonly access: Access
  readonly model: string
  readonly routes: readonly string[]
  readonly budget: Budget
}

export class SidecarError extends Data.TaggedError("SidecarError")<{
  readonly reason: "unauthorized" | "runtime_unavailable"
  readonly detail: string
}> {}

const unavailable = () => new SidecarError({ reason: "runtime_unavailable", detail: "CLIProxyAPI 8.1.8 unavailable" })
const unauthorized = (detail: string) => new SidecarError({ reason: "unauthorized", detail })

const Login = Schema.Struct({
  type: Schema.Literal("claude"),
  email: Schema.optionalKey(Schema.String),
  last_refresh: Schema.optionalKey(Schema.String),
  refresh_token: Schema.optionalKey(Schema.Literal("")),
  access_token: Schema.NonEmptyString,
  expired: Schema.NonEmptyString,
})

const atobUtf8 = (encoded: string) => new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.fromBase64(encoded))

const readLogin = (access: Access, budget: Budget) => Effect.try({
  try: () => {
    const deadline = Date.now() + budget.deadline_seconds * 1000
    if (access._tag === "synthetic") {
      if (access.status !== "active" || access.expiresAt <= deadline) throw new Error()
      return
    }
    if (!access.login) throw new Error()
    const raw: unknown = JSON.parse(atobUtf8(Redacted.value(access.login)))
    const login = Schema.decodeUnknownSync(Login, { onExcessProperty: "error" })(raw)
    if (!(Date.parse(login.expired) > deadline)) throw new Error()
    return login
  },
  catch: () => unauthorized("Replace PRQ_LIVE_AUTH with short-lived Claude OAuth access valid through the review deadline"),
})

const sidecarConfig = (port: number, token: string, home: string, access: Access, model: string) => [
  "config-version: 8",
  "server:",
  '  host: "127.0.0.1"',
  `  port: ${port}`,
  "  kv-store:",
  "    disabled: true",
  "oauth:",
  `  auth-dir: ${JSON.stringify(join(home, "auth"))}`,
  "access:",
  "  api-keys:",
  `    - ${JSON.stringify(token)}`,
  "routing:",
  "  retry:",
  "    request-retry: 0",
  "    max-retry-credentials: 1",
  ...(access._tag === "subscription" ? [] : [
    "api-keys:",
    "  claude:",
    "    - name: synthetic-messages",
    `      base-url: "http://127.0.0.1:${access.providerPort}"`,
    "      keys:",
    "        - api-key: synthetic-only",
    "      models:",
    `        - name: ${JSON.stringify(model)}`,
    `          alias: ${JSON.stringify(model)}`,
  ]),
  "",
].join("\n")

const temporaryDir = (prefix: string) =>
  Effect.acquireRelease(
    Effect.tryPromise({ try: () => mkdtemp(join(tmpdir(), prefix)), catch: unavailable }),
    (dir) => Effect.promise(() => rm(dir, { force: true, recursive: true })),
  )

const executablePath = (executable: Inference["executable"], home: string) =>
  Effect.tryPromise({
    try: async () => {
      if (executable._tag === "fixture") return resolve(executable.binary)
      const archive = await Bun.file(executable.archive).bytes()
      const digest = new Bun.CryptoHasher("sha256").update(archive).digest("hex")
      if (digest !== "3043da238fe86cd336dc8d30eed727a0ce3e0d30c7f9ee014a50576b2f11c6c8") throw unavailable()
      const result = Bun.spawnSync(["tar", "-xzf", "-"], {
        cwd: home, stdin: archive, stdout: "ignore", stderr: "ignore", timeout: 10_000,
      })
      if (result.exitCode !== 0) throw unavailable()
      return join(home, "cli-proxy-api")
    },
    catch: unavailable,
  })

const startSidecar = ({ access, executable, model, budget }: Inference) =>
  Effect.gen(function* () {
    const login = yield* readLogin(access, budget)
    if (access._tag === "synthetic" && (!Number.isInteger(access.providerPort) || access.providerPort < 1 || access.providerPort > 65535)) {
      return yield* unavailable()
    }
    const home = yield* temporaryDir("prq-sidecar-")
    const binary = yield* executablePath(executable, home)
    const token = randomBytes(24).toString("hex")
    const config = join(home, "config.yaml")
    const port = yield* Effect.tryPromise({
      try: async () => {
        await mkdir(join(home, "auth"), { mode: 0o700 })
        const probe = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: () => new Response() })
        const port = probe.port
        await probe.stop(true)
        if (!port) throw unavailable()
        const mask = process.umask(0o077)
        try {
          const options = { mode: 0o600, flag: "wx" }
          if (login) writeFileSync(join(home, "auth", "claude-live.json"), JSON.stringify(login), options)
          writeFileSync(config, sidecarConfig(port, token, home, access, model), options)
        } finally {
          process.umask(mask)
        }
        return port
      },
      catch: unavailable,
    })
    const child = yield* Effect.acquireRelease(
      Effect.try({
        try: () => Bun.spawn([binary, "--config", config], {
          cwd: home, env: { PATH: process.env.PATH ?? "", HOME: home },
          stdin: "ignore", stdout: "ignore", stderr: "ignore",
        }),
        catch: unavailable,
      }),
      (child) => Effect.promise(async () => {
        if (child.exitCode === null) child.kill("SIGKILL")
        await child.exited
      }),
    )
    const url = `http://127.0.0.1:${port}`
    yield* Effect.tryPromise({
      try: async (signal) => {
        while (child.exitCode === null && !signal.aborted) {
          const response = await fetch(`${url}/v1/models`, {
            headers: { authorization: `Bearer ${token}` }, redirect: "manual", signal,
          }).catch(() => undefined)
          if (response) {
            if (response.ok && login) {
              const models = Schema.Struct({ data: Schema.Array(Schema.Struct({ id: Schema.String })) })
              const available = Schema.decodeUnknownSync(models)(await response.json())
              if (available.data.some(({ id }) => id === model)) return
              if (available.data.length > 0) throw unavailable()
            } else {
              await response.body?.cancel()
              if (response.ok) return
              break
            }
          }
          await Bun.sleep(50)
        }
        throw unavailable()
      },
      catch: unavailable,
    }).pipe(Effect.timeoutOrElse({ duration: "10 seconds", orElse: () => Effect.fail(unavailable()) }))
    return { url, token }
  })

export const startInference = (input: Inference) =>
  Effect.gen(function* () {
    const upstream = yield* startSidecar(input)
    const socketDir = yield* temporaryDir("prq-uds-")
    yield* Effect.tryPromise({ try: () => chmod(socketDir, 0o755), catch: unavailable })
    const lease = issueLease(input.model, input.routes, input.budget)
    const socket = join(socketDir, "broker.sock")
    const broker = yield* serveBroker({ socket, upstream: upstream.url, upstreamToken: upstream.token, lease })
    return { socketDir, lease: lease.token, snapshot: broker.snapshot }
  })
