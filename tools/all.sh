#!/bin/sh
# Render and score instruments in parallel (default: all with a reference).
cd "$(dirname "$0")/.." || exit 1; mkdir -p out
for i in ${*:-piano grand epiano marimba organ guitar strings choir violin cello flute oboe clarinet trumpet horn harp pizz timpani drums}; do (node tools/render.mjs $i > out/r_$i.txt 2>&1 && python3 tools/compare.py $i > out/c_$i.txt 2>&1 || { echo "FAILED $i"; tail -5 out/r_$i.txt out/c_$i.txt; }) & done; wait
for i in ${*:-piano grand epiano marimba organ guitar strings choir violin cello flute oboe clarinet trumpet horn harp pizz timpani drums}; do cat out/r_$i.txt; grep -hE 'SUMMARY|REAL' out/c_$i.txt; done
