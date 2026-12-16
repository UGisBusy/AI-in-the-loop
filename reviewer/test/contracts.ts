import type { Effect } from "effect"
import type { BuildRequest, DescriptionDigest, EncodeRequest, PullRequestFacts, ReviewRequest } from "../src/context.ts"
import type { Dispatch, Handler, Handlers, LoadCriteria } from "../src/criteria.ts"
import type { CriterionResult } from "../src/outcome.ts"
import type { ReviewComment, RenderFailure, RenderReview } from "../src/render.ts"
import type { Collect, Report, ReportRejected, ValidateReport } from "../src/report.ts"

export function downstream(
  facts: PullRequestFacts,
  comment: ReviewComment,
  handlers: Handlers,
  api: {
    load: LoadCriteria
    split: Dispatch
    build: BuildRequest
    digest: DescriptionDigest
    encode: EncodeRequest
    collect: Collect
    validate: ValidateReport
    render: RenderReview
    failure: RenderFailure
  },
) {
  const { scripted, judged } = api.split(comment.criteria, handlers, facts.description)
  const request = api.build(facts, judged, scripted)
  const read: Effect.Effect<Report, ReportRejected> = api.collect(request.report_path, request)
  const encoded: string = api.encode(request)
  const digest: string = api.digest(facts.description)
  const diff: string = facts.diff
  const diffPath: "/output/diff.patch" = request.diff_path
  return {
    encoded,
    digest,
    diff,
    diffPath,
    read,
    loaded: api.load("{}"),
    validated: api.validate("{}", request),
    failed: api.failure(api.render(comment), "https://example.com/run"),
  }
}

export const attach = (id: string, handler: Handler, description: string): ReadonlyArray<CriterionResult> => [
  { id, ...handler(description) },
  { ...handler(description), id },
]

type Holds<T extends true> = T

export type RequestLeavesOutTheDiff = Holds<"diff" extends keyof ReviewRequest ? false : true>

export type FailureNeedsTitle = Holds<
  { readonly status: "fail"; readonly evidence: string; readonly fix: string } extends ReturnType<Handler> ? false : true
>

export type FailureNeedsFix = Holds<
  { readonly status: "fail"; readonly title: string; readonly evidence: string } extends ReturnType<Handler> ? false : true
>
