# Merge Day: Team Worksheet, Group 24

> **Filled in afterwards, on Sun 29 Nov.** We did not hold merge day as one 60-minute session with this worksheet, so this is a reconstruction of what happened.

- **How we merged instead.** On 26 Nov we decided to **merge as we go**: each code steward reviewed and merged the PRs that were ready during their slot (Daniel Thu 26, UG Fri 27, sohanksome Sat 28 morning, heyvrann Sat 28 afternoon), so that merge day would stay small (DECISIONS.md, "2026-11-27 — CP2 code steward rotation").
- **What counts as merge day here.** At our online meeting on 26 Nov, we planned merge day for 28 Nov ([CP2 plan, S3](cp2-plan.md)). Because we merged as we went, the merging really happened from 26 to 29 Nov. This worksheet treats that whole stretch as merge day and covers **every PR merged so far**.
- **Sources.** The merged PRs [#9](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/9) and [#14](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/14) to [#32](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/32), the review comments on them, issue [#33](https://github.com/sohanksome/PR-message-quality-assurance-bot/issues/33), the steward entries in DECISIONS.md, and our own memory.
- **How we agree on this worksheet.** One of us opens a PR with the draft, and we discuss it there. The other three approve it on GitHub, and the author confirms in a PR comment. We merge it only after all four of us have confirmed.

---

## Part 0 ★ | The steward's merge plan

Our merge plan was not a single DECISIONS.md entry. It was spread across three places: the [CP2 plan](cp2-plan.md), which sets the order through its task dependencies, the rotation entry of 27 Nov, and the review status entry each steward wrote for their slot. Below, we put that plan into the worksheet's format.

**Every branch and pull request** (in the order they were merged):

| # | Branch / PR | What it does (one line) | Author | Ready? (yes / needs work / close it) | Touches the same files as… |
|---|---|---|---|---|---|
| 1 | `docs/cp2-plan`, [#16](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/16) | CP2 plan and progress table | stickerdaniel | yes | `README.md` (all later PRs), `docs/cp2-plan.md` (#17) |
| 2 | `docs/link-refs`, [#17](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/17) | Link the issue and PR references in the plan | stickerdaniel | yes | `README.md`, `docs/cp2-plan.md` (#16) |
| 3 | `docs/pr-template`, [#14](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/14) | Replace the PR template with the course template | UGisBusy | yes | `.github/pull_request_template.md` only |
| 4 | `dev`, [#9](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/9) (C1) | The review bot and its GitHub workflow | UGisBusy | needs work: Daniel requested changes, then approved on Fri 27 | `README.md` (#16), `DECISIONS.md`, `SETUP.md`, all of `bot/` (every C PR builds on it) |
| 5 | `update-status`, [#19](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/19) | Mark #9 as merged in the status | UGisBusy | yes | `README.md`, `DECISIONS.md` |
| 6 | `fix/duplicate-results`, [#20](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/20) (C2) | Reject repeated results for a point | stickerdaniel | needs work: UG requested a status update, then approved | `bot/claude_review.py` (#21, #25, #27), `README.md`, `DECISIONS.md` |
| 7 | `feat/script-checks`, [#21](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/21) (C3) | Check the filled sections in Python | stickerdaniel | needs work: UG asked for a status update, then approved | `bot/review.py` (#23, #27, #30), `bot/claude_review.py`, `README.md`, `DECISIONS.md` |
| 8 | `feat/save-context`, [#23](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/23) (C4) | `--save-context` and `--context-file` | sohanksome | needs work: UG asked to resolve a conflict and to update the test comments, then approved | `bot/review.py` (#21), `SETUP.md`, `README.md`, new test file (#24) |
| 9 | `chore/move-tests`, [#24](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/24) | Move the tests into `bot/tests` | stickerdaniel | yes | every test file (#20, #21, #23) |
| 10 | `docs/decisions-cp2`, [#22](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/22) | Record the CP2 scope and rotation | stickerdaniel | yes | `DECISIONS.md` |
| 11 | `feature/lower-AI-cost`, [#27](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/27) (C7) | Record tokens and USD in `report.json` | heyvrann | yes | `bot/review.py`, `bot/claude_review.py`, `SETUP.md`, `README.md`, `DECISIONS.md` |
| 12 | `fix/empty-commit-message`, [#26](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/26) | Handle an empty commit message | UGisBusy | yes | `bot/github_context.py`, `bot/tests/test_context_file.py` (#23) |
| 13 | `stable-verdicts`, [#25](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/25) (C6) | Pass/fail rule per criterion and 3x repeat runs | UGisBusy | needs work: sohanksome requested changes on a `fail_if` example | `bot/criteria.json`, `bot/evaluation/` (#29), `bot/claude_review.py`, `README.md`, `DECISIONS.md` |
| 14 | `feat/c5-prompt-suite`, [#29](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/29) (C5) | Prompt suite of 10 frozen PRs, one fail, fix and re-run | sohanksome | yes | `bot/criteria.json`, `bot/evaluation/` (#25), `README.md`, `DECISIONS.md` |
| 15 | `feature/c8-update-comment`, [#30](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/30) (C8) | Re-review edits the bot's comment | heyvrann | needs work: Daniel asked to keep previews out of the review comment, then approved | `bot/review.py`, `SETUP.md`, `README.md`, `DECISIONS.md` |
| 16 | `ai-guideline`, [#18](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/18) (D1, D2) | AI guidelines, CLAUDE.md and prompt card | UGisBusy | yes, approved by Daniel on Fri 27, but behind `main` until Sun 29 | `README.md`, `DECISIONS.md`, `docs/prompt_card.md` (#32) |
| 17 | `docs/interim-evaluation`, [#31](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/31) (D4) | Interim evaluation report | heyvrann | yes | `README.md` |
| 18 | `docs/design-rationale`, [#28](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/28) (D3) | Design rationale with two user tests | sohanksome | yes, but behind `main` | `README.md`, `DECISIONS.md` |
| 19 | `docs/prompt-card-cost-rules`, [#32](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/32) | Match the prompt card's cost and rules to the code | stickerdaniel | yes | `docs/prompt_card.md` (#18), `SETUP.md`, `README.md` |
| - | `docs/guidelines-week12`, [#15](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/15) | AI guidelines written entirely by AI | UGisBusy | close it: closed on Thu 26 and replaced by #18 | same as #18 |

**Merge order** (and why this order):

> 1. #16, #17, #14: the plan and the PR template come first. They only touch docs, and every later PR follows them.
> 2. #9 (C1): the bot itself. The CP2 plan says C1 blocks C2, C3, C4, C7, C8 and D3, so nothing else could go into `bot/` before it.
> 3. #20, #21, #23 (C2, C3, C4), then #24: the small code changes first, then one PR that moves all the tests, so that no test is left in the old place.
> 4. #22, #27, #26: the CP2 scope entry, then C7 and a small fix, which don't depend on each other.
> 5. #25 (C6) before #29 (C5): both change `bot/criteria.json` and `bot/evaluation/`, and both need C4's saved contexts. Then #30 (C8).
> 6. #18, #31, #28, #32: the docs come last. #31 needs C5, C6 and C7 merged, because it reports their numbers.

**Conflicts we expect** (which files, between which PRs):

> - `README.md` and `DECISIONS.md`: between all PRs, because every PR ticks its own row in the CP2 progress table and every steward adds a status entry.
> - `bot/review.py`: between #21, #23, #27 and #30.
> - `bot/claude_review.py`: between #20, #21, #25 and #27.
> - `bot/criteria.json` and `bot/evaluation/`: between #25 and #29.
> - Test files: between #24 and every PR that adds a test.

**What "done" means today:**

> Every PR is merged or closed, the tests pass on `main`, and the bot runs from a fresh clone: `--dummy` renders a report and `--dry-run` builds the prompt for a real PR.

**PRs we will close without merging, and why:**

> #15: Claude pushed commits to it without UG's permission. UG didn't want to force-push, so UG closed it on Thu 26 and replaced it with #18. Its branch `docs/guidelines-week12` still has 6 commits that are not on `main`.

---

## Part 1 | Agree the plan

We had no call to agree on the order. Each steward merged what was ready during their slot. Below, the driver is whoever brought the branch up to date with `main` and merged it, and the reviewer is whoever approved it.

| Merge # | Driver | GitHub reviewer |
|---|---|---|
| 1, #16 | heyvrann merged | sohanksome |
| 2, #17 | UGisBusy merged | UGisBusy |
| 3, #14 | UGisBusy merged, the author | heyvrann |
| 4, #9 | UGisBusy updated the branch and merged, the author | stickerdaniel |
| 5, #19 | UGisBusy merged, the author | stickerdaniel |
| 6, #20 | UGisBusy merged | UGisBusy |
| 7, #21 | UGisBusy merged | UGisBusy |
| 8, #23 | sohanksome updated the branch and merged, the author | UGisBusy |
| 9, #24 | stickerdaniel updated the branch, UGisBusy merged | UGisBusy |
| 10, #22 | sohanksome merged | sohanksome |
| 11, #27 | heyvrann merged, the author | stickerdaniel (the plan had UG) |
| 12, #26 | sohanksome merged | stickerdaniel |
| 13, #25 | sohanksome and UGisBusy updated the branch, sohanksome merged | sohanksome |
| 14, #29 | heyvrann merged | heyvrann |
| 15, #30 | heyvrann merged, the author | stickerdaniel (the plan had sohanksome) |
| 16, #18 | UGisBusy updated the branch, sohanksome merged | stickerdaniel, sohanksome |
| 17, #31 | sohanksome merged | stickerdaniel, UGisBusy, sohanksome |
| 18, #28 | sohanksome updated the branch, heyvrann merged | heyvrann |
| 19, #32 | UGisBusy merged | UGisBusy |

All four of us drove at least one merge. Six PRs were merged by their own author: #9, #14 and #19 (UGisBusy), #23 (sohanksome), and #27 and #30 (heyvrann). Each had another member's approval first, but this still breaks our rule that a steward never merges their own PR.

---

## Part 2 ★ | Merge one at a time

| # | PR | Conflicts? (where) | How we resolved them | Tests after merge (Sun 29 rerun) | App runs on `main`? (Sun 29 rerun) |
|---|---|---|---|---|---|
| 1 | #16, Thu 20:59 | No | - | no bot code on `main` yet | - |
| 2 | #17, Thu 21:56 | No | - | no bot code on `main` yet | - |
| 3 | #14, Thu 22:00 | No | - | no bot code on `main` yet | - |
| 4 | #9, Fri 16:09 | Yes, `README.md`: the branch still had the old progress section, which clashed with #16's new table | UG removed the old section on the branch before merging (f8c79b6) | pass, no tests yet | yes: `--dummy`, `--dry-run` (new) |
| 5 | #19, Fri 17:13 | No | - | pass, no tests yet | yes: `--dummy`, `--dry-run` |
| 6 | #20, Fri 18:42 | No | - | pass, 4 tests | yes: `--dummy`, `--dry-run` |
| 7 | #21, Fri 19:14 | No | - | pass, 13 tests | yes: `--dummy`, `--dry-run` |
| 8 | #23, Fri 21:07 | Yes, `bot/review.py` and `README.md`, with #21 (e1981fd, by sohanksome) | Kept both sides: save the context, then run the script checks | pass, 18 tests | yes: `--dummy`, `--dry-run`, new local options `--save-context`, `--context-file` |
| 9 | #24, Fri 21:13 | No conflict, but #23 had just added `bot/test_context_file.py` in the old place | Daniel moved that file into `bot/tests` too (7c87397), two minutes after #23 merged | pass, 18 tests | yes: `--dummy`, `--dry-run` |
| 10 | #22, Sat 11:31 | No | - | pass, 18 tests | yes: `--dummy`, `--dry-run` |
| 11 | #27, Sat 12:57 | No | - | pass, 25 tests | yes: `--dummy`, `--dry-run` |
| 12 | #26, Sat 12:58 | No | - | pass, 26 tests | yes: `--dummy`, `--dry-run` |
| 13 | #25, Sat 16:27 | Yes, `DECISIONS.md` and the `README.md` progress table, in two updates with `main` (1ce1324 by sohanksome, 8b027c9 by UG) | Kept both sides: every rotation entry and every ticked row | pass, 51 tests | yes: `--dummy`, `--dry-run` |
| 14 | #29, Sat 20:47 | No | - | pass, 51 tests | yes: `--dummy`, `--dry-run` |
| 15 | #30, Sat 21:52 | No | - | pass, 66 tests | yes: `--dummy`, `--dry-run` |
| 16 | #18, Sun 09:43 | Yes, `DECISIONS.md` and `README.md`, in two updates with `main` (9f2eb46 Sat 14:46, 283a923 Sun 01:36, both by UG) | Kept both sides by hand. A later commit put the old README Part 3 link back (c726079) | pass, 66 tests | yes: `--dummy`, `--dry-run` |
| 17 | #31, Sun 09:45 | No | - | pass, 66 tests | yes: `--dummy`, `--dry-run` |
| 18 | #28, Sun 11:05 | Yes, `DECISIONS.md` and `README.md`, in three updates with `main` (7f20049, d488d34, 7e4733d, all by sohanksome) | Kept both sides, but the merge left duplicate rows in the README table. Fixed in 14daaff, and the steward entries were rewritten to match who really merged what (eeb5c38) | pass, 66 tests | yes: `--dummy`, `--dry-run` |
| 19 | #32, Sun 14:21 | No | - | pass, 66 tests | yes: `--dummy`, `--dry-run` |

On Sun 29 Nov, we re-ran the tests (`python -m unittest discover bot`) and the app on each merge commit. For the app, we ran `/review --dummy` and `/review --dry-run` on PR #32, the same way the workflow passes the comment to `bot/review.py`. From #23 on, we also saved a context with `--save-context` and reran it with `--context-file`, which gave the same prompt. A full `/review` needs `ANTHROPIC_API_KEY`, so we didn't run one. No merge broke `main`, so nothing was reverted.

Only one conflict was in code: `bot/review.py` between #23 and #21, resolved by keeping both calls. Every other conflict was in the files we all edit: the README progress table and DECISIONS.md.

---

## Part 3 ★ | The fresh-clone test

| | |
|---|---|
| Who did it | UGisBusy, on Sun 29 Nov, on `main` at `fe95be2`. |
| Did the README work without help? (yes / partly / no) | **No.** The README has no install or run steps and doesn't link to `SETUP.md`. With `SETUP.md` it worked. |
| What was missing from the README? | A link to `SETUP.md`. |
| Did the main task work end to end? | Partly. In a new venv (Python 3.11) the 66 tests pass, `--dummy` renders the report, and `--dry-run --repo sohanksome/PR-message-quality-assurance-bot --pr 32` built the full prompt. A real `/review` needs `ANTHROPIC_API_KEY`, so we didn't run it. |
| Any API key or setup step that only one person knows? | `ANTHROPIC_API_KEY`: only the owner of the test repository has it as a secret, and heyvrann's review of #29 says we are waiting for the course API key. The team repository has no `/review` run that wasn't skipped. |

---

## Part 4 ★ | Record the outcome

**Added under the merge plan in DECISIONS.md:**

> **Outcome (2026-11-29):** merged #16, #17, #14, #9, #19, #20, #21, #23, #24, #22, #27, #26, #25, #29, #30, #18, #31, #28, #32; closed #15 because Claude pushed to it without permission, replaced by #18. One code conflict, in `bot/review.py` between #23 and #21, resolved by keeping both calls; all other conflicts were in `README.md` and `DECISIONS.md`, resolved by keeping both sides by hand, and the #28 merge left duplicate README rows, fixed in 14daaff. Fresh-clone test by UGisBusy: worked after using `SETUP.md`, because the README doesn't say how to install or run the bot. `main` is green: 66 tests pass, `--dummy` and `--dry-run` work; a real review wasn't run without an API key. Left for after CP2: issues #11, #12.

**Team check:**

1. **What made merging harder than it needed to be?** Every PR edited the same two files: it ticked its own row in the README progress table and added a steward entry to DECISIONS.md.
2. **One habit we will change for Phase 3:** only the steward updates the progress table and the steward entry, once per slot, so feature PRs don't touch the README or DECISIONS.md.
3. **Could each of us run the prototype and do the main task without help?**

   **yes**: a full `/review` works on the latest `main`.\
   **partly**: everything works except the API call. From a fresh clone, the tests pass, and `--dummy` and `--dry-run` work.\
   **no**: anything less than that.

   Each of us records the evidence in a comment on [PR #34](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/34).

   - UGisBusy: partly
   - stickerdaniel: unconfirmed
   - sohanksome: unconfirmed
   - heyvrann: unconfirmed

---

## Quick checklist

☐ The merge plan was in `DECISIONS.md` before the session started (no, written afterwards)\
☐ All four of us were there (asynchronously, across the PRs on GitHub, not in one shared session)\
☑ Every open PR was merged or closed with a reason\
☐ Tests and the app were run on `main` after each merge (only re-run on Sun 29 on each merge commit, with `--dummy` and `--dry-run`)\
☐ Someone other than the steward ran the fresh-clone test (only ran the non-API features.)\
☑ The outcome is written under the merge plan (in DECISIONS.md, "2026-11-29 — Merge day plan and outcome")\
☑ This worksheet is saved as `docs/merge_day.md`
