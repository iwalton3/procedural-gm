#!/bin/sh
# Real short and long notes on violin, trumpet, clarinet, flute, oboe and horn, to measure against (measure.py). One file at a time, skips what is there. CC0, github.com/sgossner/VSCO-2-CE
cd "$(dirname "$0")/../../refs" && mkdir -p vsco-short && cd vsco-short || exit 1
get() { o=$(printf %s "${1##*/}" | tr '#' s); [ -s "$o" ] && return; p=$(printf %s "$1" | sed 's/ /%20/g;s/#/%23/g'); timeout 60 gh api -H "Accept: application/vnd.github.raw" "repos/sgossner/VSCO-2-CE/contents/$p" > "$o.part" && mv "$o.part" "$o" || { rm -f "$o.part"; echo "failed $o"; }; sleep .4; }
for n in G2 E3 C4 G4 E5 A5; do for v in v1 v2; do get "Strings/Solo Violin/spic/LLVln_spic_${n}_${v}_rr1.wav"; done; done
T="Brass/Trumpet"; for n in C3 F3 A#3 D4 A4; do for v in v1 v2 v3; do get "$T/stac/Sum_SHTrumpet_stac_${n}_${v}_rr1.wav"; done; done; for n in C3 G3 D4 A4; do for v in v1 v3; do get "$T/sus/Sum_SHTrumpet_sus_${n}_${v}_rr1.wav"; done; done; for n in C3 G3 D4; do for v in v1 v2; do get "$T/susvib/Sum_SHTrumpet_susvib_${n}_${v}_rr1.wav"; done; done
T="Woodwinds/Clarinet"; for n in D3 F3 A#3 D4 F4; do for v in v1 v3; do get "$T/stac/DCClar_stac_${n}_${v}_rr1_sum.wav"; done; done; for n in D3 A#3 D4; do for v in v1 v3; do get "$T/susLong/DCClar_susLong_${n}_${v}_rr1_sum.wav"; done; done
T="Woodwinds/Flute"; for n in A3 E4 A4 E5; do for v in v1 v3; do get "$T/stac/LDFlute_stac_${n}_${v}_rr1.wav"; done; done; for n in A3 E4 A4; do for v in v1 v3; do get "$T/susNV/LDFlute_susNV_${n}_${v}_1.wav"; done; done
T="Woodwinds/Oboe"; for n in A#3 D4 F4; do for v in v1 v3; do get "$T/Stacc/Oboe_Stacc_${n}_${v}_rr1_Main.wav"; done; done
T="Brass/F Horn"; for n in A2 C3 D4; do for v in v1 v3; do get "$T/stac/MOHorn_stac_${n}_${v}_rr1.wav"; done; done
echo fetched; ls | wc -l
