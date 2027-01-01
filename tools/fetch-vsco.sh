#!/bin/sh
# Real violins with vibrato, to measure against (tools/bow.py, tools/flicker.py). One file at a time, skips what is there. CC0, github.com/sgossner/VSCO-2-CE
cd "$(dirname "$0")/.." && mkdir -p refs/vsco && cd refs/vsco || exit 1
get() { o=$(basename "$1"); [ -s "$o" ] && return; p=$(printf %s "$1" | sed 's/ /%20/g;s/#/%23/g'); timeout 60 gh api -H "Accept: application/vnd.github.raw" "repos/sgossner/VSCO-2-CE/contents/$p" > "$o.part" && mv "$o.part" "$o" || { rm -f "$o.part"; echo "failed $o"; }; sleep .3; }
for n in G3 C4 E4 G4 A4 C5 E5 G5 A5 C6 E6; do get "Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_${n}_f.wav"; done
for n in G3 G4 C5 G5; do get "Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_${n}_p.wav"; done
for n in C4_v2 G4_v2 D5_v2 A3_v2; do get "Strings/Violin Section/susVib/VlnEns_susVib_$n.wav"; done
echo fetched; ls | wc -l
