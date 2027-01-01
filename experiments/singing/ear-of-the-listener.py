"""python3 experiments/singing/ear-of-the-listener.py <usual.json> <away.json> <ear.json> [clap.json]   which numbers go along with the picks from the blind pages? 16 pairs in which the voice was alone and one clip was clearly preferred. For every number: in how many pairs the preferred clip lies NEARER to women who sing (sign test, by chance 8 +- 2), and whether more or less of it was preferred. With some 60 numbers and 16 pairs a few are 13 or more by luck: read it as a list of suspects, not as proof."""
import json, sys, re, collections, math, pathlib
P = """one-word/chorus b a|one-word/verse b a|one-word/ladies a b|way/way1 a c|way/way1 a b|way/joined b a|way/lost a b|open/moon c a|open/moon c b|open/es a b|one-thing/vowels b a|one-thing/step a b|one-thing/folds b a|found/mirror2 b a|found/mirror2 b c|found/sack b a""".split('|')
V = collections.defaultdict(dict); Z = collections.defaultdict(dict)   # value, and distance from people in spreads
def lines(f): return [json.loads(l) for l in open(f) if l.startswith('{')]
for x in lines(sys.argv[1]):
    w = x.get('women') or {'off': {}}; [Z[x['voice']].__setitem__('usual: '+k, abs(v)) or V[x['voice']].__setitem__('usual: '+k, v) for k, v in w['off'].items() if v is not None]
    if w.get('distance'): Z[x['voice']]['usual: DISTANCE'] = w['distance']; V[x['voice']]['usual: DISTANCE'] = w['distance']
    if x.get('side') is not None: V[x['voice']]['usual: side of women'] = x['side']; Z[x['voice']]['usual: side of women'] = -x['side']
for x in lines(sys.argv[2]):
    off = x.get('off', {})
    for k, v in x['values'].items():
        V[x['voice']]['away: '+k] = v; o = off.get(k); o = o if isinstance(o, list) else list(o.values()) if isinstance(o, dict) else [o]; o = [abs(q) for q in o if isinstance(q, (int, float))]
        if o: Z[x['voice']]['away: '+k] = min(o)
for x in lines(sys.argv[3]):
    for k, v in x['numbers'].items():
        if isinstance(v, (int, float)): V[x['voice']]['ear: '+k] = v
    for k, v in (x.get('outside') or {}).items():
        if isinstance(v, (int, float)): Z[x['voice']]['ear: '+k] = abs(v)
    m = x.get('middle distance', x.get('distance'))
    if isinstance(m, (int, float)): Z[x['voice']]['ear: DISTANCE'] = m; V[x['voice']]['ear: DISTANCE'] = m
rows = []
for k in sorted({k for d in V.values() for k in d}):
    near = far = more = less = 0
    for p in P:
        g, a, b = p.split(); a, b = (g.replace('/', '--')+'-'+q for q in (a, b))
        if k in Z[a] and k in Z[b] and abs(Z[a][k]-Z[b][k]) > 1e-3: near += Z[a][k] < Z[b][k]; far += Z[a][k] > Z[b][k]
        if k in V[a] and k in V[b] and abs(V[a][k]-V[b][k]) > 1e-6: more += V[a][k] > V[b][k]; less += V[a][k] < V[b][k]
    n = more+less
    if n >= 10: rows.append((max(more, less)/n, k, near, far, more, less))
rows.sort(reverse=True); print(''.ljust(66)+'nearer to people / farther    more / less of it preferred')
for r, k, near, far, more, less in rows: print(k[:64].ljust(66)+(f'{near:6d} / {far}' if near+far else '     -').ljust(28)+f'{more:4d} / {less}' + ('   *' if max(more, less) >= 12 else ''))
