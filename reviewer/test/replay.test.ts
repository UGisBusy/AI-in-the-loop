import { afterAll, expect, test } from "bun:test"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { Effect } from "effect"
import { handlers } from "../src/checks.ts"
import { Result } from "../src/outcome.ts"
import { loadContext, replay } from "../src/replay.ts"
import { decodeStrict } from "../src/schema.ts"
import { doubles } from "./doubles.ts"

const criteriaPath = join(import.meta.dir, "fixtures/criteria.json")
const criteria = Effect.runSync(doubles.loadCriteria(await Bun.file(criteriaPath).text()))
const root = await mkdtemp(join(tmpdir(), "prq-replay-"))
afterAll(() => rm(root, { recursive: true, force: true }))

for (const pr of [1415, 1480]) {
  const dir = join(import.meta.dir, "fixtures/replay/pr" + pr)
  const contextPath = join(dir, "context.json")
  const judgePath = join(dir, "judge.json")

  // AI-written.
  test("offline replay of PR " + pr + " writes twelve ordered rows and marks usage unknown", async () => {
    const path = join(root, pr + ".json")
    const child = Bun.spawnSync([
      "bun", "test/commands.ts", "replay", "--criteria", criteriaPath, "--context", contextPath,
      "--judge-output", judgePath, "--out", path,
    ], { cwd: join(import.meta.dir, ".."), env: { PATH: process.env.PATH ?? "" } })
    expect(child.exitCode).toBe(0)
    const result = Effect.runSync(decodeStrict(Result, "result")(await Bun.file(path).json()))
    expect(result).toMatchObject({ model: "replay", usage: "unknown", agent: null, herdr: null, run: { pr, run_id: "replay" } })
    expect(result.outcome._tag).toBe("reviewed")
    if (result.outcome._tag !== "reviewed") return
    expect(result.outcome.criteria.map(({ id }) => id)).toEqual(criteria.parts.flatMap((part) => part.points.map(({ id }) => id)))
    expect(result.outcome.criteria.find(({ id }) => id === "summary_filled")?.status).toBe(pr === 1415 ? "pass" : "fail")
    expect(result.outcome.criteria[0]?.status).toBe(pr === 1415 ? "pass" : "fail")
  })
}

const dir = join(import.meta.dir, "fixtures/replay/pr1415")
const context = Effect.runSync(loadContext(await Bun.file(join(dir, "context.json")).text()))
const answers = await Bun.file(join(dir, "judge.json")).text()

// AI-written.
test("changing the frozen description recomputes both the digest and the script results", () => {
  const edited = { ...context, description: "" }
  const result = Effect.runSync(replay(criteria, handlers, edited, answers, doubles))
  expect(result.review.description_sha256).toBe(doubles.descriptionDigest(""))
  expect(result.outcome._tag === "reviewed" && result.outcome.criteria.find(({ id }) => id === "summary_filled")?.status).toBe("fail")
})

// AI-written.
test("replay rejects extra context fields, malformed answers and answers for another head", () => {
  const bad = JSON.stringify({ ...context, scripted: [] })
  expect(Effect.runSyncExit(loadContext(bad))._tag).toBe("Failure")
  for (const raw of ["{", answers.replace(context.review.head_sha, "8".repeat(40)), answers.replace("problem_stated", "summary_filled")]) {
    expect(Effect.runSync(replay(criteria, handlers, context, raw, doubles)).outcome).toMatchObject({
      _tag: "infrastructure", reason: "report_invalid",
    })
  }
})
