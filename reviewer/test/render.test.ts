import { expect, test } from "bun:test"
import { Schema } from "effect"
import { Criteria } from "../src/criteria.ts"
import { CriterionResult } from "../src/outcome.ts"
import { COMMENT_LIMIT, FAILED_END, FAILED_START, FIELD_LIMIT, MARKER, type ReviewComment, renderFailure, renderReview } from "../src/render.ts"
import { Sha } from "../src/schema.ts"
import criteriaJson from "./fixtures/criteria.json"
import sampleReport from "./fixtures/sample_report.json"
import cleanReport from "./fixtures/sample_report_clean.json"
import readyReport from "./fixtures/sample_report_ready.json"

const criteria = Schema.decodeUnknownSync(Criteria, { onExcessProperty: "error" })(criteriaJson)
const decodeResults = Schema.decodeUnknownSync(Schema.Array(CriterionResult), { onExcessProperty: "error" })
const golden = (name: string) => Bun.file(`${import.meta.dir}/fixtures/expected/${name}`).text()
const runUrl = "https://example.invalid/run/1"

const comment = (results: ReadonlyArray<CriterionResult>, overrides: Partial<ReviewComment> = {}): ReviewComment => ({
  criteria,
  results,
  headSha: Schema.decodeSync(Sha)("0".repeat(40)),
  trustedSha: Schema.decodeSync(Sha)("1".repeat(40)),
  requestedBy: "unknown",
  ...overrides,
})

const sample = decodeResults(sampleReport.criteria)

/** The sample results with the first P1 finding, summary_matches_diff, replaced. */
const failing = (evidence: string, extra: { title?: string; fix?: string } = {}): CriterionResult[] =>
  sample.map((r) =>
    r.id === "summary_matches_diff" ? { id: r.id, status: "fail", title: extra.title ?? "Title", evidence, fix: extra.fix ?? "Fix it." } : r,
  )

/** The first evidence line, which belongs to the first P1 finding. */
const evidenceLine = (body: string) => body.split("\n").find((line) => line.startsWith("> ") && !line.startsWith("> **") && !line.startsWith("> [!")) ?? ""

for (const [report, name] of [
  [sampleReport, "review.md"],
  [readyReport, "review-ready.md"],
  [cleanReport, "review-clean.md"],
] as const) {
  // AI-written.
  test(`${name} renders byte for byte`, async () => {
    expect(renderReview(comment(decodeResults(report.criteria)))).toBe(await golden(name))
  })
}

// AI-written.
test("a failed run keeps the previous review under a notice", async () => {
  expect(renderFailure(await golden("review.md"), runUrl)).toBe(await golden("review-failed.md"))
})

// AI-written.
test("a failed first run has only the notice", async () => {
  expect(renderFailure(undefined, runUrl)).toBe(await golden("review-failed-first.md"))
})

// AI-written.
test("after two failures the original review stays with only the newest run URL", async () => {
  const twice = renderFailure(await golden("review-failed.md"), "https://example.invalid/run/2")
  expect(twice).toBe((await golden("review-failed.md")).replace("run/1", "run/2"))
  expect(twice.split(FAILED_START)).toHaveLength(2)
})

// AI-written.
test("a second failure without any review keeps the stand-alone notice", async () => {
  const twice = renderFailure(await golden("review-failed-first.md"), "https://example.invalid/run/2")
  expect(twice).toBe((await golden("review-failed-first.md")).replace("run/1", "run/2"))
})

// AI-written.
test("a body without the marker is not treated as a review", () => {
  expect(renderFailure("<h3>🐝 Comb review</h3>\n", runUrl)).toBe(renderFailure(undefined, runUrl))
})

// AI-written.
test("a review edited in the web UI, with CRLF line endings, is still kept", async () => {
  const edited = (await golden("review.md")).replaceAll("\n", "\r\n")
  expect(renderFailure(edited, runUrl)).toBe(await golden("review-failed.md"))
})

// AI-written.
test("a run URL that is not http stays out of the link", () => {
  expect(renderFailure(undefined, "javascript:alert(1)")).toContain("The run failed, see the run log.")
  expect(renderFailure(undefined, "https://example.invalid/run/(1)")).toContain("(https://example.invalid/run/%281%29)")
})

// AI-written.
test("without a P1 finding the headline names the first P2 sting", () => {
  const p2 = sample.map((r) => (r.id === "summary_matches_diff" || r.id === "prompt_matches" ? { id: r.id, status: "pass" as const, evidence: "Matches." } : r))
  const body = renderReview(comment(p2))
  expect(body).toContain("> [!CAUTION]\n> **Changes requested.** There is no Verification section.\n")
  expect(body).not.toContain("P1-Fix_first")
})

