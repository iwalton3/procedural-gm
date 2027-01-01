#!/bin/sh
# tools/pages.sh   builds the radio and commits it to the local branch gh-pages, which GitHub Pages serves: one commit without a parent, as tools/release.sh does it. It never pushes: that is `git push --force-with-lease origin gh-pages`, after asking.
set -e
cd "$(dirname "$0")/.."
if [ -n "$(git status --porcelain)" ]; then echo "commit first, so that the site belongs to a commit"; exit 1; fi
node radio/build.mjs
if [ -n "$(git status --porcelain)" ]; then echo "radio/dist was out of date: commit it, then run this again"; exit 1; fi
index=$(mktemp -u); trap 'rm -f "$index"' EXIT
GIT_INDEX_FILE=$index git --work-tree=out/site add -A -f .
tree=$(GIT_INDEX_FILE=$index git write-tree)
new=$(git commit-tree "$tree" -m "The radio, $(date +%F)")
git update-ref refs/heads/gh-pages "$new"
git show --stat --format='gh-pages: %h %s' "$new"
