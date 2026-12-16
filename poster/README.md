# Comb poster

First design draft for NYCU AI-in-the-Loop, Group 24, based on the open
[branding discussion (#37)](https://github.com/sohanksome/PR-message-quality-assurance-bot/issues/37).
It is an editable proposal, not the team's final branding or final CP3 results.

## Edit and preview

The React/shadcn Web Docs setup and CI publishing pattern come from
[NYCU_ML_Final PR #32, commit 83d7334](https://github.com/stickerdaniel/NYCU_ML_Final/commit/83d7334544d66bdd5b1c9a7e7636381fb7168d8a).
Only generic components and tooling were reused. No ML content, data,
slide-specific grid checks or recordings are included.

Use Node 24.18.0 and Bun 1.4.5:

```sh
cd poster
bun install --frozen-lockfile --ignore-scripts
bun run dev
```

Open the displayed local URL. The root route fits an A4 proof to the
available screen width. `/poster/export` renders the unscaled page.

- `components/poster/comb-poster.tsx`: text, metrics, editable bee and hexagon SVGs.
- `components/poster/poster.css`: layout, spacing, print styles and typography.
- `theme/honey.css`: shadcn semantic color tokens.
- `components/ui/`: checked-in shadcn card, badge and separator.

The layout is authored at A4 proof size and scaled exactly 2× for A2.
The [course requirements](https://csic30216-fall26.denniswang.net/project/final-presentation/)
specify A2 portrait for printing, with a full-page A4 proof for readability.
Keep body text at least 16 CSS px, section headings 24 px, the title 48 px
and captions 12 px on the A4 canvas. Nothing should be below 10.67 px.
The export checks page dimensions, clipping, sampled font sizes,
print-safe copy and mobile preview. These are single-page safeguards, not the ML deck's
multi-slide grid enforcement. Review the printed proof visually as well.

## Design intent and copy guard

Typography uses Bricolage Grotesque, with locally bundled static weights for both screen and print. Its expressive letterforms give the technical project a more approachable identity.

The poster should communicate the collaboration problem, the review loop
and one verified result within 30 seconds. Gold identifies Comb and required
feedback; charcoal carries readable text. The bee and honeycomb are one
vector brand illustration. Filled and outlined cells distinguish required
and optional findings. Printed navigation links and secondary metrics that
compete with the main message are omitted; source links stay in these docs.

The SaaS Starter [punctuation rule](https://github.com/stickerdaniel/saas-starter/blob/f6f4c2af95a8c6c799104ff63f39d1b690a32ac1/eslint/rules/no-middle-dot-or-em-dash.js)
is adapted to React JSX in `eslint/rules/no-middle-dot-or-em-dash.mjs`.
It rejects middle dots and em dashes in shipped text, including decoded
JSX entities and string escapes. Run `bun run lint` and `bun run test`.
The export additionally checks rendered text, CSS-generated content and
PDF-extracted text, and rejects links or controls on the printed page.
CI runs these checks before exporting or publishing artifacts.

## Export locally

Install Poppler (`pdfinfo`, `pdftoppm`) and Playwright Chromium:

```sh
bun run playwright install chromium
bun run export:artifacts out/my-poster
```

Use a new output directory for each export. The script builds the production
app, checks the page and writes the A2 PDF `Group24_poster.pdf`, A4 PDF
`Group24_poster_A4.pdf` and 300 dpi A4 PNG. It also records the source
commit in `source.txt`. Set `WEBDOCS_CHROMIUM_EXECUTABLE` to a compatible
local Chromium executable if necessary. Do not export with uncommitted
content if the source commit needs to identify the exact version.

## Latest export

- [A2 print PDF](https://github.com/sohanksome/PR-message-quality-assurance-bot/blob/poster-export/Group24_poster.pdf)
- [A4 proof PDF](https://github.com/sohanksome/PR-message-quality-assurance-bot/blob/poster-export/Group24_poster_A4.pdf)
- [A4 preview PNG](https://github.com/sohanksome/PR-message-quality-assurance-bot/blob/poster-export/Group24_poster_A4.png)
- [CI runs and PR artifacts](https://github.com/sohanksome/PR-message-quality-assurance-bot/actions/workflows/poster.yml)

PR runs generate temporary artifacts. Successful main runs update the
dedicated `poster-export` branch (stable links above); failed or stale
exports cannot replace the previous successful publication. The permanent
links become available after the first successful main publication.

## Before printing

The poster uses the 88/90 offline CP2 finding from
[the interim report](../docs/interim_evaluation.md). The 35/36 consistency result remains available in the report for discussion.
The comment excerpt is the real review of a [test PR](https://github.com/stickerdaniel/prq-spike/pull/5#issuecomment-7644504283),
shown in the comment design from [issue #37](https://github.com/sohanksome/PR-message-quality-assurance-bot/issues/37#issuecomment-7757515295).
No live contributor outcome or CP3 prototype results are claimed. Verify the brand, replace team handles
with the agreed display names, confirm the demonstrated version and update
the evidence with team-verified results available by printing time.
See [R5](../docs/cp3_evidence.md#poster-and-presentation).
