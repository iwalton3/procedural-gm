#!/usr/bin/env python3
"""How gliding vowels move in 45 men and 48 women, from the same published numbers as bodies.py, which says how to get h95.rds. python3 -I experiments/singing/glide.py h95.rds. Behind ENDS in src/plan.js."""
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

gm = lambda L: round(math.exp(S.mean(map(math.log, L)))) if L else None
print('vowel, who, n: resonance 1 and 2 at 10, 30, 50, 60, 70, 80 percent of the vowel')
for v in ('ei', 'oa', 'iy', 'ih', 'eh', 'uw'):
    for t in ('m', 'w'):
        J = [j for j in range(len(C['f0'])) if C['type'][j] == t and C['vowel'][j] == v]; g = lambda f: [gm([C[f'{f}_{k}'][j] for j in J if C[f'{f}_{k}'][j]]) for k in (1, 3, 5, 6, 7, 8)]; print(v, t, len(J), 'F1', g('f1'), 'F2', g('f2'), 'F3', g('f3'))
