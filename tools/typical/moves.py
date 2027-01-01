"""python3 -I tools/typical/moves.py: from courses.pkl: the median course of a syllable and of a phrase, how different one is from the next, and how far and how fast pitch, loudness, partials and resonances move within a held vowel. One vote each singer; votes in work/ear/moves.pkl, prints the pooled courses."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hear import *
AT = ["-80", "-60", "-40", "-20", "0", "20", "40", "60", "80", "100", "20%", "30%", "40%", "50%", "60%", "70%", "80%", "e-60", "e-40", "e-20", "e", "e+20", "e+40", "e+60"]; ON = np.arange(-8, 11, 2); OFF = np.arange(-6, 7, 2); MID = np.arange(.2, .81, .1); LAGS = [2, 5, 10, 20, 40]; PB = 10
TRACKS = ["pitch, cents", "loudness, dB", "1st partial, dB", "0.08-1 kHz, dB", "1-2 kHz, dB", "2-4 kHz, dB", "4-7 kHz, dB", "2-4 kHz against 0.08-1, dB", "voice over noise 2-4 kHz, dB", "noise 2-4 kHz, dB", "R1, %", "R2, %", "R3, %"]
def tracks(r):
    P, Z, R = r["P"].astype(float), r["noise"].astype(float), 100*np.log(r["R"].astype(float)); return np.stack([r["c"], r["E"], P[:, 0], r["low"], r["mid"], r["hi"], r["up"], r["hi"]-r["low"], Z[:, 2], Z[:, 4], R[:, 0], R[:, 1], R[:, 2]]).astype(float)
def syllables(r):
    """[(on, off, plateau, new)]: a vowel is where 1 to 4.5 kHz is as strong as in its middle; new: it broke off before"""
    X = r["pres"].astype(float); n = len(X); out = []
    for a, b, m, *_ in r["N"]:
        a, b = a//2, min(b//2, n-8)
        if b-a < 12 or a < 14: continue
        pl = np.percentile(X[a:b], 75); up = X > pl-6; i = next((i for i in range(a-4, b-6) if up[i:i+5].all()), None)
        if i is None: continue
        j = next((j for j in range(b+4, i+8, -1) if j < n and up[max(0, j-4):j+1].all()), None)
        if j is None or j-i < 12: continue
        k = i
        while k > a-14 and X[k-1] < X[k]+1 and X[k] > pl-14: k -= 1
        out.append((i, j, pl, bool(X[max(0, i-10):i].min() < pl-12), m))
    return out
def cross(x, i, lim, way):
    """the moment nearest before (way -1) or after (+1) frame i at which x passes `lim`, between frames"""
    k = i
    while 0 < k < len(x)-1 and abs(k-i) < 25 and x[k] > lim: k += way
    if x[k] > lim or k == i: return np.nan
    a, b = x[k], x[k-way]; return k-way*(lim-a)/(b-a+1e-9)
def borders(r, i, j):
    """does everything begin and end at once? For four regions the moment at which each comes within 8 dB of its own middle, ms, and how long it takes from -18 to -4 dB"""
    d = {}; X = [r[q].astype(float) for q in ("low", "mid", "hi", "up")]; m = i+min(12, (j-i)//2); q_ = j-min(12, (j-i)//2)
    for nm, c, way in (("begins", m, -1), ("ends", q_, 1)):
        t8, t18, t4 = [], [], []
        for x in X: p = np.median(x[i+3:j-2]); s = c if x[c] > p-3 else c+way*-1*2; t8.append(cross(x, s, p-8, way)); t18.append(cross(x, s, p-18, way)); t4.append(cross(x, s, p-4, way))
        t8, t18, t4 = (10*np.array(v)*(1 if way < 0 else -1) for v in (t8, t18, t4)); s = 1 if way < 0 else -1
        d[f"{nm}: 2-4 kHz after 0.08-1, ms"] = float(s*(t8[2]-t8[0])); d[f"{nm}: 1-2 kHz after 0.08-1, ms"] = float(s*(t8[1]-t8[0])); d[f"{nm}: 4-7 kHz after 0.08-1, ms"] = float(s*(t8[3]-t8[0])); d[f"{nm}: four regions apart, ms"] = float(t8.max()-t8.min())
        for z, nn in enumerate(("0.08-1", "1-2", "2-4", "4-7")): d[f"{nm}: {nn} kHz from -18 to -4 dB, ms"] = float(t4[z]-t18[z])
    return d
def one(r):
    T = tracks(r); n = T.shape[1]; s1, bord, held, ph = [], [], [], []; keys = []
    for i, j, pl, new, m in syllables(r):
        k = 69+m/100
        if not 55 <= k <= 74 or i < 10 or j+8 >= n or j-i > 160: continue
        mid = np.nanmedian(T[:, i+(j-i)*2//5:i+(j-i)*3//5+1], 1); 
        if new: idx = np.r_[i+ON, np.rint(i+MID*(j-i)).astype(int), j+OFF]; Y = T[:, idx]-mid[:, None]; Y[:, :len(ON)] = np.where(ON < (j-i)*.6, Y[:, :len(ON)], np.nan); s1.append(Y); keys.append(k); bord.append((k, borders(r, i, j)))
        a, b = i+6, j-5; ok = r["pres"][a:b] > pl-8
        if b-a >= 24 and ok.all():
            L = r["P"][a:b].astype(float); f = np.nanmedian(r["f0"][a:b]); Fz = f*np.arange(1, L.shape[1]+1); u = (Fz > 300) & (Fz < 4000); N = L[:, u]
            if not np.isfinite(N).all() or u.sum() < 5: continue
            floor = np.nanmedian(r["noise"][a:b, 4]); strong = np.median(N, 0) > np.median(L[:, 0])-45; N = N[:, strong]; W = N-N.mean(1, keepdims=True); d = {}
            for q, nm in enumerate(TRACKS):
                if nm in ("noise 2-4 kHz, dB",): continue
                x = T[q, a:b]
                if not np.isfinite(x).all(): continue
                for l in LAGS:
                    if b-a > l+8: d[f"{nm} | {l*10} ms"] = float(np.median(np.abs(x[l:]-x[:-l])))
                d[f"{nm} | spread"] = float(np.subtract(*np.percentile(x, [90, 10]))); t_ = np.linspace(-1, 1, b-a); y = x-np.polyval(np.polyfit(t_, x, 1), t_); d[f"{nm} | drift"] = float(abs(np.polyfit(t_, x, 1)[0]*2))
            for l in LAGS:
                if b-a > l+8: d[f"partials against each other, dB | {l*10} ms"] = float(np.median(np.sqrt(((W[l:]-W[:-l])**2).mean(1))))
            R = T[10:13, a:b]
            if np.isfinite(R).all(): v = np.abs(R[:, 3:]-R[:, :-3])/.03; d["R1, %/s, quickest tenth"], d["R2, %/s, quickest tenth"], d["R3, %/s, quickest tenth"] = (float(z) for z in np.percentile(v, 90, axis=1)); c = np.corrcoef(R); d["R1 and R2 move together"] = float(c[0, 1])
            d["louder is brighter, dB per dB"] = float(np.polyfit(T[1, a:b], T[7, a:b], 1)[0]) if T[1, a:b].std() > .5 else np.nan; d["length, s"] = (b-a)/100; held.append((k, d))
    for a, b in r["J"]:
        a, b = a//2, min(b//2, n)
        if b-a < 120: continue
        X = T[:, a:b].copy(); on = np.isfinite(r["f0"][a:b]) & (r["pres"][a:b] > np.percentile(r["pres"][a:b], 60)-14); X[:, ~on] = np.nan
        if on.sum() < 60: continue
        X -= np.nanmedian(X, 1)[:, None]; e = np.linspace(0, b-a, PB+1).astype(int); ph.append(np.stack([np.nanmedian(X[:, e[i]:e[i+1]], 1) for i in range(PB)], 1))
    return dict(s=np.array(s1), bord=bord, held=held, ph=np.array(ph))
def job(a): g, w, how, r = a; return g, w, one(r)
if __name__ == "__main__":
    R = [r for r in pickle.load(open(EAR/"courses.pkl", "rb")) if not (r[0].startswith("trained") and r[2] != "song")]
    with cf.ProcessPoolExecutor(PROCS) as ex: Q = list(ex.map(job, R, chunksize=4))
    S = {}; H = []; B = []
    for g, w, o in Q: d = S.setdefault((g, w), dict(s=[], ph=[])); d["s"] += list(o["s"]); d["ph"] += list(o["ph"]); H += [(g, w, k, x) for k, x in o["held"]]; B += [(g, w, k, x) for k, x in o["bord"]]
    V = votes(H, base=65); VB = votes(B, base=65); C = {}
    for (g, w), d in S.items():
        for nm, k in (("s", 8), ("ph", 4)):
            if len(d[nm]) >= k: X = np.array(d[nm]); C.setdefault(nm, {}).setdefault(g, {})[w] = (np.nanmedian(X, 0), np.subtract(*np.nanpercentile(X, [75, 25], axis=0)))
    pickle.dump(dict(held=V, borders=VB, courses=C), open(EAR/"moves.pkl", "wb")); print({g: len(v) for g, v in C["s"].items()}, {g: len(v) for g, v in C["ph"].items()})
