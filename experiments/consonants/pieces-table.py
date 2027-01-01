"""python3 -I experiments/consonants/pieces-table.py <counts.json: {"on T": per 1,000 consonants, ..}> <pieces.json> ...   the tables of pieces.py: by pair, by consonant (every pair counts for both of its consonants), and by consonant and piece the gap between people and ours, times how often it occurs in our songs"""
import sys, json, collections, numpy as np
N, *F = [json.load(open(f)) for f in sys.argv[1:]]; R = {}; [R.update(f) for f in F]; WAYS = [w for w in R if w != 'people']; PIECES = ['before', 'closure', 'burst', '0-20', '20-40', '40-80', 'rest']; mean = lambda Q: np.mean([(np.array(r['left'])+r['right'])/2 for r in Q], 0); e = lambda Q: np.std([r['a']+r['b'] for r in Q], ddof=1)/len(Q)**.5
# every pair counts alike, however many voices of it could be cut
def of(Q): G = collections.defaultdict(list); [G[r['id']].append(r) for r in Q]; return np.mean([mean(g) for g in G.values()], 0) if G else np.full(7, np.nan)
print('nats that every piece brings; whole'); show = lambda n, Q: print(f"   {n:7s}{len(Q):4d} "+' '.join(f'{x:+6.1f}' for x in of(Q))+f"   {of(Q).sum():+6.1f} ± {e(Q):.1f}   right {100*np.mean([[r['a'] > 0, r['b'] > 0] for r in Q]):.0f} %") if len(Q) > 2 else None
print('                '+' '.join(f'{p:>6s}' for p in PIECES))
for side in ('on', 'co'): print('ALL', side); [show(w, [r for r in R[w] if r['what'].startswith(side)]) for w in R]
for what in sorted({r['what'] for r in R['people']}): print(what); [show(w, [r for r in R[w] if r['what'] == what]) for w in R]
O = []; ref = WAYS[0]
for k in sorted({f"{r['what'].split()[0]} {p}" for r in R['people'] for p in r['what'].split()[1:3]}):
    s, p = k.split(); S = {w: of([r for r in R[w] if r['what'].startswith(s) and p in r['what'].split()[1:3]]) for w in R}; g = S['people']-S[ref]; O.append((N.get(k, 0)*g.sum(), k, S, g))
print(f'\nby consonant: whole nats, gap = people minus {ref}, times how often (per 1,000 consonants)')
for x, k, S, g in sorted(O, key=lambda q: -q[0]): print(f"{k:6s} {N.get(k, 0):5.1f}  people {S['people'].sum():5.1f}  "+'  '.join(f"{w} {S[w].sum():5.1f}" for w in WAYS)+f"  gap {g.sum():+5.1f}  x often {x:6.0f} | gap by piece "+' '.join(f'{q}{y:+.1f}' for q, y in zip(PIECES, g) if abs(y) > .7))
print('\nby consonant and piece'); L = sorted(((N.get(k, 0)*y, k, q, S['people'][j], *[S[w][j] for w in WAYS]) for x, k, S, g in O for j, (q, y) in enumerate(zip(PIECES, g))), reverse=True)
for x, k, q, a, *b in L[:24]: print(f"{k:6s} {q:8s} people {a:+5.1f}  "+'  '.join(f'{w} {y:+5.1f}' for w, y in zip(WAYS, b))+f"   times often {x:6.0f}")
