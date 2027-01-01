"""OMP_NUM_THREADS=1 python3 -I experiments/hisses/moved.py <donors, out of donors.py> <rule.pkl> [clips, 6000]   how much of the movement inside single hisses a rule says, by a rule that never heard the voice: dB rms of a hiss (190 Hz, 12 ms, level of every moment taken off) around its own mean, and what is left when the movement of the rule is taken off (its own mean aside); in brackets the share of what can be said, noise of the measure aside (2.2 dB, dice.py). Edge: the first and last 40 ms; middle: the rest"""
import sys, os, json, pickle, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np; from again import F, UP, HOP, N, SR; from rule import paint, SND
G, RP, *K = sys.argv[1:]; J = json.load(open(G+".json")); D = np.load(G+".npy", mmap_mode="r"); R = pickle.load(open(RP, "rb")); HOW = "rulesame rule rulelevelsame rulelevel rulefew".split(); r = np.random.default_rng(2); pick = r.permutation(len(J))[:int(K[0]) if K else 6000]; b = np.arange(12, 120, 3); O = collections.defaultdict(lambda: collections.defaultdict(list)); NOISE = 2.2**2
for j in pick:
    d = J[j]
    if d["who"] not in R["half"] or d["secs"] < .06: continue
    X = D[d["at"]:d["at"]+d["n"]].astype(float); n = len(X); t = (np.arange(n)*HOP+N/2)/24-8; ta, tb = t, d["secs"]*1000-t; P = 10**(X/10); env = P[:, UP].sum(1); u = np.linspace(0, 1, n); mid = (u > .2) & (u < .8); L = 10*np.log10(env/env[mid].mean()+1e-9); use = L > -20
    if use.sum() < 8: continue
    Y = X[:, b]-X[:, b].mean(1, keepdims=True); w = use & (np.minimum(ta, tb) < 40), use & (np.minimum(ta, tb) >= 40); c = Y-Y[use].mean(0); q = O[d["p"]]
    for e, m in zip(("edge", "middle"), w):
        if m.any(): q["none", e].append(((c[m]**2).mean(), m.sum()))
    for h in HOW:
        z = paint(R["rules"][R["half"][d["who"]]], d["p"], d["prev"], d["next"], R["size"].get(d["who"], 0), ta, tb, h, L)[:, b]; z = z-z.mean(1, keepdims=True); c2 = c-(z-z[use].mean(0))
        for e, m in zip(("edge", "middle"), w):
            if m.any(): q[h, e].append(((c2[m]**2).mean(), m.sum()))
mean = lambda v: np.average([a for a, _ in v], weights=[k for _, k in v])
for e in ("edge", "middle"):
    print(e)
    for p in SND: q = O[p]; v0 = mean(q["none", e]); print(f"  {p:3s} moves {v0**.5:.1f} dB | left after "+"  ".join(f"{h} {mean(q[h, e])**.5:.1f} ({100*(v0-mean(q[h, e]))/(v0-NOISE):.0f})" for h in HOW))
