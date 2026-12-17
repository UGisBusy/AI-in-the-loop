<!-- comb-review -->
<h3>🐝 Comb review</h3>

> [!NOTE]
> **Ready for human review.** 2 polish suggestions below.

<code>⬢ 0 stings</code>&nbsp; <code>⬡ 2 polish</code>&nbsp; <code>11 of 12 checks apply</code>

<br/>
<img src="https://img.shields.io/badge/P3-Polish-6E7781?style=flat-square" height="20" alt="P3 Polish">

⬡ **Say who needs `feature_d()`** &nbsp;<code>Problem</code>
> You say `demo` lacks `feature_d()`, but not who needs it.
>
> <kbd>Fix</kbd> Name them, for example the demo command that will call it.

⬡ **Link the issue this PR closes** &nbsp;<code>Problem</code>
> The description links no issue.
>
> <kbd>Fix</kbd> Add `Closes #N` or the issue URL.

<details>
<summary><b>Prompt for your coding agent</b></summary>
<br/>

```text
Update this pull request. Fix these points:
- Say who needs feature_d(): Name them, for example the demo command that will call it.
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
|  | Matches the diff, nothing major left out | met |
| Verification | Section is filled in | met |
|  | Says how the change was checked | met |
|  | Tests cover the changed behavior | met |
|  | Before/after screenshots for changed rendered pages | n/a |
| Synthetic prompt | A quoted prompt is filled in | met |
|  | Prompt matches what the PR does | met |

<sub>⬢ sting, ⬡ polish</sub>

</details>

<sub>Reviewed `0000000` with rules from `1111111` for `unknown`. Comb only advises, a maintainer decides. Push a fix, then ask a maintainer for <code>/review</code>.</sub>
