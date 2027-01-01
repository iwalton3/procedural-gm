#!/bin/sh
# tools/release.sh ["message"]   the public repository is a snapshot: ONE commit without a parent, on the local branch `release`, made of the last commit here minus the workshop (OUT): the git history, our notes (TODO.md, HISTORY.md, CLAUDE.md) and the listening pages stay here.
# It never pushes. After a yes for this very release: git push --force-with-lease origin release:main   (and tools/pages.sh for the website)
set -e
cd "$(dirname "$0")/.."
OUT="TODO.md HISTORY.md CLAUDE.md listening experiments/reviews"
if [ -n "$(git status --porcelain)" ]; then echo "commit first"; exit 1; fi
index=$(mktemp -u); trap 'rm -f "$index"' EXIT; export GIT_INDEX_FILE="$index"
git read-tree HEAD; git ls-files -z -- $OUT | git update-index -z --force-remove --stdin; tree=$(git write-tree); unset GIT_INDEX_FILE
if [ -f refs/private-words.txt ] && git grep -niF -f refs/private-words.txt "$tree" | cut -c1-160 | grep .; then echo "^ words of refs/private-words.txt: not into the public"; exit 1; fi
if git grep -nE '/home/[a-z]+/|/tmp/claude|claude-1000|[a-z0-9._]+@[a-z0-9-]+\.(com|org|net)' "$tree" | grep -vE 'noreply@anthropic|git@github|user@|name@|tools/release.sh' | cut -c1-180 | grep .; then echo "^ local paths or addresses: not into the public"; exit 1; fi
new=$(git commit-tree "$tree" -m "${1:-Procedural GM, $(date +%F)}")
git update-ref refs/heads/release "$new"
git log --oneline release; echo "$(git ls-tree -r --name-only release | wc -l) files, without: $OUT"
