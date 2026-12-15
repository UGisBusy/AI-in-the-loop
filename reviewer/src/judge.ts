import { Effect } from "effect"
import { PROMPT } from "./prompt.ts"
import type { Judge, Judged } from "./review.ts"
import { runTerminal, type TerminalRun } from "./runtime.ts"

type Options = Omit<TerminalRun, "mounts" | "prompt"> & Pick<TerminalRun["mounts"], "prq" | "herdr">

export const makeJudge = ({ prq, herdr, ...options }: Options, terminal = runTerminal): Judge => (_request, paths) =>
  Effect.gen(function* () {
    const run = yield* Effect.result(terminal({ ...options, mounts: { ...paths, prq, herdr }, prompt: PROMPT }))
    const model = options.inference.model
    if (run._tag === "Failure") {
      const error = run.failure
      const reason = "reason" in error && error.reason !== "command_failed" ? error.reason : "runtime_unavailable"
      return {
        model, agent: null, herdr: null, usage: "unknown",
        failure: { reason, detail: "detail" in error ? error.detail : "broker unavailable" },
      } satisfies Judged
    }
    const { broker, driver } = run.success
    const failure: Judged["failure"] = broker.failure
      ? { reason: broker.failure, detail: "inference failed" }
      : driver._tag === "Failure"
        ? { reason: driver.failure.reason === "command_failed" ? "runtime_unavailable" : driver.failure.reason, detail: driver.failure.detail }
        : undefined
    return {
      failure, model,
      agent: { kind: options.profile.kind, version: "unknown" },
      herdr: { version: "0.9.5", manifest: "unknown" },
      usage: broker.tokens === "unknown" ? "unknown" : {
        input_tokens: broker.tokens.input,
        cache_creation_input_tokens: broker.tokens.cache_creation_input,
        cache_read_input_tokens: broker.tokens.cache_read_input,
        output_tokens: broker.tokens.output,
      },
    } satisfies Judged
  })
