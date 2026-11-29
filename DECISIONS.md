# Decisions Log

## 2026-09-24 — Initial code steward
**What:** Daniel Sticker (stickerdaniel) is the initial code steward for the team.\
**Why:** Volunteered for the first rotation.

## 2026-11-21 — GH action to activate bot review
**Why:** No backend required, easy to setup\
**Alternative rejected:** Host backend sever (python Fast API or some JS stuff)\
**Led by:** UG (UGisBusy)

## 2026-11-21 — Only allowed user can request bot review
**Why:** Prevent burning tokens from spamming reviews\
**Alternative rejected:** auto-review on every PR push, or letting anyone (including the pr author) trigger it\
**Led by:** UG (UGisBusy)

## 2026-11-21 — Store API key in the GH repo secret
**Why:** To make GH action able to access it, though this introduce some issues:
1. Everyone with write access can read it
2. Any PR code that runs in the same job could read and leak the key, so the job never runs PR code
3. Review bot users can still spam requests

**Alternative rejected:** avoid this if we're using backend sever approach\
**Led by:** UG (UGisBusy)

## 2026-11-26 — Finish the current prototype for CP2, sandbox after
**What:** We finish the review prototype from [#9](https://github.com/sohanksome/AI-in-the-loop-lab-3/pull/9) for CP2 and build the sandbox reviewer after CP2.\
**Why:** We liked the sandbox idea, because the current approach doesn't scale well. The prototype from [#9](https://github.com/sohanksome/AI-in-the-loop-lab-3/pull/9) already exists, and CP2 is due Sunday.\
**Alternative rejected:** Building the sandbox reviewer before CP2.\
**Led by:** Daniel proposed the sandbox, and all four of us decided in the meeting on 26 Nov.

## 2026-11-26 — CP2 code steward rotation 1 review status
**What:**
1. **C1** ([#9](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/9)): approved, then merged by UG, the author, on Fri 27 Nov

**Led by:** Daniel Sticker (stickerdaniel)

## 2026-11-27 — CP2 code steward rotation
**What:** Daniel Sticker (stickerdaniel) is the code steward on Thu 26 Nov, UG on Fri 27, sohanksome on Sat 28 morning and heyvrann on Sat 28 afternoon. The steward reviews and merges the PRs that are ready during the slot, never their own.\
**Why:** The whole team planned it beforehand. For CP2, each of us needs a steward turn recorded in `DECISIONS.md`, and if we merge as we go, merge day stays small.\
**Alternative rejected:** Merging everything on merge day.\
**Led by:** Daniel Sticker (stickerdaniel), proposed in the CP2 plan ([#16](https://github.com/sohanksome/AI-in-the-loop-lab-3/pull/16))

## 2026-11-27 — CP2 code steward rotation 2 review status
**What:**
1. **C2** ([#20](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/20)): approved and merged
2. **C3** ([#21](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/21)): approved and merged
3. **C4** ([#23](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/23)): approved, then merged by sohanksome, the author

**Led by:** UG (UGisBusy)

## 2026-11-27 — Keep the evaluation contexts on Google Drive (C6)
**What:** The saved PR contexts in `bot/evaluation/contexts/` and the run results in `bot/evaluation/out/` stay out of git and are shared on Google Drive. `repeat.py` runs only the contexts that are present.\
**Why:** The 4 contexts are about 780 KB of copied PR data, and a reviewer only needs them to rerun the evaluation.\
**Alternative rejected:** Committing them, or trimming them, which would measure a prompt the bot never sends.\
**Led by:** UG (UGisBusy)

## 2026-11-28 — CP2 code steward rotation 3 review status
**What:**
1. **[#22](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/22)** (record the CP2 scope and rotation): approved and merged
2. **[#26](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/26)** (handle an empty commit message): merged after Daniel's approval
3. **C6** ([#25](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/25)): first requested changes, because a `fail_if` example quotes one of the evaluated PRs, then approved and merged
4. **C7** ([#27](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/27)): approved by Daniel and merged by heyvrann, the author, not reviewed by sohanksome
5. **D1** and **D2** ([#18](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/18)): approved and merged on Sun 29 Nov
6. **D4** ([#31](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/31)): approved and merged on Sun 29 Nov
7. **D3** ([#28](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/28)): sohanksome's own PR, left for another steward to review and merge

**Led by:** sohanksome

## 2026-11-28 — CP2 code steward rotation 4 review status
**What:**
1. **C5** ([#29](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/29)): approved and merged
2. **C8** ([#30](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/30)): approved by Daniel and merged by heyvrann, the author
3. **D3** ([#28](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/28)): approved, not merged yet

**Led by:** heyvrann

## 2026-11-28 — Price each review from a hard-coded price table (C7)
**What:** `report.json` gets a `usage` field with the review's input, output and cache tokens and its cost in USD. `bot/cost.py` computes the USD from the token counts the API returns and a price table copied from Anthropic's pricing page, with the date it was checked. With server-side fallbacks, every attempt is added up at its own model's price.\
**Why:** Issue [#12](https://github.com/sohanksome/PR-message-quality-assurance-bot/issues/12) needs the cost per review on PRs of different sizes before we cut anything, and the Action only has a normal API key. A model without a listed price records `usd: null` instead of failing the review.\
**Alternative rejected:** Reading the cost from the Usage and Cost API, which needs an admin key and reports per day, not per request; estimating from prompt characters, which misses output and thinking tokens.\
**Led by:** heyvrann

## 2026-11-28 — Dependency release notes don't state the project's problem (C5)
**What:** `problem_stated` in `bot/criteria.json` now says that release notes or a changelog copied from a dependency don't count as saying what was wrong. A Renovate PR that only copies the dependency's release notes fails the point.\
**Why:** The prompt suite's first round found the bot passing `problem_stated` on linkedin-mcp-server #1548, a Renovate bump, because the copied release notes described the action's old behavior. Those notes describe the dependency, not a problem in the project.\
**Alternative rejected:** Changing `expected.json` to accept the bot's reading, which would only move the expected answers, not fix the rule.\
**Led by:** sohanksome

## 2026-11-28 — Re-review edits the bot's comment, failures keep the last review (C8)
**What:** The bot keeps one review comment per PR. `bot/post_comment.py` finds the newest comment by `github-actions[bot]` that contains `<!-- pr-bot-report -->` and edits it, or posts one if there is none. Dry runs, dummy reports and the usage message carry `<!-- pr-bot-preview -->` and update a separate preview comment, so they never replace the review (stickerdaniel's review of [#30](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/30)). A failed run puts a short note with the run link on top of that comment and keeps the previous review below it; further failures only replace the note, and the next successful review removes it.\
**Why:** Before, every `/review` added a comment, so a PR collected old reports and contributors had to find the newest one. Keeping the last review on a failure means one broken run doesn't hide the contributor's to-do list. Matching the author as well as the marker means the bot never edits a person's comment that quotes it.\
**Alternative rejected:** Posting each failure as its own comment, which leaves one comment per failed run on the PR after the next success; deleting the old comment and posting a new one, which keeps the comment at the bottom but loses its place in the conversation and its edit history.\
**Led by:** heyvrann

## 2026-11-29 — Merge day plan and outcome
**What:** We merged as we went from Thu 26 to Sun 29 Nov instead of on one merge day, so this plan was written afterwards, from the [CP2 plan](docs/cp2-plan.md), the rotation entry of 27 Nov and the steward status entries above. Order: the plan and the PR template first (#16, #17, #14); then #9 (C1), because it blocks most C tasks; then C2, C3, C4 (#20, #21, #23) and the test move (#24); then #22, #27 (C7) and #26; then #25 (C6) before #29 (C5), because both change `bot/criteria.json` and `bot/evaluation/`; then #30 (C8); the docs last (#18, #31, #28, #32), because #31 reports the numbers of C5, C6 and C7. We expected conflicts in `README.md` and `DECISIONS.md` in every PR, in `bot/review.py` and `bot/claude_review.py` between the C PRs, and in the test files with #24. #15 stays closed, replaced by #18. Done means every PR is merged or closed, the tests pass on `main`, and the bot runs from a fresh clone. The full worksheet is [docs/merge_day.md](docs/merge_day.md).\
**Why:** The course asks for a merge plan and its outcome for CP2. We didn't write one before merging, so this records the plan we actually followed.\
**Alternative rejected:** Merging everything on one merge day (see "2026-11-27 — CP2 code steward rotation").\
**Led by:** UG (UGisBusy)

**Outcome (2026-11-29):** merged #16, #17, #14, #9, #19, #20, #21, #23, #24, #22, #27, #26, #25, #29, #30, #18, #31, #28, #32; closed #15 because Claude pushed to it without permission, replaced by #18. One code conflict, in `bot/review.py` between #23 and #21, resolved by keeping both calls; all other conflicts were in `README.md` and `DECISIONS.md`, resolved by keeping both sides by hand, and the #28 merge left duplicate README rows, fixed in 14daaff. Fresh-clone test by UGisBusy: worked after using `SETUP.md`, because the README doesn't say how to install or run the bot. `main` is green: 66 tests pass, `--dummy` and `--dry-run` work; a real review wasn't run without an API key. Left for after CP2: issues #11, #12.
