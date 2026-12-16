import { Effect } from "effect"
import { AGENT, prepareHome, runAgent, substitute, type Timing } from "./driver.ts"
import type { Profile } from "./profile.ts"
import { LIMITS, SandboxError, startSandbox, type SandboxSpec } from "./sandbox.ts"
import { type Inference, startInference } from "./sidecar.ts"

export type TerminalRun = {
  readonly inference: Omit<Inference, "routes" | "executable"> & {
    readonly executable: Extract<Inference["executable"], { _tag: "release" }>
  }
  readonly profile: Profile
  readonly mounts: Omit<SandboxSpec["mounts"], "socketDir">
  readonly image: string
  readonly prompt: string
  readonly timing: Timing
}

export const runTerminal = (run: TerminalRun) =>
  Effect.scoped(Effect.gen(function* () {
    const { profile, inference } = run
    const expected: Readonly<Record<string, number>> = LIMITS
    if (Object.entries(profile.limits).some(([key, value]) => expected[key] !== value)) {
      return yield* new SandboxError({ reason: "runtime_unavailable", detail: "unsupported sandbox limits" })
    }
    const broker = yield* startInference({ ...inference, routes: profile.routes })
    const expand = (value: string) => substitute(value, { lease: broker.lease, model: inference.model })
    const expandValues = (source: Readonly<Record<string, string>>) =>
      Object.fromEntries(Object.entries(source).map(([key, value]) => [key, expand(value)]))
    const digest = yield* Effect.tryPromise({
      try: async () => new Bun.CryptoHasher("sha256").update(await Bun.file(run.mounts.herdr).bytes()).digest("hex"),
      catch: () => new SandboxError({ reason: "runtime_unavailable", detail: "missing Herdr binary" }),
    })
    if (digest !== "14d9e8bc8b4a9e0118d77c32266f76d461f09b40342eb23752960bd89f59929d") {
      return yield* new SandboxError({ reason: "runtime_unavailable", detail: "Herdr 0.9.5 checksum mismatch" })
    }
    const box = yield* startSandbox({
      name: `prq-${crypto.randomUUID()}`, image: run.image, env: expandValues(profile.env),
      mounts: { ...run.mounts, socketDir: broker.socketDir },
    })
    const version = yield* box.exec(["/opt/herdr/herdr", "--version"])
    if (version.code !== 0 || !/(?:^|\s)v?0\.9\.5(?:\s|$)/.test(version.stdout)) {
      return yield* new SandboxError({ reason: "runtime_unavailable", detail: "Herdr 0.9.5 required" })
    }
    const socket = yield* box.exec([
      "node", "-e", 'require("node:net").connect("/run/prq/broker.sock", () => process.exit(0))',
    ], 5000)
    if (socket.code !== 0) {
      return yield* new SandboxError({ reason: "runtime_unavailable", detail: "broker socket unavailable in the sandbox" })
    }
    yield* prepareHome(box.exec, expandValues(profile.home_files))
    const driver = yield* Effect.result(runAgent(
      (args, timeout) => box.exec(["/opt/herdr/herdr", ...args], timeout),
      profile, profile.argv.map(expand), run.prompt, run.timing,
    ))
    const screen = yield* box.exec(["/opt/herdr/herdr", "agent", "read", AGENT, "--source", "recent", "--lines", "60"], 5000)
    if (yield* box.oomKilled) {
      return yield* new SandboxError({ reason: "out_of_memory", detail: "sandbox memory limit reached" })
    }
    return { driver, broker: broker.snapshot(), screen: screen.code === 0 ? screen.stdout : screen.stderr }
  }))
