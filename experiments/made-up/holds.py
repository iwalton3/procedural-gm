"""KIND=.. python3 -I experiments/made-up/holds.py name=<folder of wavs> ... [@N]   Izzie: "in Qwen, the higher regions turn into noise not harmonics", ours look like "stacked sinewaves". How long does a harmonic stay in step with the folds? The sound is stretched until every turn is equally long; then, over 8, 16 and 32 turns, the share of the power of each region that lies on multiples of the note, chance taken off (0 = noise, 1 = a perfect line). Breath lowers all three alike, folds that lose their step lower the long ones more."""
import sys, os, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; ARG = [a for a in sys.argv[1:] if a[0] != "@"]; MANY = int(([a[1:] for a in sys.argv[1:] if a[0] == "@"]+[32])[0]); sys.argv = ["", "x"]
from phases import *
ED = [300, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10500, 11800]; LONG = (8, 16, 32); M2 = 256
def job(f):
    x = B.load(f); ph, voiced, _ = track(x); n = int(ph[-1]*M2); u = np.interp(np.arange(n)/M2, ph, np.arange(len(x))); m = len(x)//2*2; y = np.fft.irfft(np.r_[np.fft.rfft(x[:m]), np.zeros(m*3//2)], m*4)*4; y = np.interp(u*4, np.arange(m*4), y); v = np.interp(u, np.arange(len(x)), voiced.astype(float)); f0 = np.interp(np.arange(n)/M2, ph[:-1], np.diff(ph)*SR); out = []
    for T in LONG:
        W = T*M2; w = np.hanning(W+1)[:-1]; on = np.zeros(len(ED)-1); al = np.zeros(len(ED)-1)
        for a in range(0, n-W, W//4):
            if v[a:a+W].min() < .99: continue
            P = abs(np.fft.rfft(y[a:a+W]*w))**2; g = np.median(f0[a:a+W]); fr = np.arange(len(P))/T*g; k = np.arange(len(P)) % T; near = (k <= 1) | (k == T-1)
            for i, (lo, hi) in enumerate(zip(ED, ED[1:])): q = (fr >= lo) & (fr < hi); s = P[q].sum()+1e-20; e = (x**2).mean()*1e-9; on[i] += P[q & near].sum()/(s+e); al[i] += 1
        c = 3/T; out.append((on/np.maximum(al, 1)-c)/(1-c) if al.min() > 0 else np.full(len(on), np.nan))
    return out
if __name__ == "__main__":
    print(A.KIND, "share of the power on the note's own multiples, over 8 / 16 / 32 turns; kHz", " ".join(f"{a/1000:g}-{b/1000:g}" for a, b in zip(ED, ED[1:])))
    for a in ARG:
        n, d = a.split("=", 1); F = sorted(glob.glob(d+"/*.wav")) if os.path.isdir(d) else [d]; F = F[::max(1, len(F)//MANY)][:MANY]
        with cf.ProcessPoolExecutor(10) as ex: R = np.array(list(ex.map(job, F)))
        for t, r in zip(LONG, np.nanmedian(R, 0)): print(f"  {n:10s}{t:3d}", " ".join(f"{v:7.2f}" for v in r))
