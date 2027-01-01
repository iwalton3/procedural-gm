"""python3 -I tools/typical/cycles.py [groups]: the steady part of every sung note, eight cycles of the folds at a time: strength AND phase of the partials, the noise between them, and how the sound of four regions swells and fades within one cycle. Kept in work/ear/cycles.pkl for pulse.py, row.py and effort.py."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hear; from hear import *; from scipy.signal import lfilter
HM, BINS, MANY, WIN = 56, 64, 36, 6; REGIONS = [(500, 1000), (1000, 2000), (2000, 4000), (4000, 7000)]
def upside(x, v):
    """skew of what linear prediction leaves (Drugman 2013): its sign tells which way up a recording is"""
    y = resample_poly(x, 160, 441); W = 480; s = []
    for i in np.flatnonzero(v)[::40]:
        a = int(i*HOP*160/441)-W//2; f = y[max(0, a):a+W]
        if len(f) < W: continue
        f = f*np.hanning(W); r = np.correlate(f, f, "full")[W-1:W+18]; 
        if r[0] < 1e-9: continue
        R = r[np.abs(np.subtract.outer(np.arange(18), np.arange(18)))]+np.eye(18)*r[0]*1e-4; c = np.linalg.solve(R, r[1:19]); e = lfilter(np.r_[1, -c], 1, f)[20:]; s.append((e**3).mean()/(e**2).mean()**1.5)
    return float(np.mean(s)) if s else 0.
def folded(Z, fm):
    """energy of each region over the cycle: (cycles x regions x BINS), of the sound and of what one cycle has that its neighbours have not"""
    n = len(Z); out = []; full = rfft(Z.ravel()); D = np.zeros_like(Z); D[1:-1] = (Z[1:-1]-(Z[:-2]+Z[2:])/2)/1.5**.5
    for F in (full, rfft(D.ravel())):
        k = np.arange(len(F))*fm/n; e = []
        for lo, hi in REGIONS: g = np.clip((k-lo*.94)/(lo*.12), 0, 1)*np.clip((hi*1.06-k)/(hi*.12), 0, 1); G = np.zeros(n*C, complex); G[:len(F)] = F*g*2; m = n*BINS*8; H = np.concatenate([G[:m//2], np.zeros(m-m//2)]) if n*C > m else G; a = np.abs(np.fft.ifft(H))**2; e.append(a.reshape(n, BINS, 8).mean(2))
        out.append(np.stack(e, 1))
    return out
def job(p):
    try: T = Take(p)
    except Exception: return None
    if not T.N or not T.v.any(): return None
    x4 = spline_filter1d(resample_poly(T.x, 2, 1), order=3); hi = level(T.x, 1000, 4500)[:T.n]; mid = float(np.median([np.median(T.E[a:b]) for a, b, *_ in T.N])); out = []; N = [n for n in T.N if n[1]-n[0] >= .16*FR and n[1]+30 <= T.n and n[0] >= 30]
    if len(N) > MANY: N = [N[i] for i in np.linspace(0, len(N)-1, MANY).astype(int)]
    for a, b, m, va, vb in N:
        f = np.where(T.f > 0, T.f, np.nan).copy(); s = f[a:b]; ok = np.isfinite(s)
        if ok.sum() < 20: continue
        f[a:b] = np.interp(np.arange(b-a), np.flatnonzero(ok), s[ok]); f = np.nan_to_num(f, nan=float(np.median(f[a:b]))); e, h = T.E[a:b], hi[a:b]; good = (e > np.percentile(e, 85)-6) & (h > np.percentile(h, 75)-8); z = max(runs(good), key=lambda r: r[1]-r[0], default=(0, 0)); a1, b1 = a+z[0]+4, a+z[1]-4
        if b1-a1 < .1*FR: continue
        b1 = min(b1, a1+int(1.2*FR)); g = steadied(f, a1, b1-1, x4); g = g if g is None else steadied(g, a1, b1-1, x4); r = None if g is None else read(x4, g, a1, b1-1)
        if r is None: continue
        Z, at, i, S = r; H = np.arange(1, HM+1); P = np.abs(S[:, H*W])**2; Nz = (np.abs(S[:, H*W+3])**2+np.abs(S[:, H*W+4])**2+np.abs(S[:, H*W-3])**2+np.abs(S[:, H*W-4])**2)/4*W/1.5; one = P[:, :12].sum(1)/(P[:, :12].sum(1)+Nz[:, :12].sum(1)+1e-20); ok = np.flatnonzero(one > .8)
        if len(ok) < 2: continue
        ok = ok[np.linspace(0, len(ok)-1, min(WIN, len(ok))).astype(int)]; f0 = np.interp(at[np.minimum(i[ok]+W//2, len(at)-1)], np.arange(T.n), g); fm = float(np.median(f0)); en, no = folded(Z, fm); X = S[ok][:, H*W].copy(); ph = np.angle(X[:, 0]); env = np.zeros((2, len(ok), len(REGIONS), BINS), np.float32)
        for j, q in enumerate(ok):                                                       # the cosine of the 1st partial at its top is the beginning of the cycle
            sh = ph[j]/(2*np.pi)*BINS; u = (np.arange(BINS)-sh) % BINS
            for w_, G in enumerate((en, no)): m_ = G[i[q]:i[q]+W].mean(0); env[w_, j] = [np.interp(u, np.arange(BINS+1), np.r_[y, y[0]]) for y in m_]
        amp = np.sqrt((Z**2).mean(1)); J = next(((c, d) for c, d in T.J if c <= a < d), (a, b))
        out.append(dict(key=69+m/100, lev=float(np.median(T.E[a:b])-mid), t=a/FR, d=(b-a)/FR, place=(a-J[0])/max(1, J[1]-J[0]), f0=f0.astype(np.float32), X=X.astype(np.complex64), N=Nz[ok].astype(np.float32), env=env, steady=(b1-a1)/FR, span=(a1/FR, b1/FR), shim=float(np.median(np.abs(20*np.log10(amp[1:]/amp[:-1]))))))
    return dict(up=upside(T.x, T.v), peak=hear.load.peak, mid=mid, notes=out) if out else None
if __name__ == "__main__":
    import time; t0 = time.time(); w = sys.argv[1] if len(sys.argv) > 1 else "."; run(job, takes(w, full=True), "cycles", some=w != "."); print(round(time.time()-t0), "s")
