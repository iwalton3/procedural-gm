#!/bin/sh
# tools/mp3.sh <voice> <daisy|formula>  -> dist/compare/<tune>_<voice>.mp3, the song with band and reverb, for sending to someone
cd "$(dirname "$0")/.." || exit 1; [ $# = 2 ] || { sed -n 2p "$0"; exit 1; }
[ "$2" = formula ] && V=.85 B=.55 || { V=.75; B=1; }; mkdir -p dist/compare; node tools/mix.mjs "$1" "$2" || exit 1
ffmpeg -v error -y -i "out/$2_$1_voice.wav" -i "out/$2_$1_band.wav" -i out/ir.wav -filter_complex "[0]volume=$V[v];[1]volume=$B[w0];[v][w0]amix=2:normalize=0[d];[d]asplit[a][b];[b][2]afir=dry=0:wet=1,volume=0.12[w];[a][w]amix=2:normalize=0,loudnorm=I=-15:TP=-1.5" -ar 44100 -b:a 192k "dist/compare/$2_$1.mp3" && echo "dist/compare/$2_$1.mp3"
