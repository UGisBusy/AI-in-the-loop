# Interim evaluation report

CP2 task **D4**, Group 24. What we have measured about the PR review bot by 29 November 2026 (week 12), what those numbers can and can't show, and what we haven't tested yet.

**In short:** we measured the bot offline, on saved copies of real linkedin-mcp-server pull requests. On 10 such PRs it agrees with our expected results on 88 of 90 points, it gives the same answer in 3 repeated runs on 35 of 36 points, and one review costs about $0.31. It has **not reviewed a live pull request yet**: so far it has only run in a test repository. None of the evaluation plan's success measures, which all depend on live use, has data yet.

## What the evaluation plan asks for

The plan in [README.md, Part 3](../README.md#part-3-evaluation-plan-draft) judges the bot by what happens on real pull requests in [linkedin-mcp-server](https://github.com/stickerdaniel/linkedin-mcp-server): the bot was to run on new PRs from week 10, with interim results in week 12 and observation until week 14. This table puts each of its measures next to where we stand.

| Measure in the plan | Target | Status at CP2 |
| --- | --- | --- |
| Contributor PRs the bot has reviewed | at least 20, of which at least 10 merged or closed | **0.** The bot has only run in a test repository |
| Bot requests contributors resolve with their own commits | at least half | Not measured, needs live reviews |
| Merged PRs that need maintainer commits | below 40% (baseline 29 of 53, 55%) | Not measured, needs live reviews |
| Bot requests the maintainer judges wrong | counted | Offline stand-in only: 2 of 90 points disagree with our expected results (below) |
| Contributors find the comments worth the interruption | asked in interviews | No data. Two outside testers answered in writing, but skipped the questions about this (below) |
| Contributors from outside the team interviewed | at least 3 | **0** |

So the plan's minimum evidence threshold is not met, and the week 10 start did not happen. What we did instead was make the bot measurable before letting it loose on contributors: the work below answers whether its judgments are right, whether they are stable, and what they cost. Two of these questions come straight from Team 12's lab review ([#10](https://github.com/sohanksome/PR-message-quality-assurance-bot/issues/10)), which saw two runs on the same PR disagree and asked about the cost on large projects.

## What we measured offline

All measurements use saved PR contexts (C4, [#23](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/23)): a real linkedin-mcp-server PR, collected once, so every run sends Claude exactly the same prompt. All runs used `claude-opus-5-5` at effort `medium`. Of the bot's 12 points, 3 are checked in Python and always give the same answer, so the numbers below cover the 9 points Claude judges.

### Stability: does the bot agree with itself?

C6 ([#25](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/25)) gave each point written `fail_if` and `na_if` conditions, then reviewed 4 PRs 3 times each, before and after the change.

| | Before C6 | After C6 |
| --- | --- | --- |
| Points where all 3 runs agree | 34 of 36 | **35 of 36** |
| Points where all 3 runs match the expected result | 27 of 36 | **35 of 36** |

- The two unstable points on #1561 became stable, and three results that were stable but wrong on #1521 became right.
- One point is still unstable: `problem_impact` on #1415 (pass, fail, fail). The rule doesn't say whether a visible problem, such as a table row that wraps, already shows its impact. We kept the rule and listed this as a known failure, so issue [#11](https://github.com/sohanksome/PR-message-quality-assurance-bot/issues/11) stays open.
- The fair number here is stability, 34 to 35. The match score rose more, but `expected.json` was written for the new rules, which favors them.

### Accuracy: does the bot agree with us?

C5 ([#29](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/29)) grew the expected results to 10 PRs chosen to cover different cases: complete contributor PRs, an untouched template, a very long description, a Renovate dependency bump and maintainer PRs. One review per PR; details in [prompt_suite.md](prompt_suite.md).

| Round | Points matching the expected result |
| --- | --- |
| 1, rules from C6 | 87 of 90 |
| 2, after one fix | **88 of 90** |

- **Fail, fix, re-run:** round 1 passed the Renovate PR (#1548) on `problem_stated`, because Claude counted the copied release notes of the dependency as the project's problem. We added a sentence saying they don't count, and round 2 got #1548 right.
- **Open:** in round 2, #1521 failed `problem_stated` for the first time after passing it 3 of 3 times in C6. It may be the same kind of flip as #1415, or the new sentence may have made the rule stricter. A 3-run recheck (about $0.90) would tell; we haven't run it.
- Both round 2 mismatches are on #1521: once `problem_stated` fails, `problem_impact` doesn't apply and becomes n/a. #1415's `problem_impact`, a mismatch in round 1, flipped back to pass in round 2.

### Cost: what does a review cost?

Since C7 ([#27](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/27)), every live review records its tokens and USD in `report.json`. Offline, the C5 rounds give us the numbers, priced at the same list prices (`claude-opus-5-5`: $4 per million input tokens, $20 per million output tokens).

| | Input tokens | Output tokens | USD |
| --- | --- | --- | --- |
| C5 round 2, 10 reviews | 724,382 | 10,214 | $3.10 |
| Per review, on average | about 72,400 | about 1,000 | **about $0.31** |
| All C5 rounds together | 1,448,374 | 20,573 | $6.20 |

- **Input is 93% of the cost.** The output is short (a status and two sentences per point), so the context the bot sends (the changed files, the diff, the repository's guides and its file tree) is what to cut for issue [#12](https://github.com/sohanksome/PR-message-quality-assurance-bot/issues/12).
- **Our token estimate is too low.** The bot sizes its context in characters and assumes about 4 characters per token. On these 10 PRs, the real count was about 1.6 times that estimate (724k tokens against an estimated 455k). The context limit in `github_context.py`, meant as roughly 100k tokens, is closer to 160k, so the largest PR the bot accepts would cost about $0.65, not the $0.40 the limit suggests. `SETUP.md` still quotes the older estimate of $0.10 to $1 per review.
- We only have totals per round, not per PR, because the evaluation runner doesn't save the usage C7 records. So we can't yet say how cost grows with PR size, which is what #12 asks.

### Outside testers: does the bot ask for what people ask for?

D3 ([#28](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/28)) asked two people outside the team, in writing, what they would ask a contributor to change on two linkedin-mcp-server PRs, then showed them the bot's comment. The comparison is in [design_rationale.md](design_rationale.md); the results in short:

- On the weak PR (#1561), the bot asked for everything both testers asked for about the problem and the summary. Both testers judged the complete PR (#1530) ready to merge, as the bot did.
- **The bot was more lenient than both testers about verification:** they wanted concrete results showing that different page numbers return different people; the bot passed the Verification points.
- Neither tester expected the Synthetic prompt, a convention of linkedin-mcp-server, and both suggested a usage example, which no point checks.

## What we haven't tested

- **Live use.** The bot has only run in a test repository. No contributor has received a bot comment, so we know nothing yet about how contributors respond, whether fewer PRs need maintainer commits, or whether the comments are worth the interruption.
- **Re-reviews in practice.** C8 ([#30](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/30)) makes a second `/review` edit the bot's first comment. It is covered by offline tests, but hasn't run on a real PR, and editing a comment sends no notification, so we don't know whether contributors notice an updated review.
- **Cost by PR size**, as described under Cost.
- **Prompt injection.** The prompt escapes the PR's text and tells Claude to treat it as data, but no one has tried to make a PR description talk the bot into passing.
- **Other projects.** All rules and expected results come from one repository, whose PR template has no Problem section.
- **Other settings.** Every run used one model at effort `medium`. We haven't compared a cheaper model or a lower effort.

## How far the numbers can be trusted

- **The expected results are ours.** We wrote them from our reading of the rules, and Claude drafted part of them before we checked them (the C6 draft and C5's six new PRs). The accuracy numbers measure agreement with us, not with an outside judge.
- **Few runs.** C6 ran each PR 3 times; a point that flips once in 5 runs still gives 3 of 3 about half the time. C5 ran each PR once per round, so a single flip can look like a fix or a regression, as #1415 and #1521 show.
- **Few and related PRs.** 10 PRs from one repository, and the C6 rule for `summary_what` quotes #1561's own Summary as its failing example, so its result on #1561 is partly by construction.
- **Two written user tests.** The testers didn't use the bot live, skipped the follow-up questions, and their wording is close to the bot's, so they may have seen its comment, or used an AI tool, before writing their own answers.

## Next steps, until week 14

1. **Run the bot on live PRs.** Install it on linkedin-mcp-server, review new contributor PRs with `/review`, and record each one on the coding sheet from the evaluation plan, so the plan's measures start to get data. How and when to start is being agreed in the team.
2. **Settle the open #1521 question** with the 3-run recheck from [prompt_suite.md](prompt_suite.md).
3. **Tighten `verification_how`** so a check without a concrete result fails, as the D3 testers expected, and measure the change on the prompt suite before merging it.
4. **Measure cost by PR size** (#12): save each run's usage in the evaluation results, review PRs of different sizes, then cut what costs most and helps least, such as the file tree, and try caching the system prompt, which is the same for every review.
5. **Ask contributors.** Once the bot has commented on their PRs, interview at least 3 contributors from outside the team.
