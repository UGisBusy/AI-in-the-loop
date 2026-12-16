import { expect, test } from "bun:test"

const run = (...args: string[]) =>
  Bun.spawnSync(["bun", "src/cli.ts", ...args], { cwd: `${import.meta.dir}/..` })

// AI-written.
test("help lists every command", () => {
  const out = run("--help").stdout.toString()
  for (const command of ["review", "publish", "replay", "doctor", "relay"]) {
    expect(out).toContain(command)
  }
})

// AI-written.
test("an unbuilt command exits non-zero", () => {
  expect(run("publish", "--repo", "a/b", "--pr", "1", "--result", "r.json").exitCode).not.toBe(0)
})
