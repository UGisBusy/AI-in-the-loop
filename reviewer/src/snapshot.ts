import { link, mkdir, writeFile } from "node:fs/promises"
import { dirname, join, resolve } from "node:path"
import { Data, Effect } from "effect"

export class SnapshotError extends Data.TaggedError("SnapshotError")<{
  readonly reason: "stale_head" | "unsupported_snapshot" | "git_failed"
  readonly detail: string
}> {
  override get message() {
    return `${this.reason}: ${this.detail}`
  }
}

export type Omitted = { readonly path: string; readonly kind: "symlink" | "gitlink" | "lfs_pointer" }

export type Bounds = { readonly maxFiles: number; readonly maxBytes: number }

export type Snapshot = { readonly files: number; readonly bytes: number; readonly omitted: ReadonlyArray<Omitted> }

type Entry = { readonly mode: string; readonly type: string; readonly oid: string; readonly size: number; readonly path: string }

const LFS = Buffer.from("version https://git-lfs.github.com/spec/v1")

export const git = (repo: string, args: ReadonlyArray<string>, stdin?: Uint8Array, env?: Readonly<Record<string, string>>) =>
  Effect.tryPromise({
    try: async (signal) => {
      const child = Bun.spawn(["git", "-C", repo, ...args], { signal, stdin: stdin ?? "ignore", stdout: "pipe", stderr: "pipe", ...(env === undefined ? {} : { env: { ...process.env, ...env } }) })
      const [out, err, code] = await Promise.all([new Response(child.stdout).arrayBuffer(), new Response(child.stderr).text(), child.exited])
      if (code !== 0) throw new Error(`git ${args[0]}: ${err.slice(0, 300)}`)
      return Buffer.from(out)
    },
    catch: (error) => new SnapshotError({ reason: "git_failed", detail: error instanceof Error ? error.message : String(error) }),
  })

const unsupported = (detail: string) => new SnapshotError({ reason: "unsupported_snapshot", detail })

const safe = (path: string) =>
  path !== "" && !path.startsWith("/") && path.split("/").every((part) => part !== "" && part !== "." && part !== ".." && part.toLowerCase() !== ".git")

const tree = (repo: string, sha: string) =>
  git(repo, ["ls-tree", "-r", "-l", "-z", "--full-tree", sha]).pipe(
    Effect.flatMap((out) => Effect.try({
      try: () => new TextDecoder("utf-8", { fatal: true }).decode(out).split("\0").filter(Boolean).map((line): Entry => {
        const tab = line.indexOf("\t")
        const [mode, type, oid, size] = line.slice(0, tab).split(/ +/)
        if (tab < 0 || !mode || !oid || !type || !/^[0-9a-f]{40}$/.test(oid) ||
            !(type === "commit" && mode === "160000" || type === "blob" && size && /^\d+$/.test(size))) {
          throw new Error("invalid tree entry")
        }
        return { mode, type, oid, size: Number(size), path: line.slice(tab + 1) }
      }),
      catch: () => unsupported("invalid tree metadata or non-UTF-8 path"),
    }))
  )

const readBlobs = (repo: string, oids: ReadonlyArray<string>) =>
  git(repo, ["cat-file", "--batch"], Buffer.from(oids.map((oid) => `${oid}\n`).join(""))).pipe(
    Effect.flatMap((out) => {
      const blobs = new Map<string, Buffer>()
      let at = 0
      for (const oid of oids) {
        const newline = out.indexOf(10, at)
        const [gotOid, type, size] = out.subarray(at, newline).toString("utf8").split(" ")
        const length = Number(size)
        if (gotOid !== oid || type !== "blob" || !Number.isSafeInteger(length) || length < 0 || newline < 0 || out[newline + 1 + length] !== 10) {
          return Effect.fail(new SnapshotError({ reason: "git_failed", detail: `cat-file returned ${gotOid} ${type} for ${oid}` }))
        }
        blobs.set(oid, out.subarray(newline + 1, newline + 1 + length))
        at = newline + 1 + length + 1
      }
      return Effect.succeed(blobs)
    }),
  )

