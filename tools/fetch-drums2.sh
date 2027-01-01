#!/bin/sh
# Fetch part of Big Rusty Drums (Karoryfer Samples, CC0) for measuring: a second kit beside tools/fetch-drums.sh, its overheads only. Files that are already here are skipped. Measured by tools/realdrums2.py.
# refs/ is not in git: give a folder to put it elsewhere
D=${1:-"$(dirname "$0")/../refs/drums2/rusty"}; mkdir -p "$D"; cd "$D" || exit 1; B=https://raw.githubusercontent.com/sfzinstruments/karoryfer.big-rusty-drums/main/Samples
{ for r in 1 2 3 4; do
    for v in 1 2 3 4 5 6 7 8; do echo hihat_14/tc/oh/ht_tc_vl${v}_rr$r; done
    for v in 1 2 3 4 5 6; do echo hihat_14/cl/oh/ht_cl_vl${v}_rr$r; echo hihat_14/open/oh/ht_open_vl${v}_rr$r; done
    for v in 1 2 3 4; do echo hihat_14/ho/oh/ht_ho_vl${v}_rr$r; echo ride_22/bl/oh/rd_bl_vl${v}_rr$r; echo ride_22/ed/oh/rd_ed_vl${v}_rr$r; done
    for v in 1 2 3 4 5; do echo crash_17/cr/oh/cr_vl${v}_rr$r; done; done
  for r in 1 2 3; do for v in 1 2 3 4 5 6 7 8 9 10; do echo ride_22/rd/oh/rd_vl${v}_rr$r; echo ride_sizzle_19/rd/oh/rds_vl${v}_rr$r; done; done; } |
xargs -P 6 -I{} sh -c 'f=$(basename {}).flac; [ -s $f ] || curl -sSfL -m 60 -o $f '$B'/{}.flac 2>/dev/null || { rm -f $f; echo "none: $f"; }'
