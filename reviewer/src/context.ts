import { Schema } from "effect"
import { Part } from "./criteria.ts"
import { CriterionResult, ReviewIdentity } from "./outcome.ts"
import { PositiveInt, Repository, Sha } from "./schema.ts"

export const Commit = Schema.Struct({ sha: Sha, message: Schema.String })

export const LinkedIssue = Schema.Struct({ number: PositiveInt, title: Schema.String, body: Schema.String })

export const Omitted = Schema.Struct({
  path: Schema.NonEmptyString,
  kind: Schema.Literals(["symlink", "gitlink", "lfs_pointer"]),
})

export const ReviewRequest = Schema.Struct({
  version: Schema.Literal(1),
  repository: Repository,
  pr: PositiveInt,
  review: ReviewIdentity,
  title: Schema.String,
  description: Schema.String,
  commits: Schema.Array(Commit),
  linked_issues: Schema.Array(LinkedIssue),
  diff_path: Schema.Literal("/output/diff.patch"),
  omitted: Schema.Array(Omitted),
  judge: Schema.Array(Part),
  scripted: Schema.Array(CriterionResult),
  candidate_path: Schema.Literal("/candidate"),
  report_path: Schema.Literal("/output/report.json"),
})
export type ReviewRequest = typeof ReviewRequest.Type

export type PullRequestFacts = Omit<ReviewRequest, "version" | "review" | "diff_path" | "judge" | "scripted" | "candidate_path" | "report_path"> & {
  readonly review: Omit<ReviewIdentity, "description_sha256">
  readonly diff: string
}

export type BuildRequest = (facts: PullRequestFacts, judge: ReviewRequest["judge"], scripted: ReviewRequest["scripted"]) => ReviewRequest

export type DescriptionDigest = (description: string) => string

export type EncodeRequest = (request: ReviewRequest) => string
