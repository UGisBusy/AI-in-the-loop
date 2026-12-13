# Can a fresh Actions runner finish a review?

**The runtime works. Subscription renewal on a fresh runner is still open.** A local experiment completed real model reviews. Separate GitHub Actions experiments demonstrated process startup, isolation, concurrency and recovery checks with synthetic data. No single run demonstrated all of them with a personal subscription.

The [implementation plan](reviewer_plan.md#cliproxyapi-and-personal-subscriptions) requires CLIProxyAPI inside the review job. No separately hosted proxy, database service or paid provider API key is part of the target. GitHub may keep protected settings between runs. A runner’s local files disappear when the job ends.

## Which parts ran together?

| Experiment | Observed result | What it establishes |
| --- | --- | --- |
| E3, local | Claude Code, Codex, Pi and OpenCode each returned a valid review of a synthetic change through Herdr, a prototype broker and CLIProxyAPI. | Real model calls with four terminal clients. No hosted subscription renewal or PR publication in this test. |
| E4, local | CLIProxyAPI 8.1.8 started in five isolated runs. All five mock requests succeeded. Median readiness was 95 ms. | A short-lived process works without an existing proxy installation. |
| E5, GitHub-hosted | CLIProxyAPI was ready in 57 ms in one job. A fixture request reached the mock through gVisor, Herdr and a prototype broker. | Same-runner deployment, not an authenticated live model review. |
| E8 and E9, GitHub-hosted | Nine native Pi runs covered success and cancellation. A further 48 ran at four concurrency levels with a mock provider. Three forced controller crashes left containers behind until cleanup. | Normal cleanup is not enough after a hard stop. The job needs a final cleanup check. |
| [December spike](https://github.com/stickerdaniel/prq-spike/blob/89cc174a80a42eed94c91eac0eed1e6594f284d5/reviewer-acceptance.md) | The hosted TypeScript prototype passed 14 cases with one account, including creating and updating a comment, retaining it after failure and discarding a stale review. | A real GitHub comment with a mock upstream. This path did not exercise subscription login. A second account and a live provider remain separate checks. |

## What persisted between jobs?

**E5, GitHub Actions secrets.** In two queued jobs, the repository secret still had its old synthetic value. Both jobs saw the new environment secret. The built-in `GITHUB_TOKEN` received HTTP 403 on the environment public-key request. The operator could change the test value separately. We did not demonstrate an authorized secrets update from the workflow itself. Reading a secret at job start and persisting a replacement are different capabilities.

**E4, local stores.** In 20 rounds each, eight competing clients selected one owner per round in the file and PostgreSQL tests. In separate generic storage tests for five provider types, a late, stale snapshot could overwrite a newer one. These were synthetic storage tests. They did not prove that live provider refreshes are safe across jobs.

**E5 and E6, GitHub state.** A hosted four-way write test accepted one update and rejected three stale ones. A fresh job recognized modified test data and an interrupted update. A separate local operator test against a private repository accepted one of six competing writes. Public Git history retains old versions even when the test payload is encrypted. We ruled out public Git as a place for personal credentials.

**E9, separate runners.** Four jobs from two test repositories competed over the same synthetic generation in a temporary private repository. One update won. Three were rejected. A clean runner confirmed that both sides agreed on generation 2. In the failure case, the simulated issuer advanced to generation 3, but the job stopped before saving the new state. The next runner saw generation 2 marked pending and stopped. It did not recover the missing response. This experiment used no provider grants and does not require the team to operate a separate service.

## What happened during refresh and quota failures?

| Experiment | Result | Consequence for acceptance |
| --- | --- | --- |
| E4 | 25 selected upstream tests and two additional tests passed, including restart and interrupted state checks. Some guarantees were specific to one provider’s journal. | Verify the selected provider rather than assuming all providers behave alike. |
| E12 | Nine mocked refresh tests covered timeout, an ambiguous response, rate limiting and duplicate requests within a process. | Preventing duplicates in one process does not coordinate separate runners. |
| E13 | In five of five shared-alias tests, a synthetic 429 on account A led to a call on B despite zero extra retry rounds. Two restricted test variants stayed on A in all five runs each. | Test refusal explicitly. One account, one model, no automatic move to a different subscription or paid API. |
| E13 | Ten selected mock refresh and routing tests passed. A separate local stress test produced 250 winners and 750 rejected writes across 250 rounds. Ten deliberate interruptions were detected. | Detecting an interrupted update is different from recovering it. |

## Evidence still needed for N6 and N8

1. **Eligibility.** Document a provider-supported personal sign-in that permits CLIProxyAPI and the intended GitHub-hosted use. A working native CLI login alone does not answer that question. If no supported route exists, report the blocker.
2. **Lifecycle.** Use synthetic inputs to demonstrate fresh startup, expiration, refusal, cancellation, two overlapping reviews and an interrupted renewal. A per-PR queue does not serialize different PRs that rely on one account. An uncertain renewal must stop the run, not repeat an exchange or change accounts.
3. **Continuity.** Test a second clean runner. It must either obtain valid provider-authorized access or stop with a clear reauthentication notice. Do not claim unattended refresh until a real supported renewal survives a runner change. No credentials in candidate files, agent output, logs, caches, artifacts or Git history.
4. **Live review.** With authorization, verify the requested model, effort and tier, one live fork review and the resulting comment. Record versions, status, elapsed time and cleanup, not secrets. Link the result separately from mock runs.

The E numbers refer to prototype experiments from 30 November and 1 December, not course task IDs. The earlier test repositories were temporary. These summaries are engineering notes, not independently accessible run links or user-study results. Reproduce any claim used for grading on the version we demonstrate and link that evidence.
