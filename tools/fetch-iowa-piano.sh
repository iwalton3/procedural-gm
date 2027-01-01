#!/bin/sh
# Piano notes of the University of Iowa, to measure against: one at a time, with a pause, skipping what is there already
cd "$(dirname "$0")/.." && mkdir -p refs/iowa && cd refs/iowa || exit 1
for n in C1 C2 C3 C4 C5 C6 C7 Gb1 Gb3 Gb5; do for d in pp mf ff; do f=Piano.$d.$n.aiff; [ -s $f ] && continue
 curl -sS -f -m 180 -o $f.part "https://theremin.music.uiowa.edu/sound%20files/MIS/Piano_Other/piano/$f" && mv $f.part $f && ls -la $f | awk '{print $5,$9}' || { echo "MISS $f"; rm -f $f.part; }; sleep 1; done; done
