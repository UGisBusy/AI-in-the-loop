import { afterAll, beforeAll, expect, test } from "bun:test"
import { mkdtemp, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { Effect, Layer, Schema } from "effect"
import { issueLease, serveBroker } from "../src/broker.ts"
import { makeJudge } from "../src/judge.ts"
import { encodeResult, Result } from "../src/outcome.ts"
import { loadProfile } from "../src/profile.ts"
import { startMockProvider } from "./mock-provider.ts"
import { ReviewRequest } from "../src/context.ts"
import { doubles } from "./doubles.ts"
import { diff } from "../src/facts.ts"
import { type CommentWithPermission, Forge, type PullRequest } from "../src/forge/Forge.ts"
import { type Judge, type Judged, review } from "../src/review.ts"
import { decodeStrict, Sha } from "../src/schema.ts"

const root = await mkdtemp(join(tmpdir(), "prq-review-"))
afterAll(() => rm(root, { recursive: true, force: true }))
const sh = (cmd: string, cwd = root) => {
  const result = Bun.spawnSync(["sh", "-c", cmd], { cwd, env: { PATH: process.env.PATH ?? "", HOME: root, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1", GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" } })
  if (result.exitCode !== 0) throw new Error(`${cmd}: ${result.stderr}`)
  return result.stdout.toString().trim()
}

const criteria = Effect.runSync(doubles.loadCriteria(await Bun.file(`${import.meta.dir}/fixtures/criteria.json`).text()))
const description = await Bun.file(`${import.meta.dir}/fixtures/messages/linkedin-mcp-server-pr1415.md`).text()
const JUDGED = criteria.parts.flatMap((part) => part.points.map((point) => point.id)).filter((id) => !["summary_filled", "verification_filled", "prompt_filled"].includes(id))
let trusted: Sha
let base: Sha
let head: Sha
let n = 0

beforeAll(() => {
  const work = join(root, "work")
  sh(`mkdir -p ${work} && cd ${work} && git init -q -b main && printf 'rules\\n' > AGENTS.md && git add -A && git commit -qm base`)
  base = Schema.decodeUnknownSync(Sha)(sh("git rev-parse HEAD", work))
  sh("git switch -qc feature && printf 'new\\n' > feature.py && printf 'Größe ✓\\n' > notes.md && git add -A && git commit -qm 'feat: Add the feature' -m 'Body line.'", work)
  head = Schema.decodeUnknownSync(Sha)(sh("git rev-parse HEAD", work))
  sh("git switch -q main && printf 'more rules\\n' >> AGENTS.md && git commit -qam 'docs: More rules'", work)
  trusted = Schema.decodeUnknownSync(Sha)(sh("git rev-parse HEAD", work))
  sh(`git clone -q --bare ${work} origin.git && git -C origin.git update-ref refs/pull/7/head ${head}`)
})

const freshClone = () => {
  const dir = join(root, `clone-${++n}`)
  sh(`git clone -q origin.git ${dir}`)
  return dir
}

const forge = (patch: { trigger?: Partial<CommentWithPermission>; pr?: Partial<PullRequest> } = {}) =>
  Layer.succeed(Forge, {
    pullRequest: () => Effect.succeed({ number: 7, title: "Add the feature", body: description, author: "bob", headSha: head, baseSha: base, baseRef: "main", ...patch.pr }),
    comment: () => Effect.succeed({ id: "900", body: "/review", author: "alice", authorIsBot: false, issueNumber: 7, permission: "admin", ...patch.trigger }),
    comments: () => Effect.succeed([]),
    createComment: () => Effect.die("no writes in review"),
    updateComment: () => Effect.die("no writes in review"),
    headRef: (pr) => `refs/pull/${pr}/head`,
    fetchEnv: {},
  })

const judged = (failure?: Judged["failure"]): Judged => ({ failure, agent: { kind: "fake", version: "1" }, herdr: null, model: "m", usage: "unknown" })

const writing = (report: (request: ReviewRequest) => string | undefined, calls: ReviewRequest[] = [], failure?: Judged["failure"]): Judge => (request, paths) =>
  Effect.promise(async () => {
    calls.push(request)
    const text = report(request)
    if (text !== undefined) await Bun.write(join(paths.output, "report.json"), text)
    return judged(failure)
  })

const valid = (request: ReviewRequest) =>
  JSON.stringify({ version: 1, head_sha: request.review.head_sha, criteria: JUDGED.map((id) => ({ id, status: "pass", evidence: "ok" })) })

const go = (judge: Judge, patch?: Parameters<typeof forge>[0]) => {
  const workDir = join(root, `run-${++n}`)
  const run = { repository: "owner/repo", pr: 7, trigger_comment_id: "900", trusted_sha: trusted, run_id: "1", run_attempt: 1 }
  return Effect.runPromise(
    review({
      repo: { owner: "owner", name: "repo" }, run, repoDir: freshClone(), workDir, criteria, model: "m",
      bounds: { maxFiles: 100, maxBytes: 1_000_000, diffBytes: 100_000 },
      prepareWith: doubles, encodeRequest: doubles.encodeRequest, judge,
    }).pipe(Effect.provide(forge(patch))),
  ).then((result) => ({ result, workDir }))
}

// AI-written.
test("an authorized review judges the head against the trusted rules and merges all twelve points", async () => {
  const calls: ReviewRequest[] = []
  const { result, workDir } = await go(writing(valid, calls))
  expect(result.outcome._tag).toBe("reviewed")
  if (result.outcome._tag === "reviewed") {
    expect(result.outcome.criteria.map(({ id }) => id)).toEqual(criteria.parts.flatMap((part) => part.points.map(({ id }) => id)))
  }
  expect(result.review).toMatchObject({ trusted_sha: trusted, base_sha: base, merge_base: base, head_sha: head })
  expect(result.usage).toBe("unknown")
  expect(await readFile(join(workDir, "candidate", "feature.py"), "utf8")).toBe("new\n")
  expect(await readFile(join(workDir, "workspace", "AGENTS.md"), "utf8")).toBe("rules\nmore rules\n")
  const request = await Effect.runPromise(decodeStrict(ReviewRequest, "request")(await Bun.file(join(workDir, "output", "request.json")).json()))
  expect(request.description).toBe(description)
  expect(request.judge.flatMap((part) => part.points.map(({ id }) => id))).toEqual(JUDGED)
  expect(request.scripted).toHaveLength(3)
  expect(request.linked_issues).toEqual([])
  expect(request.commits).toEqual([{ sha: head, message: "feat: Add the feature\n\nBody line." }])
  expect(await readFile(join(workDir, "output", "diff.patch"), "utf8")).toContain("+new")
  expect(calls).toHaveLength(1)
})

// AI-written.
test("the diff goes byte for byte to diff.patch and stays out of request.json", async () => {
  const { workDir } = await go(writing(valid))
  const facts = await Effect.runPromise(diff(freshClone(), base, head, 100_000))
  expect(facts).toContain("+Größe ✓")
  expect(await readFile(join(workDir, "output", "diff.patch"))).toEqual(Buffer.from(facts))
  expect(await Bun.file(join(workDir, "output", "request.json")).json()).not.toHaveProperty("diff")
})

// AI-written.
test("a pull request without changes gets an empty diff.patch", async () => {
  const { result, workDir } = await go(writing(valid), { pr: { baseSha: head } })
  expect(result.review?.merge_base).toBe(head)
  expect(await readFile(join(workDir, "output", "diff.patch"))).toEqual(Buffer.alloc(0))
})

// AI-written.
test("a multiline terminal event yields a reviewed result with separate cache totals", async () => {
  const mock = startMockProvider(() => "stream-multiline")
  const profile = Effect.runSync(loadProfile(await Bun.file(join(import.meta.dir, "../profiles/claude.toml")).text()))
  const budget = { requests: 2, request_bytes: 4096, response_bytes: 4096, in_flight: 1, deadline_seconds: 30 }
  const lease = issueLease("m", profile.routes, budget)
  const socket = join(root, "broker.sock")
  try {
    const judge = makeJudge({
      profile, prq: "", herdr: "", image: "", timing: { pollMs: 1, serverReadyMs: 100, reviewMs: 100 },
      inference: { model: "m", budget, executable: { _tag: "release", archive: "" }, access: { _tag: "subscription" } },
    }, ({ mounts }) => Effect.scoped(Effect.gen(function* () {
      const broker = yield* serveBroker({ socket, upstream: mock.url, upstreamToken: "fixture", lease })
      yield* Effect.promise(async () => {
        const response = await fetch("http://broker/v1/messages", {
          unix: socket, method: "POST", headers: { "x-api-key": lease.token },
          body: JSON.stringify({ model: lease.model, stream: true }),
        })
        await response.text()
        const request = Schema.decodeUnknownSync(ReviewRequest)(await Bun.file(join(mounts.output, "request.json")).json())
        await Bun.write(join(mounts.output, "report.json"), valid(request))
      })
      return { broker: broker.snapshot(), driver: yield* Effect.result(Effect.succeed(undefined)), screen: "" }
    })))
    const { result } = await go(judge)
    const saved = Effect.runSync(decodeStrict(Result, "result")(JSON.parse(encodeResult(result))))
    expect(saved.outcome._tag).toBe("reviewed")
    expect(saved.usage).toEqual({ input_tokens: 5, cache_creation_input_tokens: 1632, cache_read_input_tokens: 12804, output_tokens: 9 })
  } finally {
    await mock.server.stop(true)
  }
})

// AI-written.
test("an unauthorized trigger ends before any snapshot or judge", async () => {
  const calls: ReviewRequest[] = []
  const { result } = await go(writing(valid, calls), { trigger: { permission: "read" } })
  expect(result.outcome).toMatchObject({ _tag: "infrastructure", reason: "unauthorized" })
  expect(result.review).toBeNull()
  expect(calls).toHaveLength(0)
})

// AI-written.
test("a head that moved after the pull request was read ends as stale_head without a judge", async () => {
  const calls: ReviewRequest[] = []
  const { result } = await go(writing(valid, calls), { pr: { headSha: base } })
  expect(result.outcome).toMatchObject({ _tag: "infrastructure", reason: "stale_head" })
  expect(calls).toHaveLength(0)
})

// AI-written.
test("a judge failure, a missing report and an invalid report each end as infrastructure with the review identity", async () => {
  const failing: Judge = () => Effect.succeed(judged({ reason: "timeout", detail: "slow" }))
  const cases: Array<[Judge, string]> = [
    [failing, "timeout"],
    [writing(() => undefined), "report_missing"],
    [writing(() => "{}"), "report_invalid"],
  ]
  for (const [judge, reason] of cases) {
    const { result } = await go(judge)
    expect(result.outcome).toMatchObject({ _tag: "infrastructure", reason })
    expect(result.review?.head_sha).toBe(head)
  }
})

// AI-written.
test("a prompt Herdr calls stalled still counts when the agent wrote a valid report", async () => {
  const stalled = { reason: "agent_prompt_stalled" as const, detail: "no work observed" }
  expect((await go(writing(valid, [], stalled))).result.outcome._tag).toBe("reviewed")
  expect((await go(writing(() => undefined, [], stalled))).result.outcome).toMatchObject({ _tag: "infrastructure", reason: "agent_prompt_stalled" })
  expect((await go(writing(valid, [], { reason: "timeout", detail: "slow" }))).result.outcome).toMatchObject({ _tag: "infrastructure", reason: "timeout" })
})

// AI-written.
test("a truncated diff identifies its byte limit and original size", async () => {
  const repo = freshClone()
  const full = await Effect.runPromise(diff(repo, base, head, 2_000_000))
  expect(await Effect.runPromise(diff(repo, base, head, 20))).toBe(
    full.slice(0, 20) + "\n[diff cut at 20 of " + Buffer.byteLength(full) + " bytes]\n",
  )
})

// AI-written.
test("editing the writable request cannot change the expected report head", async () => {
  const { result } = await go((request, paths) => Effect.promise(async () => {
    const modified = { ...request, review: { ...request.review, head_sha: base } }
    await Bun.write(join(paths.output, "request.json"), JSON.stringify(modified))
    await Bun.write(join(paths.output, "report.json"), valid(modified))
    return judged()
  }))
  expect(result.outcome).toMatchObject({ _tag: "infrastructure", reason: "report_invalid" })
})
