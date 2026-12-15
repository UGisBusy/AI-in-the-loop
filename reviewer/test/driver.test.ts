import { expect, test } from "bun:test"
import { Effect, Exit, Schema } from "effect"
import { type Herdr, runAgent } from "../src/driver.ts"
import { loadProfile } from "../src/profile.ts"
import type { Exec } from "../src/sandbox.ts"

const profile = { ...Effect.runSync(loadProfile(await Bun.file(`${import.meta.dir}/../profiles/claude.toml`).text())), ready_timeout_ms: 50 }
const timing = { pollMs: 1, serverReadyMs: 200, reviewMs: 1000 }

const READY = "Claude Code v2.1.341\n❯ \n⏵⏵ bypass permissions on (shift+tab to cycle)"
const ADD_DIR = " Adding a new directory:\n\n /candidate\n\n Claude Code'll be able to read, edit, and execute files here.\n\n ❯ No, start without it\n   Yes, add it"
const TRUST = "Do you trust this folder?\n❯ 1. Yes"

type Script = {
  serverUp?: boolean
  start?: Exec
  screens: string[]
  statuses?: string[]
  prompt?: Exec
}

const ok = (stdout = ""): Exec => ({ code: 0, stdout, stderr: "" })
const err = (code: string): Exec => ({ code: 1, stdout: "", stderr: JSON.stringify({ error: { code } }) })
const agent = (status: string) => ok(JSON.stringify({ result: { agent: { agent_status: status } } }))

const fake = (script: Script) => {
  const calls: string[][] = []
  let screen = 0
  let state = 0
  const herdr: Herdr = (args) => {
    calls.push([...args])
    const [noun, verb] = args
    if (noun === "workspace" && verb === "list") return Effect.succeed(script.serverUp === false ? err("unavailable") : ok())
    if (noun === "workspace" && verb === "create") return Effect.succeed(ok(JSON.stringify({ result: { root_pane: { pane_id: "w1:p1" } } })))
    if (noun === "agent" && verb === "start") return Effect.succeed(script.start ?? agent("idle"))
    if (noun === "pane" && verb === "read") return Effect.succeed(ok(script.screens[Math.min(screen++, script.screens.length - 1)]))
    if (noun === "pane" && verb === "send-keys") return Effect.succeed(ok())
    if (noun === "agent" && verb === "get") {
      const statuses = script.statuses ?? ["idle"]
      return Effect.succeed(agent(statuses[Math.min(state++, statuses.length - 1)] ?? "unknown"))
    }
    if (noun === "agent" && verb === "prompt") return Effect.succeed(script.prompt ?? agent("idle"))
    return Effect.succeed(err("unknown_command"))
  }
  return { herdr, calls }
}


const runAsync = async (script: Script) => {
  const { herdr, calls } = fake(script)
  const result = await Effect.runPromise(Effect.result(runAgent(herdr, profile, ["--model", "m"], "Review it.", timing)))
  const error = result._tag === "Failure" ? result.failure : undefined
  return { reason: error?.reason ?? "ok", detail: error?.detail, calls }
}

const keys = (calls: string[][]) => calls.filter((c) => c[0] === "pane" && c[1] === "send-keys").map((c) => c.slice(3))
const prompts = (calls: string[][]) => calls.filter((c) => c[0] === "agent" && c[1] === "prompt")

// AI-written.
test("a first-run dialog is answered once, then the prompt goes out once", async () => {
  const { reason, calls } = await runAsync({ screens: [TRUST, READY] })
  expect(reason).toBe("ok")
  expect(keys(calls)).toEqual([["Enter"]])
  expect(prompts(calls)).toHaveLength(1)
})

// AI-written.
test("a dialog that comes back is not answered twice", async () => {
  const { reason, calls } = await runAsync({ screens: [TRUST, TRUST] })
  expect(reason).toBe("agent_not_ready")
  expect(keys(calls)).toEqual([["Enter"]])
  expect(prompts(calls)).toHaveLength(0)
})

// AI-written.
test("an unknown screen gets no keys and ends as not ready", async () => {
  const { reason, calls } = await runAsync({ screens: ["Update available! Press any key"] })
  expect(reason).toBe("agent_not_ready")
  expect(keys(calls)).toEqual([])
  expect(prompts(calls)).toHaveLength(0)
})

