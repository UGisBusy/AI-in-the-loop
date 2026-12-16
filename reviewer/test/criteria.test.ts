import { expect, test } from "bun:test"
import { Effect, Schema } from "effect"
import { handlers as scriptHandlers } from "../src/checks.ts"
import { type Criteria, dispatch, type Handler, type Handlers, loadCriteria } from "../src/criteria.ts"
import { CriterionResult } from "../src/outcome.ts"
import expected from "./fixtures/expected/script-checks.json"

const baselineJson = await Bun.file(`${import.meta.dir}/fixtures/criteria.json`).text()
const baseline: Criteria = Effect.runSync(loadCriteria(baselineJson))

const loadError = (json: string) => Effect.runSync(Effect.flip(loadCriteria(json)))

const stub: Handler = () => ({ status: "pass", evidence: "stubbed" })

const pointIds = (criteria: Criteria) => criteria.parts.flatMap((part) => part.points.map((point) => point.id))

// AI-written.
test("the baseline criteria file loads with its twelve points", () => {
  expect(pointIds(baseline)).toHaveLength(12)
})

// AI-written.
test("text that is not JSON is a criteria decode error", () => {
  const error = loadError("{ parts: [")
  expect(error._tag).toBe("DecodeError")
  expect(error.what).toBe("criteria")
})

// AI-written.
test("an unknown field is rejected", () => {
  const raw = JSON.parse(baselineJson)
  expect(loadError(JSON.stringify({ ...raw, version: 2 })).what).toBe("criteria")
  raw.parts[0].points[0].check = "llm"
  expect(loadError(JSON.stringify(raw)).what).toBe("criteria")
})

// AI-written.
test("a point id outside the pattern is rejected", () => {
  for (const id of ["Summary", "1summary", "summary-filled", "_summary", ""]) {
    const raw = JSON.parse(baselineJson)
    raw.parts[0].points[0].id = id
    expect(loadError(JSON.stringify(raw)).what).toBe("criteria")
  }
})

// AI-written.
test("a point id repeated in another part is rejected with that id", () => {
  const raw = JSON.parse(baselineJson)
  raw.parts[1].points.push({ ...raw.parts[0].points[0] })
  expect(loadError(JSON.stringify(raw)).message).toContain(`point id ${raw.parts[0].points[0].id} appears more than once`)
})

// AI-written.
test("one stub gives one scripted result and leaves eleven judged points", () => {
  const { scripted, judged } = dispatch(baseline, { summary_filled: stub }, "")
  expect(scripted).toEqual([{ id: "summary_filled", status: "pass", evidence: "stubbed" }])
  expect(judged.flatMap((part) => part.points.map((point) => point.id))).toEqual(
    pointIds(baseline).filter((id) => id !== "summary_filled"),
  )
  expect(judged.map((part) => part.id)).toEqual(baseline.parts.map((part) => part.id))
})

// AI-written.
test("a part whose points are all scripted is dropped", () => {
  const { judged } = dispatch(baseline, { prompt_filled: stub, prompt_matches: stub }, "")
  expect(judged.map((part) => part.id)).toEqual(["problem", "summary", "verification"])
})

// AI-written.
test("scripted results follow criteria order, not registry order", () => {
  const { scripted } = dispatch(baseline, { prompt_filled: stub, summary_filled: stub, verification_filled: stub }, "")
  expect(scripted.map((result) => result.id)).toEqual(["summary_filled", "verification_filled", "prompt_filled"])
})

// AI-written.
test("each handler gets the description", () => {
  const seen: string[] = []
  const record: Handler = (description) => {
    seen.push(description)
    return { status: "pass", evidence: "seen" }
  }
  dispatch(baseline, { summary_filled: record, verification_filled: record }, "## Summary\n\nbody")
  expect(seen).toEqual(["## Summary\n\nbody", "## Summary\n\nbody"])
})

// AI-written.
test("a handler result can't replace the point's ID", () => {
  const sneaky = (() => ({ status: "pass", evidence: "e", id: "other" })) as Handler
  expect(dispatch(baseline, { summary_filled: sneaky }, "").scripted.map((result) => result.id)).toEqual(["summary_filled"])
})

// AI-written.
test("inherited registry properties are ignored", () => {
  const criteria: Criteria = {
    parts: [{ id: "odd", title: "Odd", points: [{ id: "constructor", label: "L", question: "Q?", priority: "polish" }] }],
  }
  const inherited: Handlers = Object.create({ summary_filled: stub })
  expect(dispatch(criteria, {}, "")).toEqual({ scripted: [], judged: criteria.parts })
  expect(dispatch(baseline, inherited, "").scripted).toEqual([])
})

// AI-written.
test("no handlers leaves every part judged unchanged", () => {
  expect(dispatch(baseline, {}, "")).toEqual({ scripted: [], judged: baseline.parts })
})

for (const [file, results] of Object.entries(expected)) {
  // AI-written.
  test(`${file} gives the baseline script results through dispatch`, async () => {
    const body = await Bun.file(`${import.meta.dir}/fixtures/messages/${file}`).text()
    const { scripted } = dispatch(baseline, scriptHandlers, body)
    expect(scripted).toEqual([...Schema.decodeUnknownSync(Schema.Array(CriterionResult), { onExcessProperty: "error" })(results)])
  })
}
