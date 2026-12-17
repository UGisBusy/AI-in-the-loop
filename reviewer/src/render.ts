import type { Criteria, Part, Point, Priority } from "./criteria.ts"
import type { CriterionResult, Failed } from "./outcome.ts"
import type { Sha } from "./schema.ts"

export const MARKER = "<!-- comb-review -->"
export const FAILED_START = "<!-- comb-failed -->"
export const FAILED_END = "<!-- /comb-failed -->"

/** Longest escaped `title`, `evidence`, `fix` or requester, in UTF-16 code units. */
export const FIELD_LIMIT = 1_000
/** Longest comment, including the truncation notice. GitHub's own limit is 65,536. */
export const COMMENT_LIMIT = 65_000
/** Room a review leaves for the failure notice that a later failed run puts on top. */
const FAILURE_ROOM = 1_000

export type ReviewComment = {
  readonly criteria: Criteria
  readonly results: ReadonlyArray<CriterionResult>
  readonly headSha: Sha
  readonly trustedSha: Sha
  readonly requestedBy: string
}

export type RenderReview = (comment: ReviewComment) => string

export type RenderFailure = (previousBody: string | undefined, runUrl: string) => string

// Untrusted text: the agent writes `title`, `evidence` and `fix` after reading the
// contributor's description and diff, so all three may carry Markdown, HTML,
// mentions or our own markers. Inline code is the only Markdown that survives.

const ELLIPSIS = "…"

/** Line breaks and other control characters become single spaces. */
const flatten = (text: string) => text.replace(/[\p{Cc}\u2028\u2029]+/gu, " ").trim()

/** `<!--` can't open a comment once a zero-width space splits it. */
const blockMarkers = (text: string) => text.replaceAll("<!--", "<!-\u200b-")

const ESCAPED: Readonly<Record<string, string>> = {
  "\\": "\\\\",
  "*": "\\*",
  "_": "\\_",
  "[": "\\[",
  "]": "\\]",
  "~": "\\~",
  "<": "&lt;",
  ">": "&gt;",
  "&": "&amp;",
}

const WORD = /[A-Za-z0-9_]/
const LOGIN = /[A-Za-z0-9]/

