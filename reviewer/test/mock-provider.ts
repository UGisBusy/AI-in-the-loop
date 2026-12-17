export type MockMode = "json" | "stream" | "stream-multiline" | "stream-cache" | "stream-no-terminal" | "stream-large" | "stream-quiet" | "no-usage" | "rate-limited" | "partial-usage"

export const QUIET_MS = 13_000

export type Received = {
  readonly path: string
  readonly authorization: string | null
  readonly beta: string | null
  readonly raw: string
  readonly body: unknown
}

const sse = (chunks: ReadonlyArray<string>, delayMs: number, quietMs: number) =>
  new ReadableStream<Uint8Array>({
    async start(controller) {
      for (const [index, chunk] of chunks.entries()) {
        controller.enqueue(new TextEncoder().encode(chunk))
        if (index === 0 && quietMs > 0) await Bun.sleep(quietMs)
        if (delayMs > 0) await Bun.sleep(delayMs)
      }
      controller.close()
    },
  })

const event = (name: string, data: unknown) => `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`

export const startMockProvider = (mode: () => MockMode, delayMs = 0) => {
  const received: Received[] = []
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    idleTimeout: 0,
    async fetch(request) {
      const raw = await request.text()
      received.push({
        path: new URL(request.url).pathname,
        authorization: request.headers.get("authorization"),
        beta: request.headers.get("anthropic-beta"),
        raw,
        body: JSON.parse(raw),
      })
      const m = mode()
      if (m === "rate-limited") return Response.json({ error: { message: request.headers.get("authorization") } }, { status: 429 })
      if (m === "partial-usage") return Response.json({ type: "message", usage: { input_tokens: 3 } })
      if (m === "json" || m === "no-usage") {
        const usage = m === "json" ? { usage: { input_tokens: 11, output_tokens: 7 } } : {}
        return Response.json({ type: "message", content: [{ type: "text", text: "ok" }], ...usage })
      }
      const body = m === "stream-large" ? "x".repeat(4096) : "ok"
      const usage = m === "stream-cache" || m === "stream-multiline"
        ? { input_tokens: 5, cache_creation_input_tokens: 1632, cache_read_input_tokens: 12804, output_tokens: 1 }
        : { input_tokens: 20, output_tokens: 1 }
      const chunks = [
        event("message_start", { type: "message_start", message: { id: "msg_mock", type: "message", role: "assistant", usage } }),
        event("content_block_delta", { type: "content_block_delta", delta: { type: "text_delta", text: body } }),
        event("message_delta", { type: "message_delta", usage: { output_tokens: 9 } }),
        m === "stream-no-terminal"
          ? event("message_delta", { type: "message_delta", delta: { type: "message_stop" } })
          : event("message_stop", { type: "message_stop" }),
      ]
      if (m === "stream-multiline") {
        chunks.splice(-1, 1, 'event: message_stop\r\ndata: {"type":\r\n', 'data: "message_stop"}\r\n\r\n')
      }
      return new Response(sse(chunks, delayMs, m === "stream-quiet" ? QUIET_MS : 0), { headers: { "content-type": "text/event-stream" } })
    },
  })
  return { server, received, url: `http://127.0.0.1:${server.port}` }
}
