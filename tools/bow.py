"""python3 tools/bow.py <tag...>: held violin notes with vibrato, real ones (VSCO 2, refs/vsco) beside ours (tools/held.mjs). Medians over the notes.
level: harmonics per band, dB of total. noise: halfway between harmonics, against the harmonics of the band. fast: how much a harmonic's strength moves quicker than
the vibrato (10-60 Hz), dB. slow: slower than that. alike: do neighbouring harmonics move together (1) or each by itself (0). pulse, same: as in buzz.py. wide: 1 - how alike left and right are"""
import sys, re, concurrent.futures as cf; from common import *; from realsolo import key, track, hz, HOP
from scipy.signal import butter, sosfiltfilt, hilbert
B = [(0, 1000), (1000, 2000), (2000, 3500), (3500, 6000), (6000, 10000), (10000, 15000)]
def job(a):
    p, k, who = a; xs = load(p); x = xs.mean(axis=1); e = np.sqrt(np.convolve(x**2, np.ones(2205)/2205, "same")); on = np.flatnonzero(e > .3*e.max()); a0, z0 = on[0]+int(.5*SR), min(on[-1]-int(.25*SR), on[0]+int(3.6*SR)); x = x[a0:z0]; xs = xs[a0:z0]; f = track(x, k)[:len(x)//HOP]
    f0 = np.exp(np.log(f).mean()); fi = np.interp(np.arange(len(x))/HOP, np.arange(len(f)), f); ph = 2*np.pi*np.cumsum(fi)/SR; W = int(min(.03, max(.010, 3.2/f0))*SR)|1; w = np.hanning(W); w /= w.sum(); H, N = [], []; hp = 110
    for h in range(1, int(15000/f0)): H.append(2*np.abs(np.convolve(x*np.exp(-1j*h*ph), w, "same")[::hp])); N.append(2*np.abs(np.convolve(x*np.exp(-1j*(h+.5)*ph), w, "same")[::hp]))
    H, N = np.array(H)[:, 40:-40], np.array(N)[:, 40:-40]; P, Q = (H**2).mean(axis=1), (N**2).mean(axis=1); T = P.sum(); F = f0*np.arange(1, len(P)+1); L = 20*np.log10(H+1e-9); r = dict(who=who, k=k, f0=f0, level=[], noise=[], fast=[], slow=[], alike=[], pulse=[], same=[], wide=[])
    r["harm"] = (10*np.log10(P/T+1e-9)).tolist(); fr = SR/hp; so = lambda lo, hi: butter(2, [lo, hi], "band", fs=fr, output="sos"); fast, slow = [np.array([sosfiltfilt(so(*b), v) for v in L]) for b in ((10, 60), (.5, 8))]
    c = 1200*np.log2(f/f0); q = np.arange(len(c)); d = c-np.polyval(np.polyfit(q, c, 3), q); S = np.abs(np.fft.rfft(d*np.hanning(len(d)), 8192)); fq = np.arange(len(S))*SR/HOP/8192; m = (fq > 3.5) & (fq < 8.5); i = int(np.argmax(S*m)); r["vib"], r["rate"] = float(2*S[i]/np.hanning(len(d)).sum()), float(fq[i])
    for lo, hi in B:
        s = (F >= lo) & (F < hi); g = s & (P > T*1e-6); nan = float("nan"); r["level"].append(10*np.log10(P[s].sum()/T+1e-9) if s.any() else nan); r["noise"].append(10*np.log10(Q[s].sum()/P[s].sum()) if s.any() else nan)
        r["fast"].append(float(np.median(fast[g].std(axis=1))) if g.any() else nan); r["slow"].append(float(np.median(slow[g].std(axis=1))) if g.any() else nan); j = np.flatnonzero(g); r["alike"].append(float(np.mean([np.corrcoef(fast[u], fast[u+1])[0, 1] for u in j if u+1 in j])) if len(j) > 1 else nan)
        y = np.array([sosfiltfilt(butter(4, [max(lo, 150), hi], "band", fs=SR, output="sos"), v) for v in xs.T]); z = y.mean(axis=0); en = np.abs(hilbert(z)); W2 = 2205; K = len(z)//W2; mean = lambda v: np.array([np.abs(v[u*W2:u*W2+W2].mean()) for u in range(K)]); r["pulse"].append(float(np.median(2*mean(en*np.exp(-1j*ph))/mean(en))))
        u = np.arange(len(z))+SR/fi; ok = u < len(z)-1; w1 = np.interp(u[ok], np.arange(len(z)), z); w0 = z[ok]; r["same"].append(float(np.median([(w0[v*W2:v*W2+W2]*w1[v*W2:v*W2+W2]).sum()/np.sqrt((w0[v*W2:v*W2+W2]**2).sum()*(w1[v*W2:v*W2+W2]**2).sum()+1e-20) for v in range(len(w0)//W2)]))); r["wide"].append(float(1-(y[0]*y[1]).sum()/np.sqrt((y[0]**2).sum()*(y[1]**2).sum()+1e-20)))
    return r
if __name__ == "__main__":
    tags = [a for a in sys.argv[1:] if a[0] != "-"]; J = [(p, key(m[1]), "real") for p in sorted((ROOT/"refs/vsco").glob("LLVln_ArcoVib_*_f.wav")) if (m := re.search(r"Vib_([A-G]b?\d)_", p.name))]; have = {k for _, k, _ in J}
    for t in tags: J += [(p, int(p.stem.split("_")[-1]), t) for p in sorted((ROOT/"out").glob(f"held_{t}_violin_*.wav")) if int(p.stem.split("_")[-1]) in have]
    with cf.ProcessPoolExecutor(14) as ex: R = list(ex.map(job, J))
    who = ["real"]+tags; print("keys", sorted(have)); print("vibrato cents / Hz   "+"   ".join(f"{w} {np.median([r['vib'] for r in R if r['who']==w]):.0f} / {np.median([r['rate'] for r in R if r['who']==w]):.1f}" for w in who))
    for n in ("level", "noise", "fast", "slow", "alike", "pulse", "same", "wide"):
        print(f"{n:6s} "+" ".join(f"{lo/1000:g}-{hi/1000:g}k".rjust(8) for lo, hi in B))
        for w in who: print(f"  {w:7s}"[:9].ljust(7)+" ".join(f"{np.nanmedian([r[n][b] for r in R if r['who']==w]):8.2f}" for b in range(len(B))))
    if "-v" in sys.argv:
        for k in sorted(have):
            for r in R:
                if r["k"] == k: print(k, r["who"].ljust(6), "level", " ".join(f"{v:4.0f}" for v in r["level"]), "| harm", " ".join(f"{v:3.0f}" for v in r["harm"][:16]), f"| vib {r['vib']:.0f}")
