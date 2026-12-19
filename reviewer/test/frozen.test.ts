import { afterAll, expect, test } from "bun:test"
import { cp, mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { Effect } from "effect"
import { runFrozen } from "../eval/frozen.ts"
import { doubles } from "./doubles.ts"

const reviewer = join(import.meta.dir, "..")
const criteriaPath = join(import.meta.dir, "fixtures/criteria.json")
const casesDir = join(import.meta.dir, "fixtures/frozen")
const root = await mkdtemp(join(tmpdir(), "prq-frozen-"))
afterAll(() => rm(root, { recursive: true, force: true }))

const run = (dir: string) => Effect.runPromise(runFrozen(criteriaPath, dir, doubles))
const runExit = (dir: string) => Effect.runPromiseExit(runFrozen(criteriaPath, dir, doubles))

/** A temporary copy of the frozen cases that a test can change. */
const copy = async (name: string) => {
  const dir = join(root, name)
  await cp(casesDir, dir, { recursive: true })
  return dir
}

const labelsPath = (dir: string, name: string) => join(dir, name, "expected.json")
const readLabels = async (dir: string, name: string) => Bun.file(labelsPath(dir, name)).json()
const writeLabels = (dir: string, name: string, labels: unknown) => Bun.write(labelsPath(dir, name), JSON.stringify(labels))

// The agreement between sohanksome's labels and the reconstructed judge output, after
// the scripted checks run on the real descriptions. See test/fixtures/frozen/README.md.
const AGREED = 23

// AI-written.
test("the frozen cases give 24 comparisons in case-name order and the measured agreement", async () => {
  const { rows, agreed, total } = await run(casesDir)
  expect(total).toBe(24)
  expect(rows.map((row) => row.case)).toEqual([...Array(12).fill("pr1415"), ...Array(12).fill("pr1480")])
  expect(rows.every((row) => row.got !== "invalid")).toBe(true)
  expect(agreed).toBe(AGREED)
})

// AI-written.
test("flipping one matching label and corrupting the other report change only those rows", async () => {
  const dir = await copy("flip")
  const before = await run(dir)
  const match = before.rows.find((row) => row.case === "pr1415" && row.expected === row.got)!
  const labels = await readLabels(dir, "pr1415")
  for (const label of labels.labels) if (label.id === match.id) label.status = match.expected === "pass" ? "fail" : "pass"
  await writeLabels(dir, "pr1415", labels)
  await Bun.write(join(dir, "pr1480", "judge.json"), "{ not json")

  const after = await run(dir)
  expect(after.total).toBe(24)
  expect(after.rows.filter((row) => row.got === "invalid")).toHaveLength(12)
  expect(after.rows.filter((row) => row.got === "invalid").every((row) => row.case === "pr1480")).toBe(true)
  const pr1415 = (result: typeof before) => result.rows.filter((row) => row.case === "pr1415" && row.expected === row.got).length
  expect(pr1415(after)).toBe(pr1415(before) - 1)
})

// AI-written.
test("labels with a missing, repeated or unexpected point ID are rejected", async () => {
  const original = await readLabels(casesDir, "pr1415")
  const [first, second] = original.labels
  for (const [name, labels] of [
    ["missing", original.labels.slice(1)],
    ["repeated", [...original.labels.slice(1), second]],
    ["unexpected", [...original.labels.slice(1), { id: "not_a_point", status: first.status }]],
  ] as const) {
    const dir = await copy(name)
    await writeLabels(dir, "pr1415", { ...original, labels })
    const exit = await runExit(dir)
    expect(exit._tag).toBe("Failure")
  }
})

// AI-written.
test("labels with an extra field or an unknown status are rejected", async () => {
  const original = await readLabels(casesDir, "pr1415")
  for (const [name, labels] of [
    ["extra-field", { ...original, note: "x" }],
    ["bad-status", { ...original, labels: original.labels.map((l: { id: string }, i: number) => (i === 0 ? { ...l, status: "maybe" } : l)) }],
  ] as const) {
    const dir = await copy(name)
    await writeLabels(dir, "pr1415", labels)
    expect((await runExit(dir))._tag).toBe("Failure")
  }
})

// AI-written.
test("eval/frozen.ts run directly uses the real criteria and request functions", () => {
  const ok = Bun.spawnSync(["bun", "eval/frozen.ts", criteriaPath, casesDir], { cwd: reviewer, env: { PATH: process.env.PATH ?? "" } })
  expect(ok.stderr.toString()).toBe("")
  expect(ok.exitCode).toBe(0)
  expect(ok.stdout.toString()).toContain(`agreement: ${AGREED}/24`)

  const usage = Bun.spawnSync(["bun", "eval/frozen.ts"], { cwd: reviewer, env: { PATH: process.env.PATH ?? "" } })
  expect(usage.exitCode).toBe(2)
  expect(usage.stderr.toString()).toContain("usage: bun eval/frozen.ts <criteria.json> <cases-dir>")
})