// AI-written.
test("a headline title that ends in a question mark gets no extra period", () => {
  expect(renderReview(comment(failing("E.", { title: "Does the Summary match?" })))).toContain("**Changes requested.** Does the Summary match?\n")
})

// AI-written.
test("a headline title cut at the limit ends in the ellipsis, without a period", () => {
  const body = renderReview(comment(failing("E.", { title: "x".repeat(2 * FIELD_LIMIT) })))
  expect(body).toMatch(/^> \*\*Changes requested\.\*\* x+…$/m)
})

/** Every answer passes, except the given ones. */
const only = (changes: Readonly<Record<string, CriterionResult>>) =>
  decodeResults(cleanReport.criteria).map((r) => changes[r.id] ?? r)

// AI-written.
test("a count of one reads as singular", () => {
  const sting = renderReview(comment(only({ summary_filled: { id: "summary_filled", status: "fail", title: "T", evidence: "E.", fix: "F." } })))
  expect(sting).toContain("<code>⬢ 1 sting</code>")
  const polish = renderReview(comment(only({ problem_impact: { id: "problem_impact", status: "fail", title: "T", evidence: "E.", fix: "F." } })))
  expect(polish).toContain("> **Ready for human review.** 1 polish suggestion below.\n")
  const na = Object.fromEntries(criteria.parts.flatMap((part) => part.points.slice(part.id === "problem" ? 1 : 0)).map((point) => [point.id, { id: point.id, status: "n/a" as const, evidence: "N/A." }]))
  const one = renderReview(comment(only(na)))
  expect(one).toContain("> **Ready for human review.** The 1 check that applies is met.\n")
  expect(one).toContain("<code>1 of 12 checks applies</code>")
})

// AI-written.
test("a check label with a line break stays on one table row", () => {
  const multiline = Schema.decodeUnknownSync(Criteria)({
    parts: criteria.parts.map((part) => ({
      ...part,
      points: part.points.map((point) => (point.id === "problem_stated" ? { ...point, label: "States what is missing\nand why it matters" } : point)),
    })),
  })
  expect(renderReview(comment(sample, { criteria: multiline }))).toContain("| Problem | States what is missing and why it matters |")
})

// AI-written.
test("a missing answer is an error, not a silent pass", () => {
  expect(() => renderReview(comment(sample.slice(1)))).toThrow("no result for point problem_stated")
})

// AI-written.
test("inline code survives and other Markdown, HTML and mentions are escaped", () => {
  const evidence = "Uses `a*b` and [link](https://evil.example) ![img](x) <b>bold</b> **strong** _em_ ~~gone~~ @octocat a@b.com"
  const line = evidenceLine(renderReview(comment(failing(evidence))))
  expect(line).toBe(
    "> Uses `a*b` and \\[link\\](https://evil.example) !\\[img\\](x) &lt;b&gt;bold&lt;/b&gt; \\*\\*strong\\*\\* \\_em\\_ \\~\\~gone\\~\\~ @\u200boctocat a@b.com",
  )
})

// AI-written.
test("a heading, list or number at the start of evidence stays text", () => {
  for (const [evidence, shown] of [
    ["# Heading", "> \\# Heading"],
    ["- item", "> \\- item"],
    ["12. step", "> 12\\. step"],
  ]) {
    expect(evidenceLine(renderReview(comment(failing(evidence ?? ""))))).toBe(shown ?? "")
  }
})

// AI-written.
test("injected markers are blocked, also inside inline code", () => {
  const evidence = `${FAILED_START} \`${FAILED_END}\` ${MARKER}`
  const body = renderReview(comment(failing(evidence, { title: `\`${MARKER}\``, fix: FAILED_END })))
  expect(body.split(MARKER)).toHaveLength(2)
  expect(body.startsWith(`${MARKER}\n`)).toBe(true)
  expect(body).not.toContain(FAILED_START)
  expect(body).not.toContain(FAILED_END)
  expect(renderFailure(body, runUrl).split(FAILED_START)).toHaveLength(2)
})

// AI-written.
test("line breaks in all three fields become spaces, so the blockquote holds", () => {
  const body = renderReview(comment(failing("first\nsecond\r\n\tthird", { title: "Two\nlines", fix: "Do\u2028this" })))
  expect(body).toContain("⬢ **Two lines** &nbsp;<code>Summary</code>\n> first second third\n>\n> <kbd>Fix</kbd> Do this\n")
})

