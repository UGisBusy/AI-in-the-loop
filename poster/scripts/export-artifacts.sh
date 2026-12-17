#!/usr/bin/env bash
# Build, validate and export the poster into a fresh directory.
set -euo pipefail

if [[ $# != 1 ]]; then
  echo "Usage: $0 OUTPUT_DIRECTORY" >&2
  exit 2
fi

mkdir -p "$(dirname "$1")"
output="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
if [[ -e "$output" ]]; then
  echo "Output directory already exists: $output" >&2
  exit 1
fi

cd "$(dirname "$0")/.."
export NEXT_TELEMETRY_DISABLED=1
export WEBDOCS_PORT="${WEBDOCS_PORT:-3197}"
url="http://localhost:$WEBDOCS_PORT/poster/export"
tmp="$(mktemp -d "${TMPDIR:-/tmp}/poster-export.XXXXXX")"
server=""
cleanup() {
  if [[ -n "$server" ]]; then
    kill "$server" 2>/dev/null || true
    wait "$server" 2>/dev/null || true
  fi
  rm -rf "$tmp"
}
trap cleanup EXIT

# Never export from an already-running, potentially stale server.
if curl -s --max-time 2 "$url" >/dev/null 2>&1; then
  echo "Port $WEBDOCS_PORT is already in use" >&2
  exit 1
fi

bun run lint
bun run test
bun run typecheck
bun run build

node node_modules/next/dist/bin/next start --hostname localhost --port "$WEBDOCS_PORT" >"$tmp/server.log" 2>&1 &
server=$!
ready=false
for _ in $(seq 1 60); do
  if ! kill -0 "$server" 2>/dev/null; then break; fi
  if curl -fsS --max-time 2 "$url" >/dev/null 2>&1; then
    ready=true
    break
  fi
  sleep 1
done
if [[ "$ready" != true ]]; then
  cat "$tmp/server.log" >&2
  echo "Poster server did not become ready" >&2
  exit 1
fi

stage="$tmp/artifacts"
bun run export "$stage"

# AI-authored checks: both PDFs are exactly one page at the specified physical sizes.
check_pdf() {
  pdfinfo "$1" | awk -v expected_w="$2" -v expected_h="$3" '
    /^Pages:/ {pages=$2}
    /^Page size:/ {w=$3; h=$5}
    END {
      dw=w-expected_w; if(dw<0)dw=-dw
      dh=h-expected_h; if(dh<0)dh=-dh
      if(pages!=1 || dw>1.5 || dh>1.5) {
        print "Unexpected PDF page count or dimensions: " pages ", " w "x" h > "/dev/stderr"; exit 1
      }
      printf "Verified one-page PDF: %.2f x %.2f pt\n",w,h
    }'
}
check_pdf "$stage/Group24_poster_A4.pdf" 595.28 841.89
check_pdf "$stage/Group24_poster.pdf" 1190.55 1683.78
# AI-authored: inspect the actual exported text as well as the browser DOM.
for pdf in "$stage/Group24_poster_A4.pdf" "$stage/Group24_poster.pdf"; do
  pdftotext "$pdf" - | bun -e 'const text = await Bun.stdin.text(); if (/[\u00B7\u2014]/u.test(text)) { console.error("Forbidden punctuation in exported PDF"); process.exit(1) }'
done
pdftoppm -r 300 -png -singlefile "$stage/Group24_poster_A4.pdf" "$stage/Group24_poster_A4"
test -s "$stage/Group24_poster_A4.png"
source="$(git rev-parse HEAD)"
printf '%s\n' "$source" > "$stage/source.txt"
cat > "$stage/README.md" <<MARKDOWN
# Comb poster exports

Generated from source commit $source.

- [A2 print PDF](Group24_poster.pdf)
- [A4 proof PDF](Group24_poster_A4.pdf)
- [A4 proof PNG, 300 dpi](Group24_poster_A4.png)

Draft for team review. The proposed branding and CP2 evidence are not final CP3 claims.
MARKDOWN
mv "$stage" "$output"
echo "Exported poster from $source to $output"
