import type { Page } from "playwright"

type Metric = "left" | "right" | "top" | "bottom" | "width" | "height" | "centerX" | "centerY"
export type Alignment = {
  name: string
  scope: string
  members: string | string[]
  equal: Metric[]
  count: number
  gap?: "x" | "y"
}

export async function alignmentErrors(page: Page, contracts: Alignment[], tolerance = 2): Promise<string[]> {
  return page.evaluate(({ contracts, tolerance }) => {
    const failures: string[] = []
    const measure = (r: DOMRect, metric: Metric) =>
      metric === "centerX" ? (r.left + r.right) / 2 :
      metric === "centerY" ? (r.top + r.bottom) / 2 : r[metric]
    for (const contract of contracts) {
      const scopes = [...document.querySelectorAll(contract.scope)]
      if (!scopes.length) {
        failures.push(contract.name + ": missing scope")
        continue
      }
      for (const [index, scope] of scopes.entries()) {
        const label = contract.name + " [" + (index + 1) + "]"
        const selectors = typeof contract.members === "string" ? [contract.members] : contract.members
        const sets = selectors.map(selector => [...scope.querySelectorAll(selector)].map(el => el.getBoundingClientRect()))
        if (sets.some(set => set.length !== contract.count || set.some(r => !r.width || !r.height))) {
          failures.push(label + ": expected " + contract.count + " visible members per selector")
          continue
        }
        const groups = typeof contract.members === "string" ? sets :
          Array.from({ length: contract.count }, (_, i) => sets.map(set => set[i]))
        for (const [row, group] of groups.entries()) {
          for (const metric of contract.equal) {
            const values = group.map(r => measure(r, metric))
            const delta = Math.max(...values) - Math.min(...values)
            if (delta > tolerance) failures.push(label + " row " + (row + 1) + ": " + metric + " differs by " + delta.toFixed(2) + "px")
          }
          if (contract.gap) {
            const start = contract.gap === "x" ? "left" : "top"
            const end = contract.gap === "x" ? "right" : "bottom"
            const ordered = [...group].sort((a,b) => a[start] - b[start])
            const gaps = ordered.slice(1).map((r,i) => r[start] - ordered[i][end])
            if (gaps.length && (Math.min(...gaps) < -tolerance || Math.max(...gaps) - Math.min(...gaps) > tolerance))
              failures.push(label + " row " + (row + 1) + ": uneven or overlapping gaps")
          }
        }
      }
    }
    return failures
  }, { contracts, tolerance })
}

export async function assertAlignment(page: Page, contracts: Alignment[]) {
  const failures = await alignmentErrors(page, contracts)
  if (failures.length) throw new Error(failures.join("\n"))
  console.log("Alignment contracts passed: " + contracts.length)
}

export async function proveAlignment(page: Page, contracts: Alignment[], mutation: string, expected: string) {
  const style = await page.addStyleTag({ content: mutation })
  try {
    const errors = await alignmentErrors(page, contracts)
    if (!errors.some(error => error.startsWith(expected))) throw new Error("Alignment fault was not detected: " + expected)
    console.log("Rejected injected misalignment: " + expected)
  } finally { await style.evaluate(el => el.parentNode?.removeChild(el)) }
  await assertAlignment(page, contracts)
}
