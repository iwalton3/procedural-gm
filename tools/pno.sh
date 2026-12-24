#!/bin/sh
# render the ten measured keys at three strengths and put them beside the real piano: tools/pno.sh grand [piano]
cd "$(dirname "$0")/.." || exit 1
for i in ${*:-grand}; do for k in 24 30 36 48 54 60 72 78 84 96; do node tools/notes.mjs $i $k 30,60,118 >/dev/null & done; done; wait
timeout 170 python3 tools/realpiano.py ${*:-grand}
