# Install the review workflow in the spike (Windows PowerShell)

This is [README.md](README.md) with its commands written for Windows PowerShell 5.1 and later. Only the commands differ. If the two disagree, follow README.md. The commands were tested in Windows PowerShell 5.1 with Bun 1.4.5.

Use a public reviewer commit that includes N2, N4 and N8. N2 supplies comment rendering. N4 supplies criteria and request construction. Run these commands from a clean checkout of that commit with Bun 1.4.5. The replay must print `reviewed` and return twelve criteria before installation.

```powershell
cd reviewer
bun install --frozen-lockfile
bun run check
New-Item -ItemType Directory -Force dist | Out-Null
bun src/cli.ts replay --criteria test/fixtures/criteria.json `
  --context test/fixtures/replay/pr1415/context.json `
  --judge-output test/fixtures/replay/pr1415/judge.json --out dist/replay.json
bun -e "if ((await Bun.file('dist/replay.json').json()).outcome.criteria.length !== 12) process.exit(1)"
$LASTEXITCODE
```

The last line must print `0`. PowerShell doesn't stop when a command fails, so check that each command above finished without an error.

Generate the workflow from the same checkout. The command pins both jobs to one full reviewer SHA. Check that `PRQ_SOURCE_REPOSITORY` hosts that commit.

```powershell
$sha = git rev-parse --verify 'HEAD^{commit}'
(Get-Content templates/github/review.yml -Raw) -replace '__REVIEWER_SHA__', $sha | Set-Content -NoNewline -Encoding ascii dist/review.yml
Select-String -Path dist/review.yml -Pattern 'PRQ_SOURCE_SHA:'
```

The last line shows `PRQ_SOURCE_SHA:` followed by the full SHA. Keep `-Encoding ascii`: in Windows PowerShell 5.1, `utf8` adds a byte order mark at the start of the file.

1. Copy `dist/review.yml` to `.github/workflows/review.yml` on the spike’s default branch. Keep the team repository on offline CI.
2. Copy `templates/criteria.json` to `.prq/criteria.json` and adjust its points to the repository. The replay above keeps the fixture rubric. Add the following `.prq/config.toml`. The CLI reads both files at the event SHA. The reviewer starts CLIProxyAPI on a free loopback port. The v1 config requires the upstream URL and the runtime ignores its port.
3. Create a protected environment named `prq`. Set its variable `PRQ_MODE` to `mock`. Only the review job uses this environment. The two jobs run on separate, fresh Ubuntu 24.04 hosts. The checkouts keep no token. prq adds the workflow token as a header to its pull request fetch, so private repositories work too.
4. Open a spike PR. A human with write, maintain or admin access posts `/review` alone on the first line of a new comment. Check the [hosted cases](../../acceptance/hosted-cases.md). The mock marks each judged point as a synthetic pass.

```toml
agent = "claude"
model = "claude-opus-5-5"

[upstream]
url = "http://127.0.0.1:18080"

[budget]
requests = 40
request_bytes = 4000000
response_bytes = 4000000
in_flight = 4
deadline_seconds = 900
```

## Known limits

The reviewer writes the diff to `/output/diff.patch` next to `request.json`, and the agent reads targeted ranges of it. A diff near 2 MB read page by page exhausts the example budget above. `Read` returns at most 25,000 tokens per call. With `allow_large`, the agent reads more per call and spends context and broker budget on it. `Grep` omits matching lines that are too long to print, such as minified JSON.

## Live mode

The environment owner sets `PRQ_LIVE_AUTH` as a protected **environment secret** containing one base64-encoded, short-lived Claude OAuth JSON file for CLIProxyAPI 8.1.8. Its fields are `type` (`claude`), `access_token` and `expired` (ISO timestamp beyond the review deadline). Optional fields are `email`, `last_refresh` and an empty `refresh_token`. Keep refresh credentials outside Actions. Set `PRQ_MODE` to `live` for the live fork case.

To encode the file and copy the result to the clipboard, run this in the folder that holds it:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\claude.json")) | Set-Clipboard
```

Paste it as the secret's value, then clear the clipboard with `Set-Clipboard -Value $null`.

The reviewer removes the secret from its environment before spawning Git or Docker. It writes the login and config under `$RUNNER_TEMP` with umask 077. The broker uses a random upstream token for that run. The agent receives a separate lease. CLIProxyAPI has one account and zero request retries. The publish job receives only the result artifact and its own GitHub token.

A missing, malformed or expiring login yields `unauthorized`. Replace the environment secret and rerun review. An unavailable model yields `runtime_unavailable`. Check the configured model and the doctor step. Return to `mock` and remove the short-lived secret after the test. Each runner starts fresh and discards its local state.
