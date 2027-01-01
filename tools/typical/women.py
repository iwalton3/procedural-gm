"""python3 -I tools/typical/women.py [sort|full|loud|add]: what separates women from men on the same note, and where our voices lie among both. Pooled over singers, one vote each, nothing for fewer than five; needs same.py, throat.py and traits.py.
How it compares: every woman with every man, only on notes (three semitones wide) that both have sung at least three times. AUC = how often the woman has more of it: .5 never mind who sings, 1 always the woman, 0 always the man."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from same import *; import pickle, warnings; warnings.filterwarnings("ignore")
STEP = 3; LOW = 43; NOTE = lambda b: LOW+STEP*b; SHARED = range(2, 10)          # C#3 up to B4 in steps of three semitones: bands 52-54 ... 
D = pickle.load(open(HERE/"traits.pkl", "rb")); L = json.loads((HERE/"lengths.json").read_text()); NAMES = json.loads((HERE/"names.json").read_text()); OUR = ("bright", "warm", "man"); GROUPS = ("raw", "known", "trained")
def sex(k):
    """(group, sex). known: the collection says so, or the artist is known by name. raw: amateurs and students without a word about their sex; the lowest tenth of what they sing decides, nothing about their throat: under D3 a man, over E3 a woman, between nobody"""
    c, w = k
    if c == "ravdess": return "actors", "men" if int(w) % 2 else "women"
    if c == "vocalset": return "trained", "women" if w[0] == "f" else "men"
    if c in ("covox", "lm-ssd"): return "known", "women"
    if c == "musdb-cc": return "known", NAMES.get(f"{c}/{w}")
    if c in ("n20em", "vocadito"): p = np.percentile([n["key"] for n in D[k]], 10); return "raw", "men" if p < 50 else "women" if p > 52 else None
    return (c, c) if c.split(":")[-1] in OUR else (c, None)
WHO = {k: sex(k) for k in D}; KEYS = [q for q in dict.fromkeys(q for g in D.values() for n in g for q in n) if q not in ("key", "lev", "take", "k")]
def wide(k):
    """numbers that only a whole singer has"""
    g = D[k]; x = np.array([n["key"]/12 for n in g]); r = {}; v = L.get("/".join(k))
    if v: r["length of the throat (times shorter)"] = v[0]
    if len(g) >= 12 and x.std() > .15:
        for nm, q in (("louder per octave", "lev"), ("1 over 2, more per octave", "partial 2 - 1"), ("brighter per octave", "1 over treble"), ("noisier per octave, 2-4 kHz", "voice over noise 2-4 kHz")):
            y = np.array([n.get(q, np.nan) for n in g]); o = np.isfinite(y)
            if o.sum() >= 12: b = np.polyfit(x[o], y[o], 1)[0]; r[nm] = -b if q in ("partial 2 - 1", "1 over treble", "voice over noise 2-4 kHz") else b
        y = [n["lev"] for n in g]; r["loudness, spread of notes"] = float(np.subtract(*np.percentile(y, [90, 10])))
    return r
WIDE = {k: wide(k) for k in D}; KEYS_W = ["length of the throat (times shorter)", "louder per octave", "1 over 2, more per octave", "brighter per octave", "noisier per octave, 2-4 kHz", "loudness, spread of notes"]
def bands(k, q, lo=-99, hi=99, least=3):
    """{band: middle of a singer's notes there}"""
    B = {}
    for n in D[k]:
        v = n.get(q, np.nan)
        if v == v and lo <= n["lev"] < hi: B.setdefault(int((n["key"]+.5-LOW)//STEP), []).append(v)
    return {b: float(np.mean(v) if q == "vibrato share" else np.median(v)) for b, v in B.items() if len(v) >= least}
def everyones(q, W, **o): return {k: ({0: WIDE[k][q]} if q in WIDE[k] else {}) if q in KEYS_W else bands(k, q, **o) for k in W}
def pairs(A, B, own=None):
    """matrix of differences, woman minus man, on the notes both have; nan where they share none. own: the collections of both, to compare only within one, where microphones and rooms are the same"""
    M = np.full((len(A), len(B)), np.nan)
    for i, a in enumerate(A):
        for j, b in enumerate(B):
            c = a.keys() & b.keys()
            if c and (own is None or own[0][i] == own[1][j]): M[i, j] = np.mean([a[x]-b[x] for x in c])
    return M
def auc(M):
    o = np.isfinite(M); return float(((M > 0)[o].sum()+.5*(M == 0)[o].sum())/o.sum()) if o.any() else np.nan
def spread(M, n=400, seed=1):
    r = np.random.default_rng(seed); v = [auc(M[r.integers(0, len(M), len(M))][:, r.integers(0, M.shape[1], M.shape[1])]) for _ in range(n)]; return np.nanpercentile(v, [5, 95])
def flat(W, M):
    """one number a singer, freed of the note: what the bands say of it, against the mean of women and men in the same band"""
    P = {}
    for S in (W, M):
        for v in S.values(): [P.setdefault(b, ([], []))[0 if S is W else 1].append(x) for b, x in v.items()]
    mid = {b: (np.median(w)+np.median(m))/2 for b, (w, m) in P.items() if len(w) >= 3 and len(m) >= 3}
    if not mid: return None, None, None
    n = {b: min(len(P[b][0]), len(P[b][1])) for b in mid}; c = sum(mid[b]*n[b] for b in mid)/sum(n.values()); f = lambda S: {k: np.mean([v[b]-mid[b] for b in v if b in mid])+c for k, v in S.items() if any(b in mid for b in v)}; return f(W), f(M), (lambda S: f(S))
def rate(q, group, **o):
    W, M = ([k for k, (g, s) in WHO.items() if g == group and s == x] for x in ("women", "men")); A, B = everyones(q, W, **o), everyones(q, M, **o)
    if group == "actors": A, B = ({k: {0: np.mean(list(v.values()))} for k, v in S.items() if v} for S in (A, B))         # an octave apart: only good for what does not follow the note
    A, B = ({k: v for k, v in S.items() if v} for S in (A, B)); Z = pairs(list(A.values()), list(B.values()), ([k[0] for k in A], [k[0] for k in B]) if group == "raw" else None); i = np.isfinite(Z).any(1), np.isfinite(Z).any(0)
    if min(i[0].sum(), i[1].sum()) < 5: return None
    Z = Z[i[0]][:, i[1]]; w, m, f = flat(A, B); return dict(q=q, auc=auc(Z), ci=spread(Z), nw=int(i[0].sum()), nm=int(i[1].sum()), w=w, m=m, f=f, A=A, B=B)
def shares(q, r, kind, **o):
    """how many of the real women, and of the real men, have less of it than one of ours on the same notes: percent, the middle of our singers"""
    O = everyones(q, [k for k in D if k[0] == kind], **o); O = {k: v for k, v in O.items() if v}
    if len(O) < 5: return None
    pct = lambda S: float(np.nanmedian([100*auc(np.array([[np.mean([v[b]-s[b] for b in v.keys() & s.keys()]) if v.keys() & s.keys() else np.nan for s in S.values()]])) for v in O.values()])); f = r["f"](O); return dict(val=float(np.median(list(f.values()))) if f else np.nan, w=pct(r["A"]), m=pct(r["B"]), n=len(O))
q3 = lambda v, d: "%.*f [%.*f, %.*f]" % sum(((d, x) for x in np.percentile(list(v.values()), [50, 25, 75])), ())
digits = lambda v: 0 if abs(np.median(list(v.values()))) > 60 else 2 if abs(np.median(list(v.values()))) < 3 and np.std(list(v.values())) < .6 else 1
def table(keys, **o):
    rows = []
    for q in keys:
        R = {g: rate(q, g, **o) for g in GROUPS}; a = rate(q, "actors", **o)
        if not any(R.values()): continue
        O = {g: {k: shares(q, R[g], k, **o) for k in OUR} for g in R if R[g]}; [r.pop("f") for r in (*R.values(), a) if r]; rows.append((q, R, a, O))
    return rows
def show(rows):
    """one line a number: for each group women | men | AUC [90%] women+men; actors; ours; then how many percent of the real women and of the real men have less of it than ours"""
    print("number | "+" | ".join(f"{g}: women | men | AUC [90%] n" for g in GROUPS)+" | actors AUC | bright, warm, man | bright: % of women, men below, "+"; ".join(GROUPS)+" | warm")
    for q, R, a, O in rows:
        c = [q.ljust(38)]
        for g in GROUPS: r = R[g]; c.append(f"{q3(r['w'], digits(r['w']))} | {q3(r['m'], digits(r['w']))} | {r['auc']:.2f} [{r['ci'][0]:.2f}, {r['ci'][1]:.2f}] {r['nw']}+{r['nm']}" if r and r["w"] else "- | - | -")
        c.append(f"{a['auc']:.2f}" if a else "-"); g0 = next(g for g in GROUPS if R[g]); o = O[g0]; d = digits(R[g0]["w"]) if R[g0]["w"] else 1; c.append(", ".join(f"{o[k]['val']:.{d}f}" if o[k] else "-" for k in OUR))
        for k in ("bright", "warm"): c.append("; ".join(f"{O[g][k]['w']:.0f}, {O[g][k]['m']:.0f}" if O.get(g) and O[g][k] else "-" for g in GROUPS))
        print(" | ".join(c))
def more(q, group, n=1000):
    """does a number still say something once the note and the length of the throat are known? Singers left out one at a time, and dice: the same number dealt out anew among singers of the same collection, after what the throat explains of it is taken off"""
    from sklearn.linear_model import LogisticRegression as LR
    r = rate(q, group)
    if not r or not r["w"]: return None
    X = [(k, x, y) for S, y in ((r["w"], 1), (r["m"], 0)) for k, x in S.items() if "/".join(k) in L and np.isfinite(x)]; y = np.array([a[2] for a in X]); c = np.array([a[0][0] if group == "raw" else "" for a in X]); z = np.array([a[1] for a in X], float); l = np.log([L["/".join(a[0])][0] for a in X])
    if min(y.sum(), (1-y).sum()) < 5: return None
    for u in (z, l):
        for g in set(c): u[c == g] -= np.median(u[c == g])
        u /= u.std()+1e-12; np.clip(u, -3, 3, out=u)
    own = z-np.polyval(np.polyfit(l, z, 1), l); loo = lambda F: np.array([LR(C=1.).fit(np.delete(F, i, 0), np.delete(y, i)).predict_proba(F[i:i+1])[0, 1] for i in range(len(y))]); a = lambda s: float(((s[y == 1][:, None] > s[y == 0])+.5*(s[y == 1][:, None] == s[y == 0])).mean()); bits = lambda s: float(-np.log2(np.where(y == 1, s, 1-s).clip(1e-4, 1)).mean())
    s0, s1, s2 = loo(l[:, None]), loo(np.c_[l, z]), loo(z[:, None]); g = np.random.default_rng(5); fit = lambda F: bits(LR(C=1.).fit(F, y).predict_proba(F)[:, 1]); real = fit(np.c_[l, own]); hit = 0
    for _ in range(n):
        o = own.copy()
        for u in set(c): o[c == u] = g.permutation(o[c == u])
        hit += fit(np.c_[l, o]) <= real
    return dict(q=q, n=len(y), base=a(s0), both=a(s1), alone=a(s2), saves=bits(s0)-bits(s1), p=(hit+1)/(n+1))
def _more(a): return more(*a)
if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else "full"; import collections; print(dict(collections.Counter(WHO[k] for k in D)))
    with cf.ProcessPoolExecutor(10) as ex: rows = [r for x in ex.map(table, [[q] for q in KEYS_W+KEYS]) for r in x]
    if what == "sort": rows.sort(key=lambda r: -abs(np.mean([x["auc"] for x in r[1].values() if x])-.5))
    if what == "loud": print("only notes within 3 dB of what each singer usually does"); show([r for q in [r[0] for r in rows] for r in table([q], lo=-3, hi=3)]); sys.exit()
    if what == "add":
        for g in GROUPS:
            with cf.ProcessPoolExecutor(10) as ex: A = [a for a in ex.map(_more, [(q, g) for q in KEYS_W[1:]+KEYS]) if a]
            A.sort(key=lambda a: a["p"]); m = len(A); ok = [i for i, a in enumerate(A) if a["p"] <= .1*(i+1)/m]; print(f"\n{g}: {m} numbers tried beside the length of the throat (which alone gives AUC {np.median([a['base'] for a in A]):.2f}), singers left out one at a time; with one false one in ten allowed, {max(ok)+1 if ok else 0} of them add something")
            for a in A[:40]: print(f"  {a['q']:38s} n {a['n']}  alone {a['alone']:.2f}  with the throat {a['base']:.2f} -> {a['both']:.2f}  saves {a['saves']:+.3f} bits a singer  p {a['p']:.3f}")
        sys.exit()
    show(rows)
