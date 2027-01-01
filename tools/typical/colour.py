"""python3 tools/typical/colour.py [collection]: colour of the notes, how it moves in a phrase, how still a held vowel is, throat and slope. Needs voice.py; prints nothing about anybody, see tables.py."""
from voice import *; from scipy.signal import resample_poly, lfilter
NF = 8192; FQ = np.arange(NF//2+1)*SR/NF
def spectra(T, a, b, W=2646, step=4):
    i = np.arange(a, b, step); i = i[(i*HOP-W//2 >= 0) & (i*HOP+W//2 < len(T.x))]
    if not len(i): return i, None
    return i, np.abs(np.fft.rfft(np.stack([T.x[k*HOP-W//2:k*HOP+W//2] for k in i])*np.hanning(W), NF))**2
def partials(S, f, n=4): return np.array([S[max(0, int((h-.3)*f*NF/SR)):int((h+.3)*f*NF/SR)+2].sum() for h in range(1, n+1)])
def comb(S, f): k = (FQ > .6*f) & (FQ < 3000); h = FQ[k]/f; near = np.abs(h-np.round(h)) < .25; return S[k][near].sum()/(S[k].sum()+1e-12)
def held(T, a, b):
    """steadiness of a held vowel: each partial followed at its own pitch, and what lies halfway between two partials"""
    a, b = a+int(.04*FR), b-int(.04*FR)
    if b-a < .32*FR: return None
    b = min(b, a+int(1.6*FR)); W = 2048; x0 = a*HOP-W//2; x1 = b*HOP+W//2
    if x0 < 0 or x1 > len(T.x) or not (T.f[a:b] > 0).all(): return None
    s = T.x[x0:x1]; t = np.arange(len(s))/HOP+a-W/2/HOP; fi = np.interp(t, np.arange(T.n), np.where(T.f > 0, T.f, np.nan)); 
    if np.isnan(fi).any(): g = np.isfinite(fi); fi = np.interp(t, t[g], fi[g])
    ph = 2*np.pi*np.cumsum(fi)/SR; f0 = float(np.exp(np.log(T.f[a:b]).mean())); w = np.hanning(W); w /= w.sum(); L, M = [], []
    if f0 < 95: return None
    fr = lambda z: np.abs(np.lib.stride_tricks.sliding_window_view(z, W)[::HOP]@w)*2
    H = int(min(24, 8000/f0)); L = np.array([fr(s*np.exp(-1j*h*ph)) for h in range(1, H+1)]); M = np.array([fr(s*np.exp(-1j*(h+.5)*ph)) for h in range(1, H+1)]); P, Q = (L**2).mean(axis=1), (M**2).mean(axis=1); m = L.shape[1]; q = np.linspace(-1, 1, m); flat = lambda y: y-np.polyval(np.polyfit(q, y, 1), q)
    D = db(L**2); tot = db((L**2).sum(axis=0)); ok = db(P)-db(Q) > 8; r = dict(f0=f0, d=(b-a)/FR, loud=float(flat(tot).std())); R = np.array([flat(y-tot) for y in D]); A = np.array([flat(y) for y in D]); c = 1200*np.log2(T.f[a:a+m]/f0)/100
    for name, lo, hi in (("low", 2, 4), ("mid", 5, 10), ("top", 11, 20)):
        k = [h-1 for h in range(lo, min(hi, H)+1) if ok[h-1]]
        if len(k) < 2: continue
        r["wander_"+name] = float(np.median(A[k].std(axis=1))); r["own_"+name] = float(np.median(R[k].std(axis=1))); y = [np.corrcoef(R[i], R[i+1])[0, 1] for i in k if i+1 in k]
        if y: r["pair_"+name] = float(np.median(y))
        if c.std() > .08:                                      # how much of it only follows the pitch, across the edges of the resonances
            B = np.c_[np.ones(m), c, c**2]; z = []; sl = []
            for i in k: g, *_ = np.linalg.lstsq(B, A[i], rcond=None); z.append(1-((A[i]-B@g)**2).sum()/((A[i]-A[i].mean())**2).sum()); sl.append(abs(g[1]))
            r["bypitch_"+name] = float(np.median(z)); r["slope_"+name] = float(np.median(sl))
    if H > 1: r["h1"] = float(A[0].std())
    # quick against slow movement of single partials
    sm = lambda y, k: np.convolve(np.pad(y, k//2, "edge"), np.ones(k)/k, "valid")[:m]; k = [i for i in range(1, min(H, 12)) if ok[i]]
    if k: r["quick"] = float(np.median([(A[i]-sm(A[i], 21)).std() for i in k])); r["slow"] = float(np.median([sm(A[i], 21).std() for i in k]))
    fh = f0*np.arange(1, H+1)
    for lo, hi in ((0, 1000), (1000, 2000), (2000, 4000), (4000, 7500)):
        k = (fh >= lo) & (fh < hi)
        if k.any(): r[f"hnr{lo}"] = float(db(P[k].sum())-db(Q[k].sum()))
    d = 1200*np.log2(T.f[a:b]/f0); d = d-np.polyval(np.polyfit(np.arange(len(d)), d, 2), np.arange(len(d))); r["pitchmove"] = float(d.std())
    # cycle against cycle
    pos = a*HOP; per, amp = [], []
    while pos < b*HOP-3*SR/f0:
        T0 = SR/T.f[min(b-1, pos//HOP)]; n = int(round(T0)); s0 = T.x[pos:pos+n]; ks = range(max(20, int(T0*.93)), int(T0*1.07)+2); cc = np.array([np.dot(s0, T.x[pos+k:pos+k+n])/np.sqrt((s0**2).sum()*(T.x[pos+k:pos+k+n]**2).sum()+1e-15) for k in ks]); i = int(np.argmax(cc))
        if cc[i] < .7: pos += n; per.append(np.nan); amp.append(np.nan); continue
        e = 0 if i in (0, len(cc)-1) else .5*(cc[i-1]-cc[i+1])/(cc[i-1]-2*cc[i]+cc[i+1]-1e-12); per.append(ks[i]+e); amp.append(np.sqrt((s0**2).mean())); pos += n
    per, amp = np.array(per), np.array(amp); r["jitter"] = float(np.nanmedian(np.abs(per[1:-1]-(per[:-2]+per[1:-1]+per[2:])/3))/np.nanmean(per)*100) if len(per) > 12 else None; r["shimmer"] = float(np.nanmedian(np.abs(20*np.log10(amp[1:]/amp[:-1])))) if len(amp) > 12 else None
    # does the vowel move: broad bands, level taken out
    i, S = spectra(T, a, b); Z = db(np.array([S[:, (FQ >= lo) & (FQ < hi)].sum(axis=1) for lo, hi in zip(EDGES[:6], EDGES[1:7])])+1e-9); Z = Z-Z.mean(axis=0); n = Z.shape[1]//3
    if n: r["vowelmove"] = float(np.sqrt(((Z[:, :n].mean(axis=1)-Z[:, -n:].mean(axis=1))**2).mean())); r["vowelwander"] = float(np.sqrt(Z.var(axis=1).mean()))
    return r
def resonances(T):
    """first four resonances from linear prediction, only where the note is low enough to see them"""
    y = lfilter([1, -.97], 1, resample_poly(T.x, 1, 4)); fs = SR/4; W = 330; w = np.hanning(W); out = []
    for a, b, m, *_ in T.N:
        if 440*2**(m/1200) > 330: continue
        for i in range(a+5, b-5, 5):
            p = i*HOP//4-W//2
            if p < 0 or p+W > len(y): continue
            s = y[p:p+W]*w; r = np.correlate(s, s, "full")[W-1:W+12]; 
            if r[0] <= 0: continue
            r[0] *= 1.0001; A = np.array([1.]); e = r[0]
            for k in range(1, 13): g = -(A@r[k:0:-1])/e if k > 0 else 0; A = np.r_[A, 0]+g*np.r_[A, 0][::-1]; e *= 1-g*g
            z = np.roots(A); z = z[z.imag > 0]; f = np.angle(z)*fs/2/np.pi; bw = -np.log(np.abs(z))*fs/np.pi; k = (f > 200) & (f < 5300) & (bw < 700); o = np.argsort(f[k]); f, bw = f[k][o], bw[k][o]
            if len(f) >= 4: out.append((*f[:4], *bw[:4], T.f[i]))
    return np.array(out)
def job(p):
    T = Take(p)
    if len(T.N) < 5: return None
    V = vowels(p) or []; A = level(T.x, 1000, 5000)[:T.n]-level(T.x, 80, 1000)[:T.n]; r = dict(notes=[], held=[], phrases=[]); mid = np.median([np.median(T.E[a:b]) for a, b, *_ in T.N]); tot = np.zeros(NF//2+1); clean = []
    for a, b, m, *_ in T.N:
        if b-a < .15*FR: continue
        i, S = spectra(T, a+5, b-5)
        if S is None: continue
        g = [(partials(s, T.f[k]), s) for k, s in zip(i, S) if T.f[k] > 0 and comb(s, T.f[k]) > .8]
        if len(g) < 3: continue
        P = np.array([x for x, _ in g]); s = np.array([y for _, y in g]); s = s/s[:, (FQ > 60) & (FQ < 15000)].sum(axis=1, keepdims=True); tot += s.mean(axis=0)*len(g); B = [float(db(s[:, (FQ >= lo) & (FQ < hi)].sum(axis=1).mean()+1e-9)) for lo, hi in zip(EDGES, EDGES[1:])]; h = np.median(db(P)-db(P.sum(axis=1, keepdims=True)), axis=0)
        clean.append(len(g)/len(S)); r["notes"].append([round(69+m/100, 2), round(float(np.median(T.E[a:b])-mid), 1), round((b-a)/FR, 2), *[round(float(v), 1) for v in h], *[round(v, 1) for v in B]])
        for a0, b0 in V: q = held(T, max(a, a0), min(b, b0)) if min(b, b0)-max(a, a0) > .4*FR else None; r["held"] += [q] if q else []
    if not r["notes"]: return None
    r["solo"] = float(np.mean(clean))
    pure = np.zeros(T.n, bool)
    for a, b in V: pure[a:b] = True
    for a, b in T.J:                       # vowels only, or an M would pass for a dark vowel
        k = np.flatnonzero(T.v[a:b] & pure[a:b])+a
        if b-a < 1.0*FR or len(k) < 60: continue
        e, c = T.E[k], A[k]; n = len(k)//5; r["phrases"].append(dict(e=float(e.std()), a=float(c.std()), follow=float(np.polyfit(e, c, 1)[0]), r=float(np.corrcoef(e, c)[0, 1]), e0=float(np.median(e[:n])-np.median(e[2*n:3*n])), e1=float(np.median(e[-n:])-np.median(e[2*n:3*n])), a0=float(np.median(c[:n])-np.median(c[2*n:3*n])), a1=float(np.median(c[-n:])-np.median(c[2*n:3*n]))))
    third = lambda f: db(tot[(FQ >= f/2**(1/6)) & (FQ < f*2**(1/6))].mean()); fs = 500*2**(np.arange(0, 12)/3); y = np.array([third(f) for f in fs]); r["slope"] = float(np.polyfit(np.log2(fs), y+10*np.log10(fs)*0, 1)[0]); 
    # breath in the treble: how alike two neighbouring cycles are at 1.5 to 5 kHz (as in tools/style.py)
    y = sosfiltfilt(butter(4, [1500, 5000], "band", fs=SR, output="sos"), T.x); Z = []
    for i in np.flatnonzero(T.v & (T.E > T.ref-12))[::10]:
        t = SR/T.f[i]; m = int(4*t); a = i*HOP-m//2
        if a < 0 or a+m+t+3 > len(y): continue
        s = y[a:a+m]; best = max(float(np.dot(s, y[a+k:a+k+m])/np.sqrt(np.dot(s, s)*np.dot(y[a+k:a+k+m], y[a+k:a+k+m])+1e-15)) for k in range(int(t)-2, int(t)+4)); Z.append(10*np.log10(max(best, .01)/max(1-best, .001)))
    r["breath"] = med(Z); F = resonances(T); r["pitch"] = float(np.median(T.f[T.v]))
    if len(F) > 40: r["F"] = [float(v) for v in np.median(F[:, :4], axis=0)]; r["B"] = [float(v) for v in np.median(F[F[:, 8] < 220][:, 4:8], axis=0)] if (F[:, 8] < 220).sum() > 40 else None; r["spacing"] = float(np.median((F[:, 2]/2.5+F[:, 3]/3.5)/2)); r["lpc"] = len(F)
    return r
if __name__ == "__main__": each(job, "colour")
