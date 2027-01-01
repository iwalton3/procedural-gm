"""OMP_NUM_THREADS=1 python3 -I experiments/speaking/folds.py <what> ...   what the folds do from moment to moment while somebody reads, in people and in our voice that says the same (docs/research/reading-prosody.md)
  read <folder> [<readings>]   every vowel of every clip as numbers every 5 ms, kept as .folds.npz beside the clip; readings: whose sounds and pitch a clip of residual.mjs has (needs the .npy of `residual.py shapes`)
  tell <readings> <people> <ours>/<name> ...   means, how they go with loudness and pitch, beginnings and ends, spread; people: all the others, for how far single people stray. WORST=<n>: the moments where ours is furthest from what the person does
h12, h1f: the 1st partial against the 2nd, and against the strongest other one of 250 to 1000 Hz (dB, high = soft folds). treble: 2 to 5 kHz against .1 to 1 (dB, from the 40 bands). air: share that is no partial at 1 to 2, 2 to 4 kHz (dB, 0 = nothing but breath). jit, shim: how much a turn of the folds differs from the middle of its two neighbours, % and dB. All of that hangs on the vowel as well, so what changes is asked against the same vowel of the same voice"""
import sys, os, json, glob, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, HERE+"/../shape", HERE+"/../reader"]; import numpy as np, soundfile as sf; from scipy.signal import resample_poly; import residual as Q
SR = 24000; FEAT = ["f0", "loud", "h12", "h1f", "treble", "airlow", "airhigh", "jit", "shim", "same"]
def turns(up, c, T):
    """one step from turn to turn around sample c (4 times as fine): period, strength, likeness of this turn and the next"""
    n = int(T); a = up[c:c+n]
    if c+n+int(1.25*T) > len(up) or c < 0: return None
    lags = np.arange(int(.8*T), int(1.2*T)); w = np.lib.stride_tricks.sliding_window_view(up[c+lags[0]:c+lags[-1]+n], n); r = w@a/np.sqrt((w*w).sum(1)*(a@a)+1e-12); k = int(np.argmax(r)); d = 0 if k in (0, len(r)-1) else (r[k-1]-r[k+1])/2/(r[k-1]-2*r[k]+r[k+1]-1e-12); return lags[k]+d, np.sqrt((a@a)/n), r[k]
