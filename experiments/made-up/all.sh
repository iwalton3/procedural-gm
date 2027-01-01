#!/bin/bash
# bash experiments/made-up/all.sh <folder with men/, warm/, all/ of voices.py> <scratch>   from the made-up people to the rules of the mouth: every sound (mouths.py), shared tracks (tracks.py), rules for any word (rules.py), then the colour of our own voice taken off (level.py). About four minutes. The result: <scratch>/rules.json
cd "$(dirname "$0")/../.." || exit 1; V=${1:?folder of made-up voices}; O=${2:?scratch}; mkdir -p "$O"; H=experiments/made-up; export OMP_NUM_THREADS=2; dir() { case $1 in high) echo all;; man) echo men;; *) echo "$1";; esac; }
for k in man warm high; do (KIND=$k python3 -I $H/mouths.py "$V/$(dir $k)" "$O/$k.npz" && python3 -I $H/tracks.py "$O/$k.npz" "$O/$k-tracks.json" 1500 > "$O/$k-tracks.txt" && sed -n 1,2p "$O/$k-tracks.txt") & done; wait
python3 -I $H/rules.py "$O" "$O/rules.json"
for k in man warm high; do mkdir -p "$O/sub/$k" "$O/sub/$k-new"; ls "$V/$(dir $k)"/*.wav | awk "NR%$([ $k = high ] && echo 8 || echo 6)==0" | xargs -I{} ln -sf {} "$O/sub/$k/"; (KIND=$k MOUTHS=$O/rules.json python3 -I $H/mouths.py "$O/sub/$k" "$O/$k-beta.npz" ours="$O/sub/$k-new" 2>&1 | grep -v partner; KIND=$k MOUTHS=$O/rules.json python3 -I $H/level.py "$O/$k.npz" "$O/sub/$k-new" "$O/try-$k" 12 3 | tail -1) & done; wait
python3 -I $H/level.py merge="$O/rules.json"
