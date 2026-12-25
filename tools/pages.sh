#!/bin/sh
# tools/pages.sh   builds the radio and commits it to the local branch gh-pages, which GitHub Pages serves. It never pushes: that is `git push origin gh-pages`, after asking Izzie.
set -e
cd "$(dirname "$0")/.."
if [ -n "$(git status --porcelain)" ]; then echo "commit first, so that the site belongs to a commit"; exit 1; fi
node radio/build.mjs
if [ -n "$(git status --porcelain)" ]; then echo "radio/dist was out of date: commit it, then run this again"; exit 1; fi
index=$(mktemp -u); trap 'rm -f "$index"' EXIT
GIT_INDEX_FILE=$index git --work-tree=out/site add -A -f .
tree=$(GIT_INDEX_FILE=$index git write-tree)
old=$(git rev-parse -q --verify refs/heads/gh-pages || git rev-parse -q --verify refs/remotes/origin/gh-pages || true)
if [ -n "$old" ] && [ "$(git rev-parse "$old^{tree}")" = "$tree" ]; then echo "gh-pages already has this"; exit 0; fi
new=$(git commit-tree "$tree" ${old:+-p "$old"} -m "The radio, built from $(git rev-parse --short HEAD)")
git update-ref refs/heads/gh-pages "$new"
git show --stat --format='gh-pages: %h %s' "$new"
