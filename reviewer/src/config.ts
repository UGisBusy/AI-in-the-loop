import { Effect, Schema } from "effect"
import { DecodeError, PositiveInt, decodeStrict } from "./schema.ts"

export const Budget = Schema.Struct({
  requests: PositiveInt,
  request_bytes: PositiveInt,
  response_bytes: PositiveInt,
  in_flight: PositiveInt,
  deadline_seconds: PositiveInt,
})
export type Budget = typeof Budget.Type

const Upstream = Schema.String.check(Schema.makeFilter((value) => {
  const url = URL.parse(value)
  return url !== null && ["http:", "https:"].includes(url.protocol) && !url.username && !url.password
}))

export const Config = Schema.Struct({
  agent: Schema.NonEmptyString,
  model: Schema.NonEmptyString,
  upstream: Schema.Struct({ url: Upstream }),
  budget: Budget,
})
export type Config = typeof Config.Type

export const parseConfig = (toml: string) =>
  Effect.try({
    try: () => Bun.TOML.parse(toml),
    catch: (error) => new DecodeError({ what: ".prq/config.toml", message: String(error) }),
  }).pipe(Effect.flatMap(decodeStrict(Config, ".prq/config.toml")))