// AI-written.
test("a bare URL GitHub links passes through unescaped", () => {
  for (const [evidence, shown] of [
    ["See https://example.invalid/file_name?x=1&y=2.", "> See https://example.invalid/file_name?x=1&y=2."],
    ["(www.example.invalid/a_b) and _https://example.invalid/x_", "> (www.example.invalid/a_b) and \\_https://example.invalid/x_"],
    ["See https://example.invalid/p_(q)_r)", "> See https://example.invalid/p_(q)_r)"],
    ["Mail https://example.invalid/@octocat now", "> Mail https://example.invalid/@octocat now"],
  ]) {
    expect(evidenceLine(renderReview(comment(failing(evidence ?? ""))))).toBe(shown ?? "")
  }
})

// AI-written.
test("text GitHub won't link as a URL stays escaped", () => {
  for (const [evidence, shown] of [
    ["xhttps://example.invalid/a_b", "> xhttps://example.invalid/a\\_b"],
    ["-www.example.invalid/*y*", "> \\-www.example.invalid/\\*y\\*"],
    ["[x](https://evil.invalid)", "> \\[x\\](https://evil.invalid)"],
    ["https://[x](https://evil.invalid)", "> https://\\[x\\](https://evil.invalid)"],
    ["https://a_b.invalid/[x](https://evil.invalid)", "> https://a\\_b.invalid/\\[x\\](https://evil.invalid)"],
  ]) {
    expect(evidenceLine(renderReview(comment(failing(evidence ?? ""))))).toBe(shown ?? "")
  }
})

// AI-written.
test("an unclosed backtick is escaped instead of opening a code span", () => {
  expect(evidenceLine(renderReview(comment(failing("a ` b"))))).toBe("> a \\` b")
})

// AI-written.
test("the agent prompt drops backticks, so a fence in a fix can't close the block", () => {
  const body = renderReview(comment(failing("E.", { fix: "Run ```rm -rf /``` now" })))
  expect(body).toContain("- Title: Run rm -rf / now\n")
  expect(body.match(/^```/gm)).toHaveLength(2)
})

// AI-written.
test("a long field is cut at the limit without splitting an escape", () => {
  const line = evidenceLine(renderReview(comment(failing("*".repeat(3 * FIELD_LIMIT)))))
  const field = line.slice(2)
  expect(field.length).toBeLessThanOrEqual(FIELD_LIMIT)
  expect(field.endsWith("\\*…")).toBe(true)
})

// AI-written.
test("a long field never cuts inline code in half", () => {
  const field = evidenceLine(renderReview(comment(failing(`${"x".repeat(FIELD_LIMIT - 10)} \`${"y".repeat(40)}\``)))).slice(2)
  expect(field).toBe(`${"x".repeat(FIELD_LIMIT - 10)} …`)
})

// AI-written.
test("the requester can't break out of its code span", () => {
  expect(renderReview(comment(sample, { requestedBy: "a`b <!-- x" }))).toContain("for `ab <!-\u200b- x`.")
})

// AI-written.
test("an oversized review drops sections, says so and leaves room for a failure notice", () => {
  const long = "w".repeat(FIELD_LIMIT)
  const parts = Array.from({ length: 8 }, (_, p) => ({
    id: `part_${p}`,
    title: `Part ${p}`,
    points: Array.from({ length: 8 }, (_, i) => ({
      id: `p${p}_${i}`,
      label: `Point ${i}`,
      question: "Q?",
      priority: p === 7 ? ("fix_first" as const) : p === 0 ? ("polish" as const) : ("before_merge" as const),
    })),
  }))
  const big = Schema.decodeUnknownSync(Criteria)({ parts })
  const results = parts.flatMap((part) => part.points.map((point) => ({ id: point.id, status: "fail" as const, title: long, evidence: long, fix: long })))
  const body = renderReview(comment(results, { criteria: big }))
  expect(body.length).toBeLessThanOrEqual(COMMENT_LIMIT - 1_000)
  expect(body).toContain("Comb left out part of this review to fit GitHub's comment size limit.")
  expect(body).not.toContain("Prompt for your coding agent")
  // P1 points come last in the criteria, so keeping the first findings means keeping them.
  expect(body).toContain('alt="P1 Fix first"')
  expect(body).not.toContain('alt="P3 Polish"')
  expect(body.endsWith("</sub>\n")).toBe(true)
  expect(renderFailure(body, runUrl).length).toBeLessThanOrEqual(COMMENT_LIMIT)
})