// AI-written.
test("an unrecognized dialog that shows the prompt markers ends as not ready", async () => {
  const { reason, calls } = await runAsync({ screens: [ADD_DIR] })
  expect(reason).toBe("agent_not_ready")
  expect(keys(calls)).toEqual([])
  expect(prompts(calls)).toHaveLength(0)
})

// AI-written.
test("a ready screen is not trusted while Herdr reports the agent blocked", async () => {
  const { reason, calls } = await runAsync({ screens: [READY], statuses: ["blocked"] })
  expect(reason).toBe("agent_not_ready")
  expect(prompts(calls)).toHaveLength(0)
})

// AI-written.
test("a start that reports not ready continues through the dialog rules", async () => {
  const { reason } = await runAsync({ start: err("agent_not_ready"), screens: [TRUST, READY] })
  expect(reason).toBe("ok")
})

// AI-written.
test("any other start error ends the review", async () => {
  const { reason, calls } = await runAsync({ start: err("unsupported_kind"), screens: [READY] })
  expect(reason).toBe("agent_not_ready")
  expect(prompts(calls)).toHaveLength(0)
})

// AI-written.
test("a server that never answers is a runtime failure", async () => {
  expect((await runAsync({ serverUp: false, screens: [READY] })).reason).toBe("runtime_unavailable")
})

// AI-written.
test("an agent that blocks during the review", async () => {
  expect((await runAsync({ screens: [READY], prompt: agent("blocked") })).reason).toBe("agent_blocked")
})

// AI-written.
test("a prompt that starts no work is stalled, and is not resubmitted", async () => {
  const { reason, calls } = await runAsync({ screens: [READY], prompt: err("agent_prompt_stalled") })
  expect(reason).toBe("agent_prompt_stalled")
  expect(prompts(calls)).toHaveLength(1)
})

// AI-written.
test("a prompt that times out", async () => {
  expect((await runAsync({ screens: [READY], prompt: err("timeout") })).reason).toBe("timeout")
})

// AI-written.
test("a prompt that fails without a herdr timeout is a runtime failure with its code", async () => {
  expect(await runAsync({ screens: [READY], prompt: { code: 128, stdout: "", stderr: "" } })).toMatchObject({ reason: "runtime_unavailable", detail: "exit 128" })
  expect(await runAsync({ screens: [READY], prompt: err("agent_not_running") })).toMatchObject({ reason: "runtime_unavailable", detail: "agent_not_running" })
})

// AI-written.
test("a profile cannot write outside the home directory", () => {
  const toml = `kind = "x"\nversions = "*"\nargv = ["a"]\nroutes = ["/v1/messages"]\nready = ["r"]\nready_timeout_ms = 4000\ndialogs = []\n[env]\n[home_files]\n"../.ssh/x" = "k"\n[limits]\nmemory_mb = 1\npids = 1\ntmpfs_mb = 1\ncpus = 1\nnofile = 1\n`
  expect(Exit.isFailure(Effect.runSyncExit(loadProfile(toml)))).toBe(true)
  expect(Exit.isSuccess(Effect.runSyncExit(loadProfile(toml.replace("../.ssh/x", ".config/x"))))).toBe(true)
})

// AI-written.
test("a screen that still shows an answered dialog is not ready, even with the ready markers", async () => {
  const { reason, calls } = await runAsync({ screens: [TRUST, `${READY}\n${TRUST}`] })
  expect(reason).toBe("agent_not_ready")
  expect(prompts(calls)).toHaveLength(0)
})

const ClaudeState = Schema.fromJsonString(Schema.Struct({ projects: Schema.Record(Schema.String, Schema.Unknown) }))
const ClaudeSettings = Schema.fromJsonString(Schema.Struct({
  permissions: Schema.Struct({ additionalDirectories: Schema.Array(Schema.String) }),
}))

// AI-written.
test("the agent reaches the candidate and output without trusting either", () => {
  const home = profile.home_files
  const trusted = Object.keys(Schema.decodeUnknownSync(ClaudeState)(home[".claude.json"]).projects)
  const granted = Schema.decodeUnknownSync(ClaudeSettings)(home[".claude/settings.json"]).permissions.additionalDirectories
  expect(trusted).toEqual(["/workspace"])
  expect(granted).toEqual(["/candidate", "/output"])
  expect(profile.argv.filter((arg) => arg === "--add-dir" || arg.startsWith("/"))).toEqual([])
})
