import type { Effect } from "effect"
import { Schema } from "effect"
import type { CriterionResult } from "./outcome.ts"
import type { DecodeError } from "./schema.ts"

const Text = Schema.String.check(Schema.isPattern(/\S/))

export const Point = Schema.Struct({
  id: Schema.String.check(Schema.isPattern(/^[a-z][a-z0-9_]*$/)),
  label: Text,
  check: Schema.Literals(["llm", "script"]),
  question: Text,
  fail_if: Schema.optionalKey(Schema.Array(Text)),
  na_if: Schema.optionalKey(Text),
})
export type Point = typeof Point.Type

export const Part = Schema.Struct({
  id: Schema.NonEmptyString,
  title: Text,
  points: Schema.NonEmptyArray(Point),
})
export type Part = typeof Part.Type

export const Criteria = Schema.Struct({ parts: Schema.NonEmptyArray(Part) })
export type Criteria = typeof Criteria.Type

export type Handler = (description: string) => Omit<CriterionResult, "id">

export type Handlers = Readonly<Record<string, Handler>>

export type Dispatched = {
  readonly scripted: ReadonlyArray<CriterionResult>
  readonly judged: ReadonlyArray<Part>
}

export type LoadCriteria = (json: string) => Effect.Effect<Criteria, DecodeError>

export type Dispatch = (criteria: Criteria, handlers: Handlers, description: string) => Dispatched
