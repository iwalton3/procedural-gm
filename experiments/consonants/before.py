"""python3 -I experiments/consonants/before.py <folder of twincheck.py>[,<folder>]   is a stop at the end of a word let go before the consonant of the next one? In the time from the middle of its closure to 25 ms after the next sound begins, a moment of at least 5 ms with noise over 3.5 kHz (T D), 1.2 to 3.5 (K G) or .5 to 2.5 kHz (P B) while there is no voice (80 to 900 Hz under -20 dB): percent of the times, its level (middle, dB against the vowel), and ms of silence before it. Only pairs whose second sound is no noise itself (W L R Y M N DH) can be read."""
import sys, os, glob, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, SR, butter, sosfiltfilt
B = lambda *b: butter(4, b, "bandpass", fs=SR, output="sos"); REG = {"T": B(3500, 10000), "D": B(3500, 10000), "K": B(1200, 3500), "G": B(1200, 3500), "P": B(500, 2500), "B": B(500, 2500)}; LOW = B(80, 900 if False else 450)
def one(f):
    try: c = Clip(f)
    except Exception: return []
    o = []; V = np.cumsum(np.r_[0, sosfiltfilt(LOW, c.x)**2]); Z = {}
    for i, (w, p, a, b, *_) in enumerate(c.T[:-1]):
        n = c.T[i+1]
        if p not in REG or n[0] == w or n[2]-b > .02 or n[1] not in ("W", "L", "R", "Y", "M", "N", "DH"): continue
        if p not in Z: Z[p] = np.cumsum(np.r_[0, sosfiltfilt(REG[p], c.x)**2])
        ref = c.ref(i); t = np.arange(a+.3*(b-a), b+.025, .001); v = c.lev(V, t, .008)-ref; z = c.lev(Z[p], t, .005)-ref; q = (v < -16) & (z > -40); run = best = 0; at = None
        for k, x in enumerate(q):
            run = run+1 if x else 0
            if run > best: best = run; at = k
        o.append((p, n[1], best >= 5, float(z[max(0, at-best+1):at+1].max()) if best >= 5 else np.nan))
    return o
if __name__ == "__main__":
    F = [f for d in sys.argv[1].split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".json")]; G = collections.defaultdict(list)
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex:
        for L in ex.map(one, F, chunksize=8):
            for p, n, y, z in L: G[p, n].append((y, z))
    for k in sorted(G):
        if len(G[k]) > 9: y = [q[0] for q in G[k]]; print(f"{k[0]} before {k[1]:2s} {len(y):4d}  let go {100*np.mean(y):3.0f}%, {np.nanmedian([q[1] for q in G[k]] or [np.nan]):4.0f} dB")
