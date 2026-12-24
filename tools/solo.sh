#!/bin/sh
# render the solo instruments at the measured keys and strengths and print them next to the real ones: tools/solo.sh [name...]
cd "$(dirname "$0")/.." || exit 1
r() { rm -f out/pno_$1_*.wav; node tools/notes.mjs $1 $2 118 >/dev/null && node tools/notes.mjs $1 $3 35,70 >/dev/null || echo "FAILED $1"; }
W=${*:-violin cello flute oboe clarinet trumpet horn viola bass bassoon trombone}
for i in $W; do case $i in violin) r violin 55,60,67,72,79,84,91 72;; cello) r cello 36,43,48,55,60,67,72 50;; flute) r flute 60,67,72,79,84,91 72;; oboe) r oboe 60,67,72,79,84 72;; clarinet) r clarinet 50,55,60,67,72,79,84 60;; trumpet) r trumpet 55,60,67,72,79,84 60;; horn) r horn 36,43,48,55,60,67,72 60;;
  viola) r viola 48,55,60,67,72,79,84 48,62;; bass) r bass 28,33,36,43,48,55,60 36,48;; bassoon) r bassoon 34,41,48,55,60,67,72 48,60;; trombone) r trombone 40,46,53,60,65,70 48,60;; esac & done; wait
OMP_NUM_THREADS=1 timeout 170 python3 tools/realsolo.py $W +ours
