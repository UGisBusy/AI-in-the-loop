#!/usr/bin/env bun
import { readdir, stat } from "node:fs/promises"
import { join } from "node:path"
import { Schema } from "effect"

const path = process.argv.at(-1)
if (!path || process.env.PRQ_LIVE_AUTH || process.env.GITHUB_TOKEN) process.exit(1)
const config = Schema.decodeUnknownSync(Schema.Struct({
  "config-version": Schema.Literal(8),
  server: Schema.Struct({
    host: Schema.Literal("127.0.0.1"), port: Schema.Int,
    "kv-store": Schema.Struct({ disabled: Schema.Literal(true) }),
  }),
  routing: Schema.Struct({ retry: Schema.Struct({
    "request-retry": Schema.Literal(0), "max-retry-credentials": Schema.Literal(1),
  }) }),
  oauth: Schema.Struct({ "auth-dir": Schema.Literal(join(process.env.HOME ?? "", "auth")) }),
  access: Schema.Struct({ "api-keys": Schema.Tuple([Schema.NonEmptyString]) }),
  "api-keys": Schema.optionalKey(Schema.Never),
}), { onExcessProperty: "error" })(Bun.YAML.parse(await Bun.file(path).text()))
const auth = config.oauth["auth-dir"]
const [file, ...others] = await readdir(auth)
if (file !== "claude-live.json" || others.length) process.exit(1)
const login = join(auth, file)
for (const file of [path, login]) if (((await stat(file)).mode & 0o777) !== 0o600) process.exit(1)
for (const dir of [auth, process.cwd()]) if (((await stat(dir)).mode & 0o777) !== 0o700) process.exit(1)
Schema.decodeUnknownSync(Schema.Struct({
  type: Schema.Literal("claude"), email: Schema.Literal("fixture@example.invalid"),
  access_token: Schema.Literal("synthetic-value"), expired: Schema.String,
}), { onExcessProperty: "error" })(await Bun.file(login).json())
const loadedAt = Date.now() + 200
Bun.serve({
  hostname: config.server.host, port: config.server.port,
  fetch(request) {
    if (request.headers.get("authorization") !== "Bearer " + config.access["api-keys"][0]) return new Response(null, { status: 401 })
    if (new URL(request.url).pathname === "/v1/models") return Response.json({ data: Date.now() < loadedAt ? [] : [{ id: "test-model" }] })
    return Response.json({ home: process.cwd(), pid: process.pid, usage: { input_tokens: 2, output_tokens: 1 } })
  },
})
