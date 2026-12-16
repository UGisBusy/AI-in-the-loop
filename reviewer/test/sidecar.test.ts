import { afterAll, expect, test } from "bun:test"
import { existsSync } from "node:fs"
import { join } from "node:path"
import { Effect, Fiber } from "effect"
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
  ["unsupported subscription sign-in", { _tag: "subscription" }],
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
