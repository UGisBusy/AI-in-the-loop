import { Effect, Schema } from "effect"
import type { CriterionResult } from "./outcome.ts"
import { DecodeError, decodeStrict, NonBlank } from "./schema.ts"

export const Priority = Schema.Literals(["fix_first", "before_merge", "polish"])
export type Priority = typeof Priority.Type

export const Point = Schema.Struct({
  id: Schema.String.check(Schema.isPattern(/^[a-z][a-z0-9_]*$/)),
  label: NonBlank,
  question: NonBlank,
  fail_if: Schema.optionalKey(Schema.Array(NonBlank)),
  na_if: Schema.optionalKey(NonBlank),
  /** How the fix for a failure should read, for points where a bare request leaves the author stuck. */
  fix_hint: Schema.optionalKey(NonBlank),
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

export const loadCriteria: LoadCriteria = (json) =>
  Effect.try({
    try: (): unknown => JSON.parse(json),
    catch: (error) => new DecodeError({ what: "criteria", message: String(error) }),
  }).pipe(Effect.flatMap(decodeStrict(Criteria, "criteria")))

// Only the registry's own properties count, so a point named after an
// inherited property such as `constructor` stays with the agent.
const handlerFor = (handlers: Handlers, id: string): Handler | undefined =>
  Object.hasOwn(handlers, id) ? handlers[id] : undefined

export const dispatch: Dispatch = (criteria, handlers, description) => {
  const scripted: CriterionResult[] = []
  const judged: Part[] = []
  for (const part of criteria.parts) {
    const remaining: Point[] = []
    for (const point of part.points) {
      const handler = handlerFor(handlers, point.id)
      if (handler === undefined) remaining.push(point)
      // The point's ID goes last, so a handler result can't file itself under another point.
      else scripted.push({ ...handler(description), id: point.id })
    }
    const [first, ...rest] = remaining
    if (first !== undefined) judged.push({ ...part, points: [first, ...rest] })
  }
  return { scripted, judged }
}
