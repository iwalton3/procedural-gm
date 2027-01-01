"""What a crowd of singers does with its throats, read by finder.py: the bodies, what goes along with the height of a note, what moves inside a held note and what moves when the note changes. The same program for people, for the made-up voices of the speech model and for ours, so that its faults are in all of them.
python3 -I experiments/singing/laws.py crowd <man|high|warm> <folder to keep> <out.json> <name=wav[,wav...]> ...   every name one singer, one vote; beside a wav may lie <wav>.vowels.json: [[from, to, "AE"], ...], seconds. Only quartiles over at least five singers go to out.json; what belongs to one singer stays in the folder
python3 -I experiments/singing/laws.py beside <a.json> <b.json> ...   the crowds side by side
Half steps for places, dB, ms."""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE]; ARGS = sys.argv[1:]; sys.argv = ["", "x"]
import numpy as np, warnings; import concurrent.futures as cf; import finder as F
warnings.filterwarnings("ignore", category=RuntimeWarning); LAG = np.arange(-25, 26); AT = (-200, -100, -50, 0, 50, 100, 200); NAMES = ("R1", "R2", "R3", "slope", "first", "loud"); mid = np.nanmedian; VOW = "IY IH EY EH AE AA AO AH UH OW UW ER AY AW OY".split()
def stretches(G):
    """every stretch without a gap on an even grid of 10 ms: t, key (half steps) and the six courses"""
    k = 12*np.log2(G["f0"]); X = np.c_[12*np.log2(G["R"]/G["size"]), G["slope"], G["first"], 10*np.log10((10**(G["P"]/10)).sum(1))]
    for r in np.unique(G["run"]):
        q = G["run"] == r
        if q.sum() < 12: continue
        t = np.arange(G["t"][q][0], G["t"][q][-1]+.001, F.STEP); yield t, np.interp(t, G["t"][q], k[q]), np.stack([np.interp(t, G["t"][q], x) for x in X[q].T], 1)
