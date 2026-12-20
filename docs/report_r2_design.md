# R2 Design: what users showed us, and what we changed

> **Draft, 19 Dec.** Claude Opus 5.5 wrote the text from sohanksome's answers; the decisions in sections 1, 3 and 4 are sohanksome's. E2 session P4 is still to come and gets added by 20 Dec. R3 owns the numbers, so this section only uses observations.

We have two kinds of evidence, and we keep them apart:

- **Written feedback (CP2, 28 Nov):** two people outside the team read two real PR descriptions and wrote what they would ask the contributor to change, before seeing the bot's comment. Nobody used the tool. Details in [design_rationale.md](design_rationale.md#user-tests-outside-the-team).
- **Live use (E2, from 18 Dec):** participants edited a faulty PR description after a live Comb review on GitHub, with the host watching. P1 and P2 ran on 18 Dec (host UGisBusy) and P3 on 19 Dec (host sohanksome), all on reviewer commit `527a755`. Details in [outcome_sessions.md](outcome_sessions.md#results).

## 1. Written feedback and what it changed

| What the testers did | What we decided | Where |
| --- | --- | --- |
| On the weak PR (#1561), every request both testers shared about the problem, the summary and the issue link was also a bot request. Both judged the complete PR (#1530) ready, like the bot. | **Kept** the Problem, Summary and Verification checks. They carry over unchanged into Comb's starting criteria (10 points). | [`reviewer/templates/criteria.json`](../reviewer/templates/criteria.json) |
| Both testers wanted concrete proof that page 1 and page 2 return different people. The bot passed "Says how the change was checked", because the description named a manual step and what was seen. | We planned to tighten `verification_how` and measure it with the C5 prompt suite. **Deferred:** the rule text is the same as on 27 Nov (C6, [`30d1ccd`](https://github.com/sohanksome/PR-message-quality-assurance-bot/commit/30d1ccd)). Rebuilding the bot as Comb took priority, so there was no time. | [`bot/criteria.json`](../bot/criteria.json) |
| Neither tester asked for a Synthetic prompt, a linkedin-mcp-server convention. | Comb's starting criteria are generic and have **no Synthetic prompt points**, so a repository adds them only if it wants them. The one-line explanation we planned for the CP2 bot was not added. | [`5a12718`](https://github.com/sohanksome/PR-message-quality-assurance-bot/commit/5a12718) |
| Both asked for a short usage example, which no point covers. | **Not added**, as planned: we wanted to see whether maintainers ask for it on other PRs first. We have no such data yet. | — |

## 2. Phase 3 changes to the comment

These came from the team's design work rather than from a single test, but they shape what users saw in E2:

- **No score.** The CP2 comment showed a 0 to 100 score. Comb shows none, because a score invites edits for points ([decision of 16 Dec](../DECISIONS.md), [#37](https://github.com/sohanksome/PR-message-quality-assurance-bot/issues/37)).
- **Each finding is a request with a fix.** A failure now has a one-line title, the evidence from the description or diff, and a concrete fix ([`5a12718`](https://github.com/sohanksome/PR-message-quality-assurance-bot/commit/5a12718)). This is the same shape as the testers' answers, which were requests to the contributor.
- **Priorities instead of a flat list.** Findings are grouped as P1 Fix first, P2 Before merge and P3 Polish.

## 3. Live use (E2): what we saw

| Observation (P1, P2, P3) | What it means for the design |
| --- | --- |
| All three participants fixed the P1 finding, the wrong fact in the Summary, and none disagreed with it. P3 still named that contradiction as the unclear part of the task. | The Fix first finding works as intended: evidence from the diff plus a concrete fix led to a correct edit. |
| P1 and P2 didn't fix "Verification names no concrete check": both said they hadn't run the code, and P2 deleted the Verification section. P3 did fix it, naming a test command and a manual check. | In CP2, readers wanted *more* verification. Live, two of three editors couldn't supply results they didn't have. We will change the fix text to say: run the test first, then write what happened. |
| None of the three linked the issue in the task that had the bot. P1 expected the bot to name the issue; P2 wasn't sure whether to look for one. P3 linked it (`Closes #2`) in the task without the bot, done second. | The bot can't know which issue is right, but its fix ("Add a line such as 'Closes #&lt;issue&gt;'") doesn't say where to look. We will make the fix say where to look: check the repository's Issues tab for the issue this PR solves, then add "Closes #N". |
| Nobody acted on the "Before/After image" finding on the README change, and P2 didn't understand it. | The polish finding uses project vocabulary without explaining it. Same lesson as the Synthetic prompt in CP2. |
| P2: "about 70% of the information wasn't very helpful". P1: the review helped them double-check the diff but not understand the code base. P3 acted on all three P1 and P2 findings and neither Polish one. | The findings tied to the diff and the required sections were the ones used. We will fold the Polish findings into a collapsed section, so the Fix first and Before merge findings stand out. |
| P3 saw the bot first, and their later description without the bot had a problem statement, the issue link, the right default and concrete checks. | Participants may carry what the bot taught them into the second task, as the procedure expected. The rotation spreads this across sessions; R3 reports it as a limit. |
| The review took 2:02, 1:45 and 1:48 to appear. | Acceptable for a 20-minute session; we did not ask participants about it. |

**Limits:** three sessions with two hosts so far. In P1 and P2 the participants posted their edits as PR comments instead of editing the description; in P3 they edited the description, and both editing times ran over the 6-minute limit (see the session notes). P4 is still to come.

## 4. What we change next

| Change | From | Owner | When |
| --- | --- | --- | --- |
| The verification fix tells the author to run the test first, then write what happened. | P1, P2 left verification unfixed | sohanksome | Merged in [#63](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/63) |
| The issue-link fix tells the author to check the repository's Issues tab, then add "Closes #N". | P1, P2 didn't know which issue to link; P3 didn't link it in the task with the bot either | sohanksome | Merged in [#63](https://github.com/sohanksome/PR-message-quality-assurance-bot/pull/63) |
| Polish findings fold into a collapsed section. | P2 found most of the review unhelpful; none of P1–P3 acted on a Polish finding | heyvrann | Before 21 Dec. PR: TODO |

Features freeze after the presentation on 21 Dec, so a change not merged by then moves to "deferred" here, with its reason.
