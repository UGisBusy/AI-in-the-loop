# Implementing the PR description reviewer

A maintainer comments `/review`. A contributor gets one comment that lists each failed point by priority, with evidence and a concrete fix. The next review updates that comment. A technical failure keeps the last useful review visible. A human decides whether to merge.

Daniel presented the design at our Google Meet on 13 December. This proposal describes how to integrate a prototype built before the meeting. The team will confirm assignments after the feedback deadline at 17:00 Taipei on 13 December.

[CP3 progress](../README.md#cp3-progress) defines ownership and prerequisites. Paths below start in `reviewer/`.

When splitting tasks, agree on one owner per file. The integrator owns `src/cli.ts`. Follow the [steward and decision rules](cp3_evidence.md#steward-rotation). Agree on signature changes with callers before merging.

The [reference prototype](https://github.com/stickerdaniel/prq-spike/blob/89cc174a80a42eed94c91eac0eed1e6594f284d5/reviewer-acceptance.md) used a real terminal agent but a mock provider. It establishes neither live quality nor cost.

## Sandbox boundaries

A script can check whether a Verification section is empty. To check whether the summary matches a change to a page index, the agent may need an unchanged caller. Give it the remaining criteria, PR facts and script results. Let it read relevant files on demand rather than sending the snapshot upfront.

| Path | Contract |
| --- | --- |
| `/workspace` | Read-only trusted revision, instructions and settings; initial directory |
| `/candidate` | Read-only PR head; evidence, never instructions |
| `/tmp` | Disposable private home, terminal state and scratch space |
| `/output` | Host writes `request.json` and `diff.patch`; agent writes `report.json`. Bound and distrust all three. |

The first version judges by reading. Never install, build or execute the submission or modify the branch. A self-contained experiment in `/tmp` needs separate limits and acceptance tests before we enable it.

## N1

**Package and contracts**

Pin Bun and `@types/bun` 1.4.5, TypeScript 5.9.3, `effect` and `@effect/platform-bun` 4.2.0. Commit `bun.lock`. Compile `src/cli.ts` to Linux x64 `dist/prq`. Preserve `bot/` and its workflow. Repository `.github/workflows/reviewer.yml`: offline checks only.

Enable strict TypeScript, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`. Typecheck N7 evaluation code too.

Derive types from Effect Schema (`typeof SchemaName.Type`). Decode unknown inputs with `onExcessProperty: "error"`. Use typed Effect errors and exhaustive tagged unions.

| `src/` | Shared contracts |
| --- | --- |
| `schema.ts` | Branded `Sha` (40 lowercase hex digits), `PositiveInt`, `DecodeError`, `decodeStrict` |
| `config.ts`, `profile.ts` | Decode trusted TOML: model, upstream, budgets, terminal profile. Reject invalid limits and paths escaping private home. |
| `outcome.ts` | `Result` v1: run, nullable review, requester, agent, Herdr, model, usage, timings; `reviewed` with criteria or `infrastructure` with reason and detail. Unknown usage is not zero. |
| `criteria.ts`, `context.ts` | `Criteria`, `Handlers`, `LoadCriteria`, `Dispatch`, `PullRequestFacts`, `ReviewRequest`, `BuildRequest` |
| `report.ts`, `render.ts` | `Report`, `ReportLimits`, `ReportRejected`, marker constants, `ReviewComment`, `RenderReview`, `RenderFailure` |

Populate `test/fixtures/` from `bot/`: `criteria.json`, five `messages/`, `sample_report.json`; add script and comment expectations under `expected/`.

Verify result round-trip, rejection of unknown fields, invalid SHAs and budgets, and downstream compilation against contracts alone.

## N2

**Render one comment**

`src/render.ts`: export `renderReview` and `renderFailure`. The comment has no score ([decision of 16 Dec](../DECISIONS.md), [design in #37](https://github.com/sohanksome/PR-message-quality-assurance-bot/issues/37)).

- Verdict: any failed `fix_first` or `before_merge` point is a sting and gives `[!CAUTION]` "Changes requested." with the title of the first sting by priority, then criteria order. Failed `polish` points alone give `[!NOTE]`, none give `[!TIP]`.
- Findings: grouped P1 Fix first, P2 Before merge, P3 Polish, each with title, evidence and fix. Then a folded agent prompt with `- {title}: {fix}` per finding, the folded checklist and the footer with head SHA, rules revision and requester.
- `renderFailure`: a failed run puts a notice on top of the previous review and keeps it, also after a web-UI edit turned its line endings into CRLF. A second failure keeps the review and only the newest run URL. Without a previous review the notice stands alone.
- Counts of one read as singular: `1 sting`, `1 polish suggestion`.

For `title`, `evidence`, `fix` and the requester, keep inline code as the only Markdown. Escape links, images, HTML, emphasis and headings, neutralize mentions and block injected markers, inside inline code too. A bare URL that GitHub links by itself passes through unescaped, because an escape inside it ends up in the link. Flatten line breaks to single spaces, also in checklist labels. Inside the agent prompt, drop backticks. Limit escaped fields to 1,000 characters and comments including truncation notices to 65,000. Over the limit, leave out the agent prompt, then the checklist, then findings from the lowest priority up.

`test/render.test.ts`: head `0` × 40, trusted SHA `1` × 40, requester `unknown`. Match `review.md`, `review-ready.md`, `review-clean.md`, `review-failed.md` and `review-failed-first.md` byte-for-byte. Test two failures in a row, a headline without P1, counts of one, missing answers, bare URLs and oversized or formatted input.

## N3a

**Checks and report collection**

`src/checks.ts`: port [the three Python handlers](../bot/script_checks.py): `summary_filled`, `verification_filled`, `prompt_filled`. N4 attaches IDs. Match all five descriptions against `expected/script-checks.json`.

Test with `test/checks.test.ts` and `test/report.test.ts`.

`src/report.ts`:

- `collect`: one regular, singly linked UTF-8 file; ≤1,000,000 bytes, five-second deadline.
- `validateReport`: one JSON document, `version: 1`, matching `head_sha`, `criteria` using [existing result fields](../bot/report.py). Validate against the original in-memory request, never the writable copy. Require exactly one answer per judged ID; reject duplicate keys and all other IDs.
- Return `ReportRejected`, never partial scores. Distinguish `report_missing` from `report_invalid`.

Test valid reports, a different valid head SHA, missing, malformed, non-regular and oversized files.

## N4

**Criteria and requests**

Keep the N1 signatures. Own `test/criteria.test.ts` and `test/context.test.ts`.

`src/criteria.ts`:

- `loadCriteria`: strictly decode JSON using [existing criteria rules](../bot/report.py) plus ID pattern `^[a-z][a-z0-9_]*$`. Reject duplicate point IDs across parts. Return `DecodeError` on failure.
- `dispatch`: match [Python dispatch](../bot/script_checks.py) using own registry properties only. Attach IDs to `scripted`; preserve `judged` order and drop empty parts.

`src/context.ts`:

- `buildRequest`: take facts with trusted, base, merge-base and head SHAs, judged parts and script results. Compute `review.description_sha256` via shared `descriptionDigest` (exact bytes, lowercase hex).
- Include `version: 1`, `judge`, `scripted`, `candidate_path: "/candidate"`, `report_path: "/output/report.json"`.
- `encodeRequest`: schema encoder, two-space JSON, one trailing newline.

Test independently of N3a: one stub → one scripted, eleven judged; ignore inherited `constructor`. Round-trip all descriptions byte-for-byte. Appending a space must change the digest.

## N6

**Isolated runtime**

Use `Effect.scoped` for sockets, processes and containers. Verify cleanup on completion and interruption.

### Broker and relay

`src/relay.ts`: container loopback port 8317 → `/run/prq/broker.sock` → host `src/broker.ts`. Keep upstream credentials on the host, out of logs, agent-visible requests and results.

Issue short-lived per-run leases restricted to the selected model and profile routes. Configure request count, request/response bytes, concurrency and time budgets. Join each event’s `data:` lines with a newline. Require a complete terminal event. Sum `input_tokens`, `cache_creation_input_tokens`, `cache_read_input_tokens` and `output_tokens` separately across turns. Use the latest cumulative count per field in each turn. Omitted cache counters contribute zero. Usage stays `unknown` if a turn lacks input or output, a stream fails, requests are still running or no turn reports usage. Reference protocol: Messages.

Mock successful and refused requests, limits, cancellation and incomplete streams.

### CLIProxyAPI and personal subscriptions

**Everything runs in GitHub Actions.** Run CLIProxyAPI 8.1.8 temporarily alongside the broker on the same GitHub-hosted runner, outside the sandbox. No separate deployment or persistent gateway.

The live path is terminal agent → relay → broker → CLIProxyAPI → Claude. The protected `prq` environment supplies one short-lived Claude OAuth file as the base64 secret `PRQ_LIVE_AUTH`. The review process writes it under `$RUNNER_TEMP` with umask 077. CLIProxyAPI uses config version 8, a private `oauth.auth-dir`, one per-run upstream token in `access.api-keys` and zero request retries.

Keep the agent profile independent of model access. Reject missing or expiring access before launching CLIProxyAPI. The owner replaces the secret between runs. Keep refresh credentials, paid keys and account or model fallback out of the workflow. Test expiry, refusal, overlapping reviews, interruption and fresh-runner continuity with synthetic data. See the [Actions experiments](reviewer_experiments.md).

### Sandbox

`src/sandbox.ts`, `image/Dockerfile`, `image/entrypoint.sh`: Docker gVisor `runsc-prq`, non-root, read-only root, no direct network. Never downgrade isolation.

Limits: 1,024 MiB RAM, 128 processes, two CPUs, 1,024 open files, 256 MiB `/tmp`, separate 16 MiB `/output`.

`prq doctor`: check runtime, Unix sockets, capacity and case sensitivity before review. Test read-only sources, write limits, memory and runtime diagnostics.

### Herdr

Use `src/profile.ts`, `profiles/claude.toml` and `src/driver.ts` for terminal behavior. Pin Herdr 0.9.5 in the workflow and Claude Code 2.1.341 in the image.

Start relay and Herdr inside the container. Await server readiness, create `/workspace` session, capture pane ID, launch the configured agent. Handle recognized dialogs once; never guess keystrokes. Submit the trusted prompt exactly once when all ready markers appear, dialogs clear and the agent idles.

Replay terminal states covering blocked, stalled, not ready and timeout. Unknown dialogs time out. Map ordinary nonzero prompt exits (including 128) to `runtime_unavailable`.

## N5

**GitHub, snapshots and publication**

- `src/forge/Forge.ts`: Effect service for PRs, triggers, comments, creation, updates and head refs. `src/forge/github.ts`: pagination and typed errors. Require a human with write, maintain or admin permission commenting `/review` alone on this PR’s trimmed first line.
- `src/snapshot.ts`: verify fetched `refs/pull/<n>/head`. Materialize regular blobs without checkout; build trusted workspace separately. Limit to 20,000 files and 200,000,000 distinct blob bytes. Record omitted symlinks, gitlinks and LFS pointers. Reject unsafe paths, unsupported changed gitlinks and unreadable changed LFS pointers.
- `src/publish.ts`: reauthorize. Match repository, PR, trigger, trusted SHA, run ID and review attempt. Discard stale reviews without writing; compare current head, base and N4 description digest. Require the complete point-ID set. Update only the configured bot’s comment beginning with `MARKER`, otherwise create one. Use N2 failure notices for missing or invalid artifacts and infrastructure errors.

Test with API fixtures and temporary repos: relative trusted path, changed head/base/description, revoked permission, human quoting the marker and wrong artifact attempt. Assert writes or their absence.

## N3b

**Review and replay**

In `src/`, connect `cli.ts`, `facts.ts`, `review.ts`, `judge.ts`, `prompt.ts` and `replay.ts`: share `prepare`, `validateReport` and `merge`.

- `review`: authorize before snapshot or inference. Fetch head and base, compute merge base, collect commit messages, flag diff truncation at 2,000,000 bytes. Leave `linked_issues` empty. Write `/output/request.json` and the diff as `/output/diff.patch`; invoke injected `Judge`.
- Apply [the evidence rules](../bot/claude_review.py): `na_if` before `fail_if`, otherwise pass. State missing evidence. Ask for one concrete change only for a failure. Accept only the report file, never the transcript.
- Driver errors mean infrastructure failure. Only `agent_prompt_stalled` permits accepting a completed valid report. Merge in criteria order; write N1 `result.json`.
- `replay`: use frozen v1 facts and recorded answers without network, GitHub, terminal or model. Recompute scripts and digest. Mark `replay`; usage unknown.

With fake GitHub and judge, verify zero judge calls for unauthorized triggers or moved heads, 3 scripted + 9 judged → 12 ordered rows, missing and malformed reports, and valid reports including after a stall.

## N7

**Offline agreement**

Implement `eval/frozen.ts` for `test/fixtures/frozen/{pr1415,pr1480}/`.

- `expected.json`: a human independently labels all twelve points per PR from the original description and diff before seeing recorded answers or CP2 labels. Decode the labels strictly. Reject missing, duplicate and unexpected IDs.
- `context.json`: v1 `loadContext` facts, exact description and four placeholder SHAs. Identify synthetic metadata.
- `judge.json`: reconstruct nine statuses per PR from [round 2](prompt_suite.md#round-2-after-the-fix) and the [CP2 labels](../bot/evaluation/expected.json). Use the matching placeholder head. Mark reconstructed explanations. Document disagreements with both sources.

`eval/frozen.ts`: `runFrozen(criteriaPath, casesDir)` returns `{ rows, agreed, total }` in case-name order. Rows: `{ case, id, expected, got }`; `invalid` for unreviewed results. Print disagreements and agreement fraction. Missing arguments: usage, exit 2.

`test/frozen.test.ts`: assert 24 comparisons and actual agreement, not the prototype’s synthetic 24/24. In temporary copies, flip one matching expectation and corrupt the other report; expect twelve invalid rows.

Replay measures pipeline agreement, not live model quality or contributor outcomes. Run both commands from `reviewer/` after N7 lands:

```sh
bun src/cli.ts replay --criteria test/fixtures/criteria.json \
  --context test/fixtures/frozen/pr1415/context.json \
  --judge-output test/fixtures/frozen/pr1415/judge.json \
  --out /tmp/prq-replay.json
bun eval/frozen.ts test/fixtures/criteria.json test/fixtures/frozen
```

## N8

**Workflow template**

Ship `templates/github/review.yml`, `acceptance/hosted-cases.md` and install instructions. Test the workflow only in the designated spike repository. Require a fresh GitHub-hosted runner with no pre-existing login or external proxy. Verify process cleanup after success, failure and cancellation.

Pin reviewer and Actions by full commit SHA, downloads by checksum. Load `.prq/{config.toml,criteria.json}` from the trusted event revision and the terminal profile from the pinned reviewer.

Queue by PR. Separate jobs:

- Review: new PR comment, read-only GitHub access, protected host model access. Upload `result.json` as `prq-result-<review attempt>`.
- Publish: PR write access, no model credentials. Use this run’s exact review artifact, including on publish-only reruns. Never fall back to an earlier review.

Mock creation, updates, repeated failure, stale results, reruns and isolation. Use a second account for unauthorized and fork cases.

Use the [installation guide](../reviewer/templates/github/README.md) and [hosted cases](../reviewer/acceptance/hosted-cases.md). Run the full Messages path against the loopback fixture first. Then set `PRQ_MODE=live` for Claude OAuth through CLIProxyAPI 8.1.8. Verify the configured model and complete the [subscription checks](reviewer_experiments.md#evidence-still-needed-for-n6-and-n8). Link the authenticated run and comment on a teammate’s fork PR separately from mock evidence.

## R6

**Independent installation**

Document pinned commit, prerequisites, setup, offline replay, expected output and troubleshooting. Have a non-author test a fresh clone on another machine. Record OS, versions, commands, output, skipped checks and undocumented help. Fix and retest failures. Link the guide and results separately from live evidence.

## N9

**Defects**

Record a failing reproducer before fixing. Show it passing afterward and rerun affected integrations. Report post-demo fixes separately.

## Reviewing contributions

From `reviewer/`:

```sh
bun install --frozen-lockfile
bun run check
bun test
bun run build
```

Reproduce one success and one failure per task. Compare behavior and contracts with the prototype, not source similarity. Link mock, replay and live evidence separately.

For [cost comparisons](https://github.com/sohanksome/PR-message-quality-assurance-bot/issues/12), hold PR revisions and criteria constant. Record model, uncached input, cache writes, cache reads and output tokens across all turns, elapsed time, known cost and disagreements with human judgments.
