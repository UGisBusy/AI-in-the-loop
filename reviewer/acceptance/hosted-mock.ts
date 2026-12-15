import { Schema } from "effect"
import { ReviewRequest } from "../src/context.ts"
import type { Report } from "../src/report.ts"

const Messages = Schema.Struct({
  model: Schema.NonEmptyString,
  stream: Schema.optionalKey(Schema.Boolean),
  tools: Schema.optionalKey(Schema.Array(Schema.Struct({ name: Schema.String }))),
  messages: Schema.Array(Schema.Struct({
    content: Schema.Union([Schema.String, Schema.Array(Schema.Struct({ type: Schema.String }))]),
  })),
})

const summarize = (path: string, raw: unknown) => {
  const body = Schema.decodeUnknownOption(Schema.Struct({
    model: Schema.optionalKey(Schema.Unknown), stream: Schema.optionalKey(Schema.Unknown),
    tools: Schema.optionalKey(Schema.Array(Schema.Struct({ name: Schema.optionalKey(Schema.Unknown) }))),
    messages: Schema.optionalKey(Schema.Array(Schema.Struct({ role: Schema.Unknown, content: Schema.Unknown }))),
  }))(raw)
  if (body._tag === "None") return { path, body: "unexpected shape" }
  const { model, stream, tools, messages } = body.value
  return {
    path, model, stream, tools: tools?.map((tool) => tool.name),
    messages: messages?.map(({ role, content }) => ({
      role, content: Array.isArray(content) ? content.map((block: { type?: unknown }) => block.type) : typeof content,
    })),
  }
}

export const provider = (answer: () => Promise<Report>, fail = false, seen: unknown[] = [], bodies: string[] = []) => Bun.serve({
  hostname: "127.0.0.1", port: 0,
  async fetch(req) {
    const path = new URL(req.url).pathname
    const text = await req.text()
    bodies.push(text)
    const raw: unknown = JSON.parse(text)
    seen.push(summarize(path, raw))
    if (path === "/v1/messages/count_tokens") return Response.json({ input_tokens: 11 })
    if (path !== "/v1/messages") return new Response(null, { status: 404 })
    const body = Schema.decodeUnknownSync(Messages)(raw)
    if (fail) return Response.json({ type: "error", error: { type: "api_error", message: "fixture" } }, { status: 500 })
    const write = body.tools?.some((tool) => tool.name === "Write") &&
      !body.messages.some(({ content }) => typeof content !== "string" && content.some((block) => block.type === "tool_result"))
    const block = write
      ? { type: "tool_use", id: "toolu_mock", name: "Write", input: { file_path: "/output/report.json", content: JSON.stringify(await answer()) } }
      : { type: "text", text: "Done." }
    const message = {
      id: "msg_" + crypto.randomUUID(), type: "message", role: "assistant", model: body.model, content: [block],
      stop_reason: write ? "tool_use" : "end_turn", stop_sequence: null, usage: { input_tokens: 11, output_tokens: 7 },
    }
    if (!body.stream) return Response.json(message)
    const events = [
      { type: "message_start", message: { ...message, content: [], stop_reason: null, usage: { input_tokens: 11, output_tokens: 0 } } },
      { type: "content_block_start", index: 0, content_block: write ? { ...block, input: {} } : { type: "text", text: "" } },
      { type: "content_block_delta", index: 0, delta: write
        ? { type: "input_json_delta", partial_json: JSON.stringify(block.input) }
        : { type: "text_delta", text: block.text } },
      { type: "content_block_stop", index: 0 },
      { type: "message_delta", delta: { stop_reason: message.stop_reason, stop_sequence: null }, usage: { output_tokens: 7 } },
      { type: "message_stop" },
    ]
    return new Response(events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join(""), {
      headers: { "content-type": "text/event-stream" },
    })
  },
})

if (import.meta.main) {
  const [path, mode] = process.argv.slice(2)
  if (!path || (mode !== "mock" && mode !== "fail500")) throw new Error("Expected request path and mock mode")
  const server = provider(async () => {
    const request = Schema.decodeUnknownSync(ReviewRequest, { onExcessProperty: "error" })(await Bun.file(path).json())
    return {
      version: 1, head_sha: request.review.head_sha,
      criteria: request.judge.flatMap(({ points }) => points.map(({ id }) => ({
        id, status: "pass" as const, explanation: "Synthetic review fixture.", requested_change: "",
      }))),
    }
  }, mode === "fail500")
  console.log(server.port)
}
