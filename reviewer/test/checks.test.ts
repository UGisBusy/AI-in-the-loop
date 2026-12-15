import { Schema } from "effect"
import { CriterionResult } from "../src/outcome.ts"
import { expect, test } from "bun:test"
import { handlers } from "../src/checks.ts"
import expected from "./fixtures/expected/script-checks.json"

const ids = ["summary_filled", "verification_filled", "prompt_filled"] as const

for (const [file, results] of Object.entries(expected)) {
  // AI-written.
  test(`${file} gives the baseline results`, async () => {
    const body = await Bun.file(`${import.meta.dir}/fixtures/messages/${file}`).text()
    const actual: CriterionResult[] = ids.map((id) => ({ id, ...handlers[id](body) }))
    expect(actual).toEqual([...Schema.decodeUnknownSync(Schema.Array(CriterionResult), { onExcessProperty: "error" })(results)])
  })
}

// AI-written.
test("a heading inside an HTML comment does not count", () => {
  expect(handlers.verification_filled("<!--\n## Verification\nran it\n-->").status).toBe("fail")
})

// AI-written.
test("a Solution heading satisfies the summary check", () => {
  expect(handlers.summary_filled("## Solution\n\nEach login gets its own directory.").status).toBe("pass")
})

// AI-written.
test("a placeholder-only section fails", () => {
  expect(handlers.verification_filled("## Verification\n\n-\n").status).toBe("fail")
})

// AI-written.
test("a quote that appears after the first quote block is ignored", () => {
  expect(handlers.prompt_filled("## Synthetic prompt\n>\n\n> appended by a bot").status).toBe("fail")
})
