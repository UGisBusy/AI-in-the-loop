import type { Criteria } from "./criteria.ts"
import type { CriterionResult } from "./outcome.ts"
import type { Sha } from "./schema.ts"

export const MARKER = "<!-- pr-bot-report -->"
export const FAILED_START = "<!-- pr-bot-failed -->"
export const FAILED_END = "<!-- /pr-bot-failed -->"

export type ReviewComment = {
  readonly criteria: Criteria
  readonly results: ReadonlyArray<CriterionResult>
  readonly headSha: Sha
  readonly trustedSha: Sha
  readonly requestedBy: string
}

export type Score = (criteria: Criteria, results: ReadonlyArray<CriterionResult>) => number

export type RenderReview = (comment: ReviewComment) => string

export type RenderFailure = (previousBody: string | undefined, runUrl: string) => string
