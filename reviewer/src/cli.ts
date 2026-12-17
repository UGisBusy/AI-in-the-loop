import { Config, Effect, Redacted } from "effect"
import { Command, Flag } from "effect/cli"
import { BunRuntime, BunServices } from "@effect/platform-bun"
import { handlers } from "./checks.ts"
import { parseConfig } from "./config.ts"
import * as context from "./context.ts"
import * as criteria from "./criteria.ts"
import * as render from "./render.ts"
import type { LoadCriteria } from "./criteria.ts"
import { layerGitHub } from "./forge/github.ts"
import { makeJudge } from "./judge.ts"
import { encodeResult, RunIdentity } from "./outcome.ts"
import { loadProfile } from "./profile.ts"
import { publish as publishResult, type Publisher } from "./publish.ts"
import { serveRelay } from "./relay.ts"
import { loadContext, replay as replayContext, type Preparation } from "./replay.ts"
import { review as reviewPullRequest } from "./review.ts"
import { doctor as checkRuntime } from "./sandbox.ts"
import { decodeStrict } from "./schema.ts"

export type Dependencies = Publisher & Preparation & {
  readonly loadCriteria: LoadCriteria
  readonly encodeRequest: context.EncodeRequest
}

const runFlags = {
  repo: Flag.String("repo"),
  pr: Flag.Int("pr"),
  triggerComment: Flag.String("trigger-comment"),
  trustedSha: Flag.String("trusted-sha"),
  runId: Flag.String("run-id"),
  runAttempt: Flag.Int("run-attempt"),
}

type RunFlags = { readonly repo: string; readonly pr: number; readonly triggerComment: string; readonly trustedSha: string; readonly runId: string; readonly runAttempt: number }

const runIdentity = (flags: RunFlags) =>
  decodeStrict(RunIdentity, "run identity")({
    repository: flags.repo,
    pr: flags.pr,
    trigger_comment_id: flags.triggerComment,
    trusted_sha: flags.trustedSha,
    run_id: flags.runId,
    run_attempt: flags.runAttempt,
  })

const repository = (repo: string) => {
  const [owner = "", name = ""] = repo.split("/")
  return { owner, name }
}

const github = Effect.gen(function* () {
  const token = yield* Config.Redacted("GITHUB_TOKEN")
  const apiBase = yield* Config.String("GITHUB_API_URL").pipe(Config.withDefault("https://api.github.com"))
  const serverUrl = yield* Config.String("GITHUB_SERVER_URL").pipe(Config.withDefault("https://github.com"))
  return layerGitHub({ token: Redacted.value(token), apiBase, serverUrl })
})

const text = (path: string) => Effect.promise(() => Bun.file(path).text())

const review = (dependencies?: Dependencies) => Command.make(
  "review",
  {
    ...runFlags,
    out: Flag.String("out"),
    repoDir: Flag.String("repo-dir").pipe(Flag.withDefault(".")),
    workDir: Flag.String("work-dir"),
    config: Flag.String("config"),
    criteria: Flag.String("criteria"),
    profile: Flag.String("profile"),
    image: Flag.String("image"),
    herdr: Flag.String("herdr"),
    prq: Flag.String("prq").pipe(Flag.withDefault(process.execPath)),
    cliproxyArchive: Flag.String("cliproxy-archive"),
  },
  (flags) =>
    Effect.gen(function* () {
      if (!dependencies) return yield* Effect.fail(new Error("review requires N4"))
      const run = yield* runIdentity(flags)
      const login = Redacted.make(process.env.PRQ_LIVE_AUTH ?? "")
      delete process.env.PRQ_LIVE_AUTH
      const mockPort = process.env.PRQ_MOCK_PORT
      if (mockPort !== undefined && Redacted.value(login)) return yield* Effect.fail(new Error("Choose one provider"))
      const config = yield* parseConfig(yield* text(flags.config))
      const criteria = yield* dependencies.loadCriteria(yield* text(flags.criteria))
      const profile = yield* loadProfile(yield* text(flags.profile))
      if (profile.kind !== config.agent) return yield* Effect.fail(new Error("configured agent does not match the pinned profile"))
      const judge = makeJudge({
        profile,
        inference: {
          executable: { _tag: "release", archive: flags.cliproxyArchive },
          access: mockPort === undefined
            ? { _tag: "subscription", login }
            : { _tag: "synthetic", providerPort: Number(mockPort), status: "active", expiresAt: Number.MAX_SAFE_INTEGER },
          model: config.model,
          budget: config.budget,
        },
        image: flags.image,
        herdr: flags.herdr,
        prq: flags.prq,
        timing: { pollMs: 500, serverReadyMs: 30_000, reviewMs: config.budget.deadline_seconds * 1000 },
      })
      const result = yield* reviewPullRequest({
        repo: repository(flags.repo),
        run,
        repoDir: flags.repoDir,
        workDir: flags.workDir,
        criteria,
        model: config.model,
        bounds: { maxFiles: 20_000, maxBytes: 200_000_000, diffBytes: 2_000_000 },
        prepareWith: dependencies,
        encodeRequest: dependencies.encodeRequest,
        judge,
      }).pipe(Effect.provide(yield* github))
      yield* Effect.promise(() => Bun.write(flags.out, encodeResult(result)))
      yield* Effect.sync(() => console.log(result.outcome._tag === "reviewed" ? "reviewed" : `infrastructure: ${result.outcome.reason}`))
    }).pipe(Effect.scoped),
)

