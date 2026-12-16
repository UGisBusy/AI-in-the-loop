import { afterAll, expect, test } from "bun:test"
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { Effect, Fiber } from "effect"
import { type SandboxSpec, checkCase, checkOutputDir, checkRuntime, docker, runArgs, startSandbox } from "../src/sandbox.ts"

const root = await mkdtemp(join(tmpdir(), "prq-sandbox-"))
afterAll(() => rm(root, { recursive: true, force: true }))
const output = process.env.PRQ_TEST_OUTPUT
const mounts = {
  workspace: join(root, "workspace"), candidate: join(root, "candidate"),
  socketDir: join(root, "socket"), output: output ?? root,
  herdr: join(root, "herdr"), prq: join(root, "prq"),
}
for (const dir of [mounts.workspace, mounts.candidate, mounts.socketDir]) await mkdir(dir)
for (const file of [mounts.herdr, mounts.prq]) await writeFile(file, "")

const spec = (): SandboxSpec => ({
  name: `prq-test-${crypto.randomUUID()}`, image: "busybox:1.37",
  env: {}, mounts, command: ["sleep", "60"],
})

const flag = (args: ReadonlyArray<string>, name: string) =>
  args.flatMap((item, i) => item === name ? args.slice(i + 1, i + 2) : [])

// AI-written.
test("the Docker invocation requires gVisor, a read-only root and fixed resource limits", () => {
  const args = runArgs(spec())
  for (const [key, value] of Object.entries({
    runtime: "runsc-prq", network: "none", "cap-drop": "ALL", "security-opt": "no-new-privileges",
    user: "1000:1000", memory: "1024m", "memory-swap": "1024m", cpus: "2", "pids-limit": "128",
    ulimit: "nofile=1024:1024",
  })) expect(flag(args, `--${key}`)).toEqual([value])
  expect(args).toContain("--read-only")
  expect(flag(args, "--tmpfs")[0]).toContain("size=256m")
  expect(flag(args, "--volume").filter((v) => !v.endsWith(":ro"))).toEqual([`${mounts.output}:/output:rw`])
})

// AI-written.
test("doctor rejects missing gVisor, missing Unix socket access and malformed diagnostics", () => {
  for (const input of ["null", "{", '{"runc":{}}', '{"runsc-prq":{"runtimeArgs":[]}}']) {
    const result = Effect.runSync(Effect.result(checkRuntime(input)))
    expect(result._tag === "Failure" && result.failure.reason).toBe("runtime_unavailable")
  }
  Effect.runSync(checkRuntime('{"runc":{},"runsc-prq":{"runtimeArgs":["--host-uds=open"]}}'))
})

// AI-written.
test("doctor refuses a shared output filesystem", async () => {
  const result = await Effect.runPromise(Effect.result(checkOutputDir({ outputDir: root })))
  expect(result._tag === "Failure" && result.failure.detail).toContain("16 MiB")
})

// AI-written.
test("doctor checks whether the output filesystem folds case", async () => {
  await writeFile(join(root, "lower"), "")
  const folded = await Bun.file(join(root, "LOWER")).exists()
  expect(await checkCase(root).then(() => false, () => true)).toBe(folded)
})

const exists = async (name: string) => (await Effect.runPromise(docker(["inspect", name]))).code === 0

// AI-written.
test.skipIf(!output)("interrupting gVisor removes the container", async () => {
  const s = spec()
  const ready = Promise.withResolvers<void>()
  const fiber = Effect.runFork(Effect.scoped(startSandbox(s).pipe(
    Effect.tap(() => Effect.sync(() => ready.resolve())),
    Effect.tapError((e) => Effect.sync(() => ready.reject(e))),
    Effect.andThen(Effect.never),
  )))
  try {
    await ready.promise
    expect(await exists(s.name)).toBe(true)
  } finally {
    await Effect.runPromise(Fiber.interrupt(fiber))
  }
  expect(await exists(s.name)).toBe(false)
}, 30_000)

// AI-written.
test.skipIf(!output)("gVisor enforces read-only sources, memory and write limits", async () => {
  const s = spec()
  await Effect.runPromise(Effect.scoped(Effect.gen(function* () {
    const box = yield* startSandbox(s)
    for (const dir of ["/workspace", "/candidate", "/etc"]) {
      expect((yield* box.exec(["touch", `${dir}/probe`])).code).not.toBe(0)
    }
    const memory = yield* box.exec(["cat", "/proc/meminfo"])
    expect(memory.stdout).toMatch(/MemTotal:\s+1048576 kB/)
    for (const [dir, mb] of [["/tmp", 256], ["/output", 16]] as const) {
      const path = `${dir}/${s.name}`
      const write = yield* box.exec(["sh", "-c", 'trap \'rm -f "$1"\' EXIT; dd if=/dev/zero of="$1" bs=1M count="$2"', "test", path, String(mb + 1)])
      expect(write.stderr).toContain("No space left")
    }
  })))
  expect(await exists(s.name)).toBe(false)
}, 30_000)
