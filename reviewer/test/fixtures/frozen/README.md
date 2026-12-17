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

sohanksome labeled all 24 points by hand on 17 Dec 2026, on a page that showed each description, its diff and the criteria rules, but not the CP2 labels, the judge output or an earlier draft. Claude then pointed out answers that conflicted with a written rule or with the description: eight that the rules make n/a, and two on #1415 (`problem_issue_link` and `verification_filled` marked pass, though the description has no issue link and no Verification section). sohanksome changed those ten and kept the rest.

After comparing with the pipeline, sohanksome changed #1480 `verification_tests` from fail to pass: the diff adds `tests/test_http_shared_key.py` and `tests/test_server.py`, which the first answer had missed.

The final labels match the earlier Claude draft on all 24 points, so only sohanksome's first pass was independent of it.

Current result: **23 of 24** agree. The one disagreement is #1415 `problem_impact`: the label says fail because the description doesn't say who runs into the wrapped row or why it matters, while the reconstructed judge output says pass.
