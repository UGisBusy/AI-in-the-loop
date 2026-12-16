import { Effect } from "effect"
import { Command, Flag } from "effect/cli"
import { BunRuntime, BunServices } from "@effect/platform-bun"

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

const publish = Command.make(
  "publish",
  { repo: Flag.String("repo"), pr: Flag.Int("pr"), result: Flag.String("result") },
  notBuilt("publish"),
)

const replay = Command.make(
  "replay",
  { context: Flag.String("context"), judgeOutput: Flag.String("judge-output"), out: Flag.String("out") },
  notBuilt("replay"),
)

const doctor = Command.make("doctor", {}, notBuilt("doctor"))

const relay = Command.make("relay", { socket: Flag.String("socket"), port: Flag.Int("port") }, notBuilt("relay"))

export const prq = Command.make("prq").pipe(Command.withSubcommands([review, publish, replay, doctor, relay]))

if (import.meta.main) {
  BunRuntime.runMain(Command.run(prq, { version: "0.0.0" }).pipe(Effect.provide(BunServices.layer)))
}
