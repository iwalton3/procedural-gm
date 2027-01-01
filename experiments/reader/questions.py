"""ARCHIVE=<refs/archive-2026-12/networks> python3 -I experiments/reader/questions.py [out.json]   the shape of a question, vowel by vowel: who/what/where questions and yes/no questions of the texts the small network learned from, read by made-up people and by the network; with out.json the same texts for questions.mjs (our ways of raising a question). One question a text, 4 to 12 vowels, the last heavy word has stress of its own. Half steps against the mean of the question: first = the question word (who, is), then the heavy words between, before = the vowel in front of the last heavy one, last = its beginning, middle, end, end = the end of the last vowel. Apart: readings that end higher than the middle of the last heavy vowel by over 1, and the others. One minute, OMP_NUM_THREADS=1"""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np, lab
AUX = "is are was were do does did can could would will have has had shall should may might must am".split(); NAMES = ["first", "before", "last a", "last b", "last c", "end", "top of all", "lowest before last"]
def places(P):
    out = {"who": [], "yes/no": []}
    for i in P.by:
        W = P.PH[i]; ends = [k for k, w in enumerate(W) if w["e"]]; qs = [(a, k) for a, k in enumerate(ends) if W[k]["e"] == "?"]
        if len(qs) != 1: continue
        a, k = qs[0]; b = ends[a-1]+1 if a else 0; w = [x["t"] for x in W[b:k+1]]
        if "or" in w or W[k]["s"] or k-b < 2: continue
        if W[k].get("w"): out["who"].append((i, b, k))
        elif w[0] in AUX: out["yes/no"].append((i, b, k))
    return out
def shape(t, y, b, k):
    """y [sound, 6] -> numbers of NAMES"""
    v = [i for i in t.v if b <= t.w[i] <= k]; h = t.heavy(k); q = v.index(h)
    if not 4 <= len(v) <= 12 or q < 2: return None
    m = y[v, 2].mean(); return np.r_[y[v[0], 2], y[v[q-1], 2], y[h, 1:4], y[v[-1], 3], y[v, 1:4].max(), y[v[1:q], 2].min()]-m
def table(name, S):
    S = np.array(S); up = S[:, 5]-S[:, 3] > 1
    for n, x in (("go up", S[up]), ("fall", S[~up])): print(f"{name:18} {n:6} {100*len(x)/len(S):3.0f} %", *(f"{v:6.1f}" for v in x.mean(0)) if len(x) else "", f"   first to last, half steps down {np.mean(x[:, 0]-x[:, 2]):5.1f}" if len(x) else "")
if __name__ == "__main__":
    P = lab.People(); C = places(P); r = np.random.default_rng(3); print(" "*31, *(f"{n[:6]:>6}" for n in NAMES)); keep = {}
    for kind, L in C.items():
        r.shuffle(L); L = [tuple(map(int, x)) for x in L][:220]; T = [P.text(i) for i, _, _ in L]; Y, _ = lab.read(T, seeds=6); A, B = [], []; keep[kind] = []
        for (i, b, k), t, y in zip(L, T, Y):
            a = [s for g, q in P.of(i) if (s := shape(t, q, b, k)) is not None]
            if not a: continue
            A += a; B += [shape(t, y[g, s], b, k) for g in sorted({g for g, _ in P.of(i)}) for s in range(6)]; keep[kind].append([P.T[i], b, k])
        print(kind, len(keep[kind]), "texts"); table("people", A); table("network", B)
    if len(sys.argv) > 1: json.dump(keep, open(sys.argv[1], "w"))
