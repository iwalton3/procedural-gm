"""python3 -I experiments/consonants/hissgap.py <people.json> <ours.json> [ours at the height of talk.json]   hissmap.py of made-up people and of ours beside each other: middles by sound and by what follows, then the gaps. FULL=1: the regions as well"""
import sys, json, os, collections, numpy as np
A, *O = [json.load(open(f)) for f in sys.argv[1:]]; O = O[-1]; KIND = {"man": "man", "warm": "warm", "high": "high"}; kd = lambda r: next((k for k in KIND if r["who"].startswith(k)), "?"); m = lambda Q, k, i=None: np.median([r[k] if i is None else r[k][i] for r in Q])
def row(Q): return f"{len(Q):4d}  {m(Q, 'long'):4.0f} ms | dB {m(Q, 'all', 0):4.0f} {m(Q, 'all', 1):4.0f} {m(Q, 'all', 2):4.0f} | kHz {' '.join('%3.1f' % m(Q, 'mid', i) for i in range(5))} | edge {m(Q, 'low'):5.0f} top {m(Q, 'peak'):5.0f} | hum {' '.join('%4.0f' % m(Q, 'hum', i) for i in range(5))} on {100*np.mean([r['share'] for r in Q]):3.0f} % turn {m(Q, 'turn'):.2f}"
for p in ("S", "SH", "F", "TH", "HH", "Z", "ZH", "V", "DH", "CH", "JH"):
    print(f"== {p}")
    for k in KIND:
        P, U = [[r for r in R if r["p"] == p and kd(r) == k] for R in (A, O)]
        if len(P) > 5: print(f" {k:5s} people {row(P)}")
        if len(U) > 2: print(f"       ours   {row(U)}")
    for n in ("front", "mid", "round", "W", "R", "L", "T", "P", "K", "M", "N", "end"):
        P, U = [[r for r in R if r["p"] == p and r["next"] == n] for R in (A, O)]
        # every kind counts alike, or more men in one row than in the next would be a difference
        def by(R): B = [[r for r in R if kd(r) == k] for k in KIND]; B = [b for b in B if len(b) > 2]; return None if not B else f"{sum(map(len, B)):4d} dB {np.mean([m(b, 'all', 1) for b in B]):4.0f} kHz {' '.join('%3.1f' % np.mean([m(b, 'mid', i) for b in B]) for i in range(5))} edge {np.mean([m(b, 'low') for b in B]):5.0f} top {np.mean([m(b, 'peak') for b in B]):5.0f} hum {' '.join('%4.0f' % np.mean([m(b, 'hum', i) for b in B]) for i in range(5))}"
        if by(P): print(f"   {n:5s} people {by(P)}"+(f"\n         ours   {by(U)}" if by(U) else ""))
    if os.environ.get("FULL"):
        for k in KIND:
            for name, R in (("people", A), ("ours", O)):
                Q = [r for r in R if r["p"] == p and kd(r) == k]
                if len(Q) > 3: [print(f"   {k} {name:6s} {w:6s}", " ".join("%4.0f" % x for x in np.median([r["S"][i] for r in Q], 0))) for i, w in enumerate(("first", "middle", "last"))]
