import { Effect, Option } from "effect"
import type { DescriptionDigest } from "./context.ts"
import type { Criteria } from "./criteria.ts"
import { authorize, type Comment, Forge, type Repository } from "./forge/Forge.ts"
import { Result, type RunIdentity } from "./outcome.ts"
import { MARKER, type RenderFailure, type RenderReview } from "./render.ts"
import { decodeStrict } from "./schema.ts"

export type Publisher = {
  readonly descriptionDigest: DescriptionDigest
  readonly renderReview: RenderReview
  readonly renderFailure: RenderFailure
}

export type PublishInput = {
  readonly repo: Repository
  readonly run: RunIdentity
  readonly result: string | undefined
  readonly criteria: Option.Option<Criteria>
  readonly runUrl: string
  readonly botLogin: string
}

export type Published =
  | { readonly action: "skipped"; readonly reason: "unauthorized" }
  | { readonly action: "discarded"; readonly reason: "head_changed" | "base_changed" | "description_changed" }
  | { readonly action: "created" | "updated"; readonly kind: "review" | "failure"; readonly reason: string }

const decodeResult = decodeStrict(Result, "result.json")

const sameRun = (a: RunIdentity, b: RunIdentity) =>
  a.repository === b.repository &&
  a.pr === b.pr &&
  a.trigger_comment_id === b.trigger_comment_id &&
  a.trusted_sha === b.trusted_sha &&
  a.run_id === b.run_id &&
  a.run_attempt === b.run_attempt

const readResult = (json: string | undefined, run: RunIdentity) =>
  Effect.gen(function* () {
    if (json === undefined) return yield* Effect.fail("result missing")
    const parsed = yield* Effect.try({ try: (): unknown => JSON.parse(json), catch: () => "result is not JSON" })
    const result = yield* decodeResult(parsed).pipe(Effect.mapError((error) => `result invalid: ${error.message}`))
    if (!sameRun(result.run, run) || (result.review && result.review.trusted_sha !== run.trusted_sha)) return yield* Effect.fail("result belongs to another run")
    return result
  })

export const publish = (input: PublishInput, { descriptionDigest, renderFailure, renderReview }: Publisher) =>
  Effect.gen(function* () {
    const forge = yield* Forge
    const { repo, run } = input
    const trigger = yield* forge.comment(repo, run.trigger_comment_id)
    if (trigger.id !== run.trigger_comment_id || !authorize(trigger, run.pr) || run.repository !== [repo.owner, repo.name].join("/")) return { action: "skipped", reason: "unauthorized" } satisfies Published

    const ours = (yield* forge.comments(repo, run.pr)).findLast(
      (comment: Comment) => comment.authorIsBot && comment.issueNumber === run.pr && comment.author === input.botLogin && comment.body.startsWith(MARKER),
    )
    const write = (body: string, kind: "review" | "failure", reason: string) =>
      (ours ? forge.updateComment(repo, ours.id, body) : forge.createComment(repo, run.pr, body)).pipe(
        Effect.as({ action: ours ? "updated" : "created", kind, reason } satisfies Published),
      )
    const failure = (reason: string) => write(renderFailure(ours?.body, input.runUrl), "failure", reason)
    if (Option.isNone(input.criteria)) return yield* failure("criteria unreadable")
    const criteria = input.criteria.value

    const read = yield* Effect.result(readResult(input.result, run))
    if (read._tag === "Failure") return yield* failure(read.failure)
    const result = read.success
    if (result.outcome._tag === "infrastructure" && result.outcome.reason === "stale_head") {
      return { action: "discarded", reason: "head_changed" } satisfies Published
    }
    if (result.review === null) return yield* failure(result.outcome._tag === "infrastructure" ? result.outcome.reason : "result has no review identity")

    const pr = yield* forge.pullRequest(repo, run.pr)
    if (pr.headSha !== result.review.head_sha) return { action: "discarded", reason: "head_changed" } satisfies Published
    if (pr.baseSha !== result.review.base_sha) return { action: "discarded", reason: "base_changed" } satisfies Published
    if (descriptionDigest(pr.body) !== result.review.description_sha256) {
      return { action: "discarded", reason: "description_changed" } satisfies Published
    }

    if (result.outcome._tag === "infrastructure") return yield* failure(result.outcome.reason)
    const expected = criteria.parts.flatMap((part) => part.points.map((point) => point.id)).sort()
    const got = result.outcome.criteria.map((criterion) => criterion.id).sort()
    if (expected.length !== got.length || expected.some((id, i) => got[i] !== id)) return yield* failure("result does not answer the criteria")

    const body = renderReview({
      criteria,
      results: result.outcome.criteria,
      headSha: result.review.head_sha,
      trustedSha: result.review.trusted_sha,
      requestedBy: trigger.author,
    })
    return yield* write(body, "review", "reviewed")
  })
