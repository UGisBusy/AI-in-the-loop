/** Export both physical sizes from one React composition. No external assets. */
import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { join, resolve } from "node:path"
import { chromium } from "playwright"
import { assertAlignment, proveAlignment, type Alignment } from "./lib/check-alignment"

const contracts: Alignment[] = [
  { name: "Left margin", scope: ".poster-sheet", members: [".poster-header p", ".request", ".review", ".comment-frame", ".principles li:first-child", ".poster-footer strong"], equal: ["left"], count: 1 },
  { name: "Right margin", scope: ".poster-sheet", members: [".review", ".publish", ".principles li:last-child", ".poster-footer span"], equal: ["right"], count: 1 },
  { name: "Published comment", scope: ".architecture", members: [".comment-frame", ".publish"], equal: ["bottom"], count: 1 },
  { name: "Principle columns", scope: ".principles", members: "li", equal: ["top", "bottom"], count: 3, gap: "x" },
  { name: "Principle titles", scope: ".principles", members: "strong", equal: ["top", "bottom"], count: 3 },
  { name: "Principle text", scope: ".principles", members: "p", equal: ["top"], count: 3 },
]

const output = resolve(process.argv[2] ?? "out/poster")
const port = Number(process.env.WEBDOCS_PORT ?? 3197)
const base = `http://localhost:${port}`
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.WEBDOCS_CHROMIUM_EXECUTABLE })

