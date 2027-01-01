"""python3 tools/flicker.py <tag...>: how fast each harmonic's strength and pitch flicker. iowa: dry and without vibrato, so what is left is the bow. vsco: vibrato and a room."""
import sys, re, concurrent.futures as cf; from common import *; from realsolo import key, track, HOP
from scipy.signal import butter, sosfiltfilt
R = [(3, 9), (9, 18), (18, 35), (35, 70)]; B = [(0, 1000), (1000, 2000), (2000, 3500), (3500, 6000), (6000, 10000)]
def job(a):
    p, k, who = a; x = load(p).mean(axis=1); e = np.sqrt(np.convolve(x**2, np.ones(2205)/2205, "same")); on = np.flatnonzero(e > .3*e.max()); x = x[on[0]+int(.5*SR):min(on[-1]-int(.25*SR), on[0]+int(3.6*SR))]
    if len(x) < SR: return None
    f = track(x, k)[:len(x)//HOP]; f0 = np.exp(np.log(f).mean()); ph = 2*np.pi*np.cumsum(np.interp(np.arange(len(x))/HOP, np.arange(len(f)), f))/SR; W = int(min(.02, max(.008, 2.2/f0))*SR)|1; w = np.hanning(W); w /= w.sum(); hp = 110; fr = SR/hp; am, pm = {}, {}
    n = np.sqrt((np.array([np.abs(np.convolve(x*np.exp(-1j*(h+.5)*ph), w, "same")[::hp]) for h in range(1, int(10000/f0))])**2).mean(axis=1))
    for h in range(1, int(10000/f0)):
        z = np.convolve(x*np.exp(-1j*h*ph), w, "same")[::hp][40:-40]; b = next(i for i, (lo, hi) in enumerate(B) if lo <= h*f0 < hi)
        if np.sqrt((np.abs(z)**2).mean()) < 4*n[h-1]: continue                       # drowned in noise: the flicker would be the noise's
        L = 20*np.log10(np.abs(z)+1e-9); q = np.unwrap(np.angle(z))
        for i, (lo, hi) in enumerate(R): so = butter(2, [lo, hi], "band", fs=fr, output="sos"); am.setdefault((b, i), []).append(sosfiltfilt(so, L).std()); pm.setdefault((b, i), []).append(sosfiltfilt(so, q).std())
    return who, {k: float(np.median(v)) for k, v in am.items()}, {k: float(np.median(v)) for k, v in pm.items()}
if __name__ == "__main__":
    J = [(p, key(p.name.split(".")[-3]), "iowa") for p in sorted((ROOT/"refs/iowa/orch").glob("Violin.arco.ff*stereo.aif"))]+[(p, key(m[1]), "vsco") for p in sorted((ROOT/"refs/vsco").glob("LLVln_ArcoVib_*_f.wav")) if (m := re.search(r"Vib_([A-G]b?\d)_", p.name))]
    for t in sys.argv[1:]: J += [(p, int(p.stem.split("_")[-1]), t) for p in sorted((ROOT/"out").glob(f"held_{t}_violin_*.wav"))]
    with cf.ProcessPoolExecutor(14) as ex: Q = [r for r in ex.map(job, J) if r]
    for title, c in (("strength, dB", 1), ("phase, radians", 2)):
        print(f"{title:16s}"+"".join(f"   {lo/1000:g}-{hi/1000:g} kHz".ljust(29) for lo, hi in B)); print("flicker rate Hz "+("  "+" ".join(f"{lo}-{hi}".rjust(6) for lo, hi in R))*len(B))
        for who in ["iowa", "vsco"]+sys.argv[1:]: print(f"{who:16s}"+"".join("  "+" ".join(f"{np.median(v):6.2f}" if (v := [r[c][b, i] for r in Q if r[0] == who and (b, i) in r[c]]) else "     -" for i in range(len(R))) for b in range(len(B))))
