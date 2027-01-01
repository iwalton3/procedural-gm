"""python3 -I tools/typical/picture.py [groups]: what an ear and the first station behind it would make of a voice, phrase by phrase. 30 bands of a cochlea (gammatone, 80 Hz to 10 kHz), the envelope of each to the power of .3, then the statistics of McDermott & Simoncelli 2011 and the rates and scales of Chi, Ru & Shamma 2005.
Keeps one vector for each phrase in work/ear/picture.pkl; `check` proves the parts on made-up sounds."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hear import *; from scipy.fft import next_fast_len
FS, FE, NB = 22050, 200, 30; erbs = lambda f: 21.4*np.log10(1+.00437*f); hz = lambda e: (10**(e/21.4)-1)/.00437
CF = hz(np.linspace(erbs(80), erbs(10000), NB)); RATES = np.array([.5, 1, 2, 4, 8, 16, 32, 64]); SCALES = np.array([0, .05, .1, .2, .5])          # cycles per ERB: up to one ripple in 20 bands, in 10, in 5, finer
def bands(x):
    """envelopes of all bands, 200 a second: (bands x time)"""
    y = resample_poly(x, 1, 2); n = next_fast_len(len(y)); X = np.fft.fft(y, n); f = np.fft.fftfreq(n, 1/FS); out = []
    for c in CF: b = 1.019*24.7*(.00437*c+1); H = np.where(f > 0, 2/(1+1j*(f-c)/b)**4, 0); e = np.abs(np.fft.ifft(X*H))[:len(y)]; out.append(rate(e))
    return np.array(out)
K = np.sinc(np.arange(-660, 661)/FS*2*88)*np.kaiser(1321, 8); K /= K.sum(); STEP = FS/FE
def rate(e): y = fftconvolve(e, K, "same"); return np.maximum(np.interp(np.arange(0, len(e), STEP), np.arange(len(e)), y), 1e-7)
def stats(E):
    """E: bands x time of one phrase, linear envelopes. {name: number or one number a band}"""
    C = E**.3; n = C.shape[1]; m = C.mean(1); Z = C/m[:, None]-1; s = Z.std(1)+1e-9; d = {}; p = (E**2).mean(1); d["level"] = db(p/p.sum()); d["spread"] = s; d["skew"] = (Z**3).mean(1)/s**3; d["kurtosis"] = (Z**4).mean(1)/s**4
    R = np.corrcoef(Z)
    for k in (1, 3, 6, 12): v = np.full(NB, np.nan); v[:NB-k] = np.diag(R, k); d[f"in step with band +{k}"] = v
    w = np.hanning(n); w = w/np.sqrt((w**2).sum()); F = np.fft.rfft((Z-(Z*w).sum(1, keepdims=True)/w.sum())*w, axis=1); P = np.abs(F)**2*2/n; f = np.fft.rfftfreq(n, 1/FE)
    for a in RATES: k = (f >= a/2**.5) & (f < a*2**.5); d[f"rate {a:g}"] = db(P[:, k].sum(1)) if k.any() and n/FE > 1.5/a else np.full(NB, np.nan)
    tot = P[:, (f >= 1.4) & (f < 90)].sum(1); d["share of rates over 11"] = db(P[:, (f >= 11.3) & (f < 90)].sum(1)/tot)
    A = np.fft.fft(Z*w, 2*NB, axis=0); Q = np.abs(np.fft.fft(A, axis=1))**2; ft = np.fft.fftfreq(n, 1/FE); fs = np.abs(np.fft.fftfreq(2*NB, (erbs(10000)-erbs(80))/(NB-1))); al = Q[:, (np.abs(ft) > 1.4) & (np.abs(ft) < 45)].sum()
    d["rate x scale"] = np.array([[db(Q[(fs >= SCALES[j])*(fs < SCALES[j+1])][:, (np.abs(ft) >= a/2**.5) & (np.abs(ft) < a*2**.5)].sum()/al) for j in range(4)] for a in RATES[2:7]])
    up, dn = (Q[1:NB][:, (ft > 1.4) & (ft < 45)].sum(), Q[1:NB][:, (ft < -1.4) & (ft > -45)].sum()); d["rising over falling"] = np.array(db(up/dn))
    L = 20*np.log10(E); g = L.max(1, keepdims=True); L = np.maximum(L, g-45); D = L[:, 4:]-L[:, :-4]; d["rise in 20 ms, dB"] = np.percentile(D, 98, axis=1); d["fall in 20 ms, dB"] = -np.percentile(D, 2, axis=1); d["change in 20 ms, middle, dB"] = np.median(np.abs(D), 1)
    c = (CF[:, None]*E**2).sum(0)/(E**2).sum(0); d["centroid moves, share"] = np.array(np.std(np.log2(c)))
    dz = np.sqrt((np.diff(Z[:, ::4], axis=1)**2).mean(0)); d["whole picture changes, middle"] = np.array(np.median(dz)); d["whole picture changes, top tenth over middle"] = np.array(np.percentile(dz, 90)/(np.median(dz)+1e-9)); return d
def job(p):
    T = Take(p); E = bands(T.x); out = []
    for a, b in T.J:
        v = np.flatnonzero(T.v[a:b])+a
        if len(v) < 60: continue
        a, b = max(a, v[0]-10), min(b, v[-1]+10); k = np.nanmedian(T.c[a:b])/100+69
        if not (1.5 <= (b-a)/FR <= 14 and T.v[a:b].mean() > .5 and 56 <= k <= 72): continue
        i, j = int(a/FR*FE), int(b/FR*FE); s = stats(E[:, i:j]); s = {q: np.asarray(v, np.float32) for q, v in s.items()}
        if "n20em" in str(p): s = {q: (np.where(CF > 7300, np.nan, v) if v.shape == (NB,) else v) for q, v in s.items()}
        out.append(dict(key=float(k), secs=(b-a)/FR, s=s))
    return out or None
def check():
    r = np.random.default_rng(1); n = 4*SR; t = np.arange(n)/SR; print("a tone of 1 kHz whose loudness swings 8 times a second by a half: spread, and the rate where most of it lies"); x = np.sin(2*np.pi*1000*t)*(1+.5*np.sin(2*np.pi*8*t)); E = bands(np.pad(x, (0, 100))); s = stats(E[:, 40:-40]); k = np.argmin(np.abs(CF-1000)); e = (1+.5*np.sin(2*np.pi*8*t))**.3; print(f"  spread {s['spread'][k]:.3f}, should be {e.std()/e.mean():.3f}; by rate", {float(a): round(float(s[f'rate {a:g}'][k]), 1) for a in RATES}, f"should be {10*np.log10(e.var()/e.mean()**2):.1f} at 8")
    x = r.normal(size=n); s = stats(bands(x)[:, 40:-40]); print("white noise: neighbours in step", np.round(np.nanmedian(s["in step with band +1"]), 2), " bands 6 apart", np.round(np.nanmedian(s["in step with band +6"]), 2), "kurtosis", np.round(np.median(s["kurtosis"]), 2)); print("bands in Hz", CF.round())
if __name__ == "__main__":
    if sys.argv[1:] == ["check"]: check()
    else: import time; t0 = time.time(); w = sys.argv[1] if len(sys.argv) > 1 else "."; run(job, takes(w), "picture", some=w != "."); print(round(time.time()-t0), "s")
