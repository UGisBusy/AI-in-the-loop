import { createHash } from "node:crypto"
import type { Dependencies } from "../src/cli.ts"
import { Criteria } from "../src/criteria.ts"
import { FAILED_START, MARKER } from "../src/render.ts"
import { decodeStrict } from "../src/schema.ts"

export const doubles: Dependencies = {
  descriptionDigest: (body) => createHash("sha256").update(body).digest("hex"),
  loadCriteria: (raw) => decodeStrict(Criteria, "fixture")(JSON.parse(raw)),
  renderReview: ({ requestedBy, headSha }) => [MARKER, requestedBy, headSha].join("\n"),
  renderFailure: (previous, url) => [previous ?? MARKER, FAILED_START, url].join("\n"),
}
