"""python3 tools/buzz.py [voice...]: how buzzy a voice is. In each band: how deeply the sound pulses once per cycle of the folds (0 = steady, 1 = fully on and off),
how alike one cycle is to the next (1 = a machine), and how peaky it is. Held notes of real singers (VocalSet) beside ours (out/vow_*.wav, tools/vowels.mjs)."""
import sys, re, collections, concurrent.futures as cf; from common import *; from realsing import notes
from scipy.signal import butter, sosfiltfilt, hilbert
B = [(700, 1500), (1500, 3000), (3000, 6000), (6000, 10000)]
def job(a):
    p, who, vow = a; x = load(p).mean(axis=1); f, N = notes(x, .45); out = []; Y = [sosfiltfilt(butter(4, [lo, hi], "band", fs=SR, output="sos"), x) for lo, hi in B]
    for i, j in N:
        i += 24; j = min(j-16, i+300)
        if j-i < 60: continue
        s = slice(i*220, j*220); fs = np.interp(np.arange(i*220, j*220)/220, np.arange(i, j), f[i:j]); ph = 2*np.pi*np.cumsum(fs)/SR; r = dict(who=who, v=vow, f0=float(np.exp(np.log(f[i:j]).mean())), pulse=[], same=[], peak=[])
        for y in Y:
            z = y[s]; e = np.abs(hilbert(z)); W = 2205; k = len(e)//W
            m = lambda v: np.array([np.abs(v[q*W:q*W+W].mean()) for q in range(k)]); r["pulse"].append(float(np.median(2*m(e*np.exp(-1j*ph))/m(e))))
            r["peak"].append(float(np.median([20*np.log10(np.abs(z[q*W:q*W+W]).max()/np.sqrt((z[q*W:q*W+W]**2).mean()+1e-20)) for q in range(k)])))
            t = np.arange(len(z)); per = SR/fs; u = t+per; ok = u < len(z)-1; w = np.interp(u[ok], t, z); a0 = z[ok]; c = [];
            for q in range(len(a0)//W): g, h = a0[q*W:q*W+W], w[q*W:q*W+W]; c.append((g*h).sum()/np.sqrt((g*g).sum()*(h*h).sum()+1e-20))
            r["same"].append(float(np.median(c)))
        out.append(r)
    return out
if __name__ == "__main__":
    V = sys.argv[1:] or ["natural", "idol", "low"]
    J = [(p, "real", m[1]) for p in sorted((ROOT/"refs/vocalset").glob("*.wav")) if (m := re.match(r"f\d+_(?:long|scales)_(?:straight|vibrato)_([aeiou])", p.name))]+[(ROOT/f"out/vow_{v}_{q}.wav", v, q) for v in V for q in "aeiou"]
    with cf.ProcessPoolExecutor(14) as ex: R = sum(ex.map(job, J, chunksize=2), [])
    R = [r for r in R if 240 < r["f0"] < 640]; print(collections.Counter(r["who"] for r in R))
    for k in ("pulse", "same", "peak"):
        print(k)
        for b, (lo, hi) in enumerate(B): q = np.percentile([r[k][b] for r in R if r["who"] == "real"], [25, 50, 75]); print(f"  {lo:5d}-{hi:5d} Hz  real {q[1]:5.2f} [{q[0]:5.2f} {q[2]:5.2f}]  "+"  ".join(f"{v} {np.median([r[k][b] for r in R if r['who'] == v]):5.2f}" for v in V))
