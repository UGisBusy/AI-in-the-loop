import { Effect, Schema } from "effect"
import { type BuildRequest, type PullRequestFacts, ReviewRequest } from "./context.ts"
import { type Criteria, type Dispatch, type Handlers } from "./criteria.ts"
import { type CriterionResult, type Outcome, type Result, ReviewIdentity } from "./outcome.ts"
import type { Report } from "./report.ts"
import { validateReport } from "./report.ts"
import { DecodeError, decodeStrict } from "./schema.ts"

const { version, repository, pr, title, description, commits, linked_issues, omitted } = ReviewRequest.fields
const { trusted_sha, base_sha, merge_base, head_sha } = ReviewIdentity.fields

export const FrozenContext = Schema.Struct({
  version,
  repository,
  pr,
  review: Schema.Struct({ trusted_sha, base_sha, merge_base, head_sha }),
  title,
  description,
  commits,
  linked_issues,
  diff: Schema.String,
  omitted,
})
export type FrozenContext = typeof FrozenContext.Type

export const freeze = (facts: PullRequestFacts): FrozenContext => ({ version: 1, ...facts })

export type Preparation = { readonly dispatch: Dispatch; readonly buildRequest: BuildRequest }

export const prepare = (criteria: Criteria, handlers: Handlers, facts: PullRequestFacts, { dispatch, buildRequest }: Preparation) => {
  const { scripted, judged } = dispatch(criteria, handlers, facts.description)
  return buildRequest(facts, judged, scripted)
}

export const merge = (criteria: Criteria, request: ReviewRequest, report: Report): ReadonlyArray<CriterionResult> => {
  const found = new Map([...request.scripted, ...report.criteria].map((result) => [result.id, result]))
  return criteria.parts.flatMap((part) => part.points.map((point) => found.get(point.id)!))
}

const decodeContext = decodeStrict(FrozenContext, "context")

export const loadContext = (json: string) =>
  Effect.try({
    try: (): unknown => JSON.parse(json),
    catch: (error) => new DecodeError({ what: "context", message: error instanceof Error ? error.message : String(error) }),
  }).pipe(Effect.flatMap(decodeContext))

export const replay = (criteria: Criteria, handlers: Handlers, context: FrozenContext, judgeOutput: string, dependencies: Preparation) =>
  Effect.gen(function* () {
    const { version: _, ...facts } = context
    const request = prepare(criteria, handlers, facts, dependencies)
    const report = yield* Effect.result(validateReport(judgeOutput, request))
    const outcome: Outcome =
      report._tag === "Success"
        ? { _tag: "reviewed", criteria: merge(criteria, request, report.success) }
        : { _tag: "infrastructure", reason: "report_invalid", detail: report.failure.detail }
    return {
      version: 1,
      run: {
        repository: request.repository,
        pr: request.pr,
        trigger_comment_id: "replay",
        trusted_sha: request.review.trusted_sha,
        run_id: "replay",
        run_attempt: 1,
      },
      review: request.review,
      outcome,
      requested_by: "replay",
      agent: null,
      herdr: null,
      model: "replay",
      usage: "unknown",
      durations_ms: {},
    } satisfies Result
  })
