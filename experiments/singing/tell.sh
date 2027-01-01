#!/bin/bash
# experiments/singing/tell.sh <folder> name='{"as":{...},"says":{...},"habits":{...}}' ...   the 16 bright women of the radio with something changed, scored on what gives a computed voice away (tools/typical/away.py), all beside each other. An empty {} is the radio as it is
cd "$(dirname "$0")/../.."; D=$1; shift; mkdir -p "$D"; export ONLY=${ONLY:-bright}
for a in "$@"; do n=${a%%=*}; j=${a#*=}; rm -rf "$D/$n"; mkdir -p "$D/$n"; for p in 0 1 2 3; do echo "$n"$'\t'"$p"$'\t'"$j"; done; done | xargs -d '\n' -P ${PROCS:-14} -I{} bash -c 'IFS=$'"'"'\t'"'"' read -r n p j <<< "$1"; node tools/typical/ours-now.mjs "'"$D"'/$n" 4 $p "$j" > /dev/null' _ {}
for a in "$@"; do n=${a%%=*}; python3 -I tools/typical/away.py "$D/$n" --json > "$D/$n.json" 2> "$D/$n.err" & done; wait
python3 - "$D" "${@%%=*}" <<'P'
import json, sys, numpy as np
D, N = sys.argv[1], sys.argv[2:]; R = {n: [json.loads(l) for l in open(f'{D}/{n}.json') if l.startswith('{')] for n in N}
if not R[N[0]]: print(open(f'{D}/{N[0]}.err').read()[-600:]); sys.exit(1)
if '-k' in N: print(json.dumps(R[N[0]][0])[:1500])
def flat(x, p=''):
    o = {}
    for k, v in x.items():
        if isinstance(v, dict): o.update(flat(v, p+k+' / '))
        elif isinstance(v, (int, float)): o[p+k] = v
    return o
WANT = {'voice over noise 1-2': '22 / 36', 'noise 5-7.5': '-15 / -10', 'colour, start': '5.0 / 4.0', 'pitch stands': '.28 / .37', 'within 3 dB': '.34 / .23', 'loud third': '5.7 / 5.9', 'note to note: 2.5-5': '.82', 'note to note: 5-8': '.73', '2.5-5 over 1-2.5': '-10 / -8', '2.5-5 kHz of all': '-25 / -17', 'before T K P': '27', 'by ear: it stops': '25 / 31', 'loudness lost': '5.5 / 8.3', 'pitch moves': '71 / 51', 'treble trembles': '.88 / .76', 'neighbours': '.19 / .29', '6-20 Hz': '.37 / .40', '1-2.5 kHz in M': '-15', '3rd partial, G#3': '10 / 11', '3rd partial, C4': '11', '3rd partial, E4': '11', '3rd partial, G#4': '16'}
F = {n: [flat(v) for v in R[n]] for n in N}; K = [k for k in F[N[0]][0] if any(w in k for w in WANT)]; print(''.ljust(58)+'people / CoVox'.rjust(14)+''.join(n[:8].rjust(9) for n in N))
for k in K:
    m = [np.median([f[k] for f in F[n] if k in f] or [np.nan]) for n in N]; print(k.replace('values / ', '')[:57].ljust(58)+next(v for w, v in WANT.items() if w in k).rjust(14)+''.join(f'{x:9.2f}' for x in m))
P
