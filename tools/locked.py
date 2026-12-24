"""python3 tools/locked.py [--vibrato] [voice...]: how firmly the harmonics of a held note are locked to each other, real singers (VocalSet, straight tone or with vibrato) beside ours (out/vow_*.wav).
A vocoder moves them all together. Level: how far each harmonic moves by itself, by speed. Together: how alike neighbours move. Phase: how far a harmonic strays from h times the first."""
import sys, re, concurrent.futures as cf; from common import *; from realsing import notes, HOP
FR = SR/HOP; BANDS = [(1.5, 5), (5, 12), (12, 30)]
def part(y, lo, hi): F = np.fft.rfft(y-np.polyval(np.polyfit(np.arange(len(y)), y, 2), np.arange(len(y)))); f = np.fft.rfftfreq(len(y), 1/FR); F[(f < lo) | (f >= hi)] = 0; return np.fft.irfft(F, len(y))[8:-8]
def job(a):
    p, who = a; x = load(p).mean(axis=1); f, N = notes(x, .6); out = []
    for i, j in N:
        i += 40; j = min(j-24, i+300)
        if j-i < 90: continue
        s = x[i*HOP:j*HOP]; fs = np.interp(np.arange(len(s))/HOP, np.arange(j-i), f[i:j]); ph = 2*np.pi*np.cumsum(fs)/SR; f0 = float(np.exp(np.log(f[i:j]).mean())); W = 1024; w = np.hanning(W); w /= w.sum(); Z = []
        for h in range(1, 25):
            if h*f0 > 9000: break
            Z.append(np.convolve(s*np.exp(-1j*h*ph), w, "valid")[::HOP])
        Z = np.array(Z); L = 20*np.log10(np.abs(Z)+1e-7); top = L.mean(axis=1).max(); r = dict(who=who, f0=f0, lev=[], tog=[], pha=[])
        good = [h for h in range(len(Z)) if L[h].mean() > top-50]
        for h in good: r["lev"].append((h+1, (h+1)*f0, [float(part(L[h], *b).std()) for b in BANDS]))
        for h in good:
            if h+1 in good: u, v = part(L[h], 1.5, 12), part(L[h+1], 1.5, 12); r["tog"].append(((h+1)*f0, float((u*v).mean()/(u.std()*v.std()+1e-9))))
            if h: q = np.unwrap(np.angle(Z[h])-(h+1)*np.unwrap(np.angle(Z[0]))); r["pha"].append(((h+1)*f0, [float(part(q, *b).std()) for b in BANDS]))
        out.append(r)
    return out
if __name__ == "__main__":
    V = sys.argv[1:] or ["natural", "clear"]; STYLE = "vibrato" if "--vibrato" in V else "straight"; V = [v for v in V if v != "--vibrato"]; J = [(p, "real") for p in sorted((ROOT/"refs/vocalset").glob(f"f*_*_{STYLE}_[aeiou].wav"))]+[(ROOT/f"out/vow_{v}_{q}.wav", v) for v in V for q in "aeiou"]
    with cf.ProcessPoolExecutor(12) as ex: R = [r for r in sum(ex.map(job, J), []) if 240 < r["f0"] < 640]
    RG = [(200, 900), (900, 2000), (2000, 4000), (4000, 9000)]; print("notes:", {k: sum(r["who"] == k for r in R) for k in ["real"]+V})
    def show(t, get):
        for lo, hi in RG:
            print(f"{t:44s}{lo:5d}-{hi:4d} Hz ", end="")
            for k in ["real"]+V: a = [z for r in R if r["who"] == k for z in get(r, lo, hi)]; print(f"  {k} {np.median(a):6.2f}"+(f" [{np.percentile(a, 25):5.2f} {np.percentile(a, 75):5.2f}]" if k == "real" else "") if a else f"  {k}   -", end="")
            print()
    for n, b in enumerate(BANDS): show(f"level movement at {b[0]:g}-{b[1]} Hz, dB", lambda r, lo, hi: [v[n] for _, f, v in r["lev"] if lo <= f < hi])
    show("neighbours move together, 1 = locked", lambda r, lo, hi: [v for f, v in r["tog"] if lo <= f < hi])
    for n, b in enumerate(BANDS): show(f"phase wander at {b[0]:g}-{b[1]} Hz, radians", lambda r, lo, hi: [v[n] for f, v in r["pha"] if lo <= f < hi])
