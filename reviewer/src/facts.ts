import { Effect } from "effect"
import type { Commit } from "./context.ts"
import { Sha, decodeStrict } from "./schema.ts"
import { git, SnapshotError, verifyHead } from "./snapshot.ts"

export const fetchPullRequest = (repo: string, headRef: string, env: Readonly<Record<string, string>>, head: Sha, base: Sha) =>
  Effect.gen(function* () {
    yield* git(repo, ["fetch", "--quiet", "--no-tags", "origin", `+${headRef}:refs/prq/head`, base], undefined, env)
    yield* verifyHead(repo, "refs/prq/head", head)
    yield* git(repo, ["cat-file", "-e", `${base}^{commit}`])
    const mergeBase = (yield* git(repo, ["merge-base", base, head])).toString("utf8").trim()
    return yield* decodeSha(mergeBase)
  })

const decodeSha = (value: string) => decodeStrict(Sha, "git revision")(value).pipe(
  Effect.mapError(() => new SnapshotError({ reason: "git_failed", detail: "invalid git revision" })),
)

export const commits = (repo: string, mergeBase: Sha, head: Sha) =>
  Effect.gen(function* () {
    const out = yield* git(repo, ["log", "-z", "--reverse", "--format=%H%x00%B", mergeBase + ".." + head])
    const parts = out.toString("utf8").split("\0")
    const list: Array<typeof Commit.Type> = []
    for (let i = 0; i + 1 < parts.length; i += 2) {
      const sha = yield* decodeSha(parts[i] ?? "")
      list.push({ sha, message: (parts[i + 1] ?? "").replace(/\n+$/, "") })
    }
    return list
  })

export const diff = (repo: string, mergeBase: Sha, head: Sha, maxBytes: number) =>
  git(repo, ["diff", "--no-color", "--no-ext-diff", "--no-textconv", mergeBase, head]).pipe(
    Effect.map((out) =>
      out.length > maxBytes ? `${out.subarray(0, maxBytes).toString("utf8")}\n[diff cut at ${maxBytes} of ${out.length} bytes]\n` : out.toString("utf8"),
    ),
  )
