# PR Message Quality Assurance Bot

<p align="left">
  <a href="https://csic30216-fall26.denniswang.net/"><img src="https://img.shields.io/badge/NYCU_AI--in--the--Loop-Fall_2026_%C2%B7_Group_24-0969da" alt="NYCU AI-in-the-Loop, Fall 2026, Group 24"></a>
  <a href="https://github.com/sohanksome"><img src="https://img.shields.io/badge/sohanksome-24292f?logo=github" alt="sohanksome"></a>
  <a href="https://github.com/heyvrann"><img src="https://img.shields.io/badge/heyvrann-24292f?logo=github" alt="heyvrann"></a>
  <a href="https://github.com/UGisBusy"><img src="https://img.shields.io/badge/UGisBusy-24292f?logo=github" alt="UGisBusy"></a>
  <a href="https://github.com/stickerdaniel"><img src="https://img.shields.io/badge/stickerdaniel-24292f?logo=github" alt="stickerdaniel"></a>
</p>

This project is a bot that reviews incoming pull requests against a project's quality bar and keeps asking for changes until a PR meets it. Everything a script can check runs as a CI check. The bot uses an LLM for what a script can't judge, such as whether the description explains why a change is needed or whether the tests cover the changed behavior. The bot plays bad cop and pushes back whenever a quality criterion is missing. The maintainer plays good cop, discusses ideas, thanks contributors and merges their work. A dashboard that lists open PRs ready for human review may follow later and is not part of the evaluation.

## CP3 progress

