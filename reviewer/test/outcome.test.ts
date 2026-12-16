import { expect, test } from "bun:test"
import { Exit, Schema } from "effect"
import { encodeResult, Outcome, Result, ReviewIdentity } from "../src/outcome.ts"
import { Repository, Sha } from "../src/schema.ts"

const decode = (schema: Schema.ConstraintDecoder<unknown>, input: unknown) =>
  Schema.decodeUnknownExit(schema, { onExcessProperty: "error" })(input)

const sha = "a".repeat(40)

// AI-written.
test("an infrastructure outcome carries no criteria", () => {
  expect(Exit.isFailure(decode(Outcome, { _tag: "infrastructure", reason: "timeout", detail: "", criteria: [] }))).toBe(true)
})

// AI-written.
test("an unknown infrastructure reason is rejected", () => {
  expect(Exit.isFailure(decode(Outcome, { _tag: "infrastructure", reason: "flaky", detail: "" }))).toBe(true)
})

const failed = { id: "summary_what", status: "fail", title: "The Summary restates the title", evidence: "It only says 'Add pagination'.", fix: "Say what pages now return." }
const passed = { id: "summary_what", status: "pass", evidence: "It says each page now holds 20 results." }

// AI-written.
test("a reviewed outcome accepts a pass, an n/a and a failure with title and fix", () => {
  const criteria = [passed, { ...passed, status: "n/a" }, failed]
  expect(Exit.isSuccess(decode(Outcome, { _tag: "reviewed", criteria }))).toBe(true)
})

const rejected: Record<string, object> = {
  "an unknown status": { ...passed, status: "maybe" },
  "the status na": { ...passed, status: "na" },
  "a failure without a title": (({ title: _, ...rest }) => rest)(failed),
  "a failure without a fix": (({ fix: _, ...rest }) => rest)(failed),
  "a failure with a blank fix": { ...failed, fix: " \n" },
  "a failure with a multiline title": { ...failed, title: "The Summary\nrestates the title" },
  "a pass with a fix": { ...passed, fix: "Nothing to fix." },
  "a pass without evidence": { ...passed, evidence: "" },
}

for (const [name, criterion] of Object.entries(rejected)) {
  // AI-written.
  test(`a reviewed outcome rejects ${name}`, () => {
    expect(Exit.isFailure(decode(Outcome, { _tag: "reviewed", criteria: [criterion] }))).toBe(true)
  })
}

// AI-written.
test("a reviewed result with a pass, an n/a and a failure survives the result round trip", () => {
  const result = {
    version: 1, review: null, requested_by: "carol", agent: null, herdr: null, model: "m", usage: "unknown", durations_ms: {},
    run: { repository: "owner/repo", pr: 1, trigger_comment_id: "1", trusted_sha: sha, run_id: "1", run_attempt: 1 },
    outcome: { _tag: "reviewed", criteria: [passed, failed, { id: "verification_media", status: "n/a", evidence: "No rendered page changed." }] },
  }
  const parsed = Schema.decodeUnknownSync(Result, { onExcessProperty: "error" })(result)
  expect(JSON.parse(encodeResult(parsed))).toEqual(result)
})

// AI-written.
test("a sha must be lowercase hex", () => {
  expect(Exit.isSuccess(decode(Sha, "ab".repeat(20)))).toBe(true)
  expect(Exit.isFailure(decode(Sha, "AB".repeat(20)))).toBe(true)
})

// AI-written.
test("a repository is owner and name", () => {
  expect(Exit.isSuccess(decode(Repository, "owner/repo"))).toBe(true)
  for (const repository of ["owner", "owner/repo/extra", "owner/ repo", "/repo"]) {
    expect(Exit.isFailure(decode(Repository, repository))).toBe(true)
  }
})

// AI-written.
test("a review identity rejects an abbreviated sha", () => {
  const identity = { trusted_sha: sha, base_sha: sha, merge_base: sha, head_sha: "abc1234", description_sha256: "0".repeat(64) }
  expect(Exit.isFailure(decode(ReviewIdentity, identity))).toBe(true)
  expect(Exit.isSuccess(decode(ReviewIdentity, { ...identity, head_sha: sha }))).toBe(true)
})
