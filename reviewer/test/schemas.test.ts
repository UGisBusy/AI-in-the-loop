import { expect, test } from "bun:test"
import { Effect, Exit, Schema } from "effect"
import { Criteria } from "../src/criteria.ts"
import { PROMPT } from "../src/prompt.ts"
import { ReviewRequest } from "../src/context.ts"
import { encodeResult, Result } from "../src/outcome.ts"
import { loadProfile, Profile } from "../src/profile.ts"
import { Report } from "../src/report.ts"
import { decodeStrict } from "../src/schema.ts"
import baselineCriteria from "./fixtures/criteria.json"
import sampleReport from "./fixtures/sample_report.json"
import templateCriteria from "../templates/criteria.json"

const decode = (schema: Schema.ConstraintDecoder<unknown>, input: unknown) =>
  Schema.decodeUnknownExit(schema, { onExcessProperty: "error" })(input)

const sha = (c: string) => c.repeat(40)
const identity = { trusted_sha: sha("1"), base_sha: sha("2"), merge_base: sha("3"), head_sha: sha("4"), description_sha256: "0".repeat(64) }

// AI-written.
test("the baseline criteria file decodes unchanged", () => {
  expect(Exit.isSuccess(decode(Criteria, baselineCriteria))).toBe(true)
})

// AI-written.
test("a point needs one known priority and no check type", () => {
  const [part, ...rest] = Schema.decodeUnknownSync(Criteria)(baselineCriteria).parts
  const withPoint = (point: object) => ({ parts: [{ ...part, points: [point] }, ...rest] })
  const { priority: _, ...unprioritized } = part.points[0]
  expect(Exit.isSuccess(decode(Criteria, withPoint(part.points[0])))).toBe(true)
  expect(Exit.isFailure(decode(Criteria, withPoint(unprioritized)))).toBe(true)
  expect(Exit.isFailure(decode(Criteria, withPoint({ ...part.points[0], priority: "urgent" })))).toBe(true)
  expect(Exit.isFailure(decode(Criteria, withPoint({ ...part.points[0], check: "llm" })))).toBe(true)
})

// AI-written.
test("a point may carry a non-blank fix hint, and the agent prompt tells the agent to follow it", () => {
  const [part, ...rest] = Schema.decodeUnknownSync(Criteria)(baselineCriteria).parts
  const withPoint = (point: object) => ({ parts: [{ ...part, points: [point] }, ...rest] })
  expect(Exit.isSuccess(decode(Criteria, withPoint({ ...part.points[0], fix_hint: "Say where to look." })))).toBe(true)
  expect(Exit.isFailure(decode(Criteria, withPoint({ ...part.points[0], fix_hint: " " })))).toBe(true)
  expect(PROMPT).toContain('"fix_hint"')
})

// AI-written.
test("the template's verification and issue-link fixes send the contributor to run a check or find the issue", () => {
  const template = Schema.decodeUnknownSync(Criteria, { onExcessProperty: "error" })(templateCriteria)
  const hint = (id: string) => template.parts.flatMap((part) => part.points).find((point) => point.id === id)?.fix_hint
  expect(hint("verification_how")).toContain("run the check first")
  expect(hint("problem_issue_link")).toContain("Issues tab")
})

const SCRIPTED = new Set(["summary_filled", "verification_filled", "prompt_filled"])

// AI-written.
test("the shipped criteria template decodes and gives every judged point a failure condition", () => {
  const template = Schema.decodeUnknownSync(Criteria, { onExcessProperty: "error" })(templateCriteria)
  const judged = template.parts.flatMap((part) => part.points).filter((point) => !SCRIPTED.has(point.id))
  expect(judged.length).toBeGreaterThan(0)
  expect(judged.filter((point) => !point.fail_if?.length).map((point) => point.id)).toEqual([])
})

// AI-written.
test("a point id used twice is rejected with that id", () => {
  const parts = Schema.decodeUnknownSync(Criteria)(baselineCriteria).parts
  const repeated = { parts: [...parts, { id: "again", title: "Again", points: [parts[0].points[0]] }] }
  const error = Effect.runSync(Effect.flip(decodeStrict(Criteria, "criteria")(repeated)))
  expect(error.message).toContain(`point id ${parts[0].points[0].id} appears more than once`)
})

