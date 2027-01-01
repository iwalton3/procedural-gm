"""python3 -I experiments/consonants/wayfinder.py people=<folder of twincheck.py with LIST=map.json>[,<folder>] ours=<folder of aligned.py>     the map: the ways of the first three resonances into and out of every consonant, in front of and behind a front, a middle and a back vowel (map.json: the same words by all), by track3.py. Every value in half steps against the middle of that resonance over all vowels of that voice, so that a big and a small throat can be compared.
For every consonant, side ("a _ow": on, "ow_ and": co) and resonance: how far ours is from the middle of people (root of the mean square over the moments beside the consonant and the three vowels), the spread of single people (the same, person against the others), and gap = ours over spread. SHOW="P N": the ways themselves for these consonants. The ways are kept beside the clips (.trk.npy). CPUS=6"""
import sys, os, glob, json, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); from moment import load, SR; from track3 import ways
VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW AX".split()); LIST = {t[1]: t for t in json.load(open(HERE+"/map.json"))}; IN = np.arange(-70, 0, 10)+5; OUT = np.arange(0, 100, 10)+5; MID = np.array([.25, .5, .75])
def targets(name, half):
    t = LIST[name]; C = t[0].split(); c = C[1] if len(C) > 1 and half == "b" else C[0]; side = "co" if half == "b" and name != "yhh" else "on"; return c, side
def run(f):
    b = os.path.basename(f)[:-4].split("-")
    if len(b) != 3 or b[0] not in LIST: return None
    kind = b[1].rstrip("0123456789"); kind = "man" if kind.startswith("man") else "warm" if kind.startswith("warm") else "high"; J = json.load(open(f[:-4]+".json")); own = f[:-4]+".trk.npy"
    if os.path.exists(own) and os.path.getmtime(own) > os.path.getmtime(f): Z = np.load(own); T, F = Z[0], Z[1:4]
    else: T, F, A = ways(load(f), SR, kind); np.save(own, np.vstack([T, F, A]))
    L = 12*np.log2(F); inv = np.zeros(len(T), bool)
    for q in J:
        if q[1] in VOW and q[3]-q[2] > .05: inv |= (T > q[2]+.015) & (T < q[3]-.015)
    c, side = targets(b[0], b[2]); W = 5; o = []; words = [3, 6, 9] if b[0] != "dh" else ([2, 5, 8] if b[2] == "a" else [1, 3, 5]); at = lambda t: np.array([np.interp(t/1, T, L[j], left=np.nan, right=np.nan) if np.isfinite(L[j]).all() else np.interp(t, T[np.isfinite(L[j])], L[j][np.isfinite(L[j])]) for j in range(3)])
    for n, w in enumerate(words):
        P = [i for i, q in enumerate(J) if q[0] == w and q[1] == c]
        if not P: continue
        i = P[0] if side == "on" else P[-1]; q = J[i]; p, z = J[i-1] if i else None, J[i+1] if i+1 < len(J) else None
        if p is None or z is None or p[1] not in VOW or z[1] not in VOW or q[2]-p[3] > .02 or z[2]-q[3] > .02: continue
        big = z if side == "on" else p; m = np.nanmedian([at(big[2]+u*(big[3]-big[2])) for u in (.4, .5, .6)], 0); a = np.array([at(q[2]+t/1000) if q[2]+t/1000 > p[2]+.005 else [np.nan]*3 for t in IN]); r = np.array([at(q[3]+t/1000) if q[3]+t/1000 < z[3]-.005 else [np.nan]*3 for t in OUT]); i_ = np.array([at(q[2]+u*(q[3]-q[2])) for u in MID]); o.append((c, side, n, a, i_, r, m, p[3]-p[2], q[3]-q[2], z[3]-z[2]))
    return b[1], kind, L[:, inv], o
def gather(D):
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: R = [r for r in ex.map(run, [f for d in D.split(",") for f in sorted(glob.glob(d+"/*-[ab].wav"))], chunksize=6) if r]
    base = collections.defaultdict(list); [base[r[0]].append(r[2]) for r in R]; base = {w: np.nanmedian(np.concatenate(v, 1), 1) for w, v in base.items()}; X = collections.defaultdict(lambda: collections.defaultdict(list))
    for w, kind, _, o in R:
        for c, side, n, a, i, r, m, d0, d, d1 in o: X[c, side, n][w].append(np.concatenate([a, i, r, [m]])-base[w])
    return {k: {w: np.nanmedian(v, 0) for w, v in x.items()} for k, x in X.items()}, collections.defaultdict(list, {(c, side): [(d0, d, d1) for w, _, _, o in R for c_, s_, n, *_, d0, d, d1 in o if (c_, s_) == (c, side)] for c, side in {(k[0], k[1]) for k in X}})
if __name__ == "__main__":
    A = dict(a.split("=", 1) for a in sys.argv[1:]); (P, dp), (O, do) = gather(A["people"]), gather(A["ours"])
    use = [i for i in range(len(IN)) if IN[i] >= -45]+[len(IN)+3+i for i in range(len(OUT)) if OUT[i] <= 55]; rows = []
    for c, side in sorted({k[:2] for k in P}):
        r = [c, side]
        for j in (1, 2):
            g, s = [], []
            for n in range(3):
                if (c, side, n) not in P or (c, side, n) not in O or len(P[c, side, n]) < 5: continue
                W = list(P[c, side, n]); X = np.array([P[c, side, n][w][use, j] for w in W]); m = np.nanmean(X, 0); o = np.nanmean([v[use, j] for v in O[c, side, n].values()], 0); g.append((o-m)**2); s += [(X[i]-np.nanmean(np.delete(X, i, 0), 0))**2 for i in range(len(W))]
            a, b = (np.sqrt(np.nanmean(np.concatenate(v))) if v else np.nan for v in (g, s)); r += [a, b, a/b]
        rows.append(r+[np.median([d[1] for d in dp[c, side]])*1000, np.median([d[1] for d in do[c, side]])*1000 if do[c, side] else np.nan])
    print("half steps away from the middle of people, spread of single people, gap; ms long in people and ours\n       second resonance     third"); [print(f"{r[0]:3s}{r[1]}  {r[2]:4.1f} {r[3]:4.1f} {r[4]:5.2f}    {r[5]:4.1f} {r[6]:4.1f} {r[7]:5.2f}   {r[8]:4.0f} {r[9]:4.0f}") for r in sorted(rows, key=lambda r: -max(r[4], r[7]))]
    for c in os.environ.get("SHOW", "").split():
        for side in ("on", "co"):
            for n, v in enumerate(("front", "middle", "back")):
                if (c, side, n) not in P or (c, side, n) not in O: continue
                print(f"{c} {'before' if side == 'on' else 'behind'} a {v} vowel".ljust(28)+"  ".join(f"{t:+4d}" for t in IN)+"  | in it          | "+"  ".join(f"{t:+4d}" for t in OUT)+" | middle")
                for j in (0, 1, 2):
                    for name, X in (("people", P), ("ours", O)): m = np.nanmean(list(X[c, side, n].values()), 0)[:, j]; f = lambda v: "  ".join(f"{x:+4.1f}" for x in v); print(f"   {name:7s} resonance {j+1}      "+f(m[:len(IN)])+"  | "+f(m[len(IN):len(IN)+3])+" | "+f(m[len(IN)+3:-1])+f" | {m[-1]:+.1f}")
