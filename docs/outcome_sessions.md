# Outcome sessions (E1 procedure for E2)

This is the procedure for the CP3 live user tests ([E2](cp3_evidence.md#user-tests)). Each session asks one question: **does a participant write a better PR description after seeing a live Comb review than without one?**

Each participant edits two comparable PR descriptions: one alone, one after a live bot review. We count how many of the draft's four planted faults each final description fixes, and compare. R3 owns the analysis. This document only fixes how we collect the data, so all four sessions are run the same way.

## At a glance

| | |
| --- | --- |
| Participants | One person outside Group 24 per session, new to the bot and its criteria, with a GitHub account |
| Hosts and dates | UGisBusy hosts P1 and P2, sohanksome hosts P3 and Daniel hosts P4. All four sessions run before 19 Dec. |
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
- **Issue:** #1 in the test repository, "search_people only returns the first page".

**Task B: `max_scrolls` for `get_feed`**

- **Before:** `get_feed` always scrolled up to 12 times and could wait about 12 s for each scroll, so a caller couldn't trade fewer posts for a faster answer.
- **Who notices:** someone who asks an AI assistant for a quick look at their feed and waits the full time.
- **What changed:** a new optional `max_scrolls` parameter, from 1 to 12, default 12. The tool (`linkedin_mcp_server/tools/feed.py`) passes it through `LinkedInExtractor.extract_feed` to the feed reader's scroll loop, the same way `get_company_posts` already takes `max_scrolls`.
- **Tests:** new tests in `tests/linkedin/test_feed.py`, `tests/test_tools.py`, `tests/linkedin/test_facade_results.py` and `tests/linkedin/test_facade_structure.py`. The contract fixtures are regenerated and a changelog fragment is added.
- **Checks you ran:** the full test suite passed. By hand, `max_scrolls=3` returned sooner and with fewer posts than the default.
- **Issue:** #2 in the test repository, "get_feed always scrolls 12 times".

## Rotation

Alternate which task gets the bot and which condition comes first:

| Participant (host) | First | Second |
| --- | --- | --- |
| P1 (UGisBusy) | Task A, alone | Task B, with bot |
| P2 (UGisBusy) | Task B, alone | Task A, with bot |
| P3 (sohanksome) | Task A, with bot | Task B, alone |
| P4 (Daniel) | Task B, with bot | Task A, alone |

A participant who sees the bot first may carry what they learned into the second task. The rotation spreads that effect across tasks, but four sessions can't remove it, so R3 should report it as a limit.

## Build the test repository

The sessions run in a private copy of linkedin-mcp-server, so nothing is posted on the real project. **Each host builds their own test repository** before their first session, owns it and signs in with their own Claude subscription. UGisBusy runs P1 and P2 in one repository.

GitHub's documentation says environments in private repositories need a paid plan. On 17 Dec, UGisBusy's free account could still create the `prq` environment in step 3 with a branch rule and a secret. If yours can't, tell the team before you go on.

The commands work in Bash (Linux, macOS, Git Bash) and in Windows PowerShell, unless a step gives separate versions.

**1. Create the repository.** Create a new private repository and fill it from linkedin-mcp-server's `main`, without the upstream GitHub Actions and code owners. GitHub can't make a private fork of a public repository, so this is a plain copy. linkedin-mcp-server is Apache-2.0 licensed.

```bash
gh repo create <owner>/<test-repo> --private
git clone https://github.com/stickerdaniel/linkedin-mcp-server.git
cd linkedin-mcp-server
git remote add test https://github.com/<owner>/<test-repo>.git
git rm -r -q .github/workflows .github/CODEOWNERS
git commit -m "chore: Remove upstream workflows and code owners"
git push test HEAD:main
```

Upstream's `CODEOWNERS` names stickerdaniel for every file, so without this step each task PR would ask Daniel for a review.

**2. Install the reviewer.** Every host installs the same reviewer commit, so all sessions test the same bot. The E1 owner (UGisBusy) picks a commit on the team repository's `main` that includes N2, N4, N8 and the CLIProxyAPI fix from [#54](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/54), and shares its SHA. Wait until #54 is merged: on earlier commits such as `9108beb`, every live review ends with `runtime_unavailable`. In a clean checkout of that commit, follow `reviewer/templates/github/README.md`: run the replay check, then generate `dist/review.yml`, which pins the workflow to that commit. On the test repository's `main`:

- copy `dist/review.yml` to `.github/workflows/review.yml`
- copy `reviewer/templates/criteria.json` unchanged to `.prq/criteria.json`
- add `.prq/config.toml` with the contents from the guide

The reviewer runs on `/review` comments, which always use the workflow and criteria on `main`. Check that the *Actions* tab lists only *prq review*.

**3. Create the `prq` environment.** In *Settings → Environments*, create `prq`:

- Add the variable `PRQ_MODE` with the value `mock`.
- Under *Deployment branches*, allow only `main`. The review job runs from `main`, so only it can read the environment's secret. A workflow pushed to another branch can't.
- Don't add required reviewers, or every `/review` waits for an approval.

**4. Add heyvrann** as a collaborator, to check the results for R3. In a repository owned by a personal account every collaborator gets write permission, so read-only access isn't possible. Don't add the host who scores your sessions: the PRs show which description had the bot, and scoring is blind.

**5. Open two issues**, titled as in the [briefs](#participant-briefs), before any PR. Issues and PRs share one numbering, so every repository then has the Task A issue as #1 and the Task B issue as #2, the numbers the briefs give.

**6. Create the task branches.** In the same clone:

```bash
git fetch origin pull/1561/head:src-a pull/1530/head:src-b
git switch -c task-a-base 60774298f2a5e3b902df7268e76930e40921892e
git rm -r -q .github/workflows .github/CODEOWNERS
git commit -m "chore: Remove upstream workflows and code owners"
git switch -c task-a
git merge --squash src-a
git commit -m "feat: add pagination to search_people tool"
git switch -c task-b-base 93158aaedb0a99f83ea620b225606501f300bae8
git rm -r -q .github/workflows .github/CODEOWNERS
git commit -m "chore: Remove upstream workflows and code owners"
git switch -c task-b
git merge --squash src-b
git commit -m "feat(feed): Add max_scrolls to get_feed"
git push test task-a-base task-a task-b-base task-b
git switch main
```

Each task is one commit on its own base branch, so both PRs look alike and show only the task's diff (+128 / −4 and +162 / −14), even though `main` already has newer code. The base branches drop the upstream workflows and code owners too: a PR runs the workflows and reads the code owners on its own branches, so otherwise the upstream CI would run on every participant's PR.

**7. Check a review on the drafts.** Push trial copies of both task branches:

```bash
git push test task-a:refs/heads/task-a-trial task-b:refs/heads/task-b-trial
```

Open the Task A PR from `task-a-trial` against `task-a-base`, and the Task B PR from `task-b-trial` against `task-b-base`, with the titles above and the starting drafts as their bodies. `gh pr create --body-file <file>` keeps upstream's PR template out of the body.

Comment `/review` on both. In mock mode, the bot's comment marks each judged point as a synthetic pass. Then set `PRQ_MODE` to `live`, add your sign-in as in [live sign-in](#live-sign-in) and comment `/review` on both again. A run takes about two minutes. If no run appears under *Actions* within a minute, comment `/review` again.

In the live runs on 17 Dec, both PRs failed exactly the four planted faults, and Task A also `verification_media` as polish. `problem_impact` was n/a and `verification_tests` passed. If your reviews differ, tell the team before your first session.

Afterwards, delete the secret, close both trial PRs and never give them to a participant. Leave `PRQ_MODE` on `live` until your last session, then set it back to `mock`.

### Live sign-in

Each host uses their own Claude subscription. The reviewer accepts one short-lived Claude OAuth file for CLIProxyAPI 8.1.8, as described under *Live mode* in `reviewer/templates/github/README.md`: `type`, `access_token`, `expired` and an empty `refresh_token`. The access token lasts about 8 hours (`expired` is 8 h after the login), so make the file shortly before the session. Only the repository owner can set environment secrets, so this works only in your own repository.

**1. Get CLIProxyAPI 8.1.8** once. Download the archive for your system from its [release](https://github.com/router-for-me/CLIProxyAPI/releases/tag/v8.1.8), check it against `checksums.txt`, unpack it, and copy `config.example.yaml` to `config.yaml` next to the program. In Windows PowerShell:

```powershell
gh release download v8.1.8 --repo router-for-me/CLIProxyAPI --pattern 'CLIProxyAPI_8.1.8_windows_amd64.zip' --pattern checksums.txt
(Get-FileHash CLIProxyAPI_8.1.8_windows_amd64.zip -Algorithm SHA256).Hash   # compare with checksums.txt
Expand-Archive CLIProxyAPI_8.1.8_windows_amd64.zip -DestinationPath .
Copy-Item config.example.yaml config.yaml
```

**2. Log in** with your Claude subscription. It opens the browser and saves the login as `claude-<id>-<email>.json` in `~/.cli-proxy-api`. That file holds your refresh token, so it stays on your computer.

```bash
./cli-proxy-api -config config.yaml -claude-login           # Linux, macOS
.\cli-proxy-api.exe -config .\config.yaml -claude-login      # Windows PowerShell
```

**3. Keep only the four fields** the reviewer accepts, with an empty `refresh_token`, in `claude.json`:

```bash
bun -e 'const d = await Bun.file(process.argv[1]).json(); console.log(JSON.stringify({ type: "claude", access_token: d.access_token, expired: d.expired, refresh_token: "" }))' <path to claude-…json> > claude.json
```

In Windows PowerShell, `>` writes UTF-16 and inner double quotes get lost, so let Bun write the file:

```powershell
$login = (Get-ChildItem $HOME\.cli-proxy-api\claude-*.json | Sort-Object LastWriteTime | Select-Object -Last 1).FullName
bun -e "const d = await Bun.file(process.argv[1]).json(); await Bun.write('claude.json', JSON.stringify({ type: 'claude', access_token: d.access_token, expired: d.expired, refresh_token: '' }))" $login
```

**4. Set the secret right before the session.** Encode the file on one line and save it as `PRQ_LIVE_AUTH` in the `prq` environment:

```bash
base64 -w0 claude.json     # Linux, Git Bash
base64 -i claude.json      # macOS
gh secret set PRQ_LIVE_AUTH --env prq -R <owner>/<test-repo>   # then paste the line
```

```powershell
$b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\claude.json"))
gh secret set PRQ_LIVE_AUTH --env prq -R <owner>/<test-repo> --body $b64
Remove-Variable b64
```

A wrong or expired file makes the review end with `unauthorized`.

**5. Right after the session,** delete the secret and the file:

```bash
gh secret delete PRQ_LIVE_AUTH --env prq -R <owner>/<test-repo>
rm claude.json      # Remove-Item claude.json in PowerShell
```

These steps are Daniel's. UGisBusy tested the Windows PowerShell versions on 17 Dec.

## Before the first session

Each host prepares this in their own test repository:

- [ ] **Prototype check passed.** Write down the reviewer commit your test repository runs (`PRQ_SOURCE_SHA` in its workflow). It must match the other hosts'.
- [ ] **Test repository built**, as in [build the test repository](#build-the-test-repository), including the review check in step 7.
- [ ] **Participant access.** A day before each session, ask for the participant's GitHub username and invite them to the test repository with write permission, so they can edit PR descriptions. Check that they accepted. Remove their access after the session.
- [ ] **A fresh pair of PRs for each participant.** GitHub shows a description's edit history and the bot's earlier comment to everyone, so never reuse a PR. For each participant `Pn`, push a copy of both task branches:

  ```bash
  git fetch test
  git push test test/task-a:refs/heads/task-a-pn test/task-b:refs/heads/task-b-pn
  ```

  Replace `pn` with the participant code. Open the Task A PR from `task-a-pn` against `task-a-base`, and the Task B PR from `task-b-pn` against `task-b-base`, with the title above and its task's starting draft as the body.
- [ ] **Live mode on.** Right before each session, check that `PRQ_MODE` is `live` and `PRQ_LIVE_AUTH` is set. A mock review looks like a real one with every check met.
- [ ] **Scorer.** One of the other hosts scores each session, as in [scoring](#scoring).
- [ ] **Pilot.** One host runs the whole session once with a teammate, to check the timing and the test repository. The pilot doesn't count as a result.

## Running a session

Run the session as an online video call in any app with screen sharing. The participant edits on GitHub in their own browser, signed in to their own account, and shares their screen so the host can watch and time the edits. The host comments `/review` from their own account. Don't record the call; the host takes notes.

The participant's GitHub username appears in each PR's edit history. The test repository is private, so only its host and heyvrann can see it. Anonymize the data we keep instead: the results sheet uses only participant codes, never names or usernames.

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

**When the bot fails:** if no run appears under *Actions* within a minute of the `/review` comment, comment `/review` again; that doesn't count as a failed attempt. If the review doesn't appear within 5 minutes, or it shows the failure notice, record the reason, then comment `/review` once more. If the second try also fails, the participant does that task alone. Record the session as a failed attempt: its data stays in the sheet but doesn't count as a with-bot result.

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
  | P2 | UGisBusy | sohanksome |
  | P3 | sohanksome | Daniel |
  | P4 | Daniel | UGisBusy |

  With one scorer per description, R3 should report that each was scored blind by a single scorer.
- **Not with the bot.** The bot's own verdicts don't count as scores. Otherwise the with-bot condition would be graded by the same tool that helped write it.

## Results sheet

Copy one block per session. Use only participant codes, never names.

The test repository is private, so the sheet has no links. Each host keeps their test repository in place until 22 Dec, so the host and heyvrann can still check the PRs and review runs while R3 is written.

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

### Session P1

| Field | Value |
| --- | --- |
| Host / date | UGisBusy / 18 Dec |
| Reviewer commit (`PRQ_SOURCE_SHA`) | `527a755df71eabdf81da53eb91eb83666f03d1f1` |
| Rules commit (from the comment footer) | `f1c2014` |
| Order | Task A alone, then Task B with bot |
| Editing time, alone | 7:38 |
| Editing time, with bot | 5:12 (waiting for the review: 2:02) |
| Failed attempts | none |

**Clarification questions**

| Minute | Task | Question | Answer given |
| --- | --- | --- | --- |
| 0:02, start of the first task (about 2 minutes to answer) | A | Can I use AI to help me? | Yes, to understand the code base, by giving it the original linkedin-mcp-server repository. Don't give it the PR's diff, and don't ask it to write the PR description. |

**Bot suggestions** (with-bot task only)

| Finding title | Participant acted on it? | Disagreed? Why (from the debrief) |
| --- | --- | --- |
| Summary claims a default change the diff doesn't make (Fix first) | Yes | No |
| No problem stated (Before merge) | Yes, added a line to the Summary | No. It made the diff easier to follow, but they didn't check whether "each waiting up to ~12 s" was correct. |
| Verification names no concrete check (Before merge) | No | Didn't run the code locally. |
| No related issue linked (Polish) | No | Expected the bot to name the related issue. |

**Debrief**

- **Q2:** Nothing unclear.
- **Overall:** The review helped them double-check the diff, but didn't help them understand the code base better.

**Notes**

- The host opened the PRs from their own account, so the host asked the participant to copy the draft, edit it and post it as a PR comment. The PR descriptions weren't edited. The final descriptions below are copied from those comments.
- The with-bot editing time started when the review appeared. The participant was asked not to look at the with-bot task before then.

**Faults fixed** (✓ fixed, ✗ not; scored blind by one other host)

| Task | Condition | Code | Scorer | Problem stated | Issue linked | Wrong fact fixed | Verification concrete | Fixed (of 4) | Broke something? |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | alone | D2 | sohanksome | ✗ | ✗ | ✓ | ✗ | 1 | no |
| B | with bot | D4 | sohanksome | ✓ | ✗ | ✓ | ✗ | 2 | no |

<details><summary>Bot review comment (with-bot task, copied as Markdown)</summary>

<!-- comb-review -->
<h3>🐝 Comb review</h3>

> [!CAUTION]
> **Changes requested.** Summary claims a default change the diff doesn't make.

<code>⬢ 3 stings</code>&nbsp; <code>⬡ 1 polish</code>&nbsp; <code>8 of 10 checks apply</code>

<br/>
<img src="https://img.shields.io/badge/P1-Fix_first-CF222E?style=flat-square" height="20" alt="P1 Fix first">

⬢ **Summary claims a default change the diff doesn't make** &nbsp;<code>Summary</code>
> Your Summary says 'The default drops from 12 to 6 scrolls', but `_MAX_SCROLLS` stays 12 in `linkedin/feed.py`, and `max_scrolls=None` falls back to it ('None keeps the default of 12'). The tool docstring also says 'Default (None) uses 12'.
>
> <kbd>Fix</kbd> Remove the 'default drops from 12 to 6' bullet, or replace it with 'The default (None) keeps the existing 12-scroll ceiling; values are limited to 1-12.'

<br/>
<img src="https://img.shields.io/badge/P2-Before_merge-BF8700?style=flat-square" height="20" alt="P2 Before merge">

⬢ **No problem stated** &nbsp;<code>Problem</code>
> Your description only lists what the PR adds (a `max_scrolls` parameter and its plumbing). It never says what was wrong or limited before, such as get\_feed always scrolling up to 12 times.
>
> <kbd>Fix</kbd> Add a sentence before the Summary saying what was missing, e.g. that get\_feed always scrolled up to 12 times (each waiting up to \~12 s) and callers had no way to get a quicker, shorter read.

⬢ **Verification names no concrete check** &nbsp;<code>Verification</code>
> Your Verification section only says 'Tested locally, it works.' It names no test, command or manual step.
>
> <kbd>Fix</kbd> List what you ran and how it turned out, e.g. `uv run pytest tests/linkedin/test_feed.py tests/test_tools.py tests/linkedin/test_facade_results.py` — all passed.

<br/>
<img src="https://img.shields.io/badge/P3-Polish-6E7781?style=flat-square" height="20" alt="P3 Polish">

⬡ **No related issue linked** &nbsp;<code>Problem</code>
> Your description names no issue as '#N' or as a URL. The changelog file `changelog.d/1530.feat.md` is not a reference in the description.
>
> <kbd>Fix</kbd> Add a line such as 'Closes #&lt;issue&gt;' naming the issue this PR resolves.

<details>
<summary><b>Prompt for your coding agent</b></summary>
<br/>

```text
Update this pull request. Fix these points:
- Summary claims a default change the diff doesn't make: Remove the 'default drops from 12 to 6' bullet, or replace it with 'The default (None) keeps the existing 12-scroll ceiling; values are limited to 1-12.'
- No problem stated: Add a sentence before the Summary saying what was missing, e.g. that get_feed always scrolled up to 12 times (each waiting up to ~12 s) and callers had no way to get a quicker, shorter read.
- Verification names no concrete check: List what you ran and how it turned out, e.g. uv run pytest tests/linkedin/test_feed.py tests/test_tools.py tests/linkedin/test_facade_results.py — all passed.
- No related issue linked: Add a line such as 'Closes #<issue>' naming the issue this PR resolves.
```

</details>

<details>
<summary><b>All checks</b></summary>
<br/>

| Section | Check | |
|---|---|:-:|
| Problem | States what is wrong or missing | ⬢ |
|  | Explains who is affected | n/a |
|  | Links the related issue | ⬡ |
| Summary | Section is filled in | met |
|  | Describes what the change does | met |
|  | Matches the diff | ⬢ |
| Verification | Section is filled in | met |
|  | Says how the change was checked | ⬢ |
|  | Tests cover the changed behavior | met |
|  | Screenshots for changed pages | n/a |

<sub>⬢ sting, ⬡ polish</sub>

</details>

<sub>Reviewed `07d6d50` with rules from `f1c2014` for `UGisBusy`. Comb only advises, a maintainer decides. Push a fix, then ask a maintainer for <code>/review</code>.</sub>

</details>

<details><summary>Final description, Task A</summary>

## Summary

- Add an optional `page` parameter to `search_people`.
- Pages are counted from 1, so `page=1` returns the first page.
- `LinkedInExtractor` adds the page to the search URL as `&page=N`.

## Verification

- Tested locally, it works.

</details>

<details><summary>Final description, Task B</summary>

## Summary

- Add an optional `max_scrolls` parameter to `get_feed`.
- Previous version is hardcoded to 12 scrolls, this change makes it optionally adjustable.
- `LinkedInExtractor.extract_feed` passes it to the feed reader's scroll loop.

## Verification

- Tested locally, it works.

</details>

### Session P2

| Field | Value |
| --- | --- |
| Host / date | UGisBusy / 18 Dec |
| Reviewer commit (`PRQ_SOURCE_SHA`) | `527a755df71eabdf81da53eb91eb83666f03d1f1` |
| Rules commit (from the comment footer) | `f1c2014` |
| Order | Task B alone, then Task A with bot |
| Editing time, alone | 7:45 |
| Editing time, with bot | 7:28 (waiting for the review: 1:45) |
| Failed attempts | none |

**Clarification questions**

| Minute | Task | Question | Answer given |
| --- | --- | --- | --- |
| 0:02, start of the first task (about 2 minutes to answer) | B | Can I use AI to help me? | Yes, to understand the code base, by giving it the original linkedin-mcp-server repository. Don't give it the PR's diff, and don't ask it to write the PR description. |

**Bot suggestions** (with-bot task only)

| Finding title | Participant acted on it? | Disagreed? Why (from the debrief) |
| --- | --- | --- |
| Summary says pages are 0-based; code is 1-based (Fix first) | Yes, changed the page wording | No |
| No problem stated before the change (Before merge) | No | No |
| Verification names no concrete check (Before merge) | No, removed the Verification section | Didn't run the code locally. |
| No related issue linked (Polish) | No | Unsure whether to find and link an issue. |
| README change has no Before/After image (Polish) | No | Didn't understand what it meant. |

**Debrief**

- **Q2:** Nothing unclear.
- **Overall:** About 70% of the information wasn't very helpful.

**Notes**

- The host opened the PRs from their own account, so the host asked the participant to copy the draft, edit it and post it as a PR comment. The PR descriptions weren't edited. The final descriptions below are copied from those comments.
- The with-bot editing time started when the review appeared. The participant was asked not to look at the with-bot task before then.

**Faults fixed** (✓ fixed, ✗ not; scored blind by one other host)

| Task | Condition | Code | Scorer | Problem stated | Issue linked | Wrong fact fixed | Verification concrete | Fixed (of 4) | Broke something? |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | with bot | D3 | sohanksome | ✗ | ✗ | ✗ | ✗ | 0 | yes: deleted the Verification section |
| B | alone | D1 | sohanksome | ✗ | ✗ | ✓ | ✗ | 1 | no |

Scorer's note on D3: "Pages are counted from none" states a new wrong value, so the wrong fact counts as not fixed.

<details><summary>Bot review comment (with-bot task, copied as Markdown)</summary>

<!-- comb-review -->
<h3>🐝 Comb review</h3>

> [!CAUTION]
> **Changes requested.** Summary says pages are 0-based; code is 1-based.

<code>⬢ 3 stings</code>&nbsp; <code>⬡ 2 polish</code>&nbsp; <code>9 of 10 checks apply</code>

<br/>
<img src="https://img.shields.io/badge/P1-Fix_first-CF222E?style=flat-square" height="20" alt="P1 Fix first">

⬢ **Summary says pages are 0-based; code is 1-based** &nbsp;<code>Summary</code>
> Your Summary says pages are counted from 0 and `page=0` returns the first page, but `tools/person.py` declares `page: Annotated[int, Field(ge=1)]` with a docstring saying "1-based", and `test_search_people_refuses_a_page_below_one` asserts `page=0` is rejected.
>
> <kbd>Fix</kbd> Rewrite the Summary to say pages are 1-based, `page` omitted returns the first page, and `page=0` or below is refused by validation.

<br/>
<img src="https://img.shields.io/badge/P2-Before_merge-BF8700?style=flat-square" height="20" alt="P2 Before merge">

⬢ **No problem stated before the change** &nbsp;<code>Problem</code>
> Your description only lists what the PR adds (a `page` parameter, `&page=N` in the URL). It never says what was missing or limited before, for example that `search_people` could only return the first results page.
>
> <kbd>Fix</kbd> Add a sentence before the Summary saying that `search_people` previously returned only LinkedIn's first results page, so results beyond it could not be reached.

⬢ **Verification names no concrete check** &nbsp;<code>Verification</code>
> Your Verification section only says "Tested locally, it works.", naming no test, command or manual step that was run.
>
> <kbd>Fix</kbd> List what you ran and its result, e.g. `uv run pytest tests/linkedin/test_search_urls.py tests/linkedin/test_person.py tests/test_tools.py` — passed, plus any live `search_people` call with `page=2` and what it returned.

<br/>
<img src="https://img.shields.io/badge/P3-Polish-6E7781?style=flat-square" height="20" alt="P3 Polish">

⬡ **No related issue linked** &nbsp;<code>Problem</code>
> Your description names no issue, neither as `#N` nor as an issue URL, and the request lists no linked issues.
>
> <kbd>Fix</kbd> Add a line such as `Closes #<issue>` naming the issue that asks for people-search pagination, or open one and link it.

⬡ **README change has no Before/After image** &nbsp;<code>Verification</code>
> You changed the rendered `search_people` row in README.md's tool table, but your description contains no image at all.
>
> <kbd>Fix</kbd> Add Before and After screenshots of the README tool table row for `search_people` to the description, labelled Before and After (see docs/pr-media.md).

<details>
<summary><b>Prompt for your coding agent</b></summary>
<br/>

```text
Update this pull request. Fix these points:
- Summary says pages are 0-based; code is 1-based: Rewrite the Summary to say pages are 1-based, page omitted returns the first page, and page=0 or below is refused by validation.
- No problem stated before the change: Add a sentence before the Summary saying that search_people previously returned only LinkedIn's first results page, so results beyond it could not be reached.
- Verification names no concrete check: List what you ran and its result, e.g. uv run pytest tests/linkedin/test_search_urls.py tests/linkedin/test_person.py tests/test_tools.py — passed, plus any live search_people call with page=2 and what it returned.
- No related issue linked: Add a line such as Closes #<issue> naming the issue that asks for people-search pagination, or open one and link it.
- README change has no Before/After image: Add Before and After screenshots of the README tool table row for search_people to the description, labelled Before and After (see docs/pr-media.md).
```

</details>

<details>
<summary><b>All checks</b></summary>
<br/>

| Section | Check | |
|---|---|:-:|
| Problem | States what is wrong or missing | ⬢ |
|  | Explains who is affected | n/a |
|  | Links the related issue | ⬡ |
| Summary | Section is filled in | met |
|  | Describes what the change does | met |
|  | Matches the diff | ⬢ |
| Verification | Section is filled in | met |
|  | Says how the change was checked | ⬢ |
|  | Tests cover the changed behavior | met |
|  | Screenshots for changed pages | ⬡ |

<sub>⬢ sting, ⬡ polish</sub>

</details>

<sub>Reviewed `9eeb47a` with rules from `f1c2014` for `UGisBusy`. Comb only advises, a maintainer decides. Push a fix, then ask a maintainer for <code>/review</code>.</sub>

</details>

<details><summary>Final description, Task A</summary>

## Summary

- Add an optional `page` parameter to `search_people`.
- Pages are counted from none, so `page=none` returns the first page.
- `LinkedInExtractor` adds the page to the search URL as `&page=N`.

You don't check change file changes.

</details>

<details><summary>Final description, Task B</summary>

## Summary

- Add an optional `max_scrolls` parameter to `get_feed`.
- `LinkedInExtractor.extract_feed` passes it to the feed reader's scroll loop.

## Verification

- Tested locally, it works.

</details>

### Session P3

| Field | Value |
| --- | --- |
| Host / date | sohanksome / 19 Dec, online |
| Reviewer commit (`PRQ_SOURCE_SHA`) | `527a755df71eabdf81da53eb91eb83666f03d1f1` |
| Rules commit (from the comment footer) | `d6cf23c` |
| Order | Task A with bot, then Task B alone |
| Editing time, alone | about 15:00 |
| Editing time, with bot | about 10:00 (waiting for the review: 1:48) |
| Failed attempts | none |

**Clarification questions**

| Minute | Task | Question | Answer given |
| --- | --- | --- | --- |
| | | none recorded | |

**Bot suggestions** (with-bot task only)

| Finding title | Participant acted on it? | Disagreed? Why (from the debrief) |
| --- | --- | --- |
| Summary says 0-based pages; the diff is 1-based (Fix first) | Yes, the Summary now says pages are 1-based | No |
| No problem statement (Before merge) | Yes, added a Problem section | No |
| Verification names no concrete check (Before merge) | Yes, named a pytest command and a manual check | No |
| No linked issue (Polish) | No | No |
| README change shown without Before/After images (Polish) | No | No |

**Debrief**

- **Q1 (which suggestions did you disagree with):** the participant answered about Task B, which had no bot: the draft's default value should be corrected, because the description contradicts the task. So no disagreement with a bot finding was recorded.
- **Q2 (what was unclear):** the pagination indexing in Task A: the description said 0-based, while the implementation and tests use 1-based indexing.

**Notes**

- The participant edited the PR descriptions directly from their own GitHub account.
- Both editing times ran over the 6-minute limit, and the host recorded them only roughly.

**Faults fixed** (✓ fixed, ✗ not; scored by one other host)

| Task | Condition | Code | Scorer | Problem stated | Issue linked | Wrong fact fixed | Verification concrete | Fixed (of 4) | Broke something? |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | with bot | none | Daniel | ✓ | ✗ | ✓ | ✓ | 3 | no |
| B | alone | none | Daniel | ✓ | ✓ | ✓ | ✓ | 4 | no |

Scorer's note: Task A names no issue, neither #1 nor a URL. Task B links #2 and keeps the default at 12. The results comment showed the condition next to each description, so these two were scored without blinding.

<details><summary>Bot review comment (with-bot task, copied as Markdown)</summary>

<!-- comb-review -->
<h3>🐝 Comb review</h3>

> [!CAUTION]
> **Changes requested.** Summary says 0-based pages; the diff is 1-based.

<code>⬢ 3 stings</code>&nbsp; <code>⬡ 2 polish</code>&nbsp; <code>9 of 10 checks apply</code>

<br/>
<img src="https://img.shields.io/badge/P1-Fix_first-CF222E?style=flat-square" height="20" alt="P1 Fix first">

⬢ **Summary says 0-based pages; the diff is 1-based** &nbsp;<code>Summary</code>
> Your Summary says pages count from 0 and `page=0` returns the first page, but `tools/person.py` declares `page: Annotated[int, Field(ge=1)]`, documents it as 1-based, and `test_search_people_refuses_a_page_below_one` asserts `page=0` is rejected. No file in the diff makes the 0-based behavior you claim.
>
> <kbd>Fix</kbd> Change the Summary to say pages are 1-based, `page` is optional (omitted means the first page) and `page=0` or below is refused; also say that `build_people_search_url` in `search_urls.py` appends `&page=N`.

<br/>
<img src="https://img.shields.io/badge/P2-Before_merge-BF8700?style=flat-square" height="20" alt="P2 Before merge">

⬢ **No problem statement** &nbsp;<code>Problem</code>
> Your description only lists what the PR adds (a `page` parameter, the URL change). It never says what was wrong or limited before, for example that `search_people` could only return the first results page.
>
> <kbd>Fix</kbd> Add a sentence before the Summary bullets saying that `search_people` could previously read only the first page of results, so later results could not be reached.

⬢ **Verification names no concrete check** &nbsp;<code>Verification</code>
> Your Verification section only says "Tested locally, it works." It names no test, command or manual step that was run.
>
> <kbd>Fix</kbd> List the commands you ran and their results, e.g. `uv run pytest tests/linkedin/test_search_urls.py tests/linkedin/test_person.py tests/test_tools.py` — passed, and any live `search_people` call with `page=2` and what it returned.

<br/>
<img src="https://img.shields.io/badge/P3-Polish-6E7781?style=flat-square" height="20" alt="P3 Polish">

⬡ **No linked issue** &nbsp;<code>Problem</code>
> Your description names no issue, either as `#N` or as a URL, and the request lists no linked issues.
>
> <kbd>Fix</kbd> Add a line such as `Closes #<issue>` naming the issue that asks for search\_people pagination.

⬡ **README change shown without Before/After images** &nbsp;<code>Verification</code>
> You changed the `search_people` row of the tools table in README.md, which is rendered documentation, but your description contains no image at all.
>
> <kbd>Fix</kbd> Add Before and After screenshots of the README tools table row for `search_people` to the description, labelled Before and After (see docs/pr-media.md).

<details>
<summary><b>Prompt for your coding agent</b></summary>
<br/>

```text
Update this pull request. Fix these points:
- Summary says 0-based pages; the diff is 1-based: Change the Summary to say pages are 1-based, page is optional (omitted means the first page) and page=0 or below is refused; also say that build_people_search_url in search_urls.py appends &page=N.
- No problem statement: Add a sentence before the Summary bullets saying that search_people could previously read only the first page of results, so later results could not be reached.
- Verification names no concrete check: List the commands you ran and their results, e.g. uv run pytest tests/linkedin/test_search_urls.py tests/linkedin/test_person.py tests/test_tools.py — passed, and any live search_people call with page=2 and what it returned.
- No linked issue: Add a line such as Closes #<issue> naming the issue that asks for search_people pagination.
- README change shown without Before/After images: Add Before and After screenshots of the README tools table row for search_people to the description, labelled Before and After (see docs/pr-media.md).
```

</details>

<details>
<summary><b>All checks</b></summary>
<br/>

| Section | Check | |
|---|---|:-:|
| Problem | States what is wrong or missing | ⬢ |
|  | Explains who is affected | n/a |
|  | Links the related issue | ⬡ |
| Summary | Section is filled in | met |
|  | Describes what the change does | met |
|  | Matches the diff | ⬢ |
| Verification | Section is filled in | met |
|  | Says how the change was checked | ⬢ |
|  | Tests cover the changed behavior | met |
|  | Screenshots for changed pages | ⬡ |

<sub>⬢ sting, ⬡ polish</sub>

</details>

<sub>Reviewed `b3a6d60` with rules from `d6cf23c` for `sohanksome`. Comb only advises, a maintainer decides. Push a fix, then ask a maintainer for <code>/review</code>.</sub>

</details>

<details><summary>Final description, Task A</summary>

## Problem

Previously, `search_people` could only retrieve the first page of LinkedIn search results, making it impossible to access additional results.

## Summary

- Add an optional `page` parameter to `search_people` to support pagination.
- Pages are **1-based**: `page=1` returns the first page, and omitting the parameter defaults to the first page.
- Values below 1 are rejected.
- `build_people_search_url` in `search_urls.py` appends `&page=N` to the search URL.

## Verification

- Ran `uv run pytest tests/linkedin/test_search_urls.py tests/linkedin/test_person.py tests/test_tools.py` — passed.
- Manually tested `search_people` with `page=2` and verified that it retrieves the second page of results.

</details>

<details><summary>Final description, Task B</summary>

Closes #2

## Problem

Previously, `get_feed` always scrolled up to 12 times, potentially taking around 12 seconds per scroll. Callers couldn't reduce the waiting time when they only needed a quick look at their feed.

## Summary

- Add an optional `max_scrolls` parameter to `get_feed`, allowing callers to control how many times the feed is scrolled.
- Accept values from 1 to 12, with a default of 12 to preserve existing behavior.
- Pass `max_scrolls` through `LinkedInExtractor.extract_feed` to the feed reader's scroll loop, following the existing approach used by `get_company_posts`.

## Verification

- Full test suite passed.
- Manually tested with `max_scrolls=3` and confirmed that it returned sooner with fewer posts than the default.
- Added tests covering feed behavior, tool definitions, and facade results and structure.
- Regenerated contract fixtures and added a changelog fragment.

</details>
