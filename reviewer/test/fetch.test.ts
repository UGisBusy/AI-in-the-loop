import { afterAll, beforeAll, expect, test } from "bun:test"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { Effect, Schema } from "effect"
import { fetchPullRequest } from "../src/facts.ts"
import { makeGitHub } from "../src/forge/github.ts"
import { Sha } from "../src/schema.ts"

process.env.GIT_TERMINAL_PROMPT = "0"
process.env.GIT_CONFIG_GLOBAL = "/dev/null"
process.env.GIT_CONFIG_NOSYSTEM = "1"

const TOKEN = "ghs_test"
const root = await mkdtemp(join(tmpdir(), "prq-fetch-"))
const sh = (cmd: string) => {
  const result = Bun.spawnSync(["sh", "-c", cmd], { cwd: root, env: { ...process.env, HOME: root, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" } })
  if (result.exitCode !== 0) throw new Error(`${cmd}: ${result.stderr}`)
  return result.stdout.toString().trim()
}

let server: ReturnType<typeof Bun.serve>
let elsewhere: ReturnType<typeof Bun.serve>
let serverUrl: string
const elsewhereAuth: Array<string | null> = []
let base: Sha
let head: Sha

beforeAll(() => {
  sh("git init -q -b main work && cd work && printf 'a\\n' > a && git add -A && git commit -qm base")
  base = Schema.decodeUnknownSync(Sha)(sh("git -C work rev-parse HEAD"))
  sh("cd work && git switch -qc feature && printf 'b\\n' > b && git add -A && git commit -qm feature")
  head = Schema.decodeUnknownSync(Sha)(sh("git -C work rev-parse HEAD"))
  sh(`git clone -q --bare work private.git && git -C private.git update-ref refs/pull/7/head ${head} && git -C private.git update-server-info`)
  const expected = `basic ${Buffer.from(`x-access-token:${TOKEN}`).toString("base64")}`
  server = Bun.serve({
    port: 0,
    fetch: (request) => {
      if (request.headers.get("authorization")?.toLowerCase() !== expected.toLowerCase()) {
        return new Response("", { status: 401, headers: { "www-authenticate": 'Basic realm="private"' } })
      }
      const file = Bun.file(join(root, "private.git", new URL(request.url).pathname.replace(/^\/private\.git\//, "")))
      return file.exists().then((exists) => exists ? new Response(file) : new Response("", { status: 404 }))
    },
  })
  serverUrl = `http://127.0.0.1:${server.port}`
  elsewhere = Bun.serve({
    port: 0,
    fetch: (request) => {
      elsewhereAuth.push(request.headers.get("authorization"))
      return server.fetch(request)
    },
  })
  sh(`git clone -q --no-checkout --branch main --single-branch work trusted && git -C trusted remote set-url origin ${serverUrl}/private.git`)
})

afterAll(async () => {
  server.stop(true)
  elsewhere.stop(true)
  await rm(root, { recursive: true, force: true })
})

const forge = () => makeGitHub({ token: TOKEN, serverUrl })

test("the pull request fetch from a private repository sends the workflow token", async () => {
  const mergeBase = await Effect.runPromise(fetchPullRequest(join(root, "trusted"), "refs/pull/7/head", forge().fetchEnv, head, base))
  expect(mergeBase).toBe(base)
})

test("the pull request fetch from a private repository fails without the token", async () => {
  const exit = await Effect.runPromiseExit(fetchPullRequest(join(root, "trusted"), "refs/pull/7/head", {}, head, base))
  expect(exit._tag).toBe("Failure")
})

test("the pull request fetch does not follow a redirect to another origin with the token", async () => {
  const redirecting = Bun.serve({
    port: 0,
    fetch: (request) => {
      const url = new URL(request.url)
      return Response.redirect(`http://127.0.0.1:${elsewhere.port}${url.pathname}${url.search}`, 301)
    },
  })
  const dir = join(root, "redirected")
  sh(`git clone -q --no-checkout --branch main --single-branch work ${dir} && git -C ${dir} remote set-url origin http://127.0.0.1:${redirecting.port}/private.git`)
  const github = makeGitHub({ token: TOKEN, serverUrl: `http://127.0.0.1:${redirecting.port}` })
  const exit = await Effect.runPromiseExit(fetchPullRequest(dir, "refs/pull/7/head", github.fetchEnv, head, base))
  redirecting.stop(true)
  expect(exit._tag).toBe("Failure")
  expect(elsewhereAuth).toEqual([])
})
