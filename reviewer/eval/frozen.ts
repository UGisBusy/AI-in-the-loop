import { readdir } from "node:fs/promises"
import { join } from "node:path"
import { Effect, Schema } from "effect"
import { handlers } from "../src/checks.ts"
import { buildRequest } from "../src/context.ts"
import { type Criteria, dispatch, type LoadCriteria, loadCriteria } from "../src/criteria.ts"
import { loadContext, type Preparation, replay } from "../src/replay.ts"
import { DecodeError, decodeStrict, NonBlank } from "../src/schema.ts"

// Offline agreement (N7): replays each frozen judge output through the pipeline and
// compares the twelve statuses with labels a person gave independently. This measures
// the pipeline, not live model quality or what contributors do with a review.

export const Status = Schema.Literals(["pass", "fail", "n/a"])
export type Status = typeof Status.Type

export const Expected = Schema.Struct({
  version: Schema.Literal(1),
  labeler: NonBlank,
  labels: Schema.Array(Schema.Struct({ id: Schema.NonEmptyString, status: Status })),
})

export type Row = { readonly case: string; readonly id: string; readonly expected: Status; readonly got: Status | "invalid" }
export type Agreement = { readonly rows: ReadonlyArray<Row>; readonly agreed: number; readonly total: number }
export type FrozenDependencies = Preparation & { readonly loadCriteria: LoadCriteria }

/** The real N4 functions, which the command uses unless a test passes others. */
export const installed: FrozenDependencies = { dispatch, buildRequest, loadCriteria }

const decodeExpected = decodeStrict(Expected, "expected labels")

const text = (path: string) =>
  Effect.tryPromise({
    try: () => Bun.file(path).text(),
    catch: () => new DecodeError({ what: path, message: "cannot read file" }),
  })

const json = (path: string) =>
  text(path).pipe(
    Effect.flatMap((raw) =>
      Effect.try({ try: (): unknown => JSON.parse(raw), catch: () => new DecodeError({ what: path, message: "not JSON" }) }),
    ),
  )

/** The labels of one case by point ID, rejecting missing, repeated and unknown IDs. */
export const readLabels = (criteria: Criteria, path: string) =>
  Effect.gen(function* () {
    const expected = yield* decodeExpected(yield* json(path))
    const ids = criteria.parts.flatMap((part) => part.points.map((point) => point.id))
    const labels = new Map<string, Status>()
    for (const { id, status } of expected.labels) {
      if (!ids.includes(id)) return yield* new DecodeError({ what: path, message: `unexpected point ${id}` })
      if (labels.has(id)) return yield* new DecodeError({ what: path, message: `repeated point ${id}` })
      labels.set(id, status)
    }
    const missing = ids.filter((id) => !labels.has(id))
    if (missing.length > 0) return yield* new DecodeError({ what: path, message: `missing points ${missing.join(", ")}` })
    return ids.map((id) => ({ id, expected: labels.get(id)! }))
  })

export const runFrozen = (criteriaPath: string, casesDir: string, dependencies: FrozenDependencies) =>
  Effect.gen(function* () {
    const criteria = yield* dependencies.loadCriteria(yield* text(criteriaPath))
    const cases = yield* Effect.tryPromise({
      try: async () => (await readdir(casesDir, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort(),
      catch: () => new DecodeError({ what: casesDir, message: "cannot list cases" }),
    })
    const rows: Row[] = []
    for (const name of cases) {
      const dir = join(casesDir, name)
      const labels = yield* readLabels(criteria, join(dir, "expected.json"))
      const context = yield* loadContext(yield* text(join(dir, "context.json")))
      const result = yield* replay(criteria, handlers, context, yield* text(join(dir, "judge.json")), dependencies)
      const got = new Map(result.outcome._tag === "reviewed" ? result.outcome.criteria.map((r) => [r.id, r.status] as const) : [])
      for (const { id, expected } of labels) rows.push({ case: name, id, expected, got: got.get(id) ?? "invalid" })
    }
    return { rows, agreed: rows.filter((row) => row.expected === row.got).length, total: rows.length } satisfies Agreement
  })

export const report = ({ rows, agreed, total }: Agreement) =>
  [
    ...rows.filter((row) => row.expected !== row.got).map((row) => `${row.case} ${row.id}: expected ${row.expected}, got ${row.got}`),
    `agreement: ${agreed}/${total}${total === 0 ? "" : ` (${((agreed / total) * 100).toFixed(1)}%)`}`,
  ].join("\n")

export const USAGE = "usage: bun eval/frozen.ts <criteria.json> <cases-dir>"

/** Runs the comparison and returns the exit code: 0 after a run, 1 on an error, 2 on wrong arguments. */
export const main = async (args: ReadonlyArray<string>, dependencies: FrozenDependencies = installed) => {
  const [criteriaPath, casesDir] = args
  if (args.length !== 2 || !criteriaPath || !casesDir) {
    console.error(USAGE)
    return 2
  }
  const exit = await Effect.runPromiseExit(runFrozen(criteriaPath, casesDir, dependencies))
  if (exit._tag === "Failure") {
    console.error(String(exit.cause))
    return 1
  }
  console.log(report(exit.value))
  return 0
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)))
