"""python3 tools/noise.py [wav...]: the noises of singing, a Japanese singer (refs/jsut-song, echo-free room, measured only) beside ours (voice alone, dry).
Breaths before a phrase, S and SH, and the air inside held vowels: their colour in third octaves, and how deeply the air pulses with the folds."""
import sys, concurrent.futures as cf; from common import *; from realsing import f0track, HOP
from scipy.signal import butter, sosfiltfilt, hilbert
FR = SR/HOP; T = [400*2**(i/3) for i in range(17)]
def runs(m): d = np.flatnonzero(np.diff(np.r_[0, m.astype(int), 0])); return list(zip(d[::2], d[1::2]))
def colour(x, a, b):
    s = x[a:b]; n = 2048; W = np.hanning(n); P = np.mean([np.abs(np.fft.rfft(s[i:i+n]*W))**2 for i in range(0, max(1, len(s)-n), 512)] if len(s) > n else [np.abs(np.fft.rfft(np.pad(s, (0, n-len(s)))*W))**2], axis=0); f = np.fft.rfftfreq(n, 1/SR)
    e = np.array([P[(f >= c/1.122) & (f < c*1.122)].sum() for c in T]); return 10*np.log10(e/e.sum()+1e-9)
def job(p):
    x = load(p).mean(axis=1); f = f0track(x); n = len(f); sq = lambda lo, hi: (lambda y: 10*np.log10(np.convolve(y**2, np.ones(441)/441, "same")[::HOP][:n]+1e-12))(sosfiltfilt(butter(4, [lo, hi], "band", fs=SR, output="sos"), x)); E, lo, hi = sq(80, 16000), sq(150, 1500), sq(4500, 14000); v = f > 0; ref = np.median(E[v]); fl = np.percentile(E, 3); out = dict(breath=[], hiss=[], pulse=[], level=[])
    for a, b in runs(~v):
        L = b-a; k = slice(a, b)
        s = (hi[k] > lo[k]+10) & (E[k] > ref-32)
        for i, j in runs(s):
            if j-i > .04*FR: out["hiss"].append(colour(x, (a+i)*HOP, (a+j)*HOP)); out["level"].append(float(E[a+i:a+j].max()-ref))
        q = (E[k] > max(ref-46, fl+9)) & (E[k] < ref-13) & (hi[k] < lo[k]+9) & (hi[k] > lo[k]-16)
        for i, j in runs(q):
            if j-i > .11*FR and L > .2*FR: out["breath"].append(colour(x, (a+i+4)*HOP, (a+j-4)*HOP))
    y = sosfiltfilt(butter(4, [9000, 15000], "band", fs=SR, output="sos"), x); e = np.abs(hilbert(y))
    for a, b in runs(v & (E > ref-8)):
        if b-a < .25*FR: continue
        a += 8; b -= 8; ph = 2*np.pi*np.cumsum(np.interp(np.arange(a*HOP, b*HOP)/HOP, np.arange(a, b), f[a:b]))/SR; z = e[a*HOP:b*HOP]; W = 2205; K = len(z)//W
        if K: out["pulse"].append(float(np.median([2*np.abs((z[i*W:i*W+W]*np.exp(-1j*ph[i*W:i*W+W])).mean())/z[i*W:i*W+W].mean() for i in range(K)])))
    return out
if __name__ == "__main__":
    ja = sorted((ROOT/"refs/jsut-song").rglob("*.wav")); ours = [pathlib.Path(p) for p in sys.argv[1:]]
    with cf.ProcessPoolExecutor(12) as ex: R = list(ex.map(job, ja+ours))
    S = [("Japanese", {k: sum((r[k] for r in R[:len(ja)]), []) for k in R[0]})]+[(p.stem[-10:], r) for p, r in zip(ours, R[len(ja):])]
    for k in ("breath", "hiss"):
        print(f"{k}: dB per third octave"); print(" "*16+" ".join(f"{t/1000:4.1f}" if t >= 1000 else f"{t:4.0f}" for t in T))
        for n, r in S: print(f"{n:10s} {len(r[k]):4d} "+(" ".join(f"{q:4.0f}" for q in np.median(r[k], axis=0)) if r[k] else "none"))
    for n, r in S: print(f"{n:10s} loudest hiss {np.median(r['level']):.0f} dB against the voice; air at 9-15 kHz pulses with the folds: {np.median(r['pulse']):.2f} [{np.percentile(r['pulse'], 25):.2f} {np.percentile(r['pulse'], 75):.2f}]")
