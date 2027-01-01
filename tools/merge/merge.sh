#!/bin/bash
# tools/merge/merge.sh <branch> "<message>"
cd "$(dirname "$0")/../.."; git checkout -q HEAD -- radio/dist/radio.html dist/index.html
git merge --no-ff --no-commit $1 2>&1 | grep -i conflict; U=$(git diff --name-only --diff-filter=U); if [ "$U" = "radio/build.mjs" ]; then python3 tools/merge/resolve-build.py && git add radio/build.mjs && U=""; fi
if [ -n "$U" ]; then echo "conflicts left: $U"; exit 1; fi
node radio/build.mjs | tail -1 || exit 1; node radio/check-page.mjs | tail -1; git checkout -q HEAD -- radio/dist/radio.html
git commit -q -m "$2

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_015sTNJDYaC4p5LY9LE7cd8c"; git log --oneline -1; node radio/v2/fingerprint.mjs | cmp - radio/v2/fingerprint.txt && echo fingerprint same; node radio/v2/older.mjs | tail -1
