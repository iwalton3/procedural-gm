"""python3 -I experiments/reader/bows.py <archive> name=<folder of rims.mjs> ...   does every vowel fade in and out? Level (80 Hz to 11 kHz, windows of 10 ms) 5, 15, 25, 40 ms behind its beginning, in its middle, and 40, 25, 15, 5 ms before its end, dB against its own loudest 20 ms; vowels of 80 to 220 ms, the first of a phrase, those inside, the last one; people (1,200 readings) and ours, by kind of voice. Borders as the aligner and the plan have them. And how loud the closed mouth is inside a phrase: the softest 10 ms of P T K and of B D G between two vowels, against the mean vowel"""
import os; [os.environ.setdefault(k, "1") for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS")]
import sys, json, glob, collections, subprocess, numpy as np, concurrent.futures as cf; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import rims; from rims import track, VOW; from scipy.io import wavfile
def rows(x, sr, S, kind):
    if sr != 24000: from scipy.signal import resample_poly; from math import gcd; g = gcd(24000, sr); x = resample_poly(x, 24000//g, sr//g)
    L = track(np.pad(x, (6000, 6000)), 24000)[0]; z = lambda t: int(round((t+.25)*1000)); P, out = [], []
    for s in S:
        if P and s[1]-P[-1][-1][2] < .08 and (len(s) < 5 or s[4] == P[-1][-1][4]): P[-1].append(s)
        else: P.append([s])
    for p in P:
        V = [i for i, s in enumerate(p) if s[0] in VOW and s[2]-s[1] > .035]
        if len(V) < 3: continue
        ref = np.mean([L[z(p[i][1]+.2*(p[i][2]-p[i][1])):z(p[i][2]-.2*(p[i][2]-p[i][1]))+1].mean() for i in V])
        for i in V:
            a, b = p[i][1], p[i][2]
            if .08 <= b-a <= .22: t = np.array([a+.005, a+.015, a+.025, a+.04, (a+b)/2, b-.04, b-.025, b-.015, b-.005]); q = L[z(a):z(b)]; top = np.convolve(q, np.ones(20)/20, "valid").max() if len(q) > 20 else q.max(); out.append(("first" if i == V[0] else "last" if i == V[-1] else "inside", kind, L[[z(y) for y in t]]-top))
        for i in range(1, len(p)-1):
            if p[i][0] in ("P", "T", "K", "B", "D", "G") and p[i-1][0] in VOW and p[i+1][0] in VOW and p[i][2]-p[i][1] > .04: out.append(("PTK" if p[i][0] in "PTK" else "BDG", kind, np.full(9, np.convolve(L[z(p[i][1]-.01):z(p[i][2])], np.ones(10)/10, "valid").min()-ref)))
    return out
rims.rows = rows
if __name__ == "__main__":
    H = sys.argv[1]; Z = np.load(H+"/networks/data.npz"); nm = [str(s) for s in Z["sounds"]]; n = np.cumsum([0, *Z["n"]]); X, A, D = Z["X"], Z["a"], Z["d"]; at = collections.defaultdict(list); [at[int(Z["i"][c]), int(Z["kind"][c]), str(w)].append(c) for c, w in enumerate(Z["who"])]; jobs, had = [], 0
    for f in sorted(glob.glob(H+"/people/readers-12000/*.flac")):
        J = json.load(open(f[:-5]+".json")); w = [(c, [[nm[p], a, a+d, int(h)] for p, h, a, d in zip(X[k, 0], X[k, 1], A[k], D[k])]) for c, key in enumerate(zip(J["i"], J["kind"], J["who"])) if len(at[key]) == 1 for k in [slice(n[at[key][0]], n[at[key][0]+1])]]; jobs.append((f, w)); had += len(w)
        if had > 1200: break
    with cf.ProcessPoolExecutor(6) as EX:
        R = {"people": [r for q in EX.map(rims.shard, jobs) for r in q]}
        for a in sys.argv[2:]: nme, d = a.split("=", 1); R[nme] = [r for q in EX.map(rims.ours, sorted(glob.glob(d+"/*.wav")), chunksize=4) for r in q]
    print("ms behind the beginning 5 15 25 40, middle, before the end 40 25 15 5")
    for g in ("first", "inside", "last"):
        for k in (0, 1, 2):
            for nme, L in R.items():
                q = [r[2] for r in L if r[0] == g and r[1] == k]
                if len(q) > 7: print(f"{g:7s} {('man', 'warm', 'high')[k]:5s}{nme:8s}{len(q):5d} | "+" ".join("%5.1f" % v for v in np.median(q, 0)))
    for g in ("PTK", "BDG"):
        for k in (0, 1, 2): print(g, "shut, softest:", ("man", "warm", "high")[k], ", ".join(f"{nme} {np.median([r[2][0] for r in L if r[0] == g and r[1] == k]):.0f}" for nme, L in R.items() if any(r[0] == g and r[1] == k for r in L)))
