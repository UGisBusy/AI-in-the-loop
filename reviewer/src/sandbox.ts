import { mkdtemp, rm, stat, statfs, writeFile } from "node:fs/promises"
import { dirname, join, resolve } from "node:path"
import { Data, Effect, Schema } from "effect"
import type { Profile } from "./profile.ts"

export const RUNTIME = "runsc-prq"
export const LABEL = "prq.review"
export const SOCKET_DIR = "/run/prq"
export const RELAY_PORT = 8317

export const OUTPUT_BYTES = 16 * 1024 * 1024
export const LIMITS = { memory_mb: 1024, pids: 128, cpus: 2, nofile: 1024, tmpfs_mb: 256 } satisfies Profile["limits"]

export type SandboxSpec = {
  readonly name: string
  readonly image: string
  readonly env: Readonly<Record<string, string>>
  readonly command?: ReadonlyArray<string>
  readonly mounts: {
    readonly workspace: string
    readonly candidate: string
    readonly output: string
    readonly socketDir: string
    readonly herdr: string
    readonly prq: string
  }
}

export class SandboxError extends Data.TaggedError("SandboxError")<{
  readonly reason: "runtime_unavailable" | "out_of_memory" | "command_failed"
  readonly detail: string
}> {
  override get message() {
    return `${this.reason}: ${this.detail}`
  }
}

export type Exec = { readonly code: number; readonly stdout: string; readonly stderr: string }

export const runArgs = (spec: SandboxSpec): ReadonlyArray<string> => {
  const { mounts } = spec
  const limits = LIMITS
  const env = { ...spec.env, HOME: "/tmp/home", TERM: "xterm-256color", HERDR_SOCKET_PATH: "/tmp/herdr.sock", GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "safe.bareRepository", GIT_CONFIG_VALUE_0: "explicit" }
  return [
    "create", "--pull", "never",
    "--name", spec.name,
    "--label", `${LABEL}=1`,
    "--runtime", RUNTIME,
    "--network", "none",
    "--cap-drop", "ALL",
    "--security-opt", "no-new-privileges",
    "--read-only",
    "--user", "1000:1000",
    "--memory", `${limits.memory_mb}m`,
    "--memory-swap", `${limits.memory_mb}m`,
    "--pids-limit", String(limits.pids),
    "--cpus", String(limits.cpus),
    "--ulimit", `nofile=${limits.nofile}:${limits.nofile}`,
    "--tmpfs", `/tmp:rw,exec,nosuid,nodev,size=${limits.tmpfs_mb}m,uid=1000,gid=1000,mode=0700`,
    "--volume", `${resolve(mounts.workspace)}:/workspace:ro`,
    "--volume", `${resolve(mounts.candidate)}:/candidate:ro`,
    "--volume", `${resolve(mounts.output)}:/output:rw`,
    "--volume", `${resolve(mounts.socketDir)}:${SOCKET_DIR}:ro`,
    "--volume", `${resolve(mounts.herdr)}:/opt/herdr/herdr:ro`,
    "--volume", `${resolve(mounts.prq)}:/opt/prq/prq:ro`,
    "--workdir", "/workspace",
    ...Object.entries(env).flatMap(([key, value]) => ["--env", `${key}=${value}`]),
    spec.image,
    ...(spec.command ?? []),
  ]
}

export const docker = (args: ReadonlyArray<string>, timeoutMs = 60_000) =>
  Effect.tryPromise({
    try: async (signal): Promise<Exec> => {
      const child = Bun.spawn(["docker", ...args], { stdout: "pipe", stderr: "pipe", signal, timeout: timeoutMs })
      const [stdout, stderr, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited])
      return { code, stdout, stderr }
    },
    catch: (error) => new SandboxError({ reason: "command_failed", detail: String(error) }),
  })

const checked = (args: ReadonlyArray<string>, timeoutMs?: number) =>
  docker(args, timeoutMs).pipe(
    Effect.flatMap((result) =>
      result.code === 0
        ? Effect.succeed(result.stdout)
        : Effect.fail(new SandboxError({ reason: "command_failed", detail: `docker ${args[0]}: ${result.stderr.slice(0, 600)}` })),
    ),
  )

const remove = (id: string) => checked(["rm", "--force", "--volumes", id], 30_000).pipe(Effect.orDie)

export const startSandbox = (spec: SandboxSpec) =>
  Effect.gen(function* () {
    yield* doctor({ outputDir: spec.mounts.output })
    const id = yield* Effect.acquireRelease(checked(runArgs(spec)).pipe(Effect.map((out) => out.trim())), remove)
    yield* checked(["start", id])
    return {
      name: spec.name,
      exec: (args: ReadonlyArray<string>, timeoutMs?: number) => docker(["exec", id, ...args], timeoutMs),
      oomKilled: checked(["inspect", "--format", "{{.State.OOMKilled}}", id]).pipe(
        Effect.map((out) => out.trim() === "true"),
      ),
    }
  })

export type Doctor = { readonly outputDir: string; readonly maxOutputBytes?: number }

const unavailable = (detail: string) => new SandboxError({ reason: "runtime_unavailable", detail })

export const checkRuntime = (runtimes: string) =>
  Effect.gen(function* () {
    const json = yield* Effect.try({
      try: (): unknown => JSON.parse(runtimes),
      catch: () => unavailable("invalid Docker runtime list"),
    })
    const runtime = Schema.Struct({ runtimeArgs: Schema.optionalKey(Schema.Array(Schema.String)) })
    const decoded = yield* Schema.decodeUnknownEffect(Schema.Struct({ [RUNTIME]: runtime }))(json).pipe(
      Effect.mapError(() => unavailable(`docker has no usable runtime ${RUNTIME}`)),
    )
    if (!decoded[RUNTIME].runtimeArgs?.includes("--host-uds=open")) {
      return yield* unavailable(`${RUNTIME} lacks --host-uds=open`)
    }
  })

export const doctor = (options: Doctor) =>
  checked(["info", "--format", "{{json .Runtimes}}"]).pipe(
    Effect.mapError(() => unavailable("docker is not reachable")),
    Effect.flatMap(checkRuntime),
    Effect.andThen(checkOutputDir(options)),
  )

export const checkCase = async (outputDir: string) => {
  const probe = await mkdtemp(join(outputDir, ".case-"))
  try {
    await writeFile(join(probe, "a"), "")
    if (await Bun.file(join(probe, "A")).exists()) throw new Error(`${outputDir} is case-insensitive`)
  } finally {
    await rm(probe, { recursive: true, force: true })
  }
}

export const checkOutputDir = ({ outputDir, maxOutputBytes = OUTPUT_BYTES }: Doctor) =>
  Effect.tryPromise({
    try: async () => {
      const fs = await statfs(outputDir)
      if (fs.blocks * fs.bsize !== OUTPUT_BYTES || maxOutputBytes < OUTPUT_BYTES) {
        throw new Error(`${outputDir} requires a separate 16 MiB filesystem`)
      }
      const here = await stat(outputDir)
      const parent = await stat(dirname(resolve(outputDir)))
      if (here.dev === parent.dev || !here.isDirectory()) throw new Error("output must be a separate mount")
      await checkCase(outputDir)
    },
    catch: (error) => unavailable(error instanceof Error ? error.message : String(error)),
  })