**[CP3](https://csic30216-fall26.denniswang.net/project/cp3/) is due Thu 24 Dec at 23:59 Taipei.** We aim to upload on 23 Dec. We report on the version we show at the [final presentation](https://csic30216-fall26.denniswang.net/project/final-presentation/) on 21 Dec.

**Kickoff: 13 Dec, 10:00 Taipei.** We’ll confirm the proposed assignments and dates at kickoff. The active steward reviews and merges, never the author. Replace ⬜ with ✓ and link the merged PR or other evidence when you finish a task.

### Build and test the reviewer

| Dec | Task | Owner | Reviewer | Needs | Status |
| --- | --- | --- | --- | --- | --- |
| 12 | **N0** Record five reviewer decisions | Daniel | heyvrann | | ✓ [#35](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/35) |
| 13 | **N0** Record kickoff decisions, steward slots and task list | Daniel | heyvrann | | ⬜ |
| 13 | **N1** Add the reviewer plan, package, schemas, fixtures and CI tests | Daniel | heyvrann | N0 | ⬜ |
| 14 | **N3a** Run the scripted checks and validate reports | Daniel | heyvrann | N1 | ⬜ |
| 14 | **N6** Run the agent in a sandbox with a broker and diagnostics | Daniel | heyvrann | N3a | ⬜ |
| 14 | **N2** Render the score, fixes and failure notice in one comment | heyvrann | sohanksome | N1 | ⬜ |
| 14 | **N4** Load criteria, split the checks and build the review request | UGisBusy | sohanksome | N1 | ⬜ |
| 15 | **N5** Read the PR, snapshot the files and publish the review | Daniel | sohanksome | N6, N2, N4 | ⬜ |
| 15 | **N3b** Add the replay and review commands | Daniel | UGisBusy | N5 | ⬜ |
| 15 | **N8** Add the GitHub workflow template and install steps | Daniel | UGisBusy | N3b | ⬜ |
| 15 | **N7** Replay saved PRs against human labels | sohanksome | UGisBusy | N3a, N3b | ⬜ |
| 16, 10:00 | **R6** Merge the handoff README. A non-author tests a fresh clone on a second machine. | heyvrann | UGisBusy | N8 | ⬜ |
| 19 | **N9** Fix issues from testing and recording | Task owner | Daniel or heyvrann | | ⬜ |

**Prototype choice, 16 Dec at 12:00:** Use the new reviewer only if N0 through N8 are on `main` and R6 passes on a second machine. We also need a hosted run under gVisor: a teammate opens a PR from a fork in the test repo and we get a live bot comment from `/review`. Use the Python fallback only if we have a full live review comment from it before noon. Record the results in [DECISIONS.md](DECISIONS.md).

### Gather evidence and write the report

| Dec | Task | Owner | Reviewer | Status |
| --- | --- | --- | --- | --- |
| 15 | **E1** Merge the test procedure in `docs/outcome_sessions.md` before the first session | UGisBusy | sohanksome | ⬜ |
| 17–19 | **E2** Compare edits with and without the bot, one external tester each | UGisBusy, sohanksome, Daniel | | ⬜ |
| 18 | **R1** Explain the architecture, AI decisions and failure cases | Daniel | heyvrann | ⬜ |
| 18 | **R2** Explain design changes after user tests | sohanksome | heyvrann | ⬜ |
| 19, 18:00 | **E3** Record contributor responses on `linkedin-mcp-server` | Daniel | | ⬜ |
| 20 | **R3** Report outcomes, prompt tests, replay results and limits | heyvrann | Daniel | ⬜ |
| 20 | **R4** Credit code and writing. Each of us writes a paragraph on how we worked and what went well or poorly. Pick three changes together. | UGisBusy | Daniel | ⬜ |
| 20–23 | **R8** Assemble one PDF. Link the demo commit and sources. Add the contributor graph on submission day. | Daniel | heyvrann | ⬜ |

### Present and submit

| Dec | Task | Owner | Reviewer | Status |
| --- | --- | --- | --- | --- |
| 16–17 | **R5** Finish the A2 portrait poster (24 pt body text or larger) by 22:00 on 16 Dec. Print at the department shop by 17 Dec for free. | sohanksome | Daniel | ⬜ |
| 19 | **R7** Record five minutes including two people using the tool together | Pair to confirm | Other two | ⬜ |
| 21 | **F1** Set up by 10:20 and present together. Each of us votes for three other teams before noon. | All | | ⬜ |
| 23 | **P1** Evaluate the other three members individually on E3 | All | | ⬜ |
| 23 | **Z1** Upload one `Group24_CP3.zip` with the report, video or link, and a text file with the repo URL | Daniel | | ⬜ |

**Individual requirements:** Each of us needs one more merged PR with substantive code since CP2 and two steward turns in [DECISIONS.md](DECISIONS.md) in total. We each need one full PR revision cycle: changes requested, update, approval.

## CP2 progress

All our CP2 tasks from [the CP2 plan](docs/cp2-plan.md), where the done criteria live. When your PR finishes a task, tick its row in that PR. Due Sun 29 Nov, 23:59 Taipei.

**IDs:** C = code PR (each of us needs 2 merged), D = doc for the CP2 zip, S = team session or process step.

**Reviewer:** whoever is steward when the PR is ready reviews and merges it, never the author. Slots: Daniel Thu, UG Fri, sohanksome Sat morning, heyvrann Sat afternoon.

**Needs:** start a task once these are merged. C1 blocks most of them, so we merge it first.

**Status:** ⬜ open, ✓ with the PR link once merged.

| Due | Task | Owner | Reviewer | Needs | Status |
| --- | --- | --- | --- | --- | --- |
| 11/26 | **S1** Steward rotation in DECISIONS.md, each steward merges during their slot | All | - | - | ⬜ |
| 11/26 | **C1** Merge [#9](https://github.com/sohanksome/AI-in-the-loop-lab-3/pull/9) | UG | Daniel | - | ✓ |
| 11/26 | **C2** Reject repeated results for a point, [#20](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/20). | Daniel | UG | C1 | ✓ |
| 11/27 | **C3** Check filled sections in Python, [#21](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/21). | Daniel | UG | C1 | ✓ |
| 11/27 | **C4** `--save-context` and `--context-file`, [#23](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/23). | sohanksome | UG | C1 | ✓ |
| 11/27 | **C6** Pass/fail rule per criterion and 3x repeat runs, fix part of [#11](https://github.com/sohanksome/AI-in-the-loop-lab-3/issues/11), so it stays open. [#25](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/25) | UG | sohanksome | C4 | ✓ |
| 11/27 | **C7** Tokens and cost in report.json, for [#12](https://github.com/sohanksome/AI-in-the-loop-lab-3/issues/12), [#27](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/27). | heyvrann | UG | C1 | ✓ |
| 11/27 | **D1** CLAUDE.md and prompt card | UG | sohanksome | - | ✓ |
| 11/27 | **D2** AI guidelines, merge [#18](https://github.com/sohanksome/AI-in-the-loop-lab-3/pull/18) | UG | Daniel | - | ✓ |
| 11/27 | **S2** Walking skeleton: merged PR link and docs/walking_skeleton.md | All | - | C1 | ⬜ |
| 11/28 | **C5** Prompt suite runner, 10 frozen PRs with expected results, [#29](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/29). | sohanksome | heyvrann | C4 | ✓ |
| 11/28 | **C8** Re-review updates the existing comment, [#30](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/30). | heyvrann | sohanksome | C1 | ✓ |
| 11/28 | **D3** Design rationale with 2 user tests outside the team, [#28](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/28). | sohanksome | heyvrann | C1 | ✓ |
| 11/28 | **D4** Interim evaluation report, [#31](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/31). | heyvrann | sohanksome | C5, C6, C7 | ✓ |
| 11/28 | **S3** Merge day at 14:00: merge or close what is still open, fresh clone | Steward | - | - | ⬜ |
| 11/29 | **S4** DECISIONS.md complete | All | - | - | ⬜ |
| 11/29 | **S5** Contributor graph, zip, E3 upload | Daniel | - | S3, S4 | ⬜ |

## AI usage guidelines

### Tools and what we use them for

Each of us picks the model and coding-agent harness that fits the task, since new models come out during the semester. Every PR records which model did what. Current defaults:

- We use **Claude models**, ideally Opus or Fable, to drive the session and write code and documentation. The final architecture call stays with us. They write well and keep changes in scope. Sonnet is cheaper, but its output is noticeably weaker.
- We use **GPT models**, ideally Sol or Astra, for reviews and codebase analysis, because they are thorough. Their findings inform the merge decision but don't make it. They also write decent code, but they often investigate far more than the task needs and want to test and check everything.
- We use **GitHub Copilot** to autocomplete code and review PRs.
- AI reviews every PR before the human review, and the current code steward approves and merges.

### How we document AI interactions

- **Commits:** subjects follow `type(scope): Capitalized imperative`. When AI wrote most of the change, the message ends with a `Co-Authored-By:` line naming the model.
- **Pull requests:** fill in the AI assistance section of the PR template: the tool and model, the files AI generated, and the instruction it was given. The author writes "What I changed afterwards" and the self-review comment without AI.
- **DECISIONS.md:** AI may draft an entry, but the decision, the reason and the rejected alternative come from the person under "Led by", who checks it before merge.
- **Tests:** a short comment on each test case says whether a human or AI wrote it.

Coding agents get the same rules in [CLAUDE.md](CLAUDE.md), so they follow them without being told each time.

### How we handle disagreements about AI output

- **Two humans check every PR**, however much of it AI wrote: the author, who summarizes the change in the PR, and the code steward, who reviews it. Together they decide whether it's ready to merge.
- **AI review comments are advice.** If the author thinks an AI reviewer is wrong, they reply on the PR saying why, and the steward decides whether it blocks the merge.
- **If we still disagree**, the code steward decides and adds one sentence on why to DECISIONS.md.
- **Ready to merge** means it passes the tests, follows the PR template, and someone other than the person who generated it can explain it.

## Part 3: Evaluation plan (draft)

### Problem grounding

- **Who has the problem:** maintainers of open-source projects that get more pull requests than they can review, and the contributors whose PRs wait. We test on [linkedin-mcp-server](https://github.com/stickerdaniel/linkedin-mcp-server), which a student on our team maintains alone.
- **What they do today:** an AI reviewer already comments on new PRs, but the maintainer still decides alone what has to change. When a PR needs work, it's often quicker for the maintainer to push the missing commits than to explain what's missing. That happened in 29 of the 53 contributor PRs merged so far. The contributor learns less for the next PR, and the maintainer does thinking the contributor, who knows the feature best, could have done. PRs the maintainer has no time for wait without a maintainer response. On 24 September 2026, 80 contributor PRs were open, with a median age of about 60 days.
- **What would change:** when the bot asks for something, the contributor pushes the fix themselves. The maintainer pushes fewer commits to other people's PRs and spends review time on the ideas in them.

### Evaluation plan

- **Success definition:** the tool works if contributors resolve most of the bot's requests with their own commits, and if fewer merged PRs need maintainer commits than before. A human stays in the loop. The bot only advises, the contributor decides how to respond, and the maintainer can overrule the bot and decides on the merge. Contributors also have to find the bot's comments worth the interruption, and we count how many bot requests the maintainer judges wrong.
- **Target users:** contributors to open-source repositories with more PR traffic than the maintainers can handle. Our test group is the people who open PRs on linkedin-mcp-server during the semester. The bot's comment invites them to a short call or a written Q&A. If too few reply, we also ask contributors from the baseline period.
- **Method:** structured observation of PR activity with a fixed coding sheet, plus brief interviews. The baseline is fixed now: all 53 contributor PRs merged by 24 September 2026. A PR counts as needing maintainer work if it has at least one non-merge commit by the maintainer. The bot runs on new PRs from week 10. Interim results go into CP2 in week 12, and observation continues until week 14.
- **Minimum evidence threshold:** the bot has reviewed at least 20 contributor PRs and at least 10 of them are merged or closed, contributors resolved at least half of the bot's requests with their own commits, the share of merged PRs with maintainer commits is below 40% (baseline 29 of 53, 55%), and at least 3 contributors from outside our team told us in an interview what the bot changed for them.
- **Known limits:** the maintainer is on our team and controls one of the metrics, Greptile keeps reviewing alongside our bot, the sample is small, and the maintainer often merges in batches.
