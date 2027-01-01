"""python3 -I experiments/consonants/overlap.py <folder of twincheck.py>[,<folder>] name=<folder of sing.mjs> ...   do consonants reach into the vowels more in people than in ours? Men only, whose resonances can be read. For every vowel that does not glide, between two consonants: ms from its beginning until its first two resonances are within a half step and a half of what they are in its middle, and ms before its end from which they leave it; far: how far the second one is off 15 ms after the beginning and before the end, half steps; share: of the vowel in which they stand still. By length of the vowel."""
import sys, os, glob, numpy as np, warnings, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW
V = set("AA AE AH AO EH IH IY UH UW".split())
def one(f):
    try: c = Clip(f)
    except Exception: return []
    o = []
    for i, q in enumerate(c.T[1:-1], 1):
        if q[1] not in V or c.T[i-1][1] in VOW or c.T[i+1][1] in VOW or c.T[i-1][1] in ("SIL", ".") or c.T[i+1][1] in ("SIL", "."): continue
        a, b = q[2:4]
        if b-a < .06: continue
        t = np.arange(a+.006, b-.004, .006); F = np.array([(c.formants(x)+[np.nan]*2)[:2] for x in t]); m = np.nanmedian(F[int(.35*len(F)):max(int(.35*len(F))+1, int(.65*len(F)))], 0); D = 12*np.log2(F/m); ok = (abs(D) < 1.5).all(1); mid = len(ok)//2
        if not np.isfinite(m).all(): continue
        i0 = next((k for k in range(mid, -1, -1) if not ok[k] and (k == 0 or not ok[k-1])), -1)+1; i1 = next((k for k in range(mid, len(ok)) if not ok[k] and (k+1 >= len(ok) or not ok[k+1])), len(ok)); e = min(2, len(D)-1); o.append((1000*(b-a), 6*i0, 6*(len(ok)-i1), abs(np.nanmedian(D[:3, 1])), abs(np.nanmedian(D[-3:, 1]))))
    return o
if __name__ == "__main__":
    P = [f for d in sys.argv[1].split(",") for f in glob.glob(d+"/*-man*.wav")]; S = {"people": P, **{a.split("=")[0]: glob.glob(a.split("=")[1]+"/man-*.wav") for a in sys.argv[2:]}}
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 7))) as ex:
        for n, F in S.items():
            R = np.array([r for l in ex.map(one, sorted(F), chunksize=4) for r in l])
            for lo, hi in ((60, 100), (100, 160), (160, 260), (260, 600)):
                X = R[(R[:, 0] >= lo) & (R[:, 0] < hi)]
                if len(X) > 7: print(f"{n:8s}{lo:4d}-{hi} ms {len(X):5d}  on its way in {np.median(X[:, 1]):3.0f} ms, out {np.median(X[:, 2]):3.0f}, still {100*np.median(1-(X[:, 1]+X[:, 2])/X[:, 0]):3.0f}%   second resonance off at the beginning {np.nanmedian(X[:, 3]):.1f}, at the end {np.nanmedian(X[:, 4]):.1f} half steps")