try {
  const page = await browser.newPage({ viewport: { width: 795, height: 1123 } })
  const errors: string[] = []
  page.on("pageerror", e => errors.push(e.message))
  await page.route("**/*", route => {
    const url = new URL(route.request().url())
    return url.origin === base || url.protocol === "data:" ? route.continue() : route.abort()
  })
  const response = await page.goto(base + "/poster/export", { waitUntil: "networkidle" })
  assert(response?.ok(), "Poster export route unavailable")
  await page.evaluate(() => document.fonts.ready)
  await page.locator(".review-comment img").evaluate((image: HTMLImageElement) => image.decode())
  await page.emulateMedia({ media: "print" })

  // AI-authored test: a single page with no clipped sections, text or horizontal overflow.
  async function checkPage(mmWidth: number, mmHeight: number) {
    const result = await page.locator(".poster-sheet").evaluate(el => {
      const b = el.getBoundingClientRect()
      const errors: string[] = []
      // AI-authored: catch composed strings and generated CSS text that source lint cannot see.
      const forbidden = /[\u00B7\u2014]/u
      if (forbidden.test(el.textContent ?? "")) errors.push("Forbidden punctuation in printed text")
      for (const node of [el, ...el.querySelectorAll("*")]) {
        for (const pseudo of ["::before", "::after"]) {
          if (forbidden.test(getComputedStyle(node, pseudo).content)) errors.push("Forbidden punctuation in CSS generated content")
        }
      }
      if (el.querySelector("a,button,input,select,textarea")) errors.push("Interactive controls do not belong on the printed poster")
      const children = [...el.children]
      for (const child of children) {
        const r = child.getBoundingClientRect()
        if (r.left < b.left - 1 || r.top < b.top - 1 || r.right > b.right + 1 || r.bottom > b.bottom + 1)
          errors.push(child.className + " exceeds page")
        if (child.scrollHeight > child.clientHeight + 2 || child.scrollWidth > child.clientWidth + 2)
          errors.push(child.className + " overflows")
      }
      for (let i = 1; i < children.length; i++) {
        if (children[i].getBoundingClientRect().top < children[i-1].getBoundingClientRect().bottom - 1)
          errors.push(children[i].className + " overlaps previous section")
      }
      let words = 0
      let smallest = Infinity
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const parent = n.parentElement
        if (!n.textContent?.trim() || !parent || parent.closest("defs,style,script,[hidden]")) continue
        const fontSize = Number.parseFloat(getComputedStyle(parent).fontSize)
        smallest = Math.min(smallest, fontSize)
        words += n.textContent.split(/\s+/).filter(word => /[\p{L}\p{N}]/u.test(word)).length
        if (fontSize < 32/3 - .01) errors.push("text smaller than 8pt on A4: " + n.textContent.trim().slice(0,60))
        const range = document.createRange()
        range.selectNodeContents(n)
        for (const r of range.getClientRects()) {
          if (r.width && r.height && (r.left < b.left - 1 || r.top < b.top - 1 || r.right > b.right + 1 || r.bottom > b.bottom + 1))
            errors.push("text outside page: " + n.textContent.trim().slice(0,60))
        }
      }
      const font = (selector: string) => {
        const samples = [...el.querySelectorAll(selector)]
        return samples.length ? Math.min(...samples.map(node => Number.parseFloat(getComputedStyle(node).fontSize))) : 0
      }
      return {
        width: b.width, height: b.height, errors, words, smallest,
        title: font("h1"), heading: font("h2, .job"), body: font("p"),
        caption: font("figcaption, .poster-footer, .review-diagram text"),
      }
    })
    assert(Math.abs(result.width - mmWidth*96/25.4)<1 && Math.abs(result.height-mmHeight*96/25.4)<1, JSON.stringify(result))
    assert.deepEqual(result.errors, [], JSON.stringify(result))
    // AI-authored test: A4 authoring fonts meet the course minimums, doubled for A2.
    assert(result.title>=48 && result.heading>=24 && result.body>=16 && result.caption>=12, JSON.stringify(result))
    console.log(`Poster ${mmWidth} × ${mmHeight} mm: page, text bounds and font samples passed; ${result.words} words, minimum ${result.smallest}px.`)
  }

  await checkPage(210,297)
  await assertAlignment(page, contracts)
  await proveAlignment(page, contracts, ".review-comment { transform: translateY(9px) }", "Published comment")
  await proveAlignment(page, contracts, ".principles li:last-child strong { transform: translateY(9px) }", "Principle titles")
  // AI-authored: negative controls exercise the print gate, independent of ESLint.
  const footer = page.locator(".poster-footer")
  for (const codePoint of [0x00b7, 0x2014]) {
    await footer.evaluate((el, code) => {
      const marker = document.createElement("span")
      marker.dataset.guardTest = "true"
      marker.textContent = String.fromCodePoint(code)
      el.append(marker)
    }, codePoint)
    try {
      await assert.rejects(() => checkPage(210,297), /Forbidden punctuation in printed text/)
    } finally {
      await footer.locator("[data-guard-test]").evaluate(el => el.remove())
    }
  }
  const generated = await page.addStyleTag({ content: '.poster-footer::after { content: "' + String.fromCodePoint(0x00b7) + '" }' })
  try {
    await assert.rejects(() => checkPage(210,297), /Forbidden punctuation in CSS generated content/)
  } finally {
    await generated.evaluate(el => el.parentNode?.removeChild(el))
  }
  await footer.evaluate(el => {
    const link = document.createElement("a")
    link.href = "#example"
    link.textContent = "Example"
    el.append(link)
  })
  try {
    await assert.rejects(() => checkPage(210,297), /Interactive controls do not belong on the printed poster/)
  } finally {
    await footer.locator("a").evaluate(el => el.remove())
  }
  await checkPage(210,297)
  console.log("Print guard rejects four deliberate punctuation/control regressions.")
  await page.pdf({ path: join(output,"Group24_poster_A4.pdf"), preferCSSPageSize:true, printBackground:true, margin:{top:0,bottom:0,left:0,right:0} })
  // Use physical zoom rather than PDF fit-to-page: A2 doubles all type sizes.
  await page.setViewportSize({width:1588,height:2246})
  await page.addStyleTag({ content: "@page { size: 420mm 594mm; margin: 0 } .poster-export { width: 420mm; min-height: 594mm } .poster-sheet { zoom: 2 }" })
  await checkPage(420,594)
  await assertAlignment(page, contracts)
  await page.pdf({ path: join(output,"Group24_poster.pdf"), preferCSSPageSize:true, printBackground:true, margin:{top:0,bottom:0,left:0,right:0} })
  assert.deepEqual(errors, [])
  // AI-authored test: preview must be usable without horizontal scrolling at phone width.
  await page.emulateMedia({media:"screen"})
  await page.setViewportSize({width:390,height:844})
  await page.goto(base, {waitUntil:"networkidle"})
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth)
  assert.deepEqual(errors, [])
  console.log("Mobile preview fits viewport.")
} finally { await browser.close() }
