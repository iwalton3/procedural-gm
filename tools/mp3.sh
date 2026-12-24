#!/bin/sh
# tools/mp3.sh <voice> <tune>                          -> dist/compare/<tune>_<voice>.mp3, exactly as the page plays it
# tools/mp3.sh - <tune> [from=to] [secs] [out name]    the same for a tune without a singer, optionally with one instrument swapped
# No loudness filter here: ffmpeg's loudnorm rides the volume in one pass and flattens the music.
cd "$(dirname "$0")/.." || exit 1; [ $# -ge 2 ] || { sed -n 2,3p "$0"; exit 1; }; mkdir -p dist/compare
[ "$1" = - ] && { V=; N=${5:-$2}; } || { V=$1; N=${5:-$2_$1}; }
node tools/bounce.mjs "$2" "out/$N.wav" "$V" "$3" "$4" && ffmpeg -v error -y -i "out/$N.wav" -b:a 224k "dist/compare/$N.mp3" && echo "dist/compare/$N.mp3"
