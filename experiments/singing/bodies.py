#!/usr/bin/env python3
"""How far the vowels of one real person disagree about the length of the throat: 45 men and 48 women saying h-vowel-d, from the published measurements of Hillenbrand et al. 1995 (numbers, not recordings).
gh api -H 'Accept: application/vnd.github.raw' repos/santiagobarreda/hillenbrand_et_al_1995/contents/h95_data.RDS > h95.rds; python3 -I experiments/singing/bodies.py h95.rds
Prints the tables behind REF in person.mjs and GROWS in src/plan.js, and the numbers that person.mjs calls "people"."""
import gzip, math, statistics as S, struct, sys
b = gzip.open(sys.argv[1]).read(); p = 2; refs = []
def i():
    global p; p += 4; return struct.unpack('>i', b[p - 4:p])[0]
def item():
    """The parts of R's file format that this file uses."""
    global p; f = i(); t = f & 255
    if t in (254, 253, 242): return None
    if t == 255: return refs[(f >> 8) - 1]
    if t == 1: refs.append(item()); return refs[-1]
    if t == 9:
        n = i()
        if n < 0: return None
        p += n; return b[p - n:p].decode('latin1')
    if t in (2, 6):
        if f & 512: item()
        k = item() if f & 1024 else None; head = item(); return [(k, head)] + (item() or [])
    if t == 238: return [item(), item(), item()]
    n = i()
    if t in (10, 13): v = [None if x == -2**31 else x for x in struct.unpack(f'>{n}i', b[p:p + 4 * n])]; p += 4 * n
    elif t == 14: v = list(struct.unpack(f'>{n}d', b[p:p + 8 * n])); p += 8 * n
    elif t in (16, 19): v = [item() for _ in range(n)]
    else: raise SystemExit(f'type {t}: this file is not the one this was written for')
    a = dict(item()) if f & 512 else {}; return {'v': v, **a} if a else v
version, _, _ = i(), i(), i()
if version == 3: n = i(); p += n
x = item(); C = {}
for name, c in zip(x['names'], x['v']):
    if isinstance(c, dict): c = [c['levels'][q - 1] if q else None for q in c['v']] if 'levels' in c else c['v']
    C[name] = c
V, FS = 'iy ih ei eh ae ah aw oa oo uw uh er'.split(), ('f1', 'f2', 'f3'); R = [{k: C[k][j] for k in ('f0', 'f1', 'f2', 'f3', 'type', 'speaker', 'vowel')} for j in range(len(C['f0']))]
gm = lambda L: math.exp(S.mean(map(math.log, L))); q = lambda L, u: sorted(L)[min(len(L) - 1, int(u * len(L)))]; T = {(t, f, v): gm([r[f] for r in R if r['type'] == t and r['vowel'] == v and r[f]]) for t in 'mw' for f in FS for v in V}
print('vowels      ', ' '.join(v.rjust(5) for v in V))
for f in FS:
    for t in 'mw': print({'m': 'men  ', 'w': 'women'}[t], f, 'Hz ', ' '.join(f'{T[t, f, v]:5.0f}' for v in V))
    print('women/men', f, ' ', ' '.join(f'{100 * (T["w", f, v] / T["m", f, v] - 1):4.0f}%' for v in V))
for t in 'mw':
    A = []
    for s in sorted({r['speaker'] for r in R if r['type'] == t}):
        own = {(r['vowel'], f): math.log(r[f] / T[t, f, r['vowel']]) for r in R if r['speaker'] == s for f in FS if r[f]}; size = S.mean(math.log(r[f] / T['m', f, r['vowel']]) for r in R if r['speaker'] == s for f in FS if r[f])
        A.append((100 * S.pstdev(own.values()), 100 * S.pstdev([S.mean(v for (_, g), v in own.items() if g == f) for f in FS]), math.exp(size)))
    print({'m': 'men', 'w': 'women'}[t], len(A), 'middle [tenth, ninetieth]:', *(f'{n} {q([a[j] for a in A], .5):.{d}f} [{q([a[j] for a in A], .1):.{d}f}, {q([a[j] for a in A], .9):.{d}f}]' + (f', all {min(a[2] for a in A):.2f} to {max(a[2] for a in A):.2f}' if j == 2 else ';') for j, (n, d) in enumerate((('disagreement of all resonances, %', 1), ('of the three among each other, %', 1), ('throat, times a man\'s', 2)))))
