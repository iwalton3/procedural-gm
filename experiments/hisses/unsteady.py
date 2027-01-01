"""OMP_NUM_THREADS=1 python3 -I experiments/hisses/unsteady.py rates <people of residual.py> <out of again.py> [step ...]  |  folds <folder> ...   the time side of the noise
  rates   how ragged the middle of S SH F TH is (15 ms off both ends): spread of its strength in four regions, dB, in four rates of change, and how alike two regions beside each other go. theirs against block (steady random noise of the same colour) and block-again (that once through the codec of the speech model): what the codec does by itself
  folds   Z V DH JH: how deep the noise goes up and down with the folds (first partial over a turn, 1 = down to nothing), the part that all hisses of a person share, and where it is strongest, as a share of a turn after the voice itself is strongest (300 to 3000 Hz)"""
import sys, os, json, glob, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, HERE+"/../shape", HERE+"/../reader"]; import numpy as np, soundfile as sf; from scipy.signal import butter, sosfiltfilt
SR = 24000; BANDS = [(1500, 3500), (3500, 6000), (6000, 8500), (8500, 11000)]; SOS = [butter(4, b, "band", fs=SR, output="sos") for b in BANDS]; RATES = [(8, 30), (30, 70), (70, 150), (150, 300)]
def ragged(f, spots):
    x, _ = sf.read(f); o = []
    if not any(p in ("S", "SH", "F", "TH") and b-a > .085 for _, p, a, b in spots): return o
    E = np.array([sosfiltfilt(s, x)**2 for s in SOS]); k = np.hanning(int(.004*SR)); k /= k.sum(); E = np.array([np.convolve(e, k, "same")[::24] for e in E])
    for _, p, a, b in spots:
        if p not in ("S", "SH", "F", "TH") or b-a < .085: continue
        e = 10*np.log10(E[:, int((a+.015)*1000):int((b-.015)*1000)]+1e-12); n = e.shape[1]; t = np.arange(n); e = e-np.array([np.polyval(np.polyfit(t, r, 2), t) for r in e]); w = np.hanning(n); P = np.abs(np.fft.rfft(e*w, 256, axis=1))**2/(w**2).sum()*2/256; f_ = np.fft.rfftfreq(256, .001); X = np.fft.rfft(e*w, 256, axis=1); q = []
        for lo, hi in RATES: m = (f_ >= lo) & (f_ < hi); q.append(P[:, m].sum(1)); 
        C = [[(X[i, m]*np.conj(X[i+1, m])).sum().real for i in range(3)]+[(np.abs(X[:, m])**2).sum(1)[j] for j in range(4)] for m in [(f_ >= lo) & (f_ < hi) for lo, hi in RATES]]; o.append((np.array(q), np.array(C)))
    return o
def folds(f):
    from bench import Turns; R = json.load(open(f[:-4]+".json")); x, _ = sf.read(f); k = len(x)//120; f0 = np.resize(440*2**((np.array(R["key5"])-69)/12), k); v = np.resize(np.array(R["voiced"]), k) > 0; T = Turns(x, f0, v); th = 2*np.pi*(T.ph % 1); z = np.exp(-1j*th); low = sosfiltfilt(butter(3, (300, 3000), "band", fs=SR, output="sos"), T.har)**2; hiss = [sosfiltfilt(s, T.rest)**2 for s in SOS]; kd = "mwh".index(os.path.basename(f).split("-")[0][-1]); o = []
    for p, a, b in R["phones"]:
        if p not in ("Z", "V", "DH", "JH") or b-a < .045 or v[int(a*200):int(b*200)].mean() < .8: continue
        i = slice(int((a+.005)*SR), int((b-.005)*SR)); r = (low[i]*z[i]).sum(); r /= abs(r)+1e-12; o.append((p, kd, os.path.basename(f), [2*(e[i]*z[i]).sum()/e[i].sum()*np.conj(r) for e in hiss], float(np.median(f0[int(a*200):int(b*200)+1]))))
    return o
if __name__ == "__main__":
    import concurrent.futures as cf; what, *A = sys.argv[1:]
    if what == "rates":
        _, D0, *S = A; S = S or ["theirs", "block", "block-again", "theirs-again"]; SP = json.load(open(D0+"/spots.json")); print("spread in dB, by rate of change", " ".join(f"{a}-{b}/s" for a, b in RATES), "for the regions", BANDS, "| likeness of neighbours by rate")
        with cf.ProcessPoolExecutor(6) as ex:
            for s in S: G = [g for r in ex.map(ragged, [f"{D0}/{s}/{n}.wav" for n in sorted(SP)], [SP[n] for n in sorted(SP)], chunksize=8) for g in r]; Q = np.sqrt(np.mean([g[0] for g in G], 0)); C = np.sum([g[1] for g in G], 0); print(f"{s:13s} {len(G)} hisses  "+"  ".join(" ".join(f"{v:.1f}" for v in Q[:, j]) for j in range(4))+"  |  "+" ".join(f"{np.mean([C[j, i]/np.sqrt(C[j, 3+i]*C[j, 4+i]) for i in range(3)]):.2f}" for j in range(4)))
    else:
        with cf.ProcessPoolExecutor(6) as ex: G = [g for r in ex.map(folds, [f for d in A for f in sorted(glob.glob(d+"/*.wav"))], chunksize=8) for g in r]
        rng = np.random.default_rng(1)
        for p in ("Z", "V", "DH", "JH"):
            for k, n in enumerate(("man", "warm", "high")):
                c = np.array([g[3] for g in G if g[0] == p and g[1] == k])
                if len(c) < 20: continue
                m = c.mean(0); one = np.sqrt(np.mean(np.abs(c)**2, 0)); print(f"{p:3s} {n:5s} {len(c):4d}  pitch {np.median([g[4] for g in G if g[0] == p and g[1] == k]):3.0f}  "+"  ".join(f"{lo/1000:.1f}-{hi/1000:.1f}k: shared {abs(m[j]):.2f} single {one[j]:.2f} at {(-np.angle(m[j])/2/np.pi) % 1:.2f}" for j, (lo, hi) in enumerate(BANDS)))
