import { Config, Effect, Redacted } from "effect"
import { Command, Flag } from "effect/cli"
import { BunRuntime, BunServices } from "@effect/platform-bun"
import type { LoadCriteria } from "./criteria.ts"
import { layerGitHub } from "./forge/github.ts"
import { RunIdentity } from "./outcome.ts"
import { publish as publishResult, type Publisher } from "./publish.ts"
import { serveRelay } from "./relay.ts"
import { decodeStrict } from "./schema.ts"
import { doctor as checkRuntime } from "./sandbox.ts"

export class NotBuilt extends Error {
  constructor(readonly command: string) {
    super(`prq ${command} is not built yet`)
  }
}

const notBuilt = (command: string) => () => Effect.fail(new NotBuilt(command))

const review = Command.make(
  "review",
  {
    repo: Flag.String("repo"),
    pr: Flag.Int("pr"),
    triggerComment: Flag.String("trigger-comment"),
    out: Flag.String("out"),
  },
  notBuilt("review"),
)

export type Dependencies = Publisher & { readonly loadCriteria: LoadCriteria }

const publish = (dependencies?: Dependencies) => Command.make(
  "publish",
  {
    repo: Flag.String("repo"),
    pr: Flag.Int("pr"),
    triggerComment: Flag.String("trigger-comment"),
    trustedSha: Flag.String("trusted-sha"),
    runId: Flag.String("run-id"),
    runAttempt: Flag.Int("run-attempt"),
    result: Flag.String("result"),
    criteria: Flag.String("criteria"),
    runUrl: Flag.String("run-url"),
    botLogin: Flag.String("bot-login").pipe(Flag.withDefault("github-actions[bot]")),
  },
  (flags) =>
    Effect.gen(function* () {
      if (!dependencies) return yield* Effect.fail(new Error("publish requires N2 and N4"))
      const token = yield* Config.Redacted("GITHUB_TOKEN")
      const apiBase = yield* Config.String("GITHUB_API_URL").pipe(Config.withDefault("https://api.github.com"))
      const [owner = "", name = ""] = flags.repo.split("/")
      const run = yield* decodeStrict(RunIdentity, "run identity")({
        repository: flags.repo,
        pr: flags.pr,
        trigger_comment_id: flags.triggerComment,
        trusted_sha: flags.trustedSha,
        run_id: flags.runId,
        run_attempt: flags.runAttempt,
      })
      const criteria = yield* Effect.tryPromise(() => Bun.file(flags.criteria).text()).pipe(Effect.flatMap(dependencies.loadCriteria), Effect.option)
      const result = yield* Effect.promise(() => Bun.file(flags.result).text().catch(() => undefined))
      const published = yield* publishResult({ repo: { owner, name }, run, result, criteria, runUrl: flags.runUrl, botLogin: flags.botLogin }, dependencies).pipe(
        Effect.provide(layerGitHub({ token: Redacted.value(token), apiBase })),
      )
      yield* Effect.sync(() => console.log(JSON.stringify(published)))
    }),
)

const replay = Command.make(
  "replay",
  { context: Flag.String("context"), judgeOutput: Flag.String("judge-output"), out: Flag.String("out") },
  notBuilt("replay"),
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

export const prq = (dependencies?: Dependencies) => Command.make("prq").pipe(Command.withSubcommands([review, publish(dependencies), replay, doctor, relay]))

export const main = (dependencies?: Dependencies) =>
  BunRuntime.runMain(Command.run(prq(dependencies), { version: "0.0.0" }).pipe(Effect.provide(BunServices.layer)))

if (import.meta.main) main()
