"""python3 -I experiments/consonants/paces.py <folder of twincheck.py> <clips: star-a> <first word>[:n] <how many words> [name=<folder of ours>:<id>:<word>[:n] ...]   ms of every sound of some words in a row: lower quarter, middle, upper quarter of the people who say them, then ours."""
import sys, glob, json, os, re, numpy as np
def cut(f, word, many):
    T = json.load(open(f[:-4]+".json")); W = re.sub("[^a-z0-9' ]", " ", open(f[:-4]+".txt").read().lower()).split(); w, k = (word.split(":")+["1"])[:2]; i = [j for j, q in enumerate(W) if q == w][int(k)-1]; o = []
    for q in T:
        if i <= q[0] < i+many: o.append((q[1], 1000*(q[3]-q[2])))
    a = [q for q in T if i <= q[0] < i+many]; return o, [1000*(y[2]-x[3]) for x, y in zip(a, a[1:])]
A = sys.argv[1:]; R = []
for n in A[1].split(","):
    for f in sorted(glob.glob(f"{A[0]}/{n[:-2]}-*-{n[-1]}.wav")):
        if "slow" not in f: R.append(cut(f, A[2], int(A[3]))[0])
key = max(set(tuple(p for p, _ in r) for r in R), key=lambda k: sum(tuple(p for p, _ in r) == k for r in R)); M = np.array([[d for _, d in r] for r in R if tuple(p for p, _ in r) == key]); print(f"{A[2]}: {len(M)} people\n{'':10s}"+"".join(f"{p:>5s}" for p in key)+"  all")
for n, q in (("quarter", 25), ("middle", 50), ("3 quart.", 75)): v = np.percentile(M, q, 0); print(f"{n:10s}"+"".join(f"{x:5.0f}" for x in v)+f"{np.percentile(M.sum(1), q):5.0f}")
for a in A[4:]:
    n, r = a.split("=", 1); d, i, w = r.split(":", 2); o, gaps = cut(f"{d}/{i}.wav", w, int(A[3])); print(f"{n:10s}"+" ".join(f"{p}:{x:.0f}"+(f"({g:.0f})" if g > 15 else "") for (p, x), g in zip(o, gaps+[0])))
