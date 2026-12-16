import { constants } from "node:fs"
import { open } from "node:fs/promises"
import { Data, Effect, Schema } from "effect"
import type { ReviewRequest } from "./context.ts"
import { CriterionResult } from "./outcome.ts"
import { PositiveInt, Sha } from "./schema.ts"

export const Report = Schema.Struct({
  version: Schema.Literal(1),
  head_sha: Sha,
  criteria: Schema.Array(CriterionResult),
})
export type Report = typeof Report.Type

export const ReportLimits = Schema.Struct({
  max_bytes: PositiveInt.check(Schema.isLessThanOrEqualTo(1_000_000)),
  read_timeout_ms: PositiveInt.check(Schema.isLessThanOrEqualTo(5_000)),
})
export type ReportLimits = typeof ReportLimits.Type

export class ReportRejected extends Data.TaggedError("ReportRejected")<{
  readonly reason: "report_missing" | "report_invalid"
  readonly detail: string
}> {}

export type Collect = (path: string, request: ReviewRequest, limits?: ReportLimits) => Effect.Effect<Report, ReportRejected>

export type ValidateReport = (raw: string, request: ReviewRequest) => Effect.Effect<Report, ReportRejected>

const defaults = { max_bytes: 1_000_000, read_timeout_ms: 5_000 }
const invalid = (detail: string) => new ReportRejected({ reason: "report_invalid", detail })

const parseDocument = (raw: string): unknown => {
  const document: unknown = JSON.parse(raw)
  const objects: Set<string>[] = []
  for (const [token] of raw.matchAll(/"(?:[^"\\]|\\.)*"\s*:?|[{}]/g)) {
    if (token === "{") objects.push(new Set())
    else if (token === "}") objects.pop()
    else if (token.endsWith(":")) {
      const key: unknown = JSON.parse(token.slice(0, -1))
      const keys = objects.at(-1)
      if (typeof key !== "string" || !keys || keys.has(key)) throw invalid("duplicate object key")
      keys.add(key)
    }
  }
  return document
}

export const validateReport: ValidateReport = (raw, request) =>
  Effect.gen(function* () {
    if (Buffer.byteLength(raw) > defaults.max_bytes) return yield* invalid("report too large")
    const parsed = yield* Effect.try({
      try: () => parseDocument(raw),
      catch: (error) => error instanceof ReportRejected ? error : invalid("expected one JSON document"),
    })
    const report = yield* Schema.decodeUnknownEffect(Report, { onExcessProperty: "error" })(parsed).pipe(
      Effect.mapError(() => invalid("invalid report fields")),
    )
    if (report.head_sha !== request.review.head_sha) return yield* invalid("wrong head SHA")
    const points = new Map(request.judge.flatMap((part) => part.points.map((point) => [point.id, point] as const)))
    const remaining = new Set(points.keys())
    for (const answer of report.criteria) {
      if (!remaining.delete(answer.id)) return yield* invalid("unexpected or repeated criterion")
      if (answer.status === "n/a" && points.get(answer.id)?.na_if === undefined) return yield* invalid("n/a without na_if")
    }
    if (remaining.size) return yield* invalid("missing criterion")
    return report
  })

const readBounded = (path: string, maxBytes: number) =>
  Effect.tryPromise({
    try: async (signal) => {
      const handle = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
      try {
        const stat = await handle.stat()
        if (!stat.isFile() || stat.nlink !== 1) throw invalid("expected a regular file with one link")
        if (stat.size > maxBytes) throw invalid("report too large")
        const buffer = Buffer.alloc(maxBytes + 1)
        let offset = 0
        while (offset <= maxBytes) {
          signal.throwIfAborted()
          const { bytesRead } = await handle.read(buffer, offset, buffer.length - offset, offset)
          if (bytesRead === 0) break
          offset += bytesRead
        }
        if (offset > maxBytes || offset !== stat.size) throw invalid("report size changed")
        return new TextDecoder("utf-8", { fatal: true }).decode(buffer.subarray(0, offset))
      } finally {
        await handle.close()
      }
    },
    catch: (error) => {
      if (error instanceof ReportRejected) return error
      if (error instanceof Error && "code" in error && error.code === "ENOENT") {
        return new ReportRejected({ reason: "report_missing", detail: "no report file" })
      }
      return invalid("cannot read UTF-8 report")
    },
  })

export const collect: Collect = (path, request, limits = defaults) =>
  Schema.decodeUnknownEffect(ReportLimits, { onExcessProperty: "error" })(limits).pipe(
    Effect.mapError(() => invalid("invalid report limits")),
    Effect.flatMap(({ max_bytes, read_timeout_ms }) =>
      readBounded(path, max_bytes).pipe(
        Effect.flatMap((raw) => validateReport(raw, request)),
        Effect.timeoutOrElse({
          duration: read_timeout_ms,
          orElse: () => Effect.fail(invalid("report read timed out")),
        }),
      ),
    ),
  )