export const verifyHead = (repo: string, ref: string, expected: string) =>
  git(repo, ["rev-parse", "--verify", `${ref}^{commit}`]).pipe(
    Effect.map((out) => out.toString("utf8").trim()),
    Effect.filterOrFail(
      (sha) => sha === expected,
      (sha) => new SnapshotError({ reason: "stale_head", detail: `${ref} is ${sha}, the pull request says ${expected}` }),
    ),
  )

const changedUnsupported = (repo: string, mergeBase: string, head: string, lfsHeads: ReadonlySet<string>) =>
  git(repo, ["diff", "--raw", "-z", "--no-renames", mergeBase, head]).pipe(
    Effect.map((out) => {
      const parts = out.toString("utf8").split("\0").filter(Boolean)
      const paths: string[] = []
      for (let i = 0; i < parts.length; i += 2) {
        const [oldMode, newMode] = parts[i]!.slice(1).split(" ")
        const path = parts[i + 1]!
        if (oldMode === "160000" || newMode === "160000" || lfsHeads.has(path)) paths.push(path)
      }
      return paths
    }),
  )

export const materialize = (repo: string, head: string, mergeBase: string, target: string, bounds: Bounds) =>
  Effect.gen(function* () {
    const entries = yield* tree(repo, head)
    const unsafe = entries.find((entry) => !safe(entry.path))
    if (unsafe) return yield* unsupported(`unsafe path ${JSON.stringify(unsafe.path)}`)

    const files = entries.filter((entry) => entry.mode === "100644" || entry.mode === "100755")
    if (entries.length > bounds.maxFiles) return yield* unsupported("file limit exceeded")
    const sizes = new Map(files.map((entry) => [entry.oid, entry.size]))
    const bytes = [...sizes.values()].reduce((sum, size) => sum + size, 0)
    if (bytes > bounds.maxBytes) return yield* unsupported(`${bytes} bytes exceed ${bounds.maxBytes}`)
    const blobs = yield* readBlobs(repo, [...sizes.keys()])

    const lfs = new Set(files.filter((entry) => blobs.get(entry.oid)?.subarray(0, LFS.length).equals(LFS)).map((entry) => entry.path))
    const changed = yield* changedUnsupported(repo, mergeBase, head, lfs)
    if (changed.length > 0) return yield* unsupported(`the diff changes content the judge cannot read: ${changed.join(", ")}`)

    yield* Effect.tryPromise({
      try: async () => {
        await mkdir(dirname(resolve(target)), { recursive: true })
        await mkdir(target)
        const written = new Map<string, string>()
        for (const entry of files) {
          if (lfs.has(entry.path)) continue
          const path = join(target, entry.path)
          await mkdir(dirname(path), { recursive: true })
          const key = entry.oid + entry.mode
          const existing = written.get(key)
          if (existing) await link(existing, path)
          else {
            const blob = blobs.get(entry.oid)
            if (!blob) throw new Error("missing blob")
            await writeFile(path, blob, { flag: "wx", mode: entry.mode === "100755" ? 0o755 : 0o644 })
            written.set(key, path)
          }
        }
      },
      catch: () => unsupported("cannot create a fresh candidate tree with distinct paths"),
    })

    const omitted: Omitted[] = entries.flatMap((entry): Omitted[] => {
      if (entry.mode === "120000") return [{ path: entry.path, kind: "symlink" }]
      if (entry.mode === "160000") return [{ path: entry.path, kind: "gitlink" }]
      if (lfs.has(entry.path)) return [{ path: entry.path, kind: "lfs_pointer" }]
      return []
    })
    return { files: files.length - lfs.size, bytes, omitted } satisfies Snapshot
  })

export const checkoutTrusted = (repo: string, sha: string, target: string) =>
  Effect.gen(function* () {
    yield* Effect.tryPromise({ try: () => mkdir(target), catch: () => unsupported("cannot create a fresh trusted checkout") })
    yield* git(target, ["init", "--quiet"])
    yield* git(target, ["fetch", "--quiet", "--depth", "1", `file://${resolve(repo)}`, sha])
    yield* git(target, ["-c", "advice.detachedHead=false", "checkout", "--quiet", "--detach", "FETCH_HEAD"])
    yield* verifyHead(target, "HEAD", sha)
  })
