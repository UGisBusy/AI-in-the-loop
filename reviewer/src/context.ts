import { createHash } from "node:crypto"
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

// SHA-256 of the description's exact UTF-8 bytes, so a changed space or line
// ending gives a new digest and a stale review is detected.
export const descriptionDigest: DescriptionDigest = (description) =>
  createHash("sha256").update(description, "utf8").digest("hex")

// Fields are copied one by one, so nothing else in the facts, such as the
// diff, reaches the agent-readable request.
export const buildRequest: BuildRequest = (facts, judge, scripted) => ({
  version: 1,
  repository: facts.repository,
  pr: facts.pr,
  review: {
    trusted_sha: facts.review.trusted_sha,
    base_sha: facts.review.base_sha,
    merge_base: facts.review.merge_base,
    head_sha: facts.review.head_sha,
    description_sha256: descriptionDigest(facts.description),
  },
  title: facts.title,
  description: facts.description,
  commits: facts.commits,
  linked_issues: facts.linked_issues,
  diff_path: "/output/diff.patch",
  omitted: facts.omitted,
  judge,
  scripted,
  candidate_path: "/candidate",
  report_path: "/output/report.json",
})

export const encodeRequest: EncodeRequest = (request) =>
  `${JSON.stringify(Schema.encodeSync(ReviewRequest)(request), null, 2)}\n`
