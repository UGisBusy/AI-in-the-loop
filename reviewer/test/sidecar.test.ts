import { afterAll, expect, test } from "bun:test"
import { existsSync } from "node:fs"
import { join } from "node:path"
import { Effect, Fiber, Redacted, Schema } from "effect"
import { serveRelay } from "../src/relay.ts"
import { type Inference, startInference } from "../src/sidecar.ts"

const requests: { body: unknown; pid: number; home: string }[] = []
let status = 200
const provider = Bun.serve({
  hostname: "127.0.0.1", port: 0,
  async fetch(request) {
    const body: unknown = await request.json()
    requests.push({
      body, pid: Number(request.headers.get("x-test-pid")), home: request.headers.get("x-test-directory") ?? "",
    })
    if (status !== 200) return Response.json({ type: "error", error: { type: "api_error", message: "refused" } }, { status })
    return Response.json({
      id: "msg_1", type: "message", role: "assistant", model, stop_reason: "end_turn",
      content: [{ type: "text", text: "ok" }], usage: { input_tokens: 3, output_tokens: 1 },
    })
  },
})
afterAll(() => provider.stop(true))
const model = "test-model"
const binary = join(import.meta.dir, "mock-sidecar.ts")
const active = {
  _tag: "synthetic", providerPort: provider.port ?? 0, status: "active", expiresAt: Date.now() + 120_000,
} as const
const run = {
  access: active, executable: { _tag: "fixture", binary }, model, routes: ["/v1/messages"],
  budget: { requests: 2, request_bytes: 8192, response_bytes: 8192, in_flight: 1, deadline_seconds: 30 },
} satisfies Inference

