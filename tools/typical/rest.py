"""python3 -I tools/typical/rest.py: what is left of a voice once its partials, each changing no faster than a mouth does, and an even noise in step with the folds are taken off. How much, where, and what kind of thing: counted as events for each second of voice.
Into work/ear/rest.pkl. `check`: events that were put into our own voices on purpose, how many are found and how many are made up."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hear import *; from scipy.ndimage import median_filter
REG = [(200, 1000), (1000, 2000), (2000, 4000), (4000, 7000)]; HW = 4; KINDS = ["every second cycle differs", "pitch jumps", "loudness jumps", "colour jumps", "click", "burst of noise"]
def voiced(T, x4):
    for a, b in runs(T.f > 0):
        if b-a < .16*FR or a < 12 or b+30 > T.n or T.E[a:b].max() < T.ref-20: continue
        f = T.f.copy(); g = steadied(f, a, b-1, x4); g = f if g is None else g; Z, at = cut(x4, g, a, b-1)
        if len(Z) >= 24: yield Z, at, g
def parts(Z, fm):
    """each cycle as partials (cycles x partials, complex), and what remains of it when every partial may only change over 2*HW+1 cycles"""
    A = np.fft.rfft(Z, axis=1)[:, :C//2]/C*2; w = np.hanning(2*HW+3)[1:-1]; w /= w.sum(); n = len(Z); pad = np.concatenate([A[:1].repeat(HW, 0), A, A[-1:].repeat(HW, 0)]); 
    # a straight line through the neighbours, so that a swelling partial is not called a rest
    S = np.stack([(w[:, None]*pad[i:i+2*HW+1]).sum(0) for i in range(n)]); return A, S, A-S
def events(Z, at, g, top):
    n = len(Z); fm = float(np.median(g[int(at[0]):int(at[-1])+1])); H = np.arange(C//2); F = H*fm; A, S, R = parts(Z, fm); ev = []; gain = 1-(np.hanning(2*HW+3)[1:-1]/np.hanning(2*HW+3)[1:-1].sum())[HW]; t = at/FR; M = [(F >= lo) & (F < hi) for lo, hi in REG if hi <= top*1.02]
    er = np.stack([(np.abs(R[:, m])**2).sum(1) for m in M], 1)/gain; ev_ = np.stack([(np.abs(S[:, m])**2).sum(1) for m in M], 1); k = max(5, int(.2*fm)|1); base = median_filter(er, (min(k, n|1), 1), mode="nearest")+1e-16; z = db(er/base); lev = db((np.abs(S[:, 1:C//4])**2).sum(1)); edge = np.minimum(np.arange(n), np.arange(n)[::-1]); strong = lev > lev.max()-14
    d1 = np.roll(np.real((R*np.roll(R, -1, 0).conj())[:, M[0]|M[1]]).sum(1), 0); e2 = er[:, :2].sum(1); alt = (A[2:-2]-(A[1:-3]+A[3:-1])/2); nxt = (A[2:-2]-(A[:-4]+A[4:])/2); u = (F > 100) & (F < 3000); q = np.zeros(n); q[2:-2] = db((np.abs(alt[:, u])**2).sum(1)/((np.abs(nxt[:, u])**2).sum(1)+1e-16)); al = db((np.abs(alt[:, u])**2).sum(1)/(np.abs(A[2:-2][:, u])**2).sum(1)); q[2:-2] = np.where(al > -26, q[2:-2], 0); q = np.convolve(q, np.ones(5)/5, "same")
    for a, b in runs((q > 6) & strong):
        if b-a >= 5: ev.append(("every second cycle differs", (a+b)//2, (b-a)/fm))
    c = np.r_[0, np.angle(A[1:, 1]*A[:-1, 1].conj())]/2/np.pi*1731+1200*np.log2(np.maximum(np.interp(at, np.arange(len(g)), g), 1)); m3 = lambda y, i: (np.median(y[max(0, i-5):max(1, i-1)], 0), np.median(y[i+1:i+5], 0))
    j = np.zeros(n); l = np.zeros(n); s = np.zeros(n); mp = max(6, min(24, int(5000/fm))); Lp = db(np.abs(A[:, 1:mp+1])**2); w = np.abs(S[:, 1:mp+1])**2; w = np.clip(db(w)-db(w.max(1, keepdims=True))+35, 0, 35)/35
    for i in range(6, n-6): p, q_ = m3(c, i); r_, r2 = m3(c, max(6, i-5)), m3(c, min(n-7, i+5)); j[i] = (q_-p)-.5*((r_[1]-r_[0])+(r2[1]-r2[0])); p, q_ = m3(lev, i); l[i] = q_-p; p, q_ = m3(Lp, i); d = q_-p; ww = w[i]; d = d-(d*ww).sum()/ww.sum(); s[i] = np.sqrt((d*d*ww).sum()/ww.sum())
    def peaks(y, lim, name, near=8):
        y = np.where(strong & (edge > 5), np.abs(y), 0); last = -99
        for i in np.argsort(-y):
            if y[i] < lim: break
            if all(abs(i-e[1]) > near for e in ev if e[0] == name): ev.append((name, int(i), float(y[i])))
    peaks(j, 60, "pitch jumps"); peaks(l, 5, "loudness jumps"); peaks(s, 7, "colour jumps"); hot = z > 9; wide = hot.sum(1) >= min(3, hot.shape[1])
    D = np.fft.irfft(np.where((F[None] > 1500) & (F[None] < top), np.c_[R], 0), C, axis=1)*C/2 if True else None; E = (D**2).reshape(n, 32, C//32).sum(2).ravel(); bm = np.repeat(median_filter((D**2).sum(1), min(k, n|1), mode="nearest"), 32)/32+1e-16; pk = db(np.convolve(E, np.ones(2)/2, "same")/bm).reshape(n, 32).max(1)
    for a, b in runs(wide & strong & (edge > 1)):
        if b-a <= 3 and pk[a:b].max() > 15: ev.append(("click", (a+b)//2, float(pk[a:b].max())))
    hi = z[:, 2:].max(1) > 6 if z.shape[1] > 2 else np.zeros(n, bool); hi = np.convolve(hi, np.ones(3), "same") >= 2
    for a, b in runs(hi & strong & (edge > 1)):
        if 3 <= b-a <= .08*fm+3 and not any(e[0] == "click" and a-2 <= e[1] <= b+2 for e in ev): ev.append(("burst of noise", (a+b)//2, (b-a)/fm))
    inner = strong & (edge > .05*fm) & (lev > lev.max()-9); size = [float(np.median(db(er[inner, i])-db(ev_[inner, i]))) if inner.any() else np.nan for i in range(len(M))]; lump = [float(np.maximum(0, er[inner, i]-3*base[inner, i]).sum()/er[inner, i].sum()) if inner.any() else np.nan for i in range(len(M))]; return dict(secs=n/fm, ssecs=strong.sum()/fm, isecs=float(inner.sum()/fm), ev=[(k_, float(t[i]), bool(inner[i]), v) for k_, i, v in ev], size=size, lump=lump, key=69+12*np.log2(fm/440))
def pooled(L):
    """{name: {group: {singer: number}}}: events a second of voice, inside held sound and at its borders, and how large the rest is"""
    G = {}; out = {}
    for g, w, how, r in L:
        if not (g.startswith("trained") and how != "song"): G.setdefault((g, w), []).extend(q for q in r if 54 <= q["key"] <= 74)
    for (g, w), R in G.items():
        ins, al = sum(q["isecs"] for q in R), sum(q["ssecs"] for q in R)
        if ins < 3 or al-ins < 1: continue
        E = [e for q in R for e in q["ev"]]; d = {}
        for k in KINDS: d[f"{k}, a second, held"] = sum(e[0] == k and e[2] for e in E)/ins; d[f"{k}, a second, at borders"] = sum(e[0] == k and not e[2] for e in E)/(al-ins)
        for i, (lo, hi) in enumerate(REG): v = [(q["size"][i], q["lump"][i], q["isecs"]) for q in R if len(q["size"]) > i and np.isfinite(q["size"][i])]; nm = f"{lo/1000:g}-{hi/1000:g} kHz"; d[f"rest against the voice, dB, {nm}"] = quantile([a[0] for a in v], [a[2] for a in v], [.5])[0] if v else np.nan; d[f"share of the rest that comes in lumps, {nm}"] = quantile([a[1] for a in v], [a[2] for a in v], [.5])[0] if v else np.nan
        for k, x in d.items(): out.setdefault(k, {}).setdefault(g, {})[w] = float(x)
    return out
def job(p, x=None):
    try: T = Take(p)
    except Exception: return None
    x4 = spline_filter1d(resample_poly(T.x, 2, 1), order=3); top = 7200 if "n20em" in str(p) else 10000; R = [events(Z, at, g, top) for Z, at, g in voiced(T, x4)]; return R or None
def spoil(p):
    """our own voice with 12 events of each kind put in at known times: how many are found within 40 ms, against what the untouched voice gives there"""
    T = Take(p); x = T.x; r = np.random.default_rng(zlib.crc32(p.encode())); base = job(p); V = [(a, b) for a, b in runs(T.v) if b-a > .4*FR]; out = {}; plain = voice.load
    for kind in KINDS:
        y = x.copy(); W = [V[i] for i in r.choice(len(V), min(12, len(V)), replace=False)]; when = []
        for a, b in W:
            c = int(r.integers(a+30, b-30)); s = c*HOP; when.append(c/FR); f0 = np.median(T.f[c-5:c+5]) or 300; n = int(.12*SR); i = slice(s, s+n); e = np.sqrt((x[s-2000:s+2000]**2).mean()); w = np.hanning(n)
            if kind == "every second cycle differs": y[i] *= 1+.35*np.cos(np.pi*f0*np.arange(n)/SR)*np.minimum(1, 4*w)
            elif kind == "loudness jumps": m = b*HOP-s; y[s:b*HOP] *= np.minimum(1, np.arange(m)/200)*(10**(-8/20)-1)+1
            elif kind == "click": y[s:s+40] += e*3*np.array([1, -1])[np.arange(40)//3 % 2]*np.exp(-np.arange(40)/10)
            elif kind == "burst of noise": n = int(.03*SR); z = sosfiltfilt(butter(4, [2500, 7000], "band", fs=SR, output="sos"), r.normal(size=n+400))[200:n+200]; y[s:s+n] += z/z.std()*e*.25*np.hanning(n)
            elif kind == "pitch jumps": m = b*HOP-s; t = np.arange(m); y[s:b*HOP] = np.interp(s+t*2**(1/12), np.arange(len(x)), x)
            else: m = b*HOP-s; z = sosfiltfilt(butter(2, [1200, 2600], "band", fs=SR, output="sos"), x)[s:b*HOP]; y[s:b*HOP] += z*4*np.minimum(1, np.arange(m)/200)
        voice.load = lambda *_: y; R = job(p); voice.load = plain; E = [e[1] for q in R for e in q["ev"] if e[0] == kind]; E0 = [e[1] for q in base for e in q["ev"] if e[0] == kind]; near = lambda t, L: any(abs(t-u) < .06 for u in L); out[kind] = (np.mean([near(t, E) for t in when]), np.mean([near(t, E0) for t in when]), len(E0)/sum(q["secs"] for q in base))
    return out
if __name__ == "__main__":
    import time; t0 = time.time()
    if sys.argv[1:] == ["check"]:
        with cf.ProcessPoolExecutor(PROCS) as ex: Q = list(ex.map(spoil, [str(EAR/f"radio/bright-{i}.wav") for i in range(1, 9)]))
        for k in KINDS: print(f"{k:28s} found {np.mean([q[k][0] for q in Q]):.2f}   there before {np.mean([q[k][1] for q in Q]):.2f}   events a second in the untouched voice {np.mean([q[k][2] for q in Q]):.2f}")
        sys.exit()
    w = sys.argv[1] if len(sys.argv) > 1 else "."; run(job, takes(w), "rest", some=w != "."); print(round(time.time()-t0), "s")