// AI-written.
test("a part without points is rejected", () => {
  expect(Exit.isFailure(decode(Criteria, { parts: [{ id: "empty", title: "Empty", points: [] }] }))).toBe(true)
})

// AI-written.
test("the baseline sample results decode as an agent report", () => {
  expect(Exit.isSuccess(decode(Report, { version: 1, head_sha: sha("4"), criteria: sampleReport.criteria }))).toBe(true)
})

// AI-written.
test("an agent report with an extra field is rejected", () => {
  expect(Exit.isFailure(decode(Report, { version: 1, head_sha: sha("4"), criteria: [], verdict: "pass" }))).toBe(true)
})

const request = {
  version: 1,
  repository: "stickerdaniel/linkedin-mcp-server",
  pr: 1415,
  review: identity,
  title: "docs: shorten a row",
  description: "## Summary\n\nShorter row.",
  commits: [{ sha: sha("4"), message: "docs: shorten a row" }],
  linked_issues: [],
  diff_path: "/output/diff.patch",
  omitted: [{ path: "vendor/lib", kind: "gitlink" }],
  judge: baselineCriteria.parts,
  scripted: [],
  candidate_path: "/candidate",
  report_path: "/output/report.json",
}

// AI-written.
test("a review request decodes", () => {
  expect(Exit.isSuccess(decode(ReviewRequest, request))).toBe(true)
})

// AI-written.
test("a review request cannot move the report or the diff out of /output", () => {
  expect(Exit.isFailure(decode(ReviewRequest, { ...request, report_path: "/workspace/report.json" }))).toBe(true)
  expect(Exit.isFailure(decode(ReviewRequest, { ...request, diff_path: "/candidate/diff.patch" }))).toBe(true)
})

const run = { repository: "stickerdaniel/linkedin-mcp-server", pr: 1415, trigger_comment_id: "1", trusted_sha: sha("1"), run_id: "7", run_attempt: 1 }

// AI-written.
test("an early infrastructure result needs no review identity or agent", () => {
  const result = {
    version: 1, run, review: null, requested_by: "stickerdaniel", agent: null, herdr: null, model: "claude-review",
    usage: "unknown", durations_ms: { authorize: 12 }, outcome: { _tag: "infrastructure", reason: "runtime_unavailable", detail: "runsc missing" },
  }
  const parsed = Schema.decodeUnknownSync(Result, { onExcessProperty: "error" })(result)
  expect(JSON.parse(encodeResult(parsed))).toEqual(result)
  expect(Exit.isFailure(decode(Result, { ...result, usage: { input_tokens: 0 } }))).toBe(true)
})

// AI-written.
test("a profile route must be an API path", () => {
  const profile = {
    kind: "claude", versions: ">=2.1 <3", argv: ["claude"], env: {}, home_files: {},
    routes: ["/v1/messages"], limits: { memory_mb: 1024, pids: 128, tmpfs_mb: 256, cpus: 2, nofile: 1024 },
    dialogs: [{ contains: "trust this folder", keys: ["Enter"] }], ready: ["? for shortcuts"], ready_timeout_ms: 30000,
  }
  expect(Exit.isSuccess(decode(Profile, profile))).toBe(true)
  expect(Exit.isFailure(decode(Profile, { ...profile, routes: ["/admin"] }))).toBe(true)
})

const profileToml = `
kind = "claude"
versions = "2.1.341"
argv = ["--model", "{model}"]
routes = ["/v1/messages"]
ready = ["❯"]
ready_timeout_ms = 5000
dialogs = []
env = {}
limits = { memory_mb = 1024, pids = 128, tmpfs_mb = 256, cpus = 2, nofile = 1024 }
[home_files]
".claude/settings.json" = "{}"
`

// AI-written.
test("profile files stay inside the private home", () => {
  expect(Effect.runSync(loadProfile(profileToml)).home_files[".claude/settings.json"]).toEqual("{}")
  for (const path of ["/root/settings", "../settings", "a/../../settings", "a/..", ""]) {
    expect(Exit.isFailure(Effect.runSyncExit(loadProfile(profileToml.replace(".claude/settings.json", path))))).toBe(true)
  }
})
