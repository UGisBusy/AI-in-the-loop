# R4 Team process: how we worked, who did what, what we would change

## 1. How we organised the work

- **One plan, three documents.** Daniel drafted the Phase 3 plan in [#36](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/36): the [task list](../README.md#cp3-progress) (owner, checker, prerequisite and proof for each task), the [implementation plan](reviewer_plan.md) with the interfaces between tasks, and the [evidence checklist](cp3_evidence.md). At the Google Meet on 13 Dec we agreed to comment on it by 17:00. sohanksome, heyvrann and UGisBusy confirmed their parts in comments on #36 that afternoon, and heyvrann merged it.
- **Meetings.** A team meeting on 26 Nov (CP2: finish the prototype, sandbox after; [DECISIONS.md](../DECISIONS.md)) and a Google Meet on 13 Dec (Phase 3 plan; Daniel presented which review steps need an agent, [DECISIONS.md](../DECISIONS.md)). All four members attended both. We kept no separate meeting notes: what we decided went straight into the [task list](../README.md#cp3-progress), GitHub issues such as the comment design in [#37](https://github.com/sohanksome/PR-message-quality-assurance-bot/issues/37), and PR comments such as the task replies on [#36](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/36).
- **Coordination in PRs.** Day-to-day work happened in PR comments rather than chat. For example, Daniel asked each owner on [#40](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/40) for the day they would open their PR, and the three E2 hosts settled dates, the test repository and the session commit on [#51](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/51).

### Steward rotation: planned and actual

**Cutoff:** this table records reviews and merges up to 20 Dec. The last PR it includes is [#66](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/66). Later PRs aren't recorded here; report PRs go in the [Report writing](#report-writing) table.

The [plan](cp3_evidence.md#steward-rotation) gave heyvrann, sohanksome and UGisBusy one window each between 13 and 16 Dec, and Daniel the last window, from 16 Dec noon to 24 Dec, with a handoff to heyvrann for Daniel's own PRs. In 26 merged PRs since 12 Dec, heyvrann merged 16, Daniel 8, sohanksome 1 and UGisBusy 1.

| Planned window | Steward | What happened |
| --- | --- | --- |
| 13 Dec to 14 Dec noon | heyvrann | Merged the plan ([#35](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/35), [#36](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/36)). The reviewer code wasn't ready until 15 Dec. |
| 14 Dec noon to 15 Dec noon | sohanksome | The four PRs planned for the window (N5 [#44](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/44), N2 [#49](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/49), N4 [#52](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/52), E1 [#51](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/51)) all opened after it ended, on 15 and 16 Dec. sohanksome reviewed them on 16 and 17 Dec and merged #49 on 17 Dec, and recorded the turn in DECISIONS.md on 20 Dec ([#66](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/66)). |
| 15 Dec noon to 16 Dec noon | UGisBusy | Reviewed N1 [#40](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/40) and N3a [#41](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/41) on 16 Dec, and approved N6 [#42](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/42), [#43](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/43), N3b [#45](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/45) and N8 [#46](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/46) on 16 and 17 Dec. heyvrann merged them. UGisBusy merged [#55](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/55) on 17 Dec. |
| 16 Dec noon to 24 Dec | Daniel, with heyvrann for Daniel's PRs | heyvrann merged Daniel's PRs, as planned (14 PRs, 16 to 18 Dec). Daniel merged N7 [#50](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/50), N4 [#52](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/52) and [#56](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/56) on 17 Dec, R6 [#60](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/60) on 18 Dec, sohanksome's [#61](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/61) and [#63](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/63) on 19 Dec, and E1 [#51](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/51) and [#66](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/66) on 20 Dec. |

The rotation didn't go as planned. The code arrived later than the windows assumed, and we feared running out of time before the user tests. So members with free time reviewed PRs and gave feedback even when they weren't the steward, and the reviewer wasn't always the planned one.


## 2. Who did what

### Code and reviews since CP2

**Cutoff:** this table records reviews and merges up to 20 Dec. The last PR it includes is [#66](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/66). Later PRs aren't recorded here; report PRs go in the [Report writing](#report-writing) table.

| Person | Merged code PRs | Other merged PRs | Reviews |
| --- | --- | --- | --- |
| Daniel (stickerdaniel) | N1 [#40](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/40), N3a [#41](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/41), N6 [#42](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/42), N5 [#44](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/44), N3b [#45](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/45), N8 [#46](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/46), [#47](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/47), [#53](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/53), [#54](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/54), [#57](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/57), [#58](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/58); poster [#38](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/38) | Plan and decisions [#35](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/35), [#36](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/36), [#43](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/43), [#59](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/59) | [#49](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/49), [#50](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/50), [#51](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/51) (live test), [#56](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/56), [#60](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/60) (macOS run), [#61](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/61), [#63](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/63), [#66](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/66) |
| heyvrann | N2 renderer [#49](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/49) | R6 install guide [#60](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/60) | [#35](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/35), [#36](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/36), [#38](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/38), [#40](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/40), [#41](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/41), [#47](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/47), [#53](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/53), [#54](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/54), [#57](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/57), [#58](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/58), [#59](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/59), [#61](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/61); merged 16 PRs |
| sohanksome | N7 [#50](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/50), [#55](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/55), [#61](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/61), [#63](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/63) | [#56](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/56), steward turn [#66](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/66) | [#38](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/38), [#44](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/44), [#49](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/49), [#51](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/51), [#52](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/52) |
| UGisBusy | N4 [#52](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/52) | E1 [#51](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/51) | [#40](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/40), [#41](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/41), [#42](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/42), [#43](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/43), [#45](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/45), [#46](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/46), [#47](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/47) (one-line diff), [#55](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/55) |

### Commits and lines from each member

**Commits** on `main` at `6280fc3` over the whole project (21 Sep to 18 Dec), merge commits excluded. Each member committed under two names or emails; they are combined here:

| Person | Commits |
| --- | ---: |
| Daniel | 89 |
| UGisBusy | 46 |
| sohanksome | 25 |
| heyvrann | 14 |
| Total | 174 |

**Lines** in the same commits, counted in `reviewer/`, `poster/` and `bot/`, lockfiles and test fixtures excluded:

| Person | Added | Deleted |
| --- | ---: | ---: |
| Daniel | 9,274 | 1,671 |
| UGisBusy | 2,342 | 216 |
| heyvrann | 1,182 | 36 |
| sohanksome | 468 | 23 |

### User tests

UGisBusy wrote the session procedure (E1, [#51](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/51)) and hosted P1 and P2 on 18 Dec. sohanksome hosted P3 on 19 Dec and scored P1 and P2 blind. Daniel scored P3 and is set to host P4. heyvrann checks the results for R3. Each host built their own private test repository and used their own Claude subscription. Results are in [outcome_sessions.md](outcome_sessions.md#results).

### Report writing

| Section | Writer | Checker | State on 20 Dec |
| --- | --- | --- | --- |
| R1 Technical | Daniel | heyvrann | ⬜ |
| R2 Design | sohanksome (text by Claude from sohanksome's answers) | heyvrann | Merged, [#62](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/62) |
| R3 Evaluation | heyvrann | Daniel | ⬜ |
| R4 Process | UGisBusy (text by Claude from the repository record) | Daniel | This draft |
| R8 Assembly | Daniel | heyvrann | ⬜ |

Daniel updates this table with the report PRs and confirms each section's writer when assembling R8.

## 3. How review changed the code

**Cutoff:** this table records reviews and merges up to 20 Dec. The last PR it includes is [#66](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/66). Later PRs aren't recorded here; report PRs go in the [Report writing](#report-writing) table.

| PR (author) | What the reviewer found | What changed | Rechecked |
| --- | --- | --- | --- |
| N3a [#41](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/41) (Daniel) | heyvrann: the repeat-point test still passed without the repeat check, and a point without `na_if` could come back `n/a`. UGisBusy: two tests failed on Windows. | `e9c1f14` isolates the repeat check and rejects `n/a` without `na_if`. A second commit skips the POSIX-only tests on Windows. | heyvrann approved again after rechecking. |
| N8 [#46](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/46) (Daniel) | UGisBusy: reviews would fail on private repositories, because the PR fetch had no token, and a non-collaborator's `/review` still started a run. | Three commits: the fetch sends the token as a git header, kept to the GitHub origin, and the workflow skips non-collaborators. | UGisBusy reran the tests on `2e605f6` in WSL and approved. |
| N2 [#49](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/49) (heyvrann) | Daniel: bare URLs with `_` or `&` broke, labels with line breaks split a row, and a test passed even when every P1 finding was dropped. sohanksome: "1 stings", CRLF before the marker check, and the headline cut. | `6e84a05` fixes all six, with tests. | Daniel and sohanksome each rechecked `6e84a05` before approving. |
| N1 [#40](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/40) (Daniel) | UGisBusy: two functions N4 needed had no contract. heyvrann: no check for duplicate point ids, and the workflow lacked hardening. | #40 merged before UGisBusy's review was seen, so all four points went into the follow-up [#47](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/47). | heyvrann approved #47. |
| E1 [#51](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/51) (UGisBusy) | Daniel built a test repository from the steps: every live review on `9108beb` ended `runtime_unavailable`. sohanksome: the sign-in steps were missing. | Daniel fixed the reviewer in [#54](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/54). The procedure now pins a commit after the fix and lists the sign-in steps. | UGisBusy ran mock and live reviews on both drafts on the fixed commit before the sessions. sohanksome approved on 17 Dec, and Daniel approved and merged it on 20 Dec. |
| R6 [#60](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/60) (heyvrann) | heyvrann's dry run: `bun eval/frozen.ts` always printed `frozen requires N4`. | sohanksome's fix [#61](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/61). | heyvrann approved #61, and Daniel merged it on 19 Dec. |

No Phase 3 review used GitHub's *Request changes* state. Every request above was a comment, so the revision cycles show in the threads, not in the review state.

## 4. What worked and what didn't, from the record

**Worked**

- **Reviewers ran the code.** Reviewers reran tests on other systems (Windows in #41, WSL in #46, macOS in #60), planted faults to check that tests catch them (#49), and ran the N7 cases through the real N4 functions (#52).
- **The final approval came after a recheck of the new commit** (#41, #46, #49).
- **Using the real path early found what unit tests missed.** Building a test repository from the E1 steps found the CLIProxyAPI start-up defect (#54) a day before the first session.
- **Scoring stayed with someone else.** A host never scored their own sessions.

**Didn't work**

- **Steward windows weren't followed or recorded.** Reviews came one or two days after their window. The only Phase 3 turn recorded in DECISIONS.md, sohanksome's ([#66](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/66)), was written on 20 Dec, five days after its window.
- **A PR merged before its checker's review was seen** (#40), so the review needed a follow-up PR.
- **The prototype check slipped.** It was due 16 Dec at noon and moved to 18 Dec ([DECISIONS.md](../DECISIONS.md)). By 19 Dec, R6 from a non-author's fresh clone was still open, and no result of the moved check was recorded.
- **Stacked branches cost extra PRs.** #41 still targeted the merged N1 branch, and #45 and #46 had to reach `main` through [#53](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/53).
- **The work was uneven.** In Phase 3 one member wrote most of the code (73 of 84 commits since CP2, counted at `6280fc3` on 18 Dec), and the others' code started only after N1 merged on 16 Dec.

## 5. Four accounts

Each member answered on the R4 PR what went well, what didn't and one thing they would change, quoted here with only spelling and grammar fixed.

- **Daniel:**
  - *What went well:* "Building a test repository from the E1 steps before the first session found the start-up defect in time (#54). Reviewers reran the code on Windows, WSL and macOS and found real bugs."
  - *What didn't:* "I wrote most of the reviewer code, so the others waited for N1 before they could start. Comb checks only the PR description; on linkedin-mcp-server I want a review of the code as well (#65)."
  - *One thing I would change:* "Split the code so each of us owns a path from the first day, and run one live review end to end before we plan anything on it."
- **heyvrann:**
  - *What went well:* "Review caught real defects before merge: in #41 I found that the repeat-point test still passed without the repeat check, and the reviews on my N2 renderer (#49) found six issues that were fixed and rechecked in `6e84a05`."
  - *What didn't:* "I merged #40 before UGisBusy's review had been seen, so their four points needed the follow-up #47."
  - *One thing I would change:* "I would not merge a PR until its assigned checker has approved it, even when the merge seems urgent."
- **sohanksome:**
  - *What went well:* "The teamwork went well. For example, heyvrann caught the N9 bug in my N7 code and told me to fix it."
  - *What didn't:* "In N7, I had a hard time labeling by myself, because there was quite a lot of labeling to do, and there were some disagreements between my decisions and the bot's. It took me some time to think about the final decision."
  - *One thing I would change:* "I would start the labeling earlier, because it is an important task for the project. I was a little rushed when labeling them."
- **UGisBusy:**
  - *What went well:* "The implementation plan. Daniel did an excellent job of introducing us to the tools and the steps, and the resulting tool worked as planned."
  - *What didn't:* "The planned review and code steward rotation. Because of the time, the reviews were a little hard to keep track of, and some PRs even merged before their prerequisites."
  - *One thing I would change:* "Keep the plan table updated as we go, even though it adds more work while time is running out."

## 6. Three things we would do differently

UGisBusy proposed the five changes below from the record, each member voted on them on the R4 PR, and we kept the three that all four agreed on.

1. **Record the steward turn at the start of the window, not afterwards.** One line in `DECISIONS.md` opens the window, and a merge outside it needs a handoff line first.
2. **Use GitHub's *Request changes* for every defect**, and approve only after rechecking the new commit. The revision cycle is then visible in the review state, not only in comments. (From: section 3.)
3. **Run one live end-to-end review on the first integrated commit**, before writing guides or booking sessions that depend on it. (From: #54, found the day before the first session.)
4. **Give every member a code path that doesn't wait for the shared base.** For example, write against the agreed interfaces with stubs while N1 is in review. (From: 73 of 84 commits since CP2 by one member; the others started on 16 Dec.)
5. **Don't stack a PR on a branch that may merge first.** Retarget to `main` as soon as the base merges. (From: #41, #53.)

**Agreement** (✓ agrees):

| Proposal | Daniel | heyvrann | sohanksome | UGisBusy |
| --- | :-: | :-: | :-: | :-: |
| 1. Record the steward turn at the start of the window | ✓ | ✓ | ✓ | ✓ |
| 2. Use *Request changes* for every defect | ✓ | ✓ | ✓ | ✓ |
| 3. Run one live end-to-end review on the first integrated commit | ✓ | ✓ | ✓ | |
| 4. Give every member a code path that doesn't wait for the shared base | ✓ | ✓ | ✓ | ✓ |
| 5. Don't stack a PR on a branch that may merge first | | ✓ | ✓ | ✓ |

All four agree on proposals 1, 2 and 4, so these are the three things we would do differently. Proposals 3 and 5 each had three of the four.
