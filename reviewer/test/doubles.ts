import { Schema } from "effect"
import { createHash } from "node:crypto"
import type { Dependencies } from "../src/cli.ts"
import { Criteria, Part } from "../src/criteria.ts"
import { FAILED_START, MARKER } from "../src/render.ts"
import { decodeStrict } from "../src/schema.ts"

export const doubles: Dependencies = {
  descriptionDigest: (body) => createHash("sha256").update(body).digest("hex"),
  dispatch: (criteria, handlers, description) => ({
    scripted: criteria.parts.flatMap((part) => part.points.flatMap(({ id }) => {
      const handler = Object.hasOwn(handlers, id) ? handlers[id] : undefined
      return handler ? [{ id, ...handler(description) }] : []
    })),
    judged: criteria.parts.map((part) => Schema.decodeUnknownSync(Part)({
      ...part, points: part.points.filter(({ id }) => !Object.hasOwn(handlers, id)),
    })),
  }),
  buildRequest: ({ diff: _, ...facts }, judge, scripted) => ({
    ...facts, version: 1, judge, scripted, diff_path: "/output/diff.patch", candidate_path: "/candidate", report_path: "/output/report.json",
    review: { ...facts.review, description_sha256: doubles.descriptionDigest(facts.description) },
  }),
  encodeRequest: (request) => JSON.stringify(request),
  loadCriteria: (raw) => decodeStrict(Criteria, "fixture")(JSON.parse(raw)),
  renderReview: ({ requestedBy, headSha }) => [MARKER, requestedBy, headSha].join("\n"),
  renderFailure: (previous, url) => [previous ?? MARKER, FAILED_START, url].join("\n"),
}
