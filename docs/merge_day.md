# Merge Day: Team Worksheet, Group 24

> **Filled in afterwards, on Sun 29 Nov, from the git and PR history.** We did not hold merge day as one 60-minute session with this worksheet. On 27 Nov we decided to **merge as we go**: each code steward reviewed and merged the PRs that were ready during their slot, so merge day would stay small (DECISIONS.md, "2026-11-27 — CP2 code steward rotation", alternative rejected: "Merging everything on merge day"). The merge day slot was planned for Sat 28 Nov, 14:00 ([CP2 plan, S3](cp2-plan.md)). This worksheet reconstructs that slot and the merges after it: what was open, who drove and reviewed each merge, where the conflicts were, and a fresh-clone test of `main` as it is now. Times are Taipei time. Sources: the merged PRs [#18](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/18), [#25](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/25), [#28](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/28) to [#32](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/32), the steward entries in DECISIONS.md, and issue [#33](https://github.com/sohanksome/PR-message-quality-assurance-bot/issues/33).
>
> **Who was there:** [team: write who joined the Sat 28 14:00 slot, if anyone met, and who wasn't there and why. If nobody met, say so.]

---

## Part 0 ★ | The steward's merge plan

**Not written before the session.** We had no merge plan entry in DECISIONS.md before Sat 28 14:00. The closest thing was the rotation entry of 27 Nov and the review status entries each steward wrote. Below is the plan as it stood at 14:00 on Sat 28, reconstructed afterwards. The DECISIONS.md entry is added now, with its outcome.

**Every open branch and pull request** (at Sat 28 14:00, plus the PRs opened later that weekend):

| # | Branch / PR | What it does (one line) | Author | Ready? (yes / needs work / close it) | Touches the same files as… |
|---|---|---|---|---|---|
| 1 | `stable-verdicts`, [#25](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/25) (C6) | Pass/fail rule per criterion and 3x repeat runs | UGisBusy | needs work: sohanksome requested changes on a `fail_if` example | `README.md`, `DECISIONS.md`, `bot/criteria.json`, `bot/evaluation/` (#29) |
| 2 | `ai-guideline`, [#18](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/18) (D1, D2) | AI guidelines, CLAUDE.md and prompt card | UGisBusy | yes, approved by Daniel, but behind `main` | `README.md`, `DECISIONS.md` (all), `docs/prompt_card.md` (#32) |
| 3 | `docs/guidelines-week12`, [#15](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/15) | First version of the AI guidelines | UGisBusy | close it: already closed on 26 Nov, replaced by #18 | same as #18 |
| 4 | `docs/design-rationale`, [#28](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/28) (D3) | Design rationale with two user tests | sohanksome | opened 16:14 Sat, after the slot | `README.md`, `DECISIONS.md` |
| 5 | `feat/c5-prompt-suite`, [#29](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/29) (C5) | Prompt suite of 10 frozen PRs, one fail, fix and re-run | sohanksome | opened 16:32 Sat, after the slot | `bot/criteria.json`, `bot/evaluation/` (#25), `README.md`, `DECISIONS.md` |
| 6 | `feature/c8-update-comment`, [#30](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/30) (C8) | Re-review edits the bot's comment | heyvrann | opened 21:09 Sat, after the slot | `bot/review.py`, `SETUP.md`, `README.md`, `DECISIONS.md` |
| 7 | `docs/interim-evaluation`, [#31](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/31) (D4) | Interim evaluation report | heyvrann | opened Sun 00:56, after the slot | `README.md` |
| 8 | `docs/prompt-card-cost-rules`, [#32](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/32) | Match the prompt card's cost and rules to the code | stickerdaniel | opened Sun 14:10 | `docs/prompt_card.md` (#18), `SETUP.md`, `README.md` |

**Merge order** (the order we merged in, and why):

> 1. #25 (C6): it changes `bot/criteria.json` and the evaluation code, which C5 (#29) and the evaluation report (#31) build on.
> 2. #29 (C5), then #30 (C8): code before the docs that report on it.
> 3. #18, #31, #28: docs. #31 needed C5, C6 and C7 merged, because it reports their numbers.
> 4. #32: small fix to the prompt card after #18 brought it in.

**Conflicts we expect:**

> In `README.md` (the CP2 progress table, where every PR ticks its own row) and `DECISIONS.md` (every steward adds a status entry), between all of them. In `bot/criteria.json` and `bot/evaluation/` between #25 and #29.

**What "done" means today:**

> Every PR is merged or closed, the tests pass on `main`, and the bot runs from a fresh clone: `--dummy` renders a report and `--dry-run` builds the prompt for a real PR.

**PRs we will close without merging, and why:**

> #15: Claude pushed commits to it without UG's permission, and UG didn't want to force-push, so it was closed on 26 Nov and replaced by #18. Its branch `docs/guidelines-week12` still has 6 commits that are not on `main`. [team: delete the branch?]

---

## Part 1 | Agree the plan

No call to agree the order. Each steward merged what was ready in their slot (rotation: Daniel Thu, UG Fri, sohanksome Sat morning, heyvrann Sat afternoon). Driver is who brought the branch up to date with `main` and merged it, reviewer is who approved it.

| Merge # | Driver | Reviewer on screen |
|---|---|---|
| 1, #25 | sohanksome and UGisBusy updated the branch, sohanksome merged | sohanksome |
| 2, #29 | heyvrann merged | heyvrann |
| 3, #30 | heyvrann merged, the author | stickerdaniel (the plan had sohanksome) |
| 4, #18 | UGisBusy updated the branch, sohanksome merged | stickerdaniel, sohanksome |
| 5, #31 | sohanksome merged | stickerdaniel, UGisBusy, sohanksome |
| 6, #28 | sohanksome updated the branch, heyvrann merged | heyvrann |
| 7, #32 | UGisBusy merged | UGisBusy |

All four of us drove at least one merge. Once the author merged their own PR (#30, heyvrann), against our rule that the steward never merges their own PR.

---

## Part 2 ★ | Merge one at a time

| # | PR | Conflicts? (where) | How we resolved them | Tests after merge (pass / fail) | App runs on `main`? |
|---|---|---|---|---|---|
| 1 | #25, Sat 16:27 | Yes, `DECISIONS.md` and the `README.md` progress table, in two updates with `main` (1ce1324 by sohanksome, 8b027c9 by UG) | Kept both sides: every rotation entry and every ticked row | pass, 51 tests | yes, `--dummy` |
| 2 | #29, Sat 20:47 | No | - | pass, 51 tests | yes, `--dummy` |
| 3 | #30, Sat 21:52 | No | - | pass, 66 tests | yes, `--dummy` |
| 4 | #18, Sun 09:43 | Yes, `DECISIONS.md` and `README.md`, in two updates with `main` (9f2eb46 Sat 14:46, 283a923 Sun 01:36, both by UG) | Kept both sides by hand. A later commit put the old README Part 3 link back (c726079) | pass, 66 tests | yes, `--dummy` |
| 5 | #31, Sun 09:45 | No | - | pass, 66 tests | yes, `--dummy` |
| 6 | #28, Sun 11:05 | Yes, `DECISIONS.md` and `README.md`, in three updates with `main` (7f20049, d488d34, 7e4733d, all by sohanksome) | Kept both sides, but the merge left duplicate rows in the README table. Fixed in 14daaff, and the steward entries were rewritten to match who really merged what (eeb5c38) | pass, 66 tests | yes, `--dummy` |
| 7 | #32, Sun 14:21 | No | - | pass, 66 tests | yes, `--dummy` |

The test and `--dummy` results were re-run on Sun 29 Nov on each merge commit (`python -m unittest discover bot` and `python bot/review.py --dummy`). [team: say whether you also ran them at the time of each merge.] No merge broke `main`, so nothing was reverted.

The only code conflict all week was before the slot, on Fri 27: `bot/review.py` between #23 (C4, `--save-context`) and #21 (C3, script checks), resolved by sohanksome by keeping both calls. Every conflict on merge day itself was in the two files we all edit: the README progress table and DECISIONS.md.

---

## Part 3 ★ | The fresh-clone test

| | |
|---|---|
| Who did it | UGisBusy, on Sun 29 Nov, on `main` at fe95be2, with Claude Code running the commands. UG was not steward on Sat or Sun. [team: a second person should repeat it on their own machine] |
| Did the README work without help? (yes / partly / no) | **No.** The README has no install or run steps and doesn't link to `SETUP.md`. With `SETUP.md` it worked |
| What was missing from the README? | A link to `SETUP.md`, or a short "Run it" section: Python 3.10+, `pip install -r bot/requirements.txt`, `python bot/review.py --dummy` |
| Did the main task work end to end? | Partly. In a new venv (Python 3.11) the 66 tests pass, `--dummy` renders the report, and `--dry-run --repo sohanksome/PR-message-quality-assurance-bot --pr 32` built the full prompt. A real `/review` needs `ANTHROPIC_API_KEY`, so we didn't run it. The interim evaluation says the bot has only run in a test repository, never on a live PR |
| Any API key or setup step that only one person knows? | `ANTHROPIC_API_KEY`: only the owner of the test repository has it as a secret, and heyvrann's review of #29 says we are waiting for the course API key. The team repository has no `/review` run that wasn't skipped. [team: name who holds the key and which repository it is in] |

---

## Part 4 ★ | Record the outcome

**Added under the merge plan in DECISIONS.md:**

> **Outcome (2026-11-29):** merged #25, #29, #30, #18, #31, #28, #32; closed #15 because Claude pushed to it without permission, replaced by #18. Conflicts in `README.md` and `DECISIONS.md` only, resolved by keeping both sides by hand; the #28 merge left duplicate README rows, fixed in 14daaff. Fresh-clone test by UGisBusy: worked after using `SETUP.md`, because the README doesn't say how to install or run the bot. `main` is green: 66 tests pass, `--dummy` and `--dry-run` work; a real review wasn't run without an API key. Left for after CP2: issues #11, #12.

**Team check:**

1. **What made merging harder than it needed to be?** Every PR edited the same two files: it ticked its own row in the README progress table and added a steward entry to DECISIONS.md. Every conflict that weekend was in those two files, not in code. #18 also stayed open for three days and had to be brought up to date with `main` twice. [team: add or correct]
2. **One habit we will change for Phase 3:** only the steward updates the progress table and the steward entry, once per slot, so feature PRs don't touch the README or DECISIONS.md. And we hold the merge day call at the time we planned, instead of only merging as we go. [team: agree on one]
3. **Could each of us run the prototype and do the main task without help?**
   - UGisBusy: [yes / no]
   - stickerdaniel: [yes / no]
   - sohanksome: [yes / no]
   - heyvrann: [yes / no]
   - Without the API key, nobody but the key holder can run a full review. [team: who practises with whom]

We also broke "nothing new goes in today": C5 (#29) and C8 (#30) are features that were opened and merged after the 14:00 slot.

---

## Quick checklist

☐ The merge plan was in `DECISIONS.md` before the session started (no, written afterwards)
☐ All four of us were there [team: fill in]
☑ Every open PR was merged or closed with a reason
☑ Tests and the app were run on `main` after each merge (re-run afterwards on each merge commit)
☑ Someone other than the steward ran the fresh-clone test
☐ The outcome is written under the merge plan
☑ This worksheet is saved as `docs/merge_day.md`
