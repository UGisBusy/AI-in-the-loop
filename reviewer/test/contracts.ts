import type { Effect } from "effect"
import type { BuildRequest, PullRequestFacts } from "../src/context.ts"
import type { Dispatch, Handlers, LoadCriteria } from "../src/criteria.ts"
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
    collect: Collect
    validate: ValidateReport
    render: RenderReview
    failure: RenderFailure
  },
) {
  const { scripted, judged } = api.split(comment.criteria, handlers, facts.description)
  const request = api.build(facts, judged, scripted)
  const read: Effect.Effect<Report, ReportRejected> = api.collect(request.report_path, request)
  return {
    read,
    loaded: api.load("{}"),
    validated: api.validate("{}", request),
    failed: api.failure(api.render(comment), "https://example.com/run"),
  }
}
