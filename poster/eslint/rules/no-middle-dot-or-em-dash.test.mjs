import { describe, expect, test } from "bun:test"
import { ESLint } from "eslint"
import { fileURLToPath } from "node:url"

const eslint = new ESLint({ cwd: fileURLToPath(new URL("../..", import.meta.url)) })
const ruleId = "local/no-middle-dot-or-em-dash"
const dot = String.fromCodePoint(0x00b7)
const dash = String.fromCodePoint(0x2014)

async function reports(source) {
  const [result] = await eslint.lintText(source, { filePath: "components/poster/example.tsx" })
  expect(result.messages.filter(m => m.fatal)).toEqual([])
  return result.messages.filter(m => m.ruleId === ruleId)
}

describe("shipped poster punctuation", () => {
  // AI-authored: exercise the actual project config for each source form.
  test.each([
    ["JSX text", `export const Example = () => <p>A ${dot} B</p>`],
    ["JSX attribute", `export const Example = () => <p title="A ${dash} B">ok</p>`],
    ["JSX named entity", "export const Example = () => <p>A &middot; B</p>"],
    ["JSX numeric entity", "export const Example = () => <p>A &#8212; B</p>"],
    ["string escape", "export const title = 'A \\u00b7 B'"],
    ["template escape", "export const title = `A \\u2014 B`"],
  ])("rejects %s", async (_label, source) => {
    expect(await reports(source)).toHaveLength(1)
  })

  // AI-authored: allow ordinary typography and non-shipped comments/regexes.
  test.each([
    ["slash", "export const Example = () => <p>A / B</p>"],
    ["comment", `// A ${dot} B\nexport const title = "A"`],
    ["regular expression", "export const strip = /[\\u00b7\\u2014]/u"],
    ["en dash", `export const title = 'A ${String.fromCodePoint(0x2013)} B'`],
  ])("allows %s", async (_label, source) => {
    expect(await reports(source)).toEqual([])
  })
})
