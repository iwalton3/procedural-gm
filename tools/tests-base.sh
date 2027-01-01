#!/bin/bash
# tools/tests-base.sh [file ...]   all of test/ and radio/test/, one process for each file, JOBS (16) at a time. Files that take minutes are cut by the names of their tests: one piece for each pattern of CUT and one that skips all of these, so a new test is always in one. (A pattern for "all names but ..." fits every name in node.) What fails is run once more alone, because some tests measure time. Prints what failed, the slowest pieces and the count; exit 1 if anything failed
cd "$(dirname "$0")/.." || exit 1; D=$(mktemp -d); export D
declare -A CUT=([radio/test/sound.test.js]='^whole ^computing' [test/bank.test.js]='^[a-c] ^[d-h] ^[i-r]' [radio/test/compose.test.js]='^a\s ^[b-h] ^[i-r]')
one() { local a o; a=$(date +%s%N); o=$(mktemp -p "$D"); if node --test $2 "$1" > "$o" 2>&1; then r=ok; else r=FAILED; fi; echo "$r $(( ($(date +%s%N) - a) / 1000000000 )) $(grep -oP '^ℹ pass \K\d+' "$o") $o $1 $2"; }; export -f one
for f in ${@:-$(ls -S test/*.test.js radio/test/*.test.js)}; do skip=; for p in ${CUT[$f]}; do printf '%s\n--test-name-pattern=%s\n' "$f" "$p"; skip+=" --test-skip-pattern=$p"; done; printf '%s\n%s\n' "$f" "$skip"; done > "$D/list"
xargs -d '\n' -P "${JOBS:-16}" -n 2 bash -c 'one "$0" "$1"' < "$D/list" > "$D/all"
grep '^FAILED' "$D/all" > "$D/again"; grep -v '^FAILED' "$D/all" > "$D/done"; while read -r _ _ _ _ f args; do echo "once more, alone: $f $args"; one "$f" "$args" < /dev/null >> "$D/done"; done < "$D/again"
grep '^FAILED' "$D/done" | while read -r _ _ _ o f; do echo "FAILED $f"; grep -E '✖|Error' "$o" | sort -u | head -8; done
n=$(grep -c '^FAILED' "$D/done"); echo "slowest: $(sort -k2 -rn "$D/done" | head -4 | awk '{printf "%s %s %s s, ", $5, $6, $2}')"; echo "$(awk '{s += $3} END {print s}' "$D/done") tests passed, $n of $(wc -l < "$D/done") pieces failed"; rm -r "$D"; [ "$n" = 0 ]
