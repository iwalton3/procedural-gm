"""KIND=.. python3 -I experiments/made-up/rasp.py [@N] <sound file or folder> ...   for "raspy", "buzzy", "robotic": what lies between the partials of a voice, wherever it is voiced, no words needed. The sound is stretched until every turn of the folds is equally long; then, over eight turns, all that is not on a partial or beside it is unsteadiness: breath, jumps from turn to turn, a second voice an octave lower. For six regions: loud (dB against the whole voice), between (dB of what is between the partials against what is on them), halves (how much of that lies half way between two partials, dB: over 0 = every other turn is different). By pitch, if there is enough of it. A folder: @N clips of it, the spread between them behind."""
import sys, os, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; ARG = sys.argv[1:]; sys.argv = ["", "", ""]; import numpy as np, alike as A, beside as B; import concurrent.futures as cf
SR = B.SR; BD = [(100, 500), (500, 1200), (1200, 2500), (2500, 4000), (4000, 6000), (6000, 9000)]; M, T = 256, 8; HZ = [(80, 180), (180, 240), (240, 320), (320, 520)]
def one(f):
    x = B.load(f)[:SR*14]; hz = A.follow(x, *A.RANGE[A.KIND]); ok = hz > 0; t = np.arange(len(hz))*.005
    if ok.sum() < 40: return f, []
    g = np.interp(np.arange(len(x))/SR, t[ok], hz[ok]); ph = np.cumsum(g)/SR
    for _ in range(2):                                                          # the followed pitch is a little coarse: let the lowest region say where the turns are
        n = int(ph[-1]*32); u = np.interp(np.arange(n)/32, ph, np.arange(len(x))); z = np.interp(u, np.arange(len(x)), x)*np.exp(-2j*np.pi*np.arange(n)/32); w = np.hanning(97); w /= w.sum(); z = np.convolve(z, w, "same"); a = np.unwrap(np.angle(z))/2/np.pi; a -= np.round(a[0]); ph = ph+np.interp(ph, np.arange(n)/32, a)
        if (np.diff(ph) <= 0).any(): ph = np.maximum.accumulate(ph)+np.arange(len(ph))*1e-9
    n = int(ph[-1]*M); u = np.interp(np.arange(n)/M, ph, np.arange(len(x)))
    k = np.arange(len(x)); y = np.interp(np.arange(len(x)*4)/4, k, x) if 0 else np.fft.irfft(np.r_[np.fft.rfft(x), np.zeros(len(x)*3//2)], len(x)*4)*4 if len(x) % 2 == 0 else np.fft.irfft(np.r_[np.fft.rfft(x[:-1]), np.zeros((len(x)-1)*3//2)], (len(x)-1)*4)*4; y = np.interp(u*4, np.arange(len(y)), y)
    top = np.percentile([np.sqrt((x[i:i+240]**2).mean()) for i in range(0, len(x)-240, 240)], 95); w = np.hanning(M*T); out = []
    for i in range(0, n-M*T, M*T//2):
        c = u[i:i+M*T]; s0, s1 = int(c[0]), int(c[-1]); fr = slice(int(s0/SR/.005), int(s1/SR/.005)+1); h = hz[fr]
        if (h <= 0).any() or h.max()/h.min() > 1.12 or np.sqrt((x[s0:s1]**2).mean()) < .2*top: continue
        l = [np.sqrt((x[q:q+240]**2).mean()) for q in range(s0, max(s0+1, s1-240), 240)]
        if max(l) > 2*min(l): continue                                          # a border between two sounds
        P = abs(np.fft.rfft(y[i:i+M*T]*w))**2; f0 = T*SR/(s1-s0); r = np.arange(len(P)) % T; hzs = np.arange(len(P))/T*f0; on = np.isin(r, (0, 1, T-1)); all_ = P[(hzs > 80) & (hzs < 9000)].sum(); row = [f0]
        for a, b in BD: q = (hzs >= a) & (hzs < b); e = P[q & on].sum()/3; v = P[q & ~on].sum()/(T-3); row += [10*np.log10(P[q].sum()/all_+1e-9), 10*np.log10(v*T/(e*3+1e-12)+1e-9), 10*np.log10(P[q & (r == T//2)].sum()/(v+1e-12)+1e-9)]
        out.append(row)
    return f, out
if __name__ == "__main__":
    N = 24
    if ARG[0][0] == "@": N = int(ARG.pop(0)[1:])
    J = []
    for a in ARG: J.append((a, sorted(glob.glob(a+"/*.wav"))[:: max(1, len(glob.glob(a+"/*.wav"))//N)][:N] if os.path.isdir(a) else [a]))
    f_ = lambda v: " ".join(f"{q:6.1f}" for q in v); print(f"{'kHz':26s}", "  loud", *[f"{a/1000:g}-{b/1000:g}" for a, b in BD], " | between | halves")
    with cf.ProcessPoolExecutor(12) as ex:
        R = dict(ex.map(one, sorted({f for _, F in J for f in F})))
        for a, F in J:
            for lo, hi in HZ:
                per = [np.median([r for r in R[f] if lo <= r[0] < hi], 0) for f in F if sum(lo <= r[0] < hi for r in R[f]) >= 6]
                if not per: continue
                m = np.median(per, 0); print(f"{os.path.basename(a.rstrip('/'))[-14:]:14s} {m[0]:4.0f} Hz {len(per):3d}", f_(m[1::3]), " |", f_(m[2::3]), " |", f_(m[3::3])); 
                if len(per) > 5: s = np.std(per, 0); print(f"{'':12s} between people", f_(s[1::3]), " |", f_(s[2::3]))
