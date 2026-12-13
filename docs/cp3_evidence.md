# CP3 responsibilities and evidence

The [task list](../README.md#cp3-progress) assigns the work. The [implementation plan](reviewer_plan.md) defines the interfaces. This checklist tells us what to show for each [course requirement](https://csic30216-fall26.denniswang.net/project/cp3/). All dates are in December 2026, Taipei time. Owners, review windows and internal dates are proposals until the team confirms them.

## Steward rotation

At our Google Meet on 13 Dec we agreed to comment on [the draft](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/36) by 17:00. Daniel collects replies, resolves overlaps with the people involved and records the agreed owners, video pair and actual steward windows. Until a handoff is confirmed, a proposal is not a designation.

| Proposed window | Steward | Work expected for review |
| --- | --- | --- |
| On confirmation after feedback on 13 Dec to 14 Dec noon | heyvrann | N0, N1, N3a, N6 |
| 14 Dec noon to 15 Dec noon | sohanksome | N2, N4, N5, E1 |
| 15 Dec noon to 16 Dec noon | UGisBusy | N3b, N7, N8, R6 |
| 16 Dec noon through 24 Dec | Daniel | Other authors’ fixes, evidence and documentation |

**When work moves:** The steward on duty when a PR is ready reviews it. If that person is the author or unavailable, agree on a handoff and record it in [DECISIONS.md](../DECISIONS.md) before approval. For Daniel’s own PRs in the last window we propose a handoff to heyvrann. Record the return as well. A report checker can give feedback without having merge authority.

**For each PR:**

1. The author links the task and evidence, uses the [PR template](../.github/pull_request_template.md) and follows the [AI rules](../README.md#ai-usage-guidelines). The author writes the personal follow-up field and self-review without AI. Mark each test as human- or AI-written.
2. After AI review, the active non-author steward checks the diff and reproduces a relevant case. Leave a concrete comment about the behavior, evidence or trade-off, even when approving. Link the review, not just the merge.
3. For a genuine defect, request changes. The author pushes a correction and links the new evidence. The steward rechecks the updated commit before approval and merge. Count a revision cycle only when all three events exist. Never manufacture objections.
4. The owner links the merged PR or other verifiable result in the task list. Flag missing prerequisites, swaps and late work immediately. Agree on a new owner and date before someone else takes over. Credit the actual author.

**For each significant decision:** The person leading it records the date, choice, reason, rejected alternative and lead in `DECISIONS.md` as the team decides, before the dependent change. Include refinements after CP2 feedback. Link the discussion or test that shaped the choice. For meetings, record who attended, what was decided, who acts next and the due date. Distinguish later summaries from contemporaneous notes. Keep private recordings out of the repository.

## Individual evidence

Each person links one additional merged substantive code PR since CP2, one genuine revision cycle on their own PR and at least two recorded steward turns in total. Documentation or configuration alone does not satisfy the code requirement. The proposed implementation tasks below are **not** proof of completion.

| Person | Code PR since CP2 | Changes requested, updated, approved | Recorded steward turns |
| --- | --- | --- | --- |
| Daniel | Open: N1 or later code | [#20](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/20) | [24 Sep](../DECISIONS.md) and [26 Nov](../DECISIONS.md) |
| heyvrann | Open: N2 | Open | 28 Nov, one more needed |
| UGisBusy | Open: N4 | [#25](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/25) | 27 Nov, one more needed |
| sohanksome | Open: N7 | [#23](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/23) | 28 Nov, one more needed |

UGisBusy checks this table with each person on 16 Dec and again for R4 on 20 Dec. Daniel verifies links on submission day. For every new turn, keep the designation, a substantive review and the resulting change or approval together. The contributor graph alone cannot show those steps.

## Prototype choice

By 15 Dec, Daniel coordinates two checks in the spike with a consenting teammate: a user without write access cannot start a review, and a maintainer can request a review of the teammate’s fork PR. Save the run and comment links. Label mock and live results separately. For the new reviewer, require [authorized personal subscription sign-in through CLIProxyAPI](reviewer_plan.md#cliproxyapi-and-personal-subscriptions). Verify the full path on a fresh GitHub-hosted runner without a separate service. If unavailable, mark the live run blocked. No paid API fallback.

At **12:00 on 16 Dec**, the team checks the following. Daniel records the outcome and links in `DECISIONS.md`; UGisBusy verifies the handoff evidence.

- New reviewer: N0 through N8 merged on `main`, R6 passed from a fresh clone on a second machine by a non-author, and a hosted gVisor `/review` with a live model produced a bot comment on the teammate’s fork PR.
- Python fallback: Daniel must show a full live review comment from that bot before noon. A dummy result or replay does not count.
- If neither qualifies, record the blocker, assign the fix and agree on a retest time. Do not start live sessions with an unverified build. Keep reporting gaps visible.

## User tests

**E1, UGisBusy:** Merge the procedure before the first session. Prepare two comparable incomplete PR descriptions, the same scoring rules and a results sheet. Alternate which task gets the bot and which goes first. Record the tested commit.

**E2, one external participant per host:** Proposed dates are UGisBusy on 17 Dec, sohanksome on 18 Dec and Daniel on 19 Dec. Allow 20 minutes each. The participant edits one description alone and another after seeing a live bot review. Have the participant operate the tool, not just read a screenshot. Arrange a maintainer to authorize the review where required. Keep anonymized before/after edits, elapsed time, clarification questions, criteria met and disputed suggestions. Record failed attempts too.

**E3, Daniel:** By 19 Dec at 18:00, count actual contributor PRs reviewed, requests made, requests addressed by a contributor commit and suggestions judged wrong. Link permitted evidence, state the denominator and observation period, and distinguish no response from missing data. If no authorized live evidence exists, report that gap. Do not infer contributor behavior from a mock.

**R2, sohanksome:** Start with the [two written CP2 tests](design_rationale.md#user-tests-outside-the-team). For example, both testers wanted concrete proof that different page numbers returned different results. What did we change or keep in the verification rule, and why? Link the actual change or explain why we deferred it. Draft by 18 Dec and add relevant E2 observations by 20 Dec. R3 owns the numerical comparison.

## Grading checklist

| CP3 criterion | Points | Evidence to verify before submission |
| --- | ---: | --- |
| R1 Technical | 15 | Daniel explains architecture, why an agent rather than one prompt, code versus model decisions, and what contributors see when results are wrong, slow or unavailable. |
| R2 Design | 8 | sohanksome connects specific user observations to UX decisions and Phase 3 changes. Separate written feedback from live use. |
| R3 Evaluation | 20 | heyvrann reports method, paired E2 outcomes, E3 counts, negative findings, limits and next tests. Run the prompt suite on the demonstrated version. Separate N7 replay from fresh inference. |
| R4 Process | 12 | UGisBusy links real meeting and review evidence, credits implementation and writing by person, and records what worked, what failed and three concrete changes agreed by all four. |
| Prototype and R6 | 12 | heyvrann provides instructions requiring no extra help. UGisBusy repeats setup and tests on the demo SHA on `main`. Name environment variables, never values. |
| Decision records | 8 | Each lead records significant choices when made. Daniel checks links, dates and CP2 refinements against PR history. |
| Collaboration | 15 | All four supply individual evidence above. UGisBusy shows how real review changed the code. |
| R7 Video | 10 | Both presenters use the tool at the same time. The other two members check the timing, data and playback. |

**Before the presentation:** Hold a retrospective before recording R7. UGisBusy collects one account from each member and records three team decisions. Daniel assembles R1 through R4 by 20 Dec. A missing result stays marked as missing. On 21 Dec, Daniel records the exact tested commit on `main` that the group shows. Recheck tests, prompt-suite results and video claims if the build changes. Freeze features after the presentation and list any subsequent fixes in the report.

## Poster and presentation

R5 and F1 belong to the [separate final presentation](https://csic30216-fall26.denniswang.net/project/final-presentation/). By 16 Dec at 22:00, sohanksome prepares `Group24_poster.pdf`, A2 portrait, 420 × 594 mm. Include the problem, affected people and why it matters, the tool in one sentence, one or two verified findings, team name and all members. Use results already available by printing time, clearly labeled by version and method. E2 starts later.

Daniel checks the PDF at 100%, names, screenshot privacy and readability on an A4 proof. Minimum sizes: title 72 pt, headings 36 pt, body 24 pt, labels and captions 18 pt, nothing below 16 pt. Print at the department shop under Wang Bang-ren (王邦任) by the end of 17 Dec for free. Later or elsewhere, the team pays.

On 21 Dec, 10:10 to noon, set up by 10:20. Bring the printed poster. All four attend the staff visit, explain the work, answer questions and each vote for three other teams before noon. A live demo or video at the station is optional. The CP3 video is required.

## Demo video

R7 targets 19 Dec. Confirm two presenters at N0. Use verified results available at recording time and check claims against the demonstrated version. Record five minutes:

- 0:00 to 0:30: the collaboration problem and who has it.
- 0:30 to 2:00: two people using the tool simultaneously.
- 2:00 to 3:30: outcome data, with the method and limits.
- 3:30 to 4:30: what we would do differently.

The course assigns no separate topic to the last 30 seconds. Check the exported file or streaming link from an account without team access.

## Submission

**R8 and Z1:** Daniel finishes the text on 22 Dec. On the actual upload day, add the GitHub contributor graph screenshot and a link appendix covering the repository, demonstrated commit, README, `DECISIONS.md` and every cited source. heyvrann opens every link, checks the final PDF and plays the video. Daniel submits one `Group24_CP3.zip` on E3, targeting the evening of 23 Dec, and verifies the receipt. The ZIP contains:

- `Group24_CP3_report.pdf` with all four sections and the appendix.
- `Group24_DemoVideo` with its file extension, or a text file with a streaming link accessible to anyone with the link.
- A plain text file with the repository URL.

**P1:** Each member separately and anonymously evaluates all three teammates on E3. Use specific merged PRs, steward comments and a sentence about each person’s most valuable contribution. Keep answers private. The team ZIP and individual forms are due **24 Dec at 23:59 Taipei**. No late team submissions.