const publish = (dependencies?: Dependencies) => Command.make(
  "publish",
  {
    ...runFlags,
    result: Flag.String("result"),
    criteria: Flag.String("criteria"),
    runUrl: Flag.String("run-url"),
    botLogin: Flag.String("bot-login").pipe(Flag.withDefault("github-actions[bot]")),
  },
  (flags) =>
    Effect.gen(function* () {
      if (!dependencies) return yield* Effect.fail(new Error("publish requires N2 and N4"))
      const run = yield* runIdentity(flags)
      const criteria = yield* Effect.tryPromise(() => Bun.file(flags.criteria).text()).pipe(Effect.flatMap(dependencies.loadCriteria), Effect.option)
      const result = yield* Effect.promise(() => Bun.file(flags.result).text().catch(() => undefined))
      const published = yield* publishResult({ repo: repository(flags.repo), run, result, criteria, runUrl: flags.runUrl, botLogin: flags.botLogin }, dependencies).pipe(
        Effect.provide(yield* github),
      )
      yield* Effect.sync(() => console.log(JSON.stringify(published)))
    }),
)

const replay = (dependencies?: Dependencies) => Command.make(
  "replay",
  { context: Flag.String("context"), judgeOutput: Flag.String("judge-output"), criteria: Flag.String("criteria"), out: Flag.String("out") },
  (flags) =>
    Effect.gen(function* () {
      if (!dependencies) return yield* Effect.fail(new Error("replay requires N4"))
      const criteria = yield* dependencies.loadCriteria(yield* text(flags.criteria))
      const context = yield* loadContext(yield* text(flags.context))
      const judgeOutput = yield* text(flags.judgeOutput)
      const result = yield* replayContext(criteria, handlers, context, judgeOutput, dependencies)
      yield* Effect.promise(() => Bun.write(flags.out, encodeResult(result)))
      yield* Effect.sync(() => console.log(result.outcome._tag === "reviewed" ? "reviewed" : `infrastructure: ${result.outcome.reason}`))
    }),
)

const doctor = Command.make(
  "doctor",
  { outputDir: Flag.String("output-dir"), maxOutputBytes: Flag.Int("max-output-bytes") },
  ({ outputDir, maxOutputBytes }) => checkRuntime({ outputDir, maxOutputBytes }).pipe(Effect.tap(() => Effect.sync(() => console.log("ok")))),
)

const relay = Command.make("relay", { socket: Flag.String("socket"), port: Flag.Int("port") }, ({ socket, port }) =>
  Effect.acquireRelease(
    Effect.sync(() => serveRelay(socket, port)),
    (server) => Effect.promise(() => server.stop(true)),
  ).pipe(
    Effect.tap((server) => Effect.sync(() => console.error(`RELAY_READY ${server.port}`))),
    Effect.andThen(Effect.never),
    Effect.scoped,
  ),
)

export const prq = (dependencies?: Dependencies) => Command.make("prq").pipe(
  Command.withSubcommands([review(dependencies), publish(dependencies), replay(dependencies), doctor, relay]),
)

export const main = (dependencies?: Dependencies) =>
  BunRuntime.runMain(Command.run(prq(dependencies), { version: "0.0.0" }).pipe(Effect.provide(BunServices.layer)))

if (import.meta.main) {
  const installed: Partial<Dependencies> & Record<string, unknown> = { ...context, ...criteria, ...render }
  const { buildRequest, encodeRequest, descriptionDigest, dispatch, loadCriteria, renderReview, renderFailure } = installed
  main(buildRequest && encodeRequest && descriptionDigest && dispatch && loadCriteria && renderReview && renderFailure
    ? { buildRequest, encodeRequest, descriptionDigest, dispatch, loadCriteria, renderReview, renderFailure }
    : undefined)
}
