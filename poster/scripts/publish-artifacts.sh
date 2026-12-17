#!/usr/bin/env bash
# Publish the complete, validated export in one fast-forward branch update.
set -euo pipefail

if [[ $# != 2 ]]; then
  echo "Usage: $0 EXPORT_DIRECTORY SOURCE_SHA" >&2
  exit 2
fi
output="$(cd "$1" && pwd)"
source="$2"
root="$(git rev-parse --show-toplevel)"
cd "$root"
ref=refs/heads/poster-export

[[ "$(git rev-parse HEAD)" == "$source" ]]
[[ "$(cat "$output/source.txt")" == "$source" ]]
test -s "$output/Group24_poster.pdf"
test -s "$output/Group24_poster_A4.pdf"
test -s "$output/Group24_poster_A4.png"
test -s "$output/README.md"

# Every output-affecting file is under poster/ or the workflow.
# Unrelated main commits must not invalidate a valid export.
current_inputs() {
  git fetch --no-tags origin refs/heads/main || return
  git diff --name-only "$source" FETCH_HEAD -- poster/ .github/workflows/poster.yml
}
changed="$(current_inputs)"
if [[ -n "$changed" ]]; then
  echo "Skipping publication: main has newer poster inputs."
  exit 0
fi

remote="$(git ls-remote --heads origin "$ref")"
parent=""
if [[ -n "$remote" ]]; then
  git fetch --no-tags origin "$ref"
  parent="$(git rev-parse FETCH_HEAD)"
fi

# Use a temporary index: source files and the source branch stay untouched.
tmp="$(mktemp -d "${TMPDIR:-/tmp}/poster-publish.XXXXXX")"
trap 'rm -rf "$tmp"' EXIT
export GIT_INDEX_FILE="$tmp/index"
git --work-tree="$output" add --all --force -- .
tree="$(git write-tree)"
make_commit() {
  git -c user.name='github-actions[bot]' \
    -c user.email='41898282+github-actions[bot]@users.noreply.github.com' \
    commit-tree "$tree" "$@" -m "Publish poster from $source"
}
if [[ -n "$parent" ]]; then
  commit="$(make_commit -p "$parent")"
else
  commit="$(make_commit)"
fi

# Check again after preparing the commit; fast-forward-only push also prevents
# overwriting an export published concurrently. No force push is used.
changed="$(current_inputs)"
if [[ -n "$changed" ]]; then
  echo "Skipping publication: main changed during publication."
  exit 0
fi
git push origin "$commit:$ref"
