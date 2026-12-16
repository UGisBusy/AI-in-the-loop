import type { Criteria } from "./criteria.ts"
import type { CriterionResult } from "./outcome.ts"
import type { Sha } from "./schema.ts"

export const MARKER = "<!-- comb-review -->"
export const FAILED_START = "<!-- comb-failed -->"
export const FAILED_END = "<!-- /comb-failed -->"

export type ReviewComment = {
  readonly criteria: Criteria
  readonly results: ReadonlyArray<CriterionResult>
  readonly headSha: Sha
  readonly trustedSha: Sha
  readonly requestedBy: string
}

export type RenderReview = (comment: ReviewComment) => string

export type RenderFailure = (previousBody: string | undefined, runUrl: string) => string
