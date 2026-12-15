import { afterAll, expect, test } from "bun:test"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { Effect } from "effect"
import { Result } from "../src/outcome.ts"
import { decodeStrict } from "../src/schema.ts"

const run = (...args: string[]) =>
  Bun.spawnSync(["bun", "src/cli.ts", ...args], { cwd: `${import.meta.dir}/..` })

// AI-written.
test("help lists every command", () => {
  const out = run("--help").stdout.toString()
  for (const command of ["review", "publish", "replay", "doctor", "relay"]) {
    expect(out).toContain(command)
  }
})

const writes: Array<{ method: string; path: string; body: string }> = []
let permission = "write"
const github = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  async fetch(request) {
    const { pathname } = new URL(request.url)
    const body = await request.text()
    const user = { login: "alice", type: "User" }
    const issue_url = "https://api.github.com/repos/owner/repo/issues/7"
    if (request.method !== "GET") {
      writes.push({ method: request.method, path: pathname, body })
      return Response.json({ id: 1001, body, user: { login: "github-actions[bot]", type: "Bot" }, issue_url }, { status: 201 })
    }
    if (pathname === "/repos/owner/repo/issues/comments/900") return Response.json({ id: 900, body: "/review", user, issue_url })
    if (pathname === "/repos/owner/repo/collaborators/alice/permission") return Response.json({ permission })
    if (pathname === "/repos/owner/repo/issues/7/comments") return Response.json([])
    return Response.json({ message: "Not Found" }, { status: 404 })
  },
})
afterAll(() => github.stop(true))

const publish = async (resultPath: string, criteriaPath = "test/fixtures/criteria.json") => {
  const child = Bun.spawn(
    ["bun", "test/commands.ts", "publish", "--repo", "owner/repo", "--pr", "7", "--trigger-comment", "900", "--trusted-sha", "1".repeat(40),
      "--run-id", "55", "--run-attempt", "1", "--result", resultPath, "--criteria", criteriaPath, "--run-url", "https://ci.example/run/55"],
    { cwd: `${import.meta.dir}/..`, env: { ...process.env, GITHUB_TOKEN: "test-token", GITHUB_API_URL: `http://127.0.0.1:${github.port}` }, stdout: "pipe", stderr: "pipe" },
  )
  const [stdout] = await Promise.all([new Response(child.stdout).text(), child.exited])
  return stdout
}

// AI-written.
test("publish without a result posts the failure note through the GitHub API", async () => {
  writes.length = 0
  permission = "write"
  const out = await publish("/nonexistent/result.json")
  expect(JSON.parse(out)).toMatchObject({ action: "created", kind: "failure" })
  expect(writes).toHaveLength(1)
  expect(writes[0]!.path).toBe("/repos/owner/repo/issues/7/comments")
  expect(JSON.parse(writes[0]!.body).body).toContain("https://ci.example/run/55")
})

// AI-written.
test("publish with unreadable criteria still posts the failure note", async () => {
  writes.length = 0
  permission = "write"
  const out = await publish("/nonexistent/result.json", "/nonexistent/criteria.json")
  expect(JSON.parse(out)).toEqual({ action: "created", kind: "failure", reason: "criteria unreadable" })
  expect(JSON.parse(writes[0]!.body).body).toContain("https://ci.example/run/55")
})

// AI-written.
test("publish for a reader writes nothing", async () => {
  writes.length = 0
  permission = "read"
  const out = await publish("/nonexistent/result.json")
  expect(JSON.parse(out)).toEqual({ action: "skipped", reason: "unauthorized" })
  expect(writes).toEqual([])
})

// AI-written.
test("review writes an unauthorized result without a checkout or a model", async () => {
  const dir = await mkdtemp(join(tmpdir(), "prq-cli-"))
  try {
    permission = "read"
    const config = join(dir, "config.toml")
    const out = join(dir, "result.json")
    await Bun.write(config, [
      'agent = "claude"', 'model = "fixture"', '[upstream]', 'url = "http://127.0.0.1:1"',
      '[budget]', 'requests = 1', 'request_bytes = 1000', 'response_bytes = 1000', 'in_flight = 1', 'deadline_seconds = 30',
    ].join("\n"))
    const child = Bun.spawn([
      "bun", "test/commands.ts", "review", "--repo", "owner/repo", "--pr", "7", "--trigger-comment", "900",
      "--trusted-sha", "1".repeat(40), "--run-id", "55", "--run-attempt", "1", "--out", out,
      "--repo-dir", join(dir, "missing"), "--work-dir", dir, "--config", config, "--criteria", "test/fixtures/criteria.json",
      "--profile", "profiles/claude.toml", "--image", "fixture", "--herdr", "missing", "--cliproxy-archive", "missing",
    ], {
      cwd: join(import.meta.dir, ".."), stdout: "pipe", stderr: "pipe",
      env: { PATH: process.env.PATH ?? "", GITHUB_TOKEN: "fixture", GITHUB_API_URL: "http://127.0.0.1:" + github.port },
    })
    expect(await child.exited).toBe(0)
    const result = Effect.runSync(decodeStrict(Result, "result")(await Bun.file(out).json()))
    expect(result.outcome).toMatchObject({ _tag: "infrastructure", reason: "unauthorized" })
    expect(result.review).toBeNull()
  } finally {
    await rm(dir, { force: true, recursive: true })
  }
})
