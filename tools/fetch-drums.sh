#!/bin/sh
# Fetch part of Virtuosity Drums (Versilian Studios and Karoryfer Samples, CC0) for measuring. Files that are already here are skipped.
cd "$(dirname "$0")/../refs/drums" || exit 1; B=https://raw.githubusercontent.com/sfzinstruments/virtuosity_drums/master/Samples
{ for m in oh kickmic snaremic room; do
    for v in 1 6 12 18 24 30 36; do echo $m/snare/${m}_snare_center_vl$v.flac; done
    for v in 1 2 3 4; do for s in snon snoff; do echo $m/kick/${m}_kick_${s}_vl${v}_rr1.flac; done; done
    for v in 1 5 10 16; do for t in ltom htom; do echo $m/$t/${m}_${t}_center_vl$v.flac; done; done; done
  for v in 1 2 3; do echo oh/crash/oh_crash_crash_vl${v}_rr1.flac; echo oh/ride/oh_ride_ride_vl${v}_rr1.flac; echo oh/ride/oh_ride_bell_vl${v}_rr1.flac; done
  for v in 1 2 3 4; do for h in closed half 34 open; do echo oh/hh/oh_hh_${h}_vl${v}_rr1.flac; done; done; } |
xargs -P 6 -I{} sh -c 'f=$(basename {}); [ -s $f ] || curl -sSfL -m 40 -o $f '$B'/{} 2>/dev/null || { rm -f $f; echo "none: $f"; }'
