# Frozen cases for offline agreement (N7)

`bun eval/frozen.ts test/fixtures/criteria.json test/fixtures/frozen` replays each case's `judge.json` through the pipeline and compares all twelve statuses with `expected.json`. It measures the pipeline, not live model quality or what contributors do with a review.

| Case | Pull request |
| --- | --- |
| `pr1415` | [linkedin-mcp-server #1415](https://github.com/stickerdaniel/linkedin-mcp-server/pull/1415), a README fix with before and after screenshots and no Verification section |
| `pr1480` | [linkedin-mcp-server #1480](https://github.com/stickerdaniel/linkedin-mcp-server/pull/1480), a code PR that left the template untouched |

## `context.json`

Real: `repository`, `pr`, `title`, `description`, `commits`, `linked_issues` (none) and `diff`. The description is the copy the CP2 bot reviewed, from `bot/tests/fixtures/`. Commits and diff come from the GitHub API on 16 Dec 2026.

Synthetic: the four `review` SHAs are placeholders (`1…`, `2…`, `3…`, `4…`), and `omitted` is empty because no snapshot was taken.

## `judge.json`

The nine judged statuses are reconstructed, not recorded. Round 2 of the [C5 prompt suite](../../../../docs/prompt_suite.md#round-2-after-the-fix) gave the same status as the [CP2 labels](../../../../bot/evaluation/expected.json) on all nine points of both PRs, so both sources agree. Round 1 differed on one point: #1415 `problem_impact` was a fail there, the instability C6 measured. Every `evidence` starts with "Reconstructed"; the bot's original explanations weren't saved.

## `expected.json`

**Draft:** Claude Opus 5.5 labeled these on 16 Dec 2026 after reading the CP2 labels and the round-2 answers, so the labels are not independent as the N7 spec requires. sohanksome checks them and then replaces `labeler` with their own name.

Current result: **23 of 24** agree. The one disagreement is #1415 `problem_impact`: the label says fail because the description says the row wrapped but not who that affects, while the reconstructed judge output says pass.
