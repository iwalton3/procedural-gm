"""python3 -I experiments/reader/shuts.py <archive> name=<folder of rims.mjs> ...   what is heard while the mouth is shut, inside a phrase: P T K and B D G behind a vowel and before one (or before L R W Y), from the moment when it shuts (steepest fall of 500 to 4000 Hz near the border) every 10 ms, until 8 ms before it opens again (steepest rise): dB against the mean vowel of the phrase, everything under 900 Hz and over it; people (READINGS=2400) and ours, by kind of voice. LIGHT=1: heavy and light vowel behind it apart"""
import os; [os.environ.setdefault(k, "1") for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS")]
import sys, json, glob, collections, numpy as np, concurrent.futures as cf; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import rims; from rims import track, VOW
AT = np.arange(0, 91, 10)
def rows(x, sr, S, kind):
    if sr != 24000: from scipy.signal import resample_poly; from math import gcd; g = gcd(24000, sr); x = resample_poly(x, 24000//g, sr//g)
    L = track(np.pad(x, (6000, 6000)), 24000); z = lambda t: int(round((t+.25)*1000)); P, out = [], []
    for s in S:
        if P and s[1]-P[-1][-1][2] < .08 and (len(s) < 5 or s[4] == P[-1][-1][4]): P[-1].append(s)
        else: P.append([s])
    for p in P:
        V = [s for s in p if s[0] in VOW and s[2]-s[1] > .035]
        if len(V) < 3: continue
        ref = np.mean([L[0][z(s[1]+.2*(s[2]-s[1])):z(s[2]-.2*(s[2]-s[1]))+1].mean() for s in V]); m = np.maximum(np.convolve(L[3], np.ones(6)/6, "same"), ref-45); d = m[12:]-m[:-12]
        for i in range(1, len(p)-1):
            s, l, r = p[i], p[i-1], p[i+1]
            if s[0] not in ("P", "T", "K", "B", "D", "G") or l[0] not in VOW or not (r[0] in VOW or r[0] in ("L", "R", "W", "Y")) or s[2]-s[1] < .045: continue
            a = z(s[1]-.04); shut = a+6+int(np.argmin(d[a:z(s[1]+.03)])); b = z(s[1]+.3*(s[2]-s[1])); o = b+6+int(np.argmax(d[b:z(s[2]+.02)]))
            if o-shut < 30: continue
            R = np.full((2, len(AT)), np.nan)
            for j, t in enumerate(AT):
                if shut+t < o-8: R[:, j] = L[1][shut+t]-ref, L[2][shut+t]-ref
            out.append(("PTK" if s[0] in "PTK" else "BDG", kind, r[3], o-shut, R))
    return out
rims.rows = rows
def readings(H, N, EX):
    Z = np.load(H+"/networks/data.npz"); nm = [str(s) for s in Z["sounds"]]; n = np.cumsum([0, *Z["n"]]); X, A, D = Z["X"], Z["a"], Z["d"]; at = collections.defaultdict(list); [at[int(Z["i"][c]), int(Z["kind"][c]), str(w)].append(c) for c, w in enumerate(Z["who"])]; jobs, had = [], 0
    for f in sorted(glob.glob(H+"/people/readers-12000/*.flac")):
        J = json.load(open(f[:-5]+".json")); w = [(c, [[nm[p], a, a+d, int(h)] for p, h, a, d in zip(X[k, 0], X[k, 1], A[k], D[k])]) for c, key in enumerate(zip(J["i"], J["kind"], J["who"])) if len(at[key]) == 1 for k in [slice(n[at[key][0]], n[at[key][0]+1])]]; jobs.append((f, w)); had += len(w)
        if had > N: break
    return [r for q in EX.map(rims.shard, jobs) for r in q]
if __name__ == "__main__":
    with cf.ProcessPoolExecutor(6) as EX:
        C = sys.argv[1]+"/../../../none"; R = {"people": readings(sys.argv[1], int(os.environ.get("READINGS", 2400)), EX)}
        for a in sys.argv[2:]: nme, d = a.split("=", 1); R[nme] = [r for q in EX.map(rims.ours, sorted(glob.glob(d+"/*.wav")), chunksize=4) for r in q]
    print("ms since the mouth is shut          "+" ".join("%4d" % t for t in AT))
    for g in ("BDG", "PTK"):
        for k in (0, 1, 2):
            for h in (1, 0) if os.environ.get("LIGHT") else (None,):
                for nme, L in R.items():
                    q = [r for r in L if r[0] == g and r[1] == k and (h is None or r[2] == h)]
                    if len(q) < 6: continue
                    M = np.array([r[4] for r in q])
                    for b in (0, 1): m = [np.nanmedian(M[:, b, j]) if (~np.isnan(M[:, b, j])).sum() > max(4, .25*len(q)) else np.nan for j in range(len(AT))]; print(f"{g} {('man', 'warm', 'high')[k]:5s}{'' if h is None else 'heavy ' if h else 'light '}{nme:7s}{len(q):5d} {('low ', 'high')[b]} {np.median([r[3] for r in q]):3.0f} ms | "+" ".join("    " if np.isnan(v) else "%4.0f" % v for v in m))
