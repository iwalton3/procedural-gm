#!/bin/sh
# tools/review/make.sh <new folder>   a copy of the committed code without documents, tests and our notes in comments, for reviewers who should know nothing. run/ in it: songs as text, songs, notes and voices as sound. Briefs of 2026-12-26: docs/research/reviews/
set -e; cd "$(dirname "$0")/../.."; [ -e "$1" ] && { echo "$1 is there already"; exit 1; }; mkdir -p "$1"
git archive HEAD src radio/*.js radio/v2/*.js tools/wav.mjs | tar -x -C "$1"; rm -f "$1/src/page.html" "$1/src/prelude.js"; cp -r tools/review/run "$1/run"; echo '{ "type": "module", "private": true }' > "$1/package.json"
python3 -I tools/review/strip.py "$1"; (cd "$1" && node run/song.mjs fern 1 1 | head -1)
echo "still to look at:"; grep -rnE "blind listening|docs/research|listening/|TODO\.md" "$1/src" "$1/radio" | cut -c1-160 || true
