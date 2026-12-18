# Install and test the reviewer offline (R6)

This guide sets up the reviewer from a fresh clone and checks it without GitHub, Docker, a model or any secret. Someone who didn't write the reviewer should be able to follow it with no extra help. Record your run in [install_results.md](install_results.md). If you needed help, record that too.

The offline checks show that the code builds, passes its tests and turns a recorded review into twelve results. They don't show a live review. Live and hosted evidence is listed separately in [Not covered here](#not-covered-here).

The root [SETUP.md](../SETUP.md) describes the CP2 Python bot, not this reviewer.

## What you need

| Tool | Version | Check |
| --- | --- | --- |
| Git | any recent version | `git --version` |
| [Bun](https://bun.com/docs/installation) | exactly **1.4.5** | `bun --version` |
| Network access | for the clone, the packages (about 120 MB on disk) and a 46 MB download for the Linux build | |

Supported systems: macOS or Linux on x86-64 or arm64. We haven't tested native Windows, so use WSL 2 there and record it.

You don't need Docker, gVisor, Herdr, CLIProxyAPI, a GitHub token or a Claude login for these steps.

If you have another Bun version, install 1.4.5 with the official script:

```sh
curl -fsSL https://bun.com/install | bash -s "bun-v1.4.5"
```

Open a new terminal afterwards and check `bun --version` again.

## 1. Clone the commit to test

Test the demo commit on `main` once Daniel has named it. Until then, test the latest `main`.

```sh
git clone https://github.com/sohanksome/PR-message-quality-assurance-bot.git
cd PR-message-quality-assurance-bot
git checkout <demo SHA>
git rev-parse HEAD
```

Skip `git checkout` to test the latest `main`. Copy the SHA that `git rev-parse HEAD` prints into your results.

Run every command below from `reviewer/`:

```sh
cd reviewer
```

## 2. Install, typecheck, test and build

```sh
bun install --frozen-lockfile
bun run check
bun test
bun run build
```

Expected output:

| Command | Expected |
| --- | --- |
| `bun install --frozen-lockfile` | `10 packages installed`, no lockfile changes |
| `bun run check` | `$ tsc --noEmit` and nothing else |
| `bun test` | `0 fail` and `4 skip`. At `9ecd76f` the summary reads `241 pass`, `4 skip`, `0 fail`. Later commits may add tests. |
| `bun run build` | `compile  dist/prq bun-linux-x64-v1.4.5`. The first build downloads the Linux target, so it takes a few seconds. |

The four skipped tests need a Linux runner with Docker, gVisor and CLIProxyAPI. The [reviewer workflow](../.github/workflows/reviewer.yml) runs them in its `smoke` job, so leave them skipped here.

`dist/prq` is a Linux x86-64 binary for GitHub Actions. On macOS or arm64 it won't start, which is expected. The next step runs the source with Bun instead.

## 3. Replay two recorded reviews

The replay feeds a recorded agent answer through the real pipeline: criteria, the three script checks, report validation and merging. It uses no network, GitHub, terminal or model.

```sh
mkdir -p dist
for pr in pr1415 pr1480; do
  bun src/cli.ts replay --criteria test/fixtures/criteria.json \
    --context test/fixtures/frozen/$pr/context.json \
    --judge-output test/fixtures/frozen/$pr/judge.json \
    --out dist/replay-$pr.json
done
```

Each replay prints `reviewed`. Count the statuses in both results:

```sh
bun -e 'for (const pr of ["pr1415", "pr1480"]) {
  const { outcome } = await Bun.file(`dist/replay-${pr}.json`).json()
  const counts = {}
  for (const { status } of outcome.criteria) counts[status] = (counts[status] ?? 0) + 1
  console.log(pr, outcome._tag, outcome.criteria.length, JSON.stringify(counts))
}'
```

Expected:

```text
pr1415 reviewed 12 {"pass":8,"fail":2,"n/a":2}
pr1480 reviewed 12 {"fail":5,"n/a":6,"pass":1}
```

The [frozen cases README](../reviewer/test/fixtures/frozen/README.md) explains where both pull requests and their recorded answers come from.

## 4. Check agreement with the human labels

`bun test` already compares both replays with sohanksome’s 24 labels. Run that file alone to see it:

```sh
bun test test/frozen.test.ts
```

Expected: `5 pass`, `0 fail`. The test expects 23 of 24 points to agree. The one disagreement is `pr1415 problem_impact`.

The standalone command `bun eval/frozen.ts test/fixtures/criteria.json test/fixtures/frozen` from the [N7 plan](reviewer_plan.md#n7) currently prints `frozen requires N4` and exits 1, because it doesn't load the criteria code. Record it as a known gap, not as your failure.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| `error: Module not found "src/cli.ts"` | You ran it from the repository root. `cd reviewer` first. |
| `ENOENT: no such file or directory` | A path is mistyped or you're not in `reviewer/`. Run `pwd` and compare the paths with step 3. |
| `bun --version` isn't `1.4.5` | Install 1.4.5 with the command above and open a new terminal. Check `which bun` if another Bun comes first in `PATH`. |
| `bun install --frozen-lockfile` reports a lockfile change | You're on a different Bun version or edited `package.json`. Use 1.4.5 and run `git status`. |
| `bun run build` hangs or fails while downloading | The first build fetches `bun-linux-x64-v1.4.5`. Check the network or proxy and retry. |
| `dist/prq` reports `exec format error` | Expected outside Linux x86-64. Use `bun src/cli.ts` as in step 3. |
| More than four tests skip, or a test fails | Record the test name and output in your results and tell the module owner. Don't edit tests to make them pass. |

## Not covered here

These need a Linux host or GitHub Actions and belong to the live evidence, not to R6:

- **Sandbox runtime:** `prq doctor`, gVisor limits and the loopback review run in the `smoke` job of the [reviewer workflow](../.github/workflows/reviewer.yml). On a machine without Docker, `doctor` reports `runtime_unavailable: docker is not reachable`.
- **Hosted review on a repository:** install the workflow with the [template guide](../reviewer/templates/github/README.md) and check the [hosted cases](../reviewer/acceptance/hosted-cases.md).
- **Live model review:** the review job reads the `prq` environment variable `PRQ_MODE` and, in live mode, the secret `PRQ_LIVE_AUTH`. Never paste the secret's value into an issue, PR or results file.