const ask = (input: Inference) => Effect.gen(function* () {
  const broker = yield* startInference(input)
  const relay = yield* Effect.acquireRelease(
    Effect.sync(() => serveRelay(join(broker.socketDir, "broker.sock"), 0)),
    (server) => Effect.promise(() => server.stop(true)),
  )
  const response = yield* Effect.promise(() => fetch(`http://127.0.0.1:${relay.port}/v1/messages`, {
    method: "POST", headers: {
      authorization: `Bearer ${broker.lease}`, "content-type": "application/json", "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ model, max_tokens: 8, messages: [{ role: "user", content: "hi" }] }),
  }))
  const body = yield* Effect.promise(() => response.text())
  return { status: response.status, body, ...broker, state: broker.snapshot() }
})

for (const [name, access] of [
  ["missing Claude OAuth file", { _tag: "subscription" }],
  ["expired authorization", { ...active, expiresAt: Date.now() - 1 }],
  ["expiry during review", { ...active, expiresAt: Date.now() + 1000 }],
  ["refused authorization", { ...active, status: "refused" }],
  ["a fresh runner after interrupted renewal", { ...active, status: "renewal_pending" }],
] as const) {
  // AI-written.
  test(`${name} stops before launching a process`, async () => {
    const result = await Effect.runPromise(Effect.result(Effect.scoped(startInference({ ...run, executable: { _tag: "fixture", binary: "/missing" }, access }))))
    expect(result._tag === "Failure" && result.failure._tag === "SidecarError" && result.failure.reason).toBe("unauthorized")
  })
}

const verifyCleanup = () => {
  for (const { pid, home } of requests) {
    expect(home).toContain("prq-sidecar-")
    expect(existsSync(home)).toBe(false)
    expect(pid).toBeGreaterThan(1)
    expect(() => process.kill(pid, 0)).toThrow()
  }
}

// AI-written.
test("overlapping reviews get distinct processes, homes, sockets and leases", async () => {
  requests.length = 0
  const runs = await Effect.runPromise(Effect.scoped(Effect.all([ask(run), ask(run)], { concurrency: 2 })))
  expect(new Set(runs.map((r) => r.lease)).size).toBe(2)
  expect(new Set(requests.map((r) => r.home)).size).toBe(2)
  expect(new Set(requests.map((r) => r.pid)).size).toBe(2)
  for (const result of runs) {
    expect(result.state.tokens).toEqual({ input: 3, cache_creation_input: 0, cache_read_input: 0, output: 1 })
    expect(existsSync(result.socketDir)).toBe(false)
    expect(result.body).not.toContain(result.lease)
  }
  verifyCleanup()
})

// AI-written.
test("a clean runner can start again with independent synthetic authorization", async () => {
  requests.length = 0
  for (let i = 0; i < 2; i++) {
    const result = await Effect.runPromise(Effect.scoped(ask({ ...run, access: { ...active } })))
    expect(result.status).toBe(200)
    verifyCleanup()
  }
  expect(new Set(requests.map((r) => r.home)).size).toBe(2)
})

// AI-written.
test("interruption removes the socket, child and private configuration", async () => {
  requests.length = 0
  const ready = Promise.withResolvers<string>()
  const fiber = Effect.runFork(Effect.scoped(ask(run).pipe(
    Effect.tap((result) => Effect.sync(() => ready.resolve(result.socketDir))),
    Effect.tapError((error) => Effect.sync(() => ready.reject(error))),
    Effect.andThen(Effect.never),
  )))
  const dir = await ready.promise
  expect(existsSync(join(dir, "broker.sock"))).toBe(true)
  await Effect.runPromise(Fiber.interrupt(fiber))
  expect(existsSync(dir)).toBe(false)
  verifyCleanup()
})

for (const code of [403, 429, 500]) {
  // AI-written.
  test(`a ${code} stops after one provider call without fallback`, async () => {
    requests.length = 0
    status = code
    try {
      const result = await Effect.runPromise(Effect.scoped(ask(run)))
      expect(result.status).toBe(code)
      expect(requests).toHaveLength(1)
      expect(requests[0]?.body).toMatchObject({ model })
      expect(result.state.failure).toBe("upstream_incomplete")
      verifyCleanup()
    } finally {
      status = 200
    }
  })
}

// AI-written.
test("an unverified CLIProxyAPI archive cannot start", async () => {
  const executable = { _tag: "release", archive: binary } as const
  const result = await Effect.runPromise(Effect.result(Effect.scoped(startInference({ ...run, executable }))))
  expect(result._tag === "Failure" && result.failure._tag === "SidecarError" && result.failure.reason).toBe("runtime_unavailable")
})

const installed = process.env.PRQ_CLIPROXY_ARCHIVE
// AI-written.
test.skipIf(!installed)("CLIProxyAPI 8.1.8 forwards one Messages request to the loopback fixture", async () => {
  if (!installed) throw new Error("missing CLIProxyAPI")
  requests.length = 0
  const result = await Effect.runPromise(Effect.scoped(ask({ ...run, executable: { _tag: "release", archive: installed } })))
  expect(result.status).toBe(200)
  expect(requests).toHaveLength(1)
  expect(requests[0]?.body).toMatchObject({ model })
}, 15_000)

const oauth = {
  type: "claude", email: "fixture@example.invalid", access_token: "synthetic-value", expired: new Date(Date.now() + 3_600_000).toISOString(),
}
const subscription = (value: unknown): Inference => ({
  ...run,
  access: { _tag: "subscription", login: Redacted.make(Buffer.from(JSON.stringify(value)).toString("base64")) },
  executable: { _tag: "fixture", binary: join(import.meta.dir, "mock-oauth.ts") },
})

// AI-written.
test("one private OAuth login reaches the sidecar and disappears on completion", async () => {
  const result = await Effect.runPromise(Effect.scoped(ask(subscription(oauth))))
  expect(result.status).toBe(200)
  const { home } = Schema.decodeUnknownSync(Schema.Struct({ home: Schema.String }))(JSON.parse(result.body))
  expect(existsSync(home)).toBe(false)
  expect(JSON.stringify(result)).not.toContain(oauth.access_token)
})

// AI-written.
test("cancellation removes the private Claude login and stops its sidecar", async () => {
  const ready = Promise.withResolvers<string>()
  const fiber = Effect.runFork(Effect.scoped(ask(subscription(oauth)).pipe(
    Effect.tap(({ body }) => Effect.sync(() => ready.resolve(body))),
    Effect.tapError((error) => Effect.sync(() => ready.reject(error))),
    Effect.andThen(Effect.never),
  )))
  const { home, pid } = await ready.promise.then((body) =>
    Schema.decodeUnknownSync(Schema.Struct({ home: Schema.String, pid: Schema.Int }))(JSON.parse(body)),
  ).finally(() => Effect.runPromise(Fiber.interrupt(fiber)))
  expect(existsSync(home)).toBe(false)
  expect(() => process.kill(pid, 0)).toThrow()
})

// AI-written.
test("a malformed environment secret never reaches the sidecar or failure detail", async () => {
  const access = { _tag: "subscription", login: Redacted.make("invalid-base64!") } as const
  const result = await Effect.runPromise(Effect.result(Effect.scoped(startInference({ ...subscription(oauth), access }))))
  expect(result._tag === "Failure" && result.failure).toMatchObject({ reason: "unauthorized" })
  expect(JSON.stringify(result)).not.toContain("invalid-base64!")
})

// AI-written.
test("refresh credentials, expired logins and additional accounts stop before launch", async () => {
  for (const login of [
    { ...oauth, refresh_token: "synthetic" }, { ...oauth, expired: "2020-01-01T00:00:00Z" },
    { ...oauth, expired: new Date(Date.now() + 1_000).toISOString() }, { ...oauth, expired: "unknown" },
    [oauth, oauth], { ...oauth, api_key: "synthetic" }, { ...oauth, type: "codex" },
  ]) {
    const result = await Effect.runPromise(Effect.result(Effect.scoped(startInference(subscription(login)))))
    expect(result._tag === "Failure" && result.failure).toMatchObject({ reason: "unauthorized" })
    expect(JSON.stringify(result)).not.toContain(oauth.access_token)
  }
})

// AI-written.
test("a missing model stops startup even when the sidecar offers a different model", async () => {
  const input = { ...subscription(oauth), model: "unavailable" }
  const result = await Effect.runPromise(Effect.result(Effect.scoped(startInference(input))))
  expect(result._tag === "Failure" && result.failure).toMatchObject({ reason: "runtime_unavailable" })
})
