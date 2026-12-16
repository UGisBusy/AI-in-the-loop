import { CriterionResult } from "../src/outcome.ts"
import { afterAll, expect, test } from "bun:test"
import { link, mkdtemp, rm, symlink, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { Effect, Schema } from "effect"
import { ReviewRequest } from "../src/context.ts"
import { collect, Report } from "../src/report.ts"
import baselineCriteria from "./fixtures/criteria.json"
import sampleReport from "./fixtures/sample_report.json"

const head = "4".repeat(40)
const judged = new Set(["problem_stated", "problem_impact", "summary_what"])
const judge = baselineCriteria.parts
  .map((part) => ({ ...part, points: part.points.filter((point) => judged.has(point.id)) }))
  .filter((part) => part.points.length > 0)
const request = Schema.decodeUnknownSync(ReviewRequest, { onExcessProperty: "error" })({
  version: 1, repository: "owner/repo", pr: 1,
  review: { head_sha: head, trusted_sha: head, base_sha: head, merge_base: head, description_sha256: "a".repeat(64) },
  title: "", description: "", commits: [], linked_issues: [], diff_path: "/output/diff.patch", omitted: [], judge,
  scripted: [{ id: "summary_filled", status: "pass", evidence: "The `## Summary` section has content." }],
  candidate_path: "/candidate", report_path: "/output/report.json",
})
const criteria = Schema.decodeUnknownSync(Schema.Array(CriterionResult), { onExcessProperty: "error" })(
  sampleReport.criteria.filter((c) => judged.has(c.id)),
)
const good = JSON.stringify({ version: 1, head_sha: head, criteria })

const dir = await mkdtemp(join(tmpdir(), "prq-report-"))
afterAll(() => rm(dir, { recursive: true, force: true }))
let n = 0
const file = async (content: string | Uint8Array) => {
  const path = join(dir, `report-${n++}.json`)
  await writeFile(path, content)
  return path
}

const rejected = (path: string) => Effect.runPromise(collect(path, request).pipe(
  Effect.match({ onFailure: (failure) => failure.reason, onSuccess: () => "ok" }),
))

// AI-written.
test("a valid report is accepted", async () => {
  const path = await file(good.padEnd(1_000_000 - (Buffer.byteLength(good) - good.length)))
  expect((await Effect.runPromise(collect(path, request))).criteria).toEqual(criteria)
})

// AI-written.
test("a missing report", async () => {
  expect(await rejected(join(dir, "absent.json"))).toBe("report_missing")
})

const posixOnly = test.skipIf(process.platform === "win32")

// AI-written.
posixOnly("a symlink is not followed", async () => {
  const target = await file(good)
  await symlink(target, join(dir, "link.json"))
  expect(await rejected(join(dir, "link.json"))).toBe("report_invalid")
})

// AI-written.
test("a hard link to another file is refused", async () => {
  const target = await file(good)
  await link(target, join(dir, "hard.json"))
  expect(await rejected(join(dir, "hard.json"))).toBe("report_invalid")
})

// AI-written.
posixOnly("a FIFO does not block the read", async () => {
  const fifo = join(dir, "fifo.json")
  Bun.spawnSync(["mkfifo", fifo])
  expect(await rejected(fifo)).toBe("report_invalid")
})

// AI-written.
test("an oversized report", async () => {
  expect(await rejected(await file(good + " ".repeat(1_000_000)))).toBe("report_invalid")
})

const invalidCases: Record<string, string> = {
  "prose around the JSON": `Here is my review:\n${good}`,
  "a code fence": "```json\n" + good + "\n```",
  "two concatenated documents": good + good,
  "a duplicate key": good.replace('"version":1', '"version":1,"version":1'),
  "an escaped duplicate key": good.replace('"version":1', '"version":2,"vers\\u0069on":1'),
  "a scripted answer": JSON.stringify({ version: 1, head_sha: head, criteria: [...criteria, ...request.scripted] }),
  "a combined ID": JSON.stringify({ version: 1, head_sha: head, criteria: [{ ...criteria[0], id: [...judged].sort().join("\n") }] }),
  "an unknown field": JSON.stringify({ version: 1, head_sha: head, criteria, verdict: "pass" }),
  "a different head": JSON.stringify({ version: 1, head_sha: "5".repeat(40), criteria }),
  "a missing criterion": JSON.stringify({ version: 1, head_sha: head, criteria: criteria.slice(1) }),
  "an extra criterion": JSON.stringify({ version: 1, head_sha: head, criteria: sampleReport.criteria }),
  "a repeated criterion": JSON.stringify({ version: 1, head_sha: head, criteria: [...criteria, criteria[0]] }),
  "n/a on a point without na_if": JSON.stringify({ version: 1, head_sha: head, criteria: criteria.map((c) => c.id === "problem_stated" ? { id: c.id, status: "n/a", evidence: "Not applicable." } : c) }),
}

// AI-written.
test("n/a on a point with na_if is accepted", async () => {
  const answers = criteria.map((c) => c.id === "problem_impact" ? { id: c.id, status: "n/a" as const, evidence: "Not applicable." } : c)
  const path = await file(JSON.stringify({ version: 1, head_sha: head, criteria: answers }))
  expect((await Effect.runPromise(collect(path, request))).criteria).toEqual(answers)
})

for (const [name, content] of Object.entries(invalidCases)) {
  // AI-written.
  test(`${name} is invalid`, async () => {
    expect(await rejected(await file(content))).toBe("report_invalid")
  })
}

// AI-written.
test("a duplicate key inside a criterion is invalid", async () => {
  const raw = good.replace('"evidence":"', '"evidence":"Repeated.","evidence":"')
  expect(raw).not.toBe(good)
  expect(Schema.decodeUnknownSync(Report, { onExcessProperty: "error" })(JSON.parse(raw)).criteria).toHaveLength(criteria.length)
  expect(await rejected(await file(raw))).toBe("report_invalid")
})


// AI-written.
test("invalid UTF-8 inside evidence is rejected", async () => {
  const bytes = Buffer.from(good)
  bytes[bytes.indexOf('"evidence":"') + '"evidence":"'.length] = 0xff
  expect(await rejected(await file(bytes))).toBe("report_invalid")
})