// GitHub links a bare URL by itself, and an escape inside one ends up in the link
// (`file\_name` points to `file%5C_name`), so a URL GitHub will link passes through
// as written. GitHub's link runs to the next space or `<` and shows its whole target,
// so `[x](y)` inside it is plain text. GitHub drops trailing punctuation from the link
// by itself. A domain with `_` gets no link, so `_` ends the domain here and what
// follows is escaped as usual.
const BARE_URL = /(?:https?:\/\/|www\.)[A-Za-z0-9][A-Za-z0-9.-]*(?::\d+)?(?:[/?#][^\s<`]*)?/y
/** GitHub links `http(s)://` unless a letter comes before it, and `www.` only after a space or `*_~(`. */
const URL_AFTER = { scheme: /^$|[^A-Za-z]/, www: /^$|[\s*_~(]/ }

/** The bare URL GitHub links at `at`, or "". */
const bareUrl = (text: string, at: number) => {
  BARE_URL.lastIndex = at
  const url = BARE_URL.exec(text)?.[0]
  if (url === undefined) return ""
  return (url.startsWith("www.") ? URL_AFTER.www : URL_AFTER.scheme).test(text[at - 1] ?? "") ? url : ""
}

const backtickRun = (text: string, from: number) => {
  let end = from
  while (text[end] === "`") end++
  return end - from
}

/** Where the code span opened by `length` backticks ends, or -1 if it never closes. */
const closingRun = (text: string, from: number, length: number) => {
  for (let i = text.indexOf("`", from); i !== -1; i = text.indexOf("`", i)) {
    const run = backtickRun(text, i)
    if (run === length) return i
    i += run
  }
  return -1
}

/** One flattened field as atomic pieces, so truncation never splits an escape or a code span. */
const inlinePieces = (text: string): string[] => {
  const pieces: string[] = []
  const chars = [...text]
  let offset = 0
  for (let i = 0; i < chars.length; ) {
    const char = chars[i] ?? ""
    if (char === "`") {
      const run = backtickRun(text, offset)
      const close = closingRun(text, offset + run, run)
      if (close !== -1) {
        const span = text.slice(offset, close + run)
        pieces.push(blockMarkers(span))
        i += [...span].length
        offset += span.length
      } else {
        pieces.push("\\`".repeat(run))
        i += run
        offset += run
      }
      continue
    }
    const url = bareUrl(text, offset)
    if (url !== "") {
      pieces.push(url)
      i += [...url].length
      offset += url.length
      continue
    }
    const before = text[offset - 1] ?? ""
    const after = text[offset + 1] ?? ""
    if (char === "@" && !WORD.test(before) && LOGIN.test(after)) pieces.push("@\u200b")
    else pieces.push(ESCAPED[char] ?? char)
    i++
    offset += char.length
  }
  // Block syntax only starts a line, and evidence starts the line of its blockquote.
  const lead = /^(?:[#+=-]|\d+[.)])/.exec(text)?.[0]
  if (lead !== undefined) {
    const at = lead.length - 1
    pieces[at] = `\\${pieces[at] ?? ""}`
  }
  return pieces
}

/** Joins pieces up to `limit`, ending with an ellipsis when some are left out. */
const fit = (pieces: ReadonlyArray<string>, limit: number) => {
  const whole = pieces.join("")
  if (whole.length <= limit) return whole
  let kept = ""
  for (const piece of pieces) {
    if (kept.length + piece.length + ELLIPSIS.length > limit) break
    kept += piece
  }
  return kept + ELLIPSIS
}

/** A field shown as Markdown: inline code survives, everything else is escaped. */
export const inline = (text: string) => fit(inlinePieces(flatten(text)), FIELD_LIMIT)

/** A field inside a code span or fenced block, where escapes would show: drop backticks instead. */
export const literal = (text: string) => fit([...blockMarkers(flatten(text).replaceAll("`", ""))], FIELD_LIMIT)

/** Text inside an HTML element, where Markdown is off but tags still count. */
const html = (text: string) =>
  flatten(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

// Layout, following the goldens in test/fixtures/expected/.

const PRIORITIES: ReadonlyArray<Priority> = ["fix_first", "before_merge", "polish"]

const BADGES: Readonly<Record<Priority, string>> = {
  fix_first: '<img src="https://img.shields.io/badge/P1-Fix_first-CF222E?style=flat-square" height="20" alt="P1 Fix first">',
  before_merge: '<img src="https://img.shields.io/badge/P2-Before_merge-BF8700?style=flat-square" height="20" alt="P2 Before merge">',
  polish: '<img src="https://img.shields.io/badge/P3-Polish-6E7781?style=flat-square" height="20" alt="P3 Polish">',
}

const STING = "⬢"
const POLISH = "⬡"
const icon = (priority: Priority) => (priority === "polish" ? POLISH : STING)

const TRUNCATED = "<sub>Comb left out part of this review to fit GitHub's comment size limit.</sub>"

type Finding = { readonly part: Part; readonly point: Point; readonly result: Failed }

type Layout = { readonly prompt: boolean; readonly checks: boolean; readonly findings: number }

/** A table cell from trusted criteria: one line, with pipes escaped. */
const cell = (text: string) => flatten(text).replaceAll("|", "\\|")

/** Checks the title as shown, so one cut at the limit ends in the ellipsis alone. */
const headline = (title: string) => {
  const shown = inline(title)
  return /[.!?…]$/.test(shown) ? shown : `${shown}.`
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

const render = (comment: ReviewComment, layout: Layout): string => {
  const byId = new Map(comment.results.map((result) => [result.id, result]))
  const rows = comment.criteria.parts.flatMap((part) =>
    part.points.map((point) => {
      const result = byId.get(point.id)
      if (result === undefined) throw new Error(`no result for point ${point.id}`)
      return { part, point, result }
    }),
  )
  const findings = PRIORITIES.flatMap((priority) =>
    rows.flatMap(({ part, point, result }): Finding[] =>
      result.status === "fail" && point.priority === priority ? [{ part, point, result }] : [],
    ),
  )
  const stings = findings.filter(({ point }) => point.priority !== "polish")
  const polish = findings.length - stings.length
  const apply = rows.filter(({ result }) => result.status !== "n/a").length

  const lines = [MARKER, "<h3>🐝 Comb review</h3>", ""]
  const first = stings[0]
  if (first) lines.push("> [!CAUTION]", `> **Changes requested.** ${headline(first.result.title)}`)
  else if (polish) lines.push("> [!NOTE]", `> **Ready for human review.** ${plural(polish, "polish suggestion", "polish suggestions")} below.`)
  else if (apply === 1) lines.push("> [!TIP]", "> **Ready for human review.** The 1 check that applies is met.")
  else lines.push("> [!TIP]", `> **Ready for human review.** All ${apply} checks that apply are met.`)
  lines.push(
    "",
    `<code>${STING} ${plural(stings.length, "sting", "stings")}</code>&nbsp; <code>${POLISH} ${polish} polish</code>&nbsp; <code>${apply} of ${plural(rows.length, "check", "checks")} ${apply === 1 ? "applies" : "apply"}</code>`,
    "",
  )

  const shown = findings.slice(0, layout.findings)
  for (const priority of PRIORITIES) {
    const group = shown.filter(({ point }) => point.priority === priority)
    if (group.length === 0) continue
    lines.push("<br/>", BADGES[priority], "")
    for (const { part, point, result } of group) {
      lines.push(
        `${icon(point.priority)} **${inline(result.title)}** &nbsp;<code>${html(part.title)}</code>`,
        `> ${inline(result.evidence)}`,
        ">",
        `> <kbd>Fix</kbd> ${inline(result.fix)}`,
        "",
      )
    }
  }

  if (layout.prompt && findings.length > 0) {
    lines.push("<details>", "<summary><b>Prompt for your coding agent</b></summary>", "<br/>", "", "```text", "Update this pull request. Fix these points:")
    for (const { result } of findings) lines.push(`- ${literal(result.title)}: ${literal(result.fix)}`)
    lines.push("```", "", "</details>", "")
  }

  if (layout.checks) {
    lines.push("<details>", "<summary><b>All checks</b></summary>", "<br/>", "", "| Section | Check | |", "|---|---|:-:|")
    for (const { part, point, result } of rows) {
      const mark = result.status === "pass" ? "met" : result.status === "n/a" ? "n/a" : icon(point.priority)
      lines.push(`| ${part.points[0] === point ? cell(part.title) : ""} | ${cell(point.label)} | ${mark} |`)
    }
    lines.push("", `<sub>${STING} sting, ${POLISH} polish</sub>`, "", "</details>", "")
  }

  if (!layout.prompt || !layout.checks || shown.length < findings.length) lines.push(TRUNCATED, "")
  lines.push(
    `<sub>Reviewed \`${comment.headSha.slice(0, 7)}\` with rules from \`${comment.trustedSha.slice(0, 7)}\` for \`${literal(comment.requestedBy) || "unknown"}\`. Comb only advises, a maintainer decides. Push a fix, then ask a maintainer for <code>/review</code>.</sub>`,
  )
  return `${lines.join("\n")}\n`
}

/**
 * Renders the review comment. Over the size limit it leaves out, in order, the agent
 * prompt, the checklist, then findings from the lowest priority up, and says so.
 */
export const renderReview: RenderReview = (comment) => {
  const limit = COMMENT_LIMIT - FAILURE_ROOM
  const all = Number.POSITIVE_INFINITY
  for (const layout of [
    { prompt: true, checks: true, findings: all },
    { prompt: false, checks: true, findings: all },
    { prompt: false, checks: false, findings: all },
  ]) {
    const body = render(comment, layout)
    if (body.length <= limit) return body
  }
  for (let findings = comment.results.length; findings >= 0; findings--) {
    const body = render(comment, { prompt: false, checks: false, findings })
    if (body.length <= limit) return body
  }
  return render(comment, { prompt: false, checks: false, findings: 0 })
}

const runLog = (runUrl: string) => {
  const url = URL.parse(runUrl)
  if (url === null || !["http:", "https:"].includes(url.protocol)) return "see the run log"
  return `see the [run log](${url.href.replaceAll("(", "%28").replaceAll(")", "%29")})`
}

const notice = (headline: string) => `${FAILED_START}\n> [!WARNING]\n> ${headline}\n${FAILED_END}\n`

/**
 * The review a body holds without its marker and failure notice, or "" if it holds none.
 * A comment edited in GitHub's web UI comes back with CRLF line endings.
 */
const previousReview = (stored: string) => {
  const body = stored.replaceAll("\r\n", "\n")
  if (!body.startsWith(`${MARKER}\n`)) return ""
  let rest = body.slice(MARKER.length + 1)
  if (rest.startsWith(`${FAILED_START}\n`)) {
    const end = rest.indexOf(`${FAILED_END}\n`)
    rest = end === -1 ? "" : rest.slice(end + FAILED_END.length + 1).replace(/^\n+/, "")
  }
  return rest.startsWith("<h3>") ? rest : ""
}

/**
 * Puts a failure notice on top of the previous review and keeps the review, so one
 * failed run doesn't hide the contributor's to-do list. A notice from an earlier
 * failure gives way to this run's. Without a previous review, the notice stands alone.
 */
export const renderFailure: RenderFailure = (previousBody, runUrl) => {
  const log = runLog(runUrl)
  const alone = `${MARKER}\n${notice(`**Comb could not review this pull request.** The run failed, ${log}.`)}`
  const review = previousReview(previousBody ?? "")
  if (review === "") return alone
  const body = `${MARKER}\n${notice(`**This review is out of date.** The latest run failed, ${log}.`)}\n${review}`
  return body.length <= COMMENT_LIMIT ? body : alone
}
