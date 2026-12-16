import { Schema } from "effect"
import { NonBlank, PositiveInt, Repository, Sha, SingleLine } from "./schema.ts"

export const ReviewIdentity = Schema.Struct({
  trusted_sha: Sha,
  base_sha: Sha,
  merge_base: Sha,
  head_sha: Sha,
  description_sha256: Schema.String.check(Schema.isPattern(/^[0-9a-f]{64}$/)),
})
export type ReviewIdentity = typeof ReviewIdentity.Type

export const RunIdentity = Schema.Struct({
  repository: Repository,
  pr: PositiveInt,
  trigger_comment_id: Schema.NonEmptyString,
  trusted_sha: Sha,
  run_id: Schema.NonEmptyString,
  run_attempt: PositiveInt,
})
export type RunIdentity = typeof RunIdentity.Type

export const InfrastructureReason = Schema.Literals([
  "unauthorized",
  "stale_head",
  "unsupported_snapshot",
  "runtime_unavailable",
  "agent_not_ready",
  "agent_blocked",
  "agent_prompt_stalled",
  "timeout",
  "out_of_memory",
  "budget_exceeded",
  "upstream_incomplete",
  "report_missing",
  "report_invalid",
])
export type InfrastructureReason = typeof InfrastructureReason.Type

export const Failed = Schema.Struct({
  id: Schema.NonEmptyString,
  status: Schema.Literal("fail"),
  title: SingleLine,
  evidence: NonBlank,
  fix: NonBlank,
})
export type Failed = typeof Failed.Type

export const Other = Schema.Struct({
  id: Schema.NonEmptyString,
  status: Schema.Literals(["pass", "n/a"]),
  evidence: NonBlank,
})

export const CriterionResult = Schema.Union([Failed, Other])
export type CriterionResult = typeof CriterionResult.Type

export const Reviewed = Schema.TaggedStruct("reviewed", { criteria: Schema.Array(CriterionResult) })
export const Infrastructure = Schema.TaggedStruct("infrastructure", {
  reason: InfrastructureReason,
  detail: Schema.String,
})
export const Outcome = Schema.Union([Reviewed, Infrastructure])
export type Outcome = typeof Outcome.Type

const Count = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0))

export const Usage = Schema.Union([
  Schema.Literal("unknown"),
  Schema.Struct({
    input_tokens: Count,
    cache_creation_input_tokens: Count,
    cache_read_input_tokens: Count,
    output_tokens: Count,
  }),
])

export const Result = Schema.Struct({
  version: Schema.Literal(1),
  run: RunIdentity,
  review: Schema.NullOr(ReviewIdentity),
  outcome: Outcome,
  requested_by: Schema.NonEmptyString,
  agent: Schema.NullOr(Schema.Struct({ kind: Schema.NonEmptyString, version: Schema.String })),
  herdr: Schema.NullOr(Schema.Struct({ version: Schema.String, manifest: Schema.String })),
  model: Schema.NonEmptyString,
  usage: Usage,
  durations_ms: Schema.Record(Schema.String, Count),
})
export type Result = typeof Result.Type

export const encodeResult = (result: Result) => `${JSON.stringify(Schema.encodeSync(Result)(result), null, 2)}\n`
