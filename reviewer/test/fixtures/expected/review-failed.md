<!-- comb-review -->
<!-- comb-failed -->
> [!WARNING]
> **This review is out of date.** The latest run failed, see the [run log](https://example.invalid/run/1).
<!-- /comb-failed -->

<h3>🐝 Comb review</h3>

> [!CAUTION]
> **Changes requested.** The Summary describes a different change.

<code>⬢ 4 stings</code>&nbsp; <code>⬡ 2 polish</code>&nbsp; <code>10 of 12 checks apply</code>

<br/>
<img src="https://img.shields.io/badge/P1-Fix_first-CF222E?style=flat-square" height="20" alt="P1 Fix first">

⬢ **The Summary describes a different change** &nbsp;<code>Summary</code>
> It talks about a README edit, but the diff only adds `feature_d()` in `demo/feature_d.py`.
>
> <kbd>Fix</kbd> Rewrite the Summary for `demo/feature_d.py`, or make the README change it describes.

⬢ **The prompt asks for a different change** &nbsp;<code>Synthetic prompt</code>
> It asks to shorten the `get_session_status` description in the README.
>
> <kbd>Fix</kbd> Ask for `feature_d()` in `demo/feature_d.py` instead.

<br/>
<img src="https://img.shields.io/badge/P2-Before_merge-BF8700?style=flat-square" height="20" alt="P2 Before merge">

⬢ **There is no Verification section** &nbsp;<code>Verification</code>
> The description has no `## Verification` section.
>
> <kbd>Fix</kbd> Add `## Verification` and say how you checked the change.

⬢ **No test covers `feature_d()`** &nbsp;<code>Verification</code>
> The diff adds `feature_d()` in `demo/feature_d.py` but no test file.
>
> <kbd>Fix</kbd> Add a test that calls `feature_d()` and asserts that it returns 1.

<br/>
<img src="https://img.shields.io/badge/P3-Polish-6E7781?style=flat-square" height="20" alt="P3 Polish">

⬡ **Say who runs into the wrapped row** &nbsp;<code>Problem</code>
> You say the row wrapped, but not who runs into it.
>
> <kbd>Fix</kbd> Name them, for example README readers scanning the tool table.

⬡ **Link the issue this PR closes** &nbsp;<code>Problem</code>
> The description links no issue.
>
> <kbd>Fix</kbd> Add `Closes #N` or the issue URL.

<details>
<summary><b>Prompt for your coding agent</b></summary>
<br/>

```text
Update this pull request. Fix these points:
- The Summary describes a different change: Rewrite the Summary for demo/feature_d.py, or make the README change it describes.
- The prompt asks for a different change: Ask for feature_d() in demo/feature_d.py instead.
- There is no Verification section: Add ## Verification and say how you checked the change.
- No test covers feature_d(): Add a test that calls feature_d() and asserts that it returns 1.
- Say who runs into the wrapped row: Name them, for example README readers scanning the tool table.
- Link the issue this PR closes: Add Closes #N or the issue URL.
```

</details>

<details>
<summary><b>All checks</b></summary>
<br/>

| Section | Check | |
|---|---|:-:|
| Problem | States what is wrong or missing | met |
|  | Explains who is affected or why it matters | ⬡ |
|  | Links the related issue | ⬡ |
| Summary | Section is filled in | met |
|  | Describes what the change does | met |
|  | Matches the diff, nothing major left out | ⬢ |
| Verification | Section is filled in | ⬢ |
|  | Says how the change was checked | n/a |
|  | Tests cover the changed behavior | ⬢ |
|  | Before/after screenshots for changed rendered pages | n/a |
| Synthetic prompt | A quoted prompt is filled in | met |
|  | Prompt matches what the PR does | ⬢ |

<sub>⬢ sting, ⬡ polish</sub>

</details>

<sub>Reviewed `0000000` with rules from `1111111` for `unknown`. Comb only advises, a maintainer decides. Push a fix, then ask a maintainer for <code>/review</code>.</sub>
