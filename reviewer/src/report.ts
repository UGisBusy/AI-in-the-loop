import { Data, Effect, Schema } from "effect"
import type { ReviewRequest } from "./context.ts"
import { CriterionResult } from "./outcome.ts"
import { PositiveInt, Sha } from "./schema.ts"

export const Report = Schema.Struct({
  version: Schema.Literal(1),
  head_sha: Sha,
  criteria: Schema.Array(CriterionResult),
})
export type Report = typeof Report.Type

export const ReportLimits = Schema.Struct({
  max_bytes: PositiveInt.check(Schema.isLessThanOrEqualTo(1_000_000)),
  read_timeout_ms: PositiveInt.check(Schema.isLessThanOrEqualTo(5_000)),
})
export type ReportLimits = typeof ReportLimits.Type

export class ReportRejected extends Data.TaggedError("ReportRejected")<{
  readonly reason: "report_missing" | "report_invalid"
  readonly detail: string
}> {}

export type Collect = (path: string, request: ReviewRequest, limits?: ReportLimits) => Effect.Effect<Report, ReportRejected>

export type ValidateReport = (raw: string, request: ReviewRequest) => Effect.Effect<Report, ReportRejected>
