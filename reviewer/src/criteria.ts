import type { Effect } from "effect"
import { Schema } from "effect"
import type { CriterionResult } from "./outcome.ts"
import { type DecodeError, NonBlank } from "./schema.ts"

export const Priority = Schema.Literals(["fix_first", "before_merge", "polish"])
export type Priority = typeof Priority.Type

export const Point = Schema.Struct({
  id: Schema.String.check(Schema.isPattern(/^[a-z][a-z0-9_]*$/)),
  label: NonBlank,
  question: NonBlank,
  fail_if: Schema.optionalKey(Schema.Array(NonBlank)),
  na_if: Schema.optionalKey(NonBlank),
  priority: Priority,
})
export type Point = typeof Point.Type

export const Part = Schema.Struct({
  id: Schema.NonEmptyString,
  title: NonBlank,
  points: Schema.NonEmptyArray(Point),
})
export type Part = typeof Part.Type

const repeatedPoint = (parts: ReadonlyArray<Part>) => {
  const seen = new Set<string>()
  return parts.flatMap((part) => part.points).find(({ id }) => seen.size === seen.add(id).size)?.id
}

export const Criteria = Schema.Struct({ parts: Schema.NonEmptyArray(Part) }).check(
  Schema.makeFilter(({ parts }) => {
    const id = repeatedPoint(parts)
    return id === undefined || `point id ${id} appears more than once`
  }),
)
export type Criteria = typeof Criteria.Type

type Unidentified<T> = T extends unknown ? Omit<T, "id"> : never

export type Handler = (description: string) => Unidentified<CriterionResult>

export type Handlers = Readonly<Record<string, Handler>>

export type Dispatched = {
  readonly scripted: ReadonlyArray<CriterionResult>
  readonly judged: ReadonlyArray<Part>
}

export type LoadCriteria = (json: string) => Effect.Effect<Criteria, DecodeError>

export type Dispatch = (criteria: Criteria, handlers: Handlers, description: string) => Dispatched
