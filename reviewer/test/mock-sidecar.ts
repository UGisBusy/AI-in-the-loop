#!/usr/bin/env bun
import { Schema } from "effect"
import { join } from "node:path"

const file = process.argv.at(-1)
if (!file || process.argv.at(-2) !== "--config") process.exit(1)
const config = Schema.decodeUnknownSync(Schema.Struct({
  "config-version": Schema.Literal(8),
  server: Schema.Struct({
    host: Schema.Literal("127.0.0.1"), port: Schema.Int,
    "kv-store": Schema.Struct({ disabled: Schema.Literal(true) }),
  }),
  oauth: Schema.Struct({ "auth-dir": Schema.Literal(join(process.env.HOME ?? "", "auth")) }),
  access: Schema.Struct({ "api-keys": Schema.Tuple([Schema.NonEmptyString]) }),
  routing: Schema.Struct({ retry: Schema.Struct({
    "request-retry": Schema.Literal(0), "max-retry-credentials": Schema.Literal(1),
  }) }),
  "api-keys": Schema.Struct({ claude: Schema.Tuple([Schema.Struct({
    name: Schema.Literal("synthetic-messages"),
    "base-url": Schema.String.check(Schema.isPattern(/^http:\/\/127\.0\.0\.1:\d+$/)),
    keys: Schema.Tuple([Schema.Struct({ "api-key": Schema.Literal("synthetic-only") })]),
    models: Schema.Tuple([Schema.Struct({ name: Schema.String, alias: Schema.String })]),
  })]) }),
}), { onExcessProperty: "error" })(Bun.YAML.parse(await Bun.file(file).text()))

const route = config["api-keys"].claude[0]
Bun.serve({
  hostname: config.server.host, port: config.server.port,
  fetch(request) {
    if (request.headers.get("authorization") !== `Bearer ${config.access["api-keys"][0]}`) return new Response(null, { status: 401 })
    const path = new URL(request.url).pathname
    if (path === "/v1/models") return Response.json({ data: [{ id: route.models[0].name }] })
    return fetch(route["base-url"] + path, {
      method: "POST", body: request.body, redirect: "manual",
      headers: { "x-test-directory": process.cwd(), "x-test-pid": String(process.pid) },
    })
  },
})
