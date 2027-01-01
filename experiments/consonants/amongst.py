"""python3 -I experiments/consonants/amongst.py <folder of twincheck.py>[,<folder>] name=<folder of sing.mjs> ...   are our consonants as long as those of single people whose syllables have the same time (seconds from vowel to vowel, in steps of a quarter)? Percent between the 5th and 95th of a hundred of theirs, below, above; by class; only where people have ten such."""
import sys, os, glob, json, collections, numpy as np; HERE = os.path.dirname(os.path.abspath(__file__)); VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW AX".split()); KIND = {**{p: "P T K" for p in "PTK"}, **{p: "B D G" for p in "BDG"}, **{p: "S SH" for p in ("S", "SH")}, **{p: "F TH HH" for p in ("F", "TH", "HH")}, **{p: "M N NG" for p in ("M", "N", "NG")}, **{p: "L R W Y" for p in "LRWY"}, **{p: "V Z DH" for p in ("V", "Z", "DH")}}
def read(F):
    R = []
    for f in F:
        if f.endswith("kept.json"): continue
        L = json.load(open(f)); v = [i for i, q in enumerate(L) if q[1] in VOW]
        for a, b in zip(v, v[1:]):
            M = L[a+1:b]
            if not M or any(q[1] in ("SIL", ".") for q in M) or M[0][2]-L[a][3] > .02 or L[b][2]-M[-1][3] > .02: continue
            t = L[b][2]-L[a][2]; [R.append((q[1], min(3, len(M)), int(round(4*np.log2(max(t, .05)/.25))), q[3]-q[2])) for q in M]
    return R
P = collections.defaultdict(list); [P[r[:3]].append(r[3]) for r in read([f for d in sys.argv[1].split(",") for f in glob.glob(d+"/*.json")])]
for a in sys.argv[2:]:
    n, d = a.split("=", 1); C = collections.defaultdict(list); far = tot = 0
    for p, m, t, x in read(glob.glob(d+"/*.json")):
        y = P.get((p, m, t), []); tot += 1
        if len(y) < 10: far += 1; continue
        lo, hi = np.quantile(y, [.05, .95]); C[KIND.get(p, "CH JH")].append(-1 if x < lo-.004 else 1 if x > hi+.004 else 0)
    al = [v for L in C.values() for v in L]; s = lambda L: f"{100*np.mean(np.array(L) == 0):.0f}% ({100*np.mean(np.array(L) < 0):.0f} shorter, {100*np.mean(np.array(L) > 0):.0f} longer)"; print(f"{n}: all {s(al)} of {len(al)}, {far} more have too much or too little time to compare; "+"; ".join(f"{k} {s(L)}" for k, L in sorted(C.items())))
