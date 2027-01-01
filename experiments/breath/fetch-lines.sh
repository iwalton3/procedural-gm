#!/bin/sh
# Whole pieces for one player, to see how notes are joined (joints.py). Free recordings from Wikimedia Commons (public domain, CC0, CC BY and CC BY-SA), measured and never shipped. One at a time, skips what is there.
cd "$(dirname "$0")/../../refs" && mkdir -p solo-lines && cd solo-lines || exit 1
get() { [ -s "$2" ] && return; curl -sfL --max-time 90 -A "instrument-study/1.0" -o "$2" "https://commons.wikimedia.org/wiki/Special:FilePath/$1" || { rm -f "$2"; echo "failed $2"; }; sleep 5; }
get "Partita%20No.3%20J.S.Bach%20(Minuet%201).ogg" violin_minuet.ogg; get "Partita%20No.2%20J.S.Bach%20(corrente).ogg" violin_corrente.ogg; get "Bach%20Partita%202%20-%20Allemanda%20-%2018-04-2013.ogg" violin_allemanda.ogg
get "JOHN%20MICHEL%20CELLO-J%20S%20BACH%20CELLO%20SUITE%201%20in%20G%20Minuets.ogg" cello_minuets.ogg; get "JOHN%20MICHEL%20CELLO-J%20S%20BACH%20CELLO%20SUITE%201%20in%20G%20Allemande.ogg" cello_allemande.ogg
get "Tattoo.ogg" bugle_tattoo.ogg; get "Reveille%20on%20bugle.ogg" bugle_reveille.ogg; get "SickCall.ogg" bugle_sick.ogg; get "Taps%20on%20bugle.ogg" bugle_taps.ogg; get "CallToQuarters.ogg" bugle_quarters.ogg
get "Cool%20in%20Rhythmn%20basset%20clarinet%20solo%20improvisation%202008.ogg" clarinet_improvisation.ogg
ls | wc -l
