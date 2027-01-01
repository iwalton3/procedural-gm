"""python3 -I tools/typical/pulse.py: the shape of one cycle of the folds: how the sound of four regions swells and fades within it, how peaked it is, and whether the phases of the partials are those of a minimum-phase voice or of folds that open slowly (a part that runs backwards in time). From cycles.pkl; one set of numbers for each note in work/ear/pulse.pkl. `check`: made-up voices whose phases are known."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hear import *; from cycles import REGIONS, BINS, HM
G8 = 8; TH = np.arange(BINS)/BINS*2*np.pi; NAMES = ["0.5-1", "1-2", "2-4", "4-7"]; QUIET = 8
def minimum(L, f0):
    """the phase that goes with the levels L (dB) of the partials if the voice is minimum phase: levels joined by straight lines, flat under the 1st partial, falling on above the last"""
    n = len(L); K = max(2048, int(2**np.ceil(np.log2(G8*(n+40))))); g = np.arange(K+1)/G8; y = np.interp(g, np.arange(1, n+1), L); top = g > n; y[top] = L[-3:].mean()-12*np.log2(np.maximum(g[top]/n, 1)); c = np.fft.irfft(y/20*np.log(10), 2*K); c[1:K] *= 2; c[K+1:] = 0; return np.imag(np.fft.rfft(c))[np.arange(1, n+1)*G8]
TAUS = np.arange(0, 1, 1/256)
def agree(psi, w):
    """how well phases lie on a straight line through h = 0 or half a turn off it, once the best delay is taken off: 1 = all, and the delay in cycles, and what is left"""
    h = np.arange(1, len(psi)+1); z = (w*np.exp(1j*(psi-2*np.pi*TAUS[:, None]*h))).sum(1)/w.sum(); k = np.argmax(np.abs(z)); return float(np.abs(z[k])), TAUS[k], np.angle(np.exp(1j*(psi-2*np.pi*TAUS[k]*h-np.angle(z[k])))), float(np.angle(z[k]))
OPEN = [(a, b) for a in (.6, .8, 1., 1.25, 1.6, 2., 2.6) for b in (.35, .6, 1.1, 1.8)]
def turned(h, a, b): return 2*np.arctan2(h*b, a*a-h*h)
FINE_ = np.arange(-.5, .5, 1/512); WRAP = (-.8, -.65, -.5)
def placed(X, S, mp, k):
    """where partials 1, 2 and 3 lie, in turns of their own, against the minimum phase of the levels, when delay and polarity are taken from partials 4 and up. A slow opening of the folds pushes the 1st to -.3 and below, a microphone that is weak under 100 Hz pushes it up by about .05"""
    V = []; h = np.arange(1, k+1)
    for x, s in zip(X, S):
        w = (s[:k] > QUIET).astype(float)
        if k < 8 or w[3:].sum() < 5 or w[:3].min() == 0: continue
        w[:3] = 0; psi = np.angle(x[:k])-mp[:k]; z = (w*np.exp(1j*(psi-2*np.pi*FINE_[:, None]*h))).sum(1); q = np.argmax(np.abs(z)); V.append(np.exp(1j*(psi-2*np.pi*FINE_[q]*h-np.angle(z[q])))[:3])
    if not V: return {}
    a = np.angle(np.mean(V, 0))/2/np.pi; return {f"place of partial {i+1}, turns": float((a[i]-WRAP[i]) % 1+WRAP[i]) for i in range(3)}
def phases(X, N, f0, top):
    """phases of the partials against the minimum phase of their own levels; X: windows x partials"""
    P = db(np.abs(X)**2); S = P-db(N); n = min(HM, int(top/f0)); d = {}; L = db((np.abs(X)**2).mean(0))[:n]; mp = minimum(L, f0); hs = np.arange(1, n+1); out = placed(X, S, mp, min(n, int(4000/f0)))
    for nm, most in (("12", 12), ("4 kHz", int(4000/f0))):
        m = min(n, most); V = []
        for x, s in zip(X, S):
            w = (s[:m] > QUIET).astype(float)
            if w.sum() < min(5, m): continue
            psi = np.angle(x[:m])-mp[:m]; r0, tau, left, c0 = agree(psi, w); more = max((agree(psi-turned(hs[:m], a, b), w)[0], a, b) for a, b in OPEN); less = max(agree(psi+turned(hs[:m], a, b), w)[0] for a, b in OPEN); raw = agree(np.angle(x[:m]), w)[0]; V.append((r0, more[0], less, raw, more[1], w.sum()))
        if V: v = np.median(V, 0); out[f"minimum phase, partials to {nm}"] = v[0]; out[f"and folds that open slowly, to {nm}"] = v[1]; out[f"and folds that close slowly, to {nm}"] = v[2]; out[f"no filter at all, to {nm}"] = v[3]; out[f"best opening, times the note, to {nm}"] = v[4]
    return out
def crest(X, f0, lo, hi):
    h = np.arange(1, HM+1); u = (h*f0 >= lo) & (h*f0 < hi)
    if u.sum() < 2: return np.nan, np.nan
    y = np.real(np.exp(1j*np.outer(np.arange(512)/512*2*np.pi, h[u]))@X[u]); return 20*np.log10(np.abs(y).max()/y.std()), float((y**3).mean()/y.std()**3)
def shape(n, up, top):
    f0 = float(np.median(n["f0"])); X, N, env = n["X"], n["N"], n["env"].astype(float); d = {}
    for j, (lo, hi) in enumerate(REGIONS):
        if hi*1.03 > top: continue
        for nm, e in (("", env[0, :, j]), ("noise ", env[1, :, j])):
            e = e/(e.sum(1, keepdims=True)+1e-20); z = (e*np.exp(-1j*TH)).sum(1); d[f"{nm}swells {NAMES[j]}"] = float(np.median(2*np.abs(z))); q = np.lib.stride_tricks.sliding_window_view(np.c_[e, e[:, :BINS//4-1]], BINS//4, axis=1).sum(2).max(1); d[f"{nm}best quarter {NAMES[j]}"] = float(np.median(q)); d[f"{nm}when {NAMES[j]}"] = complex(np.mean(np.exp(1j*np.angle(z.conj()))*np.minimum(1, np.abs(z)*4))); s = np.sort(e, 1); d[f"{nm}depth {NAMES[j]}, dB"] = float(np.median(db(s[:, -6:-2].mean(1))-db(s[:, 2:6].mean(1))))
    for nm, lo, hi in (("all", 0, 7000), ("0-1", 0, 1000), ("1-2", 1000, 2000), ("2-4", 2000, 4000), ("4-7", 4000, 7000)):
        if hi*1.03 <= top: c = np.array([crest(x, f0, lo, hi) for x in X]); d[f"crest {nm}, dB"] = float(np.median(c[:, 0])); d[f"skew {nm}, size"] = float(np.abs(np.median(c[:, 1])))
    h = np.arange(1, HM+1); y = np.array([np.real(np.exp(1j*np.outer(np.arange(512)/512*2*np.pi, h[h*f0 < 7000]))@(x*1j*h)[h*f0 < 7000]) for x in X]); d["slope of the wave, skew"] = float(np.median(np.abs((y**3).mean(1))/y.std(1)**3)); th = np.angle(X)-h*np.angle(X[:, :1])
    if len(X) >= 4:                                                                         # do the partials keep their places in the cycle from one moment to the next?
        dt = np.exp(1j*np.diff(th, axis=0)); ok = (db(np.abs(X)**2)-db(N) > QUIET); ok = ok[1:] & ok[:-1]
        for nm, lo, hi in (("0.5-1", 500, 1000), ("1-2", 1000, 2000), ("2-4", 2000, 4000), ("4-7", 4000, 7000)):
            u = (h*f0 >= lo) & (h*f0 < hi) & ok
            if u.sum() >= 3 and hi*1.03 <= top: d[f"phases let go {nm}, turns"] = float(np.sqrt(np.mean(np.angle(dt[u])**2))/2/np.pi)
    d.update(phases(X, N, f0, min(top, 7000))); return d
def job(a):
    g, w, how, r, k = a; top = 7400 if "n20em" in w else 10300; return [dict(shape(n, r["up"], top), key=n["key"], lev=n["lev"], steady=n["steady"]) for n in r["notes"] if 52 <= n["key"] < 77]
def made(f0, kind, rng_, noise=-60):
    """a voice that never was: folds with a slow opening (runs backwards) or without, and a tube of five resonances, exactly minimum phase; eight windows like those of cycles.py"""
    h = np.arange(1, HM+1); f = h*f0; H = np.ones(HM, complex); s = 2j*np.pi*f
    for c, b in zip(np.array([rng_.uniform(400, 800), rng_.uniform(1100, 2200), 3000, 4100, 5200])*rng_.uniform(.95, 1.05), (90, 120, 180, 250, 350)): p = -np.pi*b+2j*np.pi*c; H *= abs(p)**2/((s-p)*(s-np.conj(p)))
    if kind == "open": fg, bg = 1.25*f0, 1.1*f0; p = -np.pi*bg+2j*np.pi*fg; H *= np.conj(abs(p)**2/((s-p)*(s-np.conj(p)))); H *= s/abs(s[0])
    else: H *= 1/(1+s/(2*np.pi*250))
    X = np.tile(H, (6, 1)); X = X/np.abs(X).max(); X = X*np.exp(1j*rng_.uniform(0, 2*np.pi, 6)[:, None]*h); z = 10**(noise/20)*(rng_.normal(size=X.shape)+1j*rng_.normal(size=X.shape)); return X+z, np.full(X.shape, 2*10**(noise/10))
if __name__ == "__main__":
    if sys.argv[1:] == ["check"]:
        r = np.random.default_rng(2)
        for kind in ("plain", "open"):
            for f0 in (220, 330, 440): D = [phases(*made(f0, kind, r), f0, 7000) for _ in range(40)]; print(kind, f0, "Hz:", "; ".join(f"{k} {np.nanmedian([d.get(k, np.nan) for d in D]):.2f}" for k in max(D, key=len)))
        for sw in (0, .25, .5, .75, 1):                                                         # the all-pass of the engine, as much of it as `swing` says
            D = []
            for _ in range(60): f0 = r.uniform(230, 400); X, N = made(f0, "plain", r); D.append(phases(X*np.exp(1j*sw*turned(np.arange(1, HM+1), 1.25, 1.1)), N, f0, 7000))
            print(f"swing {sw}: "+"  ".join(f"{q} {np.nanmedian([d.get(q, np.nan) for d in D]):+.2f} [{np.nanpercentile([d.get(q, np.nan) for d in D], 25):+.2f}, {np.nanpercentile([d.get(q, np.nan) for d in D], 75):+.2f}]" for q in (f"place of partial {i}, turns" for i in (1, 2, 3))))
        for m in (8, 12, 16): print("phases by chance,", m, "partials:", round(float(np.median([agree(r.uniform(0, 6.28, m), np.ones(m))[0] for _ in range(300)])), 2), "with the best opening", round(float(np.median([max(agree(p-turned(np.arange(1, m+1), a, b), np.ones(m))[0] for a, b in OPEN) for p in r.uniform(0, 6.28, (100, m))])), 2))
        sys.exit()
    R = pickle.load(open(EAR/"cycles.pkl", "rb"))
    with cf.ProcessPoolExecutor(PROCS) as ex: Q = list(ex.map(job, [(*r, i) for i, r in enumerate(R)], chunksize=4))
    pickle.dump([(g, w, how, q) for (g, w, how, _), q in zip(R, Q)], open(EAR/"pulse.pkl", "wb")); print(sum(map(len, Q)), "notes")
