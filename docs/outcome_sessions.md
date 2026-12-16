# Outcome sessions (E1 procedure for E2)

This is the procedure for the CP3 live user tests ([E2](cp3_evidence.md#user-tests)). Each session asks one question: **does a participant write a better PR description after seeing a live Comb review than without one?**

Each participant edits two comparable PR descriptions: one alone, one after a live bot review. We count how many of the draft's four planted faults each final description fixes, and compare. R3 owns the analysis. This document only fixes how we collect the data, so all three sessions are run the same way.

## At a glance

| | |
| --- | --- |
| Participants | One person outside Group 24 per host, new to the bot and its criteria, with a GitHub account |
| Hosts and proposed dates | UGisBusy (17 Dec), sohanksome (18 Dec), Daniel (19 Dec), from [cp3_evidence.md](cp3_evidence.md#user-tests) |
| Format | A 20-minute online video call, plus the time the bot takes to answer. The participant edits on GitHub in their own browser and shares their screen. |
| Tasks | Task A and Task B below: two small changes from linkedin-mcp-server, each PR opening with a faulty draft description |
| Conditions | One task **alone**, the other **with bot**. The order and the task that gets the bot rotate between participants. |
| What we keep | Anonymized before/after descriptions, editing time, clarification questions, criteria met (planted faults fixed), disputed suggestions, failed attempts |

**No session before the build passes the [prototype check](cp3_evidence.md#prototype-choice).** cp3_evidence says: "Do not start live sessions with an unverified build." If the check moves, the session dates move with it.

## The two tasks

Both tasks come from real [linkedin-mcp-server](https://github.com/stickerdaniel/linkedin-mcp-server) pull requests. Each one adds one optional parameter to one MCP tool, passes it through the extractor, and adds tests and regenerated contract fixtures. The sessions run in a **private clone** of linkedin-mcp-server (the test repository), so nothing is posted on the real project.

| | Task A | Task B |
| --- | --- | --- |
| Source PR | [#1561](https://github.com/stickerdaniel/linkedin-mcp-server/pull/1561), `search_people` pagination | [#1530](https://github.com/stickerdaniel/linkedin-mcp-server/pull/1530), `max_scrolls` for `get_feed` |
| Diff | +128 / −4 in 10 files | +162 / −14 in 11 files |
| Base → head commit | `6077429` → `a4c5faf` | `93158aa` → `3e35570` (two commits, squashed into one) |
| Branches in the test repository | `task-a-base`, `task-a` | `task-b-base`, `task-b` |
| PR title | `feat: add pagination to search_people tool` | `feat(feed): Add max_scrolls to get_feed` |

Both PRs start with a **faulty draft** that has the same four faults. We wrote the drafts; they aren't the source PRs' descriptions.

<table>
<tr><th>Task A starting draft</th><th>Task B starting draft</th></tr>
<tr><td>

```markdown
## Summary

- Add an optional `page` parameter to `search_people`.
- Pages are counted from 0, so `page=0` returns the first page.
- `LinkedInExtractor` adds the page to the search URL as `&page=N`.

## Verification

- Tested locally, it works.
```

</td><td>

```markdown
## Summary

- Add an optional `max_scrolls` parameter to `get_feed`.
- The default drops from 12 to 6 scrolls.
- `LinkedInExtractor.extract_feed` passes it to the feed reader's scroll loop.

## Verification

- Tested locally, it works.
```

</td></tr>
</table>

| Planted fault | Task A | Task B | Point it fails |
| --- | --- | --- | --- |
| No problem stated | Never says what was limited before | Same | `problem_stated` |
| No issue link | No `Closes #N` | Same | `problem_issue_link` |
| A wrong fact | Claims pages count from 0; the diff only accepts 1 and up | Claims the default drops to 6; the diff keeps 12 | `summary_matches_diff` |
| Vague verification | "Tested locally, it works." | Same | `verification_how` |

These four faults are what we score (see [scoring](#scoring)). The bot may also flag `verification_media` on Task A, because it changes the README. We don't score that point.

The participant isn't told the draft has faults. Everything needed to fix them is in the brief and the diff.

### Participant briefs

The participant plays the PR author. Paste the brief for each task into the call chat when that task starts. They don't need to understand the whole codebase: the brief says which files matter. The "checks you ran" are part of the scenario, not test runs the participant does.

**Task A: `search_people` pagination**

- **Before:** `search_people` returned only the first page of LinkedIn's people results. A caller couldn't read further results with the same filters.
- **Who notices:** someone using an AI assistant to find a person who isn't on the first page of results.
- **What changed:** a new optional `page` parameter, counted from 1. If it's left out, LinkedIn returns the first page. The tool (`linkedin_mcp_server/tools/person.py`) passes it through `LinkedInExtractor` to `build_people_search_url`, which adds `&page=N` to the search URL. The README's tool table now says results come one page at a time.
- **Tests:** new tests in `tests/test_tools.py`, `tests/linkedin/test_search_urls.py` and `tests/linkedin/test_person.py`. The contract fixtures `facade-contract.json` and `tools.json` are regenerated.
- **Checks you ran:** the full test suite passed. By hand, `page=1` and `page=2` with the same keywords returned different people.
- **Issue:** the Task A issue in the test repository, "search_people only returns the first page".

**Task B: `max_scrolls` for `get_feed`**

- **Before:** `get_feed` always scrolled up to 12 times and could wait about 12 s for each scroll, so a caller couldn't trade fewer posts for a faster answer.
- **Who notices:** someone who asks an AI assistant for a quick look at their feed and waits the full time.
- **What changed:** a new optional `max_scrolls` parameter, from 1 to 12, default 12. The tool (`linkedin_mcp_server/tools/feed.py`) passes it through `LinkedInExtractor.extract_feed` to the feed reader's scroll loop, the same way `get_company_posts` already takes `max_scrolls`.
- **Tests:** new tests in `tests/linkedin/test_feed.py`, `tests/test_tools.py`, `tests/linkedin/test_facade_results.py` and `tests/linkedin/test_facade_structure.py`. The contract fixtures are regenerated and a changelog fragment is added.
- **Checks you ran:** the full test suite passed. By hand, `max_scrolls=3` returned sooner and with fewer posts than the default.
- **Issue:** the Task B issue in the test repository, "get_feed always scrolls 12 times".

## Rotation

Alternate which task gets the bot and which condition comes first:

| Participant | First | Second |
| --- | --- | --- |
| P1 (UGisBusy) | Task A, alone | Task B, with bot |
| P2 (sohanksome) | Task B, alone | Task A, with bot |
| P3 (Daniel) | Task A, with bot | Task B, alone |
| P4 (spare, if anyone runs a fourth session) | Task B, with bot | Task A, alone |

A participant who sees the bot first may carry what they learned into the second task. The rotation spreads that effect across tasks, but three sessions can't remove it, so R3 should report it as a limit.

## Build the test repository

The sessions run in a private copy of linkedin-mcp-server, so nothing is posted on the real project. Build it once, before any session. The E1 owner (UGisBusy) does this, with Daniel for the live sign-in.

**1. Create the repository.** Create a new private repository and fill it from linkedin-mcp-server's `main`, without the upstream GitHub Actions. GitHub can't make a private fork of a public repository, so this is a plain copy. linkedin-mcp-server is Apache-2.0 licensed.

```bash
gh repo create <owner>/<test-repo> --private
git clone https://github.com/stickerdaniel/linkedin-mcp-server.git
cd linkedin-mcp-server
git remote add test https://github.com/<owner>/<test-repo>.git
git rm -r -q .github/workflows
git commit -m "chore: Remove upstream workflows"
git push test HEAD:main
```

**2. Install the reviewer.** On `main`, install the reviewer in live mode, following `reviewer/templates/github/README.md`: add its `.github/workflows/review.yml` and `.prq/config.toml`, and copy `reviewer/templates/criteria.json` unchanged to `.prq/criteria.json`. The reviewer runs on `/review` comments, which always use the workflow and criteria on `main`. Daniel sets the `PRQ_LIVE_AUTH` secret. Check that the *Actions* tab lists only the review workflow.

**3. Add the team.** Add all four team members as collaborators. The three hosts need write permission, so they can comment `/review`. heyvrann needs read permission, to check the results for R3.

**4. Open two issues**, titled as in the [briefs](#participant-briefs). Note their numbers in the briefs.

**5. Create the task branches.** In the same clone:

```bash
git fetch origin pull/1561/head:src-a pull/1530/head:src-b
git switch -c task-a-base 60774298f2a5e3b902df7268e76930e40921892e
git rm -r -q .github/workflows && git commit -m "chore: Remove upstream workflows"
git switch -c task-a && git merge --squash src-a && git commit -m "feat: add pagination to search_people tool"
git switch -c task-b-base 93158aaedb0a99f83ea620b225606501f300bae8
git rm -r -q .github/workflows && git commit -m "chore: Remove upstream workflows"
git switch -c task-b && git merge --squash src-b && git commit -m "feat(feed): Add max_scrolls to get_feed"
git push test task-a-base task-a task-b-base task-b
```

Each task is one commit on its own base branch, so both PRs look alike and show only the task's diff (+128 / −4 and +162 / −14), even though `main` already has newer code. The base branches drop the upstream workflows too: a PR runs the workflows on its own branches, so otherwise the upstream CI would run on every participant's PR.

## Before the first session

The E1 owner (UGisBusy) prepares this:

- [ ] **Prototype check passed.** Write down the reviewer commit the test repository runs (`PRQ_SOURCE_SHA` in its workflow).
- [ ] **Test repository built**, as in [build the test repository](#build-the-test-repository).
- [ ] **Participant access.** A day before each session, ask for the participant's GitHub username and invite them to the test repository with write permission, so they can edit PR descriptions. Check that they accepted. Remove their access after the session.
- [ ] **A fresh pair of PRs for each participant.** GitHub shows a description's edit history and the bot's earlier comment to everyone, so never reuse a PR. For each participant `Pn`, push a copy of both task branches:

  ```bash
  git fetch test
  git push test test/task-a:refs/heads/task-a-pn test/task-b:refs/heads/task-b-pn
  ```

  Replace `pn` with the participant code. Open the Task A PR from `task-a-pn` against `task-a-base`, and the Task B PR from `task-b-pn` against `task-b-base`, with the title above and its task's starting draft as the body.
- [ ] **Scorer.** One of the other hosts scores each session, as in [scoring](#scoring).
- [ ] **Pilot.** One host runs the whole session once with a teammate, to check the timing and the test repository. The pilot doesn't count as a result.

## Running a session

Run the session as an online video call in any app with screen sharing. The participant edits on GitHub in their own browser, signed in to their own account, and shares their screen so the host can watch and time the edits. The host comments `/review` from their own account. Don't record the call; the host takes notes.

The participant's GitHub username appears in each PR's edit history. The test repository is private, so only the team can see it. Anonymize the data we keep instead: the results sheet uses only participant codes, never names or usernames.

| Time | Step |
| --- | --- |
| 0:00 | **1. Consent.** Say what we test (the tool, not them), what we record (their edits, time and questions, without their name), that their GitHub username will show in the PRs' edit history, which only our team can see, and that they can stop at any time. Start only with a yes. |
| 0:01 | **2. Explain both tasks.** Send both PR links in the chat and ask them to share their screen. "You wrote these two changes, and each PR has a first draft of its description. For each one, edit the description so a maintainer can review it. Use the brief and the diff." Say which task comes first. Don't mention the bot or the criteria yet. |
| 0:02 | **3. Start the first task.** Paste its brief into the chat. In the with-bot condition, say "For this one, a bot reviews the description first" and comment `/review` on the PR now. Two minutes to read the brief and the *Files changed* tab. Then up to 6 minutes of editing in GitHub's editor. With bot: once the review appears, the participant reads the comment on the PR page, including the collapsed sections if they want to, before editing. Stop when they say they're done, or at 6 minutes. |
| 0:10 | **4. Start the second task.** Same steps for the other task. |
| 0:18 | **5. Debrief.** (1) Which of the bot's suggestions did you disagree with, and why? (2) What was unclear in either task? Don't defend the bot. |
| 0:20 | **6. Save.** Copy both final descriptions and the bot's review comment into the results sheet before closing anything. |

**Host rules:**

- Answer questions only from the brief. Write every question down, with the minute it was asked and your answer.
- Time only the editing. In the with-bot condition, start the clock when the review comment appears. Record the time spent waiting for it separately.
- Don't trigger a second review after the participant's edits. One review per session keeps the conditions comparable.

**When the bot fails:** if the review doesn't appear within 5 minutes, or it shows the failure notice, record the reason, then comment `/review` once more. If the second try also fails, the participant does that task alone. Record the session as a failed attempt: its data stays in the sheet but doesn't count as a with-bot result.

## Scoring

We score each final description on the four faults planted in its starting draft (see [the two tasks](#the-two-tasks)). Each fault is fixed or not:

| Fault | Fixed when the final description… |
| --- | --- |
| No problem stated | says what was missing or limited before the change. A link to the issue alone doesn't count. |
| No issue link | links the task's issue, as `#N` or as a URL. |
| Wrong fact | no longer makes the wrong claim, and doesn't state a new wrong value. Task A: pages count from 1. Task B: the default stays 12. |
| Vague verification | names at least one concrete check (a test, a command or a manual step) and says how it turned out. "Will test" or "should work" doesn't count. |

A description's result is the number of faults fixed, out of 4. Every starting draft is 0 of 4. The per-participant comparison is the with-bot result next to the alone result.

Also note whether the edit **broke something** the draft had right, such as a new false claim or a deleted Summary. Record it with a short reason. It doesn't change the count, but R3 reports it.

- **Blind.** The host gives each final description a random code and keeps a separate list matching codes to sessions. The scorer sees only the code, the task, the description and the diff, never the condition.
- **One other host.** Each session is scored by one host who didn't run it, never by its own host:

  | Session | Host | Scorer |
  | --- | --- | --- |
  | P1 | UGisBusy | sohanksome |
  | P2 | sohanksome | Daniel |
  | P3 | Daniel | UGisBusy |
  | P4 (spare) | whoever runs it | any other host |

  With one scorer per description, R3 should report that each was scored blind by a single scorer.
- **Not with the bot.** The bot's own verdicts don't count as scores. Otherwise the with-bot condition would be graded by the same tool that helped write it.

## Results sheet

Copy one block per session. Use only participant codes, never names.

The test repository is private, so the sheet has no links. Keep the test repository in place until 22 Dec, so the team can still check the PRs and review runs while R3 is written.

```markdown
### Session Pn

| Field | Value |
| --- | --- |
| Host / date | |
| Reviewer commit (`PRQ_SOURCE_SHA`) | |
| Rules commit (from the comment footer) | |
| Order | e.g. Task A alone, then Task B with bot |
| Editing time, alone | mm:ss |
| Editing time, with bot | mm:ss (waiting for the review: mm:ss) |
| Failed attempts | none / reason |

**Clarification questions**

| Minute | Task | Question | Answer given |
| --- | --- | --- | --- |

**Bot suggestions** (with-bot task only)

| Finding title | Participant acted on it? | Disagreed? Why (from the debrief) |
| --- | --- | --- |

**Faults fixed** (✓ fixed, ✗ not; scored blind by one other host)

| Task | Condition | Code | Scorer | Problem stated | Issue linked | Wrong fact fixed | Verification concrete | Fixed (of 4) | Broke something? |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | | | | | | | | | |
| B | | | | | | | | | |

<details><summary>Bot review comment (with-bot task, copied as Markdown)</summary>

(paste)

</details>

<details><summary>Final description, Task A</summary>

(paste)

</details>

<details><summary>Final description, Task B</summary>

(paste)

</details>
```

## Results

No sessions have been run yet.
