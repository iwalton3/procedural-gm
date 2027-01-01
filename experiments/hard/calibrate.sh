#!/bin/bash
# experiments/hard/calibrate.sh [kind ...]   measures the levels of every kind of hardstyle song and writes them into radio/v2/hard.js, then says which trim they would like
cd "$(dirname "$0")/../.." || exit 1; O=$(mktemp -d); K=${*:-offbeat anthem raw happy hammer}
for k in $K; do THREADS=${JOBS:-6} node experiments/hard/levels.mjs "$k" ${SONGS:-18} > "$O/$k" 2> "$O/$k.log" || { cat "$O/$k.log"; exit 1; }; python3 - "$k" "$O/$k" <<'P'
import re, sys, pathlib
f = pathlib.Path('radio/v2/hard.js'); t = f.read_text(); k, d = sys.argv[1], eval(open(sys.argv[2]).read())
for x in d:   # an answer of a few short notes measures soft and would be raised over the tune
    if x.startswith('answer/') and x not in ('answer/scream', 'answer/hoover'): d[x] = min(d[x], d.get('tune/' + x[7:], 5) - 2)
new = '{ ' + ', '.join(f"'{a}': {round(b, 1):g}" for a, b in d.items()) + ' }'; u, n = re.subn(r'(const LEVELS = \{(?:.|\n)*?\b' + k + r': )\{[^}]*\}', lambda m: m.group(1) + new, t, count=1); assert n == 1; f.write_text(u); print('ok', k)
P
done
