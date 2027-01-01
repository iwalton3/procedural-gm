#!/bin/sh
# experiments/ear/render.sh <empty scratch folder>   renders the sounds from before and after changes that Izzie has judged, from old commits, for verdicts.py. About 5 minutes. Afterwards: git worktree remove <folder>/wt-*
set -e; H=$(cd "$(dirname "$0")/../.." && pwd); S=$(cd "$1" && pwd); export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
for w in cast0:97e73a1 body0:30e650c body1:6dcc3d0 drums0:247b627; do git -C "$H" worktree add --detach "$S/wt-${w%:*}" ${w#*:}; done
G=lofi,postrock,shoegaze,breakcore,phonk,house,sovietwave,ambient,synthpop,trance
python3 "$H/tools/ear/ours.py" "$S/ours" $G 12; python3 "$H/tools/ear/ours.py" "$S/before" phonk,postrock,shoegaze,breakcore,sovietwave 12 "$S/wt-cast0"; python3 "$H/tools/ear/ours.py" "$S/drums0" breakcore 12 "$S/wt-drums0"
cp "$S/wt-body1/tools/inhall.mjs" "$S/wt-body0/tools/"
for w in body0 body1; do (cd "$S/wt-$w"; mkdir -p out; nice node tools/inhall.mjs violin x 60,67,72,76,81,86 1; nice node tools/inhall.mjs cello x 43,48,55,60,65 1; for v in natural idol; do nice node tools/vowels.mjs $v; done) & done; wait
cd "$S/wt-cast0"; for g in a b; do nice node listening/round4/clips.mjs $g; done; cp "$H/experiments/ear/idol.mjs" listening/round3/; nice node listening/round3/idol.mjs "$S"
