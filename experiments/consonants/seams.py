"""python3 -I experiments/consonants/seams.py name=<folder of clips with .json> ...   is there a hole where a hiss meets a vowel? Level in 2 to 5 kHz every 4 ms from 40 ms before the border to 40 after, dB against the loudest 20 ms of the vowel, middle of all; hole: how far the softest moment lies under the softer of its two sides (vowel 40 ms inside, hiss 40 ms inside), quarters. S SH (WHAT=) before and behind a vowel"""
import sys, os, glob, collections, numpy as np, concurrent.futures as cf; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt; B = butter(4, (2000, 5000), "bandpass", fs=SR, output="sos"); W = os.environ.get("WHAT", "S SH").split(); AT = np.arange(-40, 41, 4)/1000
def look(f):
    try: c = Clip(f)
    except Exception: return []
    U = np.cumsum(np.r_[0, sosfiltfilt(B, c.x)**2]); R = []
    for i in range(1, len(c.T)-1):
        w, p, a, b = c.T[i][:4]
        if p not in W or b-a < .06: continue
        for side, q, t in (("into the vowel", c.T[i+1], b), ("out of the vowel", c.T[i-1], a)):
            if q[1] in VOW and q[3]-q[2] > .07: ref = c.lev(c.all, np.arange(q[2], q[3], .005), .02).max(); e = c.lev(U, t+AT, .010)-ref; R.append((p+" "+side, e, min(e[0], e[-1])-e.min()))
    return R
if __name__ == "__main__":
    for a in sys.argv[1:]:
        n, d = a.split("=", 1); G = collections.defaultdict(list)
        with cf.ProcessPoolExecutor(6) as EX:
            for r in EX.map(look, sorted(glob.glob(d+"/*.wav")), chunksize=8):
                for k, e, h in r: G[k].append((e, h))
        for k, L in sorted(G.items()): print(f"{n:8s} {k:20s} {len(L):3d} hole {' '.join('%.0f' % x for x in np.percentile([h for _, h in L], [25, 50, 75]))} dB | "+" ".join("%3.0f" % x for x in np.median([e for e, _ in L], 0)))
