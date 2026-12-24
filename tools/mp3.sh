#!/bin/sh
# tools/mp3.sh <voice> <tune>            -> dist/compare/<tune>_<voice>.mp3, a sung tune with band and reverb, for sending to someone
# tools/mp3.sh - <tune> [from=to] [secs] [out name]   the same for a tune without a singer, optionally with one instrument swapped
cd "$(dirname "$0")/.." || exit 1; [ $# -ge 2 ] || { sed -n 2,3p "$0"; exit 1; }; mkdir -p dist/compare
W=$(node --input-type=module -e "const m = await import('$PWD/src/$2.js'); console.log(.12 * (m.WET || 1))") || exit 1
[ -f out/ir.wav ] || node tools/mix.mjs low daisy || exit 1
if [ "$1" = - ]; then N=${5:-$2}; node tools/band.mjs "$2" "$N" "$3" "${4:-1e9}" || exit 1
ffmpeg -v error -y -i "out/$N.wav" -i out/ir.wav -filter_complex "[0]volume=.7,asplit[a][b];[b][1]afir=dry=0:wet=1,volume=$W[w];[a][w]amix=2:normalize=0,loudnorm=I=-16:TP=-1.5" -ar 44100 -b:a 192k "dist/compare/$N.mp3" && echo "dist/compare/$N.mp3"; exit; fi
[ "$2" = daisy ] && { V=.75; B=1; } || { V=.85; B=.55; [ "$2" = ballad ] && B=.8; }; node tools/mix.mjs "$1" "$2" || exit 1
ffmpeg -v error -y -i "out/$2_$1_voice.wav" -i "out/$2_$1_band.wav" -i out/ir.wav -filter_complex "[0]volume=$V[v];[1]volume=$B[w0];[v][w0]amix=2:normalize=0[d];[d]asplit[a][b];[b][2]afir=dry=0:wet=1,volume=$W[w];[a][w]amix=2:normalize=0,loudnorm=I=-15:TP=-1.5" -ar 44100 -b:a 192k "dist/compare/$2_$1.mp3" && echo "dist/compare/$2_$1.mp3"