def calm(x, n): w = np.hanning(n+2)[1:-1]; return np.convolve(np.pad(x, n//2, mode="edge"), w/w.sum(), "valid")
def notes(key):
    """where the pitch stays: [from, to) in steps"""
    s = np.convolve(np.pad(key, 9, mode="edge"), np.ones(19)/19, "valid") if len(key) > 24 else calm(key, 9); still = abs(np.gradient(calm(s, 3)))/F.STEP < 5; d = np.diff(np.r_[0, still.astype(int), 0]); return [(a, b) for a, b in zip(np.where(d == 1)[0], np.where(d == -1)[0]) if b-a >= 10]
def half(x, a, b, lo, hi):
    """first step in lo..hi where x is halfway from a to b, and the time from 20 to 80% of the way"""
    y = (x[lo:hi]-a)/(b-a); c = np.where(y >= .5)[0]
    if not len(c): return None
    c = c[0]; i = c
    while i > 0 and y[i] > .2: i -= 1
    j = c
    while j < len(y)-1 and y[j] < .8: j += 1
    return lo+c, (j-i)*F.STEP*1000
def singer(G, vowels=()):
    out = dict(size=G["size"], R4=G["r4"], step=G["step"], wide1=G["wide"][0], wide2=G["wide"][1], wide3=G["wide"][2], miss=float(mid(G["miss"]))); key = 12*np.log2(G["f0"]); low = np.percentile(key, 10); out["low"] = 2**(low/12); S = list(stretches(G)); K, X = np.concatenate([s[1] for s in S]), np.concatenate([s[2] for s in S])
    for j, n in enumerate(("R1", "R2", "R3")): out.update({f"{n} {p}%": 2**(np.percentile(X[:, j], p)/12) for p in (10, 50, 90)})
    base = (K-low < 3); H = [("+0", 0, 3), ("+3", 3, 6), ("+6", 6, 9), ("+9", 9, 12), ("+12", 12, 18)]
    for n, a, b in H[1:]:
        q = (K-low >= a) & (K-low < b)
        if q.sum() > 60 and base.sum() > 60: out.update({f"height {n} {m}": mid(X[q, j])-mid(X[base, j]) for j, m in enumerate(NAMES)}); out[f"height {n} R1 10%"] = np.percentile(X[q, 0], 10)-np.percentile(X[base, 0], 10); out[f"height {n} R2 spread"] = np.ptp(np.percentile(X[q, 1], [10, 90]))-np.ptp(np.percentile(X[base, 1], [10, 90]))
    held, same, new = [], {1: [], -1: []}, []; vow = lambda t: next((v for a, b, v in vowels if a <= t < b), None)
    for t, k, x in S:
        N = notes(k)
        for a, b in N:
            if (b-a) >= 40:
                c = (b-a)//3; y = x[a+4:b-4]; z = np.stack([calm(v, 21) for v in y.T], 1); fast = y-z; kk = k[a+4:b-4]-calm(k[a+4:b-4], 21); v = kk.std(); held.append([*(mid(x[b-c:b], 0)-mid(x[a:a+c], 0)), *abs(mid(x[b-c:b], 0)-mid(x[a:a+c], 0)), *z.std(0), *fast.std(0), *((fast*kk[:, None]).mean(0)/v**2 if v > .12 else [np.nan]*6), v])
        for (a0, a1), (b0, b1) in zip(N, N[1:]):
            if b0-a1 > 25: continue
            a, b = mid(k[max(a0, a1-12):a1]), mid(k[b0:min(b1, b0+12)]); up = np.sign(b-a)
            if abs(b-a) < 1.5: continue
            h = half(calm(k, 3), a, b, max(a0, a1-8), min(b1, b0+8))
            if h is None: continue
            c, long = h; A, B = mid(x[max(a0, a1-15):a1], 0), mid(x[b0:min(b1, b0+15)], 0); L = c+LAG; ok = (L >= a0) & (L < b1); y = np.full((51, 6), np.nan); y[ok] = x[L[ok]]-A; p = np.full(51, np.nan); p[ok] = (k[L[ok]]-a)/(b-a); D = B-A; u, w = vow(t[max(a0, a1-6)]), vow(t[min(b1-1, b0+5)]); alike = u == w if u and w else abs(D[0]) < 1.5 and abs(D[1]) < 1.5
            if alike: same[int(up)].append((b-a, long, D, y, p))
            else:
                j = 1 if abs(D[1]) > abs(D[0]) else 0; m = half(calm(x[:, j], 3), A[j], B[j], max(a0, a1-15), min(b1, b0+15)) if abs(D[j]) > 2.5 else None; new.append((abs(b-a), long, (m[0]-c)*10 if m else np.nan, m[1] if m else np.nan, np.nanmin(y[15:36, 5])-min(0, D[5]), D[5]*up, D[3]*up, D[4]*up))
    if len(held) > 3:
        h = np.array(held); g = mid(h, 0)
        for j, n in enumerate(NAMES): out.update({f"held {n} drift": g[j], f"held {n} drift, size": g[6+j], f"held {n} slow": g[12+j], f"held {n} fast": g[18+j], f"held {n} with vibrato": g[24+j]})
        out["held vibrato"] = g[30]; out["held notes"] = len(held)
    for up, L in same.items():
        w = "up" if up > 0 else "down"
        if len(L) > 3:
            out[f"same {w} n"] = len(L); out[f"same {w} by"] = mid([abs(l[0]) for l in L]); out[f"same {w} ms"] = mid([l[1] for l in L]); Y = mid(np.array([l[3] for l in L]), 0); P = mid(np.array([l[4] for l in L]), 0)
            for j, n in enumerate(NAMES): out.update({f"same {w} {n} at {a}": Y[25+a//10, j] for a in AT})
            out.update({f"same {w} pitch at {a}": P[25+a//10] for a in AT})
    if len(new) > 3:
        g = mid(np.array(new), 0); out.update({"new n": len(new), "new by": g[0], "new pitch ms": g[1], "new mouth after pitch, ms": g[2], "new mouth ms": g[3], "new dip dB": g[4], "new louder when higher": g[5], "new slope when higher": g[6], "new first when higher": g[7]})
    for v in VOW:
        q = np.zeros(len(G["t"]), bool)
        for a, b, n in vowels:
            if n == v and b-a > .06: q |= (G["t"] > a+(b-a)*.3) & (G["t"] < b-(b-a)*.3)
        for name, u in (("low", key < low+4), ("high", key >= low+6)):
            if (q & u).sum() > 12: r = 12*np.log2(G["R"][q & u]/G["size"]); out.update({f"vowel {v} {name} R{j+1}": 2**(mid(r[:, j])/12) for j in range(3)}); out[f"vowel {v} {name} slope"] = mid(G["slope"][q & u]); out[f"vowel {v} {name} first"] = mid(G["first"][q & u])
    return out
def crowd(kind, keep, to, who):
    os.makedirs(keep, exist_ok=True); W = [w.split("=", 1) for w in who]; W = [(n, f.split(",")) for n, f in W]; J = [(f, kind, os.path.join(keep, n)) for n, fs in W for f in fs]; [os.makedirs(j[2], exist_ok=True) for j in J]
    with cf.ProcessPoolExecutor(14) as ex: got = dict(zip([(j[2], j[0]) for j in J], ex.map(F.clip, *zip(*J))))
    rows = []
    for n, fs in W:
        C, V, o = [], [], 0.
        for f in fs:
            D = dict(got[os.path.join(keep, n), f])
            if len(D["t"]) < 20: continue
            e = float(D["t"][-1])+1; D["t"] = D["t"]+o; C.append(D); g = f[:-4]+".vowels.json"
            if os.path.exists(g): V += [(a+o, b+o, v) for a, b, v in json.load(open(g))]
            o += e
        if sum(len(c["t"]) for c in C) > 150: rows.append(singer(F.find(C, kind == "man"), V)); json.dump(rows[-1], open(os.path.join(keep, n, "row.json"), "w"), default=float)
    P = {}
    for k in dict.fromkeys(k for r in rows for k in r):
        x = np.array([r[k] for r in rows if k in r and np.isfinite(r[k])], float)
        if len(x) >= 5: P[k] = [round(float(v), 3) for v in np.percentile(x, [50, 25, 75])]+[len(x)]
    json.dump(dict(kind=kind, singers=len(rows), numbers=P), open(to, "w"), indent=0); print(to, len(rows), "singers", len(P), "numbers")
def beside(files):
    Q = [json.load(open(f)) for f in files]; print(" "*30+"".join(f"{os.path.basename(f)[:-5][:24]:>26}" for f in files)); print(" "*30+"".join(f"{q['singers']:>19} singers" for q in Q))
    for k in dict.fromkeys(k for q in Q for k in q["numbers"]): print(f"{k:30}"+"".join((lambda v: f"{v[0]:>10.2f} [{v[1]:6.2f},{v[2]:6.2f}]" if v else " "*26)(q["numbers"].get(k)) for q in Q))
if __name__ == "__main__": crowd(*ARGS[1:4], ARGS[4:]) if ARGS[0] == "crowd" else beside(ARGS[1:])