def one(a):
    from bench import shares
    f, rd = a; o = f[:-4]+".folds.npz"
    if os.path.exists(o): return
    R = json.load(open(rd)); x, sr = sf.read(f); x = x if x.ndim == 1 else x[:, 0]
    if sr != SR: from math import gcd; g = gcd(SR, sr); x = resample_poly(x, SR//g, sr//g)
    D = Q.load(f[:-4]+".npy", R); P = 10**(D/10)*(Q.HI-Q.LO); n = min(len(D), len(R["key5"])); f0 = 440*2**((np.array(R["key5"][:n])-69)/12); v = np.array(R["voiced"][:n]) > 0; S = shares(x, f0, v)[:n]; up = resample_poly(x, 4, 1); band = lambda lo, hi: 10*np.log10(P[:, (Q.MID >= lo) & (Q.MID < hi)].sum(1)+1e-9); low, tre, lev = band(100, 1000), band(2000, 5000), 10*np.log10(P.sum(1)+1e-9); air = lambda lo, hi: 10*np.log10((P[:n]*S)[:, (Q.MID >= lo) & (Q.MID < hi)].sum(1)/(P[:n][:, (Q.MID >= lo) & (Q.MID < hi)].sum(1)+1e-12)+1e-9); a1, a2 = air(1000, 2000), air(2000, 4000); rows = []
    for i, (p, a, b) in enumerate(R["phones"]):
        if p not in Q.VOW: continue
        q0, q1 = int(np.ceil(a/.005)), min(n, int(b/.005)); K = [q for q in range(q0, q1) if v[q]]
        J = {}; t = a*SR*4                                                                         # turn by turn through the vowel
        chain = []
        while t < b*SR*4 and int(t/4/120) < n:
            z = turns(up, int(t), 4*SR/f0[int(t/4/120)])
            if z is None: break
            chain.append((t, *z)); t += z[0]
        C = np.array(chain) if len(chain) > 2 else np.zeros((0, 4)); jit = shim = np.zeros(0)
        if len(C) > 2: jit = np.abs(C[1:-1, 1]-(C[:-2, 1]+C[2:, 1])/2)/C[1:-1, 1]*100; e = 20*np.log10(C[:, 2]+1e-9); shim = np.abs(e[1:-1]-(e[:-2]+e[2:])/2); ct = C[1:-1, 0]/4/120
        for q in K:
            f_ = f0[q]; m = int(2*SR/f_); c = q*120
            if c-m < 0 or c+m >= len(x): continue
            k = np.arange(-m, m+1); w = .5+.5*np.cos(np.pi*k/m); H = 20*np.log10(np.abs((x[c-m:c+m+1]*w)@np.exp(-2j*np.pi*np.outer(k, np.arange(1, max(4, int(1000/f_))+1)*f_/SR)))/w.sum()+1e-9); hz = np.arange(1, len(H)+1)*f_; j = int(np.argmin(np.abs(ct-q))) if len(jit) else 0; near = len(jit) and abs(ct[j]-q) < 3
            rows.append([i, q, f_, lev[q], H[0]-H[1], H[0]-H[1:][(hz[1:] > 250) & (hz[1:] <= 1000)].max() if ((hz[1:] > 250) & (hz[1:] <= 1000)).any() else np.nan, tre[q]-low[q], a1[q], a2[q], jit[j] if near else np.nan, shim[j] if near else np.nan, C[j+1, 3] if near else np.nan])
    np.savez(o, rows=np.array(rows, np.float32))
COL = {n: j+2 for j, n in enumerate(FEAT)}; KIND = lambda f: os.path.basename(f).split("-")[0][-1]
def tokens(f, rd, rows=None):
    """one row for every vowel: which, loudness and pitch against the clip, stressed, first or last of its breath, place in it, then the features (median of the middle), and those of its first and last third"""
    R = json.load(open(rd)); Z = np.load(f[:-4]+".folds.npz" if f.endswith(".wav") else f)["rows"]; J = json.load(open(rows)) if rows else None; ph = R["phones"]; T = []; V = [i for i, p in enumerate(ph) if p[0] in Q.VOW]; br = np.zeros(len(ph), int)
    for i in range(1, len(ph)): br[i] = br[i-1]+(ph[i][1]-ph[i-1][2] > .12)
    for i in V:
        z = Z[Z[:, 0] == i]; z = z[z[:, 4] > -25]      # less: nothing at all where the 1st partial should be, so the pitch was heard an octave too low
        if len(z) < 5: continue
        a, b = ph[i][1], ph[i][2]; u = (z[:, 1]*.005-a)/(b-a); same = [k for k in V if br[k] == br[i]]; med = lambda m: np.nanmedian(z[m, 2:], 0) if m.sum() > 1 else np.full(len(FEAT), np.nan); T.append(dict(p=ph[i][0], i=i, a=a, b=b, heavy=J[i][4] if J else 0, first=i == same[0], last=i == same[-1], u=same.index(i)/max(1, len(same)-1), n=len(same), all=med((u > .15) & (u < .85)), on=med(u < .33), off=med(u > .67)))
    return T
def table(files):
    """all vowels of many clips; loudness and pitch against the middle of the clip"""
    o = []
    for who, (f, rd, rows) in enumerate(files):
        T = tokens(f, rd, rows)
        if len(T) < 8: continue
        m = np.nanmedian([t["all"] for t in T], 0)
        for t in T: t.update(who=who, name=os.path.basename(rd)[:-5], kind=KIND(rd), L=t["all"][1]-m[1], P=12*np.log2(t["all"][0]/m[0])); o.append(t)
    return o
def bare(T, get=lambda t: t["all"]):
    """what is left of every feature, loudness and pitch when the vowel (for each kind of voice) and the person are taken off"""
    Y = np.array([[*get(t)[2:], t["L"], t["P"]] for t in T], float); K = np.array([t["kind"]+t["p"] for t in T]); W = np.array([t["who"] for t in T])
    for _ in range(6):
        for G in (K, W):
            for g in np.unique(G): m = G == g; Y[m] -= np.nanmean(Y[m], 0)
    return Y, W
def slopes(T, y, xs):
    """within single people: y on several things at once; mean over people and its error"""
    Y, W = bare(T); X = np.stack([np.array([float(t[x]) if x in ("heavy", "first", "last", "u") else 0 for t in T]) if x in ("heavy", "first", "last", "u") else Y[:, -2 if x == "L" else -1] for x in xs], 1); B = []
    for w in np.unique(W):
        m = (W == w) & np.isfinite(Y[:, y]) & np.isfinite(X).all(1)
        if m.sum() < 10: continue
        x = X[m]-X[m].mean(0); q = Y[m, y]-Y[m, y].mean(); B.append(np.linalg.solve(x.T@x+np.diag([.5]*len(xs))*x.var(0).mean(), x.T@q))
    B = np.array(B); return np.median(B, 0), 1.25*B.std(0)/len(B)**.5
if __name__ == "__main__":
    what, *A = sys.argv[1:]
    if what == "read": D = A[0]; RD = A[1] if len(A) > 1 else D; Q.pool(one, [(f, f"{RD}/{os.path.basename(f)[:-4]}.json") for f in sorted(glob.glob(D+"/*.wav"))])
    elif what == "tell":
        RD, PP, *NAMES = A; F = sorted(glob.glob(RD+"/*.rows")); sets = {"people": [(f[:-5]+".wav", f[:-5]+".json", f) for f in F], "others": [(f, f[:-4]+".json", None) for f in sorted(glob.glob(PP+"/*.wav"))]}
        for d in NAMES: sets[os.path.basename(d.rstrip("/"))] = [(f"{d}/{os.path.basename(f)[:-5]}.wav", f[:-5]+".json", f) for f in F if os.path.exists(f"{d}/{os.path.basename(f)[:-5]}.folds.npz")]
        T = {n: table(v) for n, v in sets.items()}; N = FEAT[2:]; KN = dict(m="men", w="warm", h="high")
        print("MEANS, all vowels (same texts); others: middle and spread of single people")
        for k in "mwh":
            for n in T:
                per = collections.defaultdict(list); [per[t["who"]].append(t["all"]) for t in T[n] if t["kind"] == k]
                if not per: continue
                M = np.array([np.nanmean(np.array(v), 0) for v in per.values()]); print(f"  {KN[k]:5s}{n:10s} n{len(M):3d}", "  ".join(f"{a} {m:6.2f}"+(f" ({s:.2f})" if n == "others" else "") for a, m, s in zip(N, np.nanmedian(M, 0)[2:], np.nanstd(M, 0)[2:])))
        print("\nGO WITH loudness (per 10 dB), pitch (per octave), stress, all at once, within a person (error)")
        for k in ("mwh", "m", "w", "h"):
            for n in T:
                U = [t for t in T[n] if t["kind"] in k]
                if not U: continue
                o = []
                for y in range(5): b, e = slopes(U, y, ["L", "P", "heavy"]); o.append(f"{N[y]} {b[0]*10:+5.1f} ({e[0]*10:.1f}) {b[1]*12:+5.1f} ({e[1]*12:.1f}) {b[2]:+4.1f} ({e[2]:.1f})")
                print(f"  {k:3s} {n:10s}", " | ".join(o))
        print("\nSPREAD within a person, vowel taken off: standard deviation from vowel to vowel; and how far ours goes the person's way, vowel by vowel (correlation)")
        for k in "mwh":
            base = {(t["name"], t["i"]): y for t, y in zip([t for t in T["people"] if t["kind"] == k], bare([t for t in T["people"] if t["kind"] == k])[0])}
            for n in T:
                U = [t for t in T[n] if t["kind"] == k]
                if not U: continue
                Y, W_ = bare(U); sd = np.nanmedian([np.nanstd(Y[W_ == w], 0) for w in np.unique(W_)], 0); c = []
                if n not in ("people", "others"):
                    Z = np.array([base.get((t["name"], t["i"]), np.full(Y.shape[1], np.nan)) for t in U])
                    for j in range(Y.shape[1]): m = np.isfinite(Y[:, j]) & np.isfinite(Z[:, j]); c.append(np.corrcoef(Y[m, j], Z[m, j])[0, 1])
                print(f"  {KN[k]:5s}{n:10s}", "  ".join(f"{a} {s:5.2f}"+(f" r{c[j]:+.2f}" if c else "") for j, (a, s) in enumerate(zip([*N, "loud", "pitch"], sd))))
        print("\nBEGINNINGS AND ENDS of a breath: against the vowels in its middle, vowel taken off. first: the first third of its first vowel; last: all of its last vowel; end: the last third of that")
        for k in ("m", "w", "h"):
            for n in T:
                U = [t for t in T[n] if t["kind"] == k and t["n"] > 3]
                if not U: continue
                o = []
                Yall = bare(U)[0]; base_ = {}
                Ka = np.array([t["p"] for t in U]); W_ = np.array([t["who"] for t in U]); A_ = np.array([t["all"] for t in U], float); mid = np.array([not t["first"] and not t["last"] for t in U]); V0 = {(p): np.nanmean(A_[(Ka == p)]-np.array([np.nanmean(A_[(W_ == w) & mid], 0) for w in W_[Ka == p]]), 0) for p in np.unique(Ka)}
                def rel(sel, get): Z = np.array([get(U[i])-np.nanmean(A_[(W_ == W_[i]) & mid], 0)-V0[Ka[i]] for i in np.flatnonzero(sel)]); per = [np.nanmean(Z[W_[sel] == w], 0) for w in np.unique(W_[sel])]; return np.nanmean(per, 0), np.nanstd(per, 0)/len(per)**.5
                first, last = np.array([t["first"] for t in U]), np.array([t["last"] for t in U])
                for nm, sel, get in (("first", first, lambda t: t["on"]), ("last", last, lambda t: t["all"]), ("end", last, lambda t: t["off"])): m, e = rel(sel, get); o.append(nm+" "+" ".join(f"{a} {m[j]:+.1f}({e[j]:.1f})" for j, a in enumerate(FEAT) if a not in ("f0", "same")))
                print(f"  {KN[k]:5s}{n:10s}", "\n                  ".join(o))
    elif what == "worst":      # worst <readings> <ours>/<name> [<ours>/<other>] [how many]: the vowels where the folds of ours stay furthest behind what the person does, in spreads of people's own vowels, and how it is in the other state
        RD, D, *M = A; other = M[0] if M and not M[0].isdigit() else None; top = int(M[-1]) if M and M[-1].isdigit() else 5; F = sorted(glob.glob(RD+"/*.rows")); put = lambda d: table([(f"{d}/{os.path.basename(f)[:-5]}.wav" if d else f[:-5]+".wav", f[:-5]+".json", f) for f in F if not d or os.path.exists(f"{d}/{os.path.basename(f)[:-5]}.folds.npz")]); use = [FEAT.index(n)-2 for n in ("h12", "h1f", "airlow", "airhigh", "jit")]
        def clean(T): Y, _ = bare(T); return {(t["name"], t["i"]): (t, y) for t, y in zip(T, Y)}
        P, O = clean(put(None)), clean(put(D)); Z = clean(put(other)) if other else {}; sd = np.nanstd([y for _, y in P.values()], 0); far = lambda X, k: np.clip((X[k][1]-P[k][1])/sd, -4, 4)[use] if k in X else np.full(5, np.nan); got = []
        for k in O:
            if k in P and O[k][0]["b"]-O[k][0]["a"] > .06: d = far(O, k); got.append((np.nansum(d[:4]**2)**.5, k, d, far(Z, k)))
        got = [q for q in got if abs(P[q[1]][1][-2]) > 4] if os.environ.get("LOUD") else got; got.sort(key=lambda q: -(q[0]-(np.nansum(q[3][:4]**2)**.5 if other and os.environ.get("LOUD") else 0))); seen = set()   # LOUD=1: only where the person is over 4 dB louder or softer than usual, first where the other state mends most

        for s, k, d, e in got:
            if k[0] in seen: continue
            seen.add(k[0]); t, y = P[k]; print(f"{k[0]:14s} {t['p']:2s} at {t['a']:.2f} to {t['b']:.2f} s, loudness {t['L']:+.0f} dB, pitch {t['P']:+.0f}, {'last of its breath' if t['last'] else 'first' if t['first'] else 'inside'}; person h12 {y[0]:+.0f} h1f {y[1]:+.0f} air {y[3]:+.0f} {y[4]:+.0f}, ours {O[k][1][0]:+.0f} {O[k][1][1]:+.0f} {O[k][1][3]:+.0f} {O[k][1][4]:+.0f} | off by {s:.1f}"+(f", other state {np.nansum(e[:4]**2)**.5:.1f}" if other else "")+" | "+json.load(open(f"{RD}/{k[0]}.json"))["text"])
            if len(seen) == top: break
