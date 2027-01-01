"""python3 -I experiments/consonants/combs.py <folder of twincheck.py>[,<folder>] [F]   has a hiss dips and peaks of its own? The middle half of every F in 28 bands from .9 to 11 kHz, a slope and a bow taken off. What is left goes together (r) between two F of the same person before the same vowel, before other vowels, and between two people of one kind; and in the means of a person: how deep the dips are, and how much of that chance alone would leave."""
import sys, os, glob, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, SR
SND = sys.argv[2] if len(sys.argv) > 2 else "F"; ED = np.geomspace(900, 11000, 29); MID = np.sqrt(ED[1:]*ED[:-1])
def one(f):
    try: c = Clip(f)
    except Exception: return []
    o = []
    for i, (w, p, a, b, *_) in enumerate(c.T):
        if p != SND or b-a < .06 or i+1 >= len(c.T): continue
        y = c.x[int((a+.25*(b-a))*SR):int((b-.2*(b-a))*SR)]; W = 512; H = 128; P = np.mean([np.abs(np.fft.rfft(y[k:k+W]*np.hanning(W), 4096))**2 for k in range(0, max(1, len(y)-W), H)], 0) if len(y) > W+H else None
        if P is None: continue
        q = np.fft.rfftfreq(4096, 1/SR); L = np.array([10*np.log10(P[(q >= u) & (q < v)].mean()+1e-14) for u, v in zip(ED, ED[1:])]); x = np.log2(MID/3000); L -= np.polyval(np.polyfit(x, L, 2), x); o.append((os.path.basename(f)[:-4].split("-")[1], c.T[i+1][1], L))
    return o
if __name__ == "__main__":
    F = [f for d in sys.argv[1].split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".json")]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: R = [r for L in ex.map(one, F, chunksize=8) for r in L]
    C = collections.defaultdict(list); kind = lambda w: next(k for k in ("man", "warm", "high") if k in w)
    for i, (w, n, L) in enumerate(R):
        for v, m, M in R[i+1:]:
            if kind(w) == kind(v): C["same person, same sound behind it" if w == v and n == m else "same person, another sound" if w == v else "two people, same sound" if n == m else "two people"].append(np.corrcoef(L, M)[0, 1])
    print(len(R), SND, "of", len({r[0] for r in R}), "people"); [print(f"  {k}: r {np.mean(v):.2f} ({len(v)})") for k, v in sorted(C.items())]
    for w in sorted({r[0] for r in R}):
        X = np.array([L for v, _, L in R if v == w])
        if len(X) > 9: m = X.mean(0); j = int(m.argmin()); print(f"  {w:10s} {len(X):3d}  deepest {m.min():5.1f} dB at {MID[j]/1000:.1f} kHz, highest {m.max():4.1f} at {MID[int(m.argmax())]/1000:.1f}; spread {m.std():.1f} dB, by chance {X.std(0).mean()/len(X)**.5:.1f}")
