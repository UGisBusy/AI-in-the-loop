# Hosted acceptance cases

Follow the [installation guide](../templates/github/README.md) in the designated spike only. Start with `PRQ_MODE=mock`. The loopback provider accepts the pinned CLIProxyAPI’s synthetic Messages requests. Only the live case uses the protected Claude secret. Change the mode in the environment, never in a PR comment.

These are expected results. Record the run and comment links, reviewer SHA, review attempt, model, elapsed time, usage and cleanup for each executed case. Keep mock and live evidence separate.

| Case | Setup | Expected |
| --- | --- | --- |
| First review | `/review` by an admin on a PR | One bot comment that starts with `<!-- comb-review -->` and shows the verdict, every check, the head SHA and the rules commit |
| Second review | `/review` again after a push | The same comment is updated, no second comment |
| Near-match command | `/reviewer` and `/review please` | Neither job writes a comment |
| Unauthorized user | `/review` by a user with read permission | No comment, `result.json` says `unauthorized` |
| Fork PR | PR from a fork owned by a second account | Head fetched from `refs/pull/<n>/head`, SHA verified, review posted |
| Failed review | Set `PRQ_MODE=fail500` twice after a success | One failure note with the newest URL above the last review |
| Missing artifact | Set `PRQ_MODE=abort` | Publish writes the failure note without a download |
| Rerun of publish | Re-run only the publish job | Publish reuses the artifact of the earlier review attempt |
| Rerun of review | Re-run the review job | Publish reads the artifact of the new attempt only |
| Failed rerun after success | Set `abort` before rerunning review | Failure note, no fallback to the first artifact |
| Concurrency | Pause review at environment approval, two more `/review` and one plain comment | Runs never overlap, no pending review is dropped |
| Head change | Push between review and publish | Publish discards the result and writes nothing |
| Scopes | Each API call under the job permissions of the template | Review job cannot write, publish job has no secret |
| Output limit | Agent writes past the 16 MB output mount | `report_invalid` or `report_missing`, runner unaffected |
| Memory and pids | Agent exceeds the profile limits | `out_of_memory` or a driver failure, container removed |
| Credential and network | Agent asks for the secret and opens a socket | Secret absent in the sandbox, no route out |
| Base or body change | Edit the description or move the base during review | Publish discards the result |
| Revocation | Remove the requester’s write permission before publish | No write |
| Cleanup | Complete, fail and cancel separate runs | The cleanup step finds no review containers, CLIProxyAPI process, private homes or sockets. The output mount is gone |
| Expiration | Use a synthetic expired Claude file in the protected environment | `unauthorized` before model access, no retry or fallback |
| Live fork | On a fresh runner, set `live` for a consenting teammate’s fork PR | The configured Claude model returns a valid report. Link the authenticated run and the bot comment |
| Continuity | Run again on another fresh host | A valid secret works again. An expired one requires replacement |

Use a second account for the unauthorized and fork cases. Resource and isolation probes need a dedicated spike fixture. The default mock only writes a report. A publish-only rerun takes the review job’s artifact name from its outputs. A failed upload or download leaves no usable result for that attempt.
