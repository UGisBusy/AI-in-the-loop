# Install test results (R6)

Each run follows the [install guide](install_guide.md) on a fresh clone. R6 passes only with a run by someone who didn't write the reviewer, on a machine other than the author’s, at the demo commit on `main`. List the commands you ran as written in the guide and describe any deviation. Name environment variables, never their values.

## Runs

| Date | Tester | Author of the code? | Machine | Commit | Result |
| --- | --- | --- | --- | --- | --- |
| 18 Dec | heyvrann | Guide author, dry run | macOS 27.2, Apple silicon | `9ecd76f` | All steps pass, one known gap ([details](#18-dec-heyvrann-dry-run)) |
| | UGisBusy | No | | demo SHA | ⬜ |

## 18 Dec, heyvrann (dry run)

This run checks the guide before handoff. It doesn't count for R6, because the guide’s author ran it on their own machine.

- **System:** macOS 27.2 (Darwin 27.2.0), arm64. Git 2.54.0. Bun 1.4.5 from the official release, checksum verified. Docker installed but not running.
- **Clone:** `https://github.com/sohanksome/PR-message-quality-assurance-bot.git` at `9ecd76fa18c1108f72e881b1b5d7230c5b850867`.
- **Install:** `10 packages installed`. Repeated with an empty Bun cache: same result, and the first build downloaded the Linux target.
- **Check:** no type errors.
- **Tests:** `241 pass`, `4 skip`, `0 fail` across 21 files, 24 s.
- **Build:** `dist/prq`, ELF 64-bit x86-64.
- **Replay:** both cases printed `reviewed`. `pr1415`: 12 results, 8 pass, 2 fail, 2 n/a. `pr1480`: 12 results, 1 pass, 5 fail, 6 n/a.
- **Agreement:** `bun test test/frozen.test.ts` gave `5 pass`. The test expects 23 of 24.
- **Known gap:** `bun eval/frozen.ts test/fixtures/criteria.json test/fixtures/frozen` printed `frozen requires N4` and exited 1. `eval/frozen.ts` doesn't pass the criteria and request functions to `main` when run directly. The test runs it through `test/frozen-command.ts` with test doubles, so `bun test` misses this. To be fixed under N9.
- **Skipped on purpose:** `prq doctor` reported `runtime_unavailable: docker is not reachable`. The sandbox, Herdr and CLIProxyAPI checks run in the `smoke` job of the reviewer workflow.
- **Help needed:** none.

## Template for the next run

Copy this section, fill it in and link it in the table above.

- **System:** OS and version, CPU architecture, `git --version`, `bun --version`
- **Clone:** URL and full SHA from `git rev-parse HEAD`
- **Install, check, tests, build:** the summary line of each command
- **Replay:** the two lines from the count command in step 3
- **Agreement:** summary of `bun test test/frozen.test.ts`
- **Failures:** command, full output and what you tried
- **Skipped checks and why**
- **Help needed:** anything you had to ask or look up that the guide doesn't say. "None" is a valid answer.
