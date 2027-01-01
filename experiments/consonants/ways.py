"""python3 -I experiments/consonants/ways.py name=<folder of twincheck.py or humsay.mjs>[,<folder>] ...   the first three resonances of the vowel beside N and M (or N and NG: folders with those pairs), half steps against its middle, from the opening on (net, met) and up to the closing (sun, sum), middle of all; linear prediction, men and women (in high voices uncertain); and M minus N in pairs of one person"""
import sys, os, glob, numpy as np, collections, warnings, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, SR, butter, sosfiltfilt; from around import CODA, HP; from hums import PAIR, SIZE
W = {"need": ("need", "mead"), "net": ("net", "met"), "nail": ("nail", "mail"), "night": ("night", "might"), "knock": ("knock", "mock"), "nap": ("nap", "map"), "sun": ("sun", "sum"), "line": ("line", "lime"), "cone": ("cone", "comb"), "run": ("run", "rum"), "ran": ("ran", "rang"), "thin": ("thin", "thing"), "win": ("win", "wing"), "sung": ("sun", "sung")}; NG = {"ran", "thin", "win", "sung"}; T = np.arange(5, 81, 10)
def run(f):
    b = os.path.basename(f)[:-4].split("-")
    if b[0] not in W or len(b) < 3: return None
    try: c = Clip(f)
    except Exception: return None
    end = b[0] in CODA | NG; p = "N" if b[2] == "a" else "NG" if b[0] in NG else "M"; w = W[b[0]][b[2] == "b"]
    if w not in c.words: return None
    i = next((i for i, q in enumerate(c.T) if q[1] == p and q[0] == c.words.index(w)), None)
    if not i or i+1 >= len(c.T): return None
    E = np.cumsum(np.r_[0, sosfiltfilt(HP, c.x)**2]); z = c.T[i][2 if end else 3]; s = -1 if end else 1; t = np.arange(z-.04, z+.04, .001); y = s*(c.lev(E, t+.005, .008)-c.lev(E, t-.005, .008)); z = t[int(np.argmax(y-.0125*abs(t-z)*1000))]; v = c.T[i-1 if end else i+1]; m = (v[2]+v[3])/2 if abs((v[2]+v[3])/2-z) > .05 else z+s*.06
    F = lambda t: (c.formants(t)+[np.nan]*3)[:3]; mid = np.nanmedian([F(m+d) for d in (-.01, 0, .01)], 0); return b[0], b[1], b[2], end, 12*np.log2(np.array([F(z+s*x/1000) for x in T])/mid).T
if __name__ == "__main__":
    for a in sys.argv[1:]:
        n, D = a.split("=", 1)
        with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: R = [r for r in ex.map(run, [f for d in D.split(",") for f in sorted(glob.glob(d+"/*-[ab].wav"))], chunksize=8) if r]
        P = collections.defaultdict(dict); [P[r[0], r[1]].__setitem__(r[2], r[4]) for r in R]
        for end in sorted({r[3] for r in R}):
            print(f"{n}, {'ms before the closing' if end else 'ms after the opening'}   "+" ".join(f"{t:5d}" for t in T))
            for j in (0, 1, 2):
                for k in "ab": print(f"   resonance {j+1} {'N' if k == 'a' else 'M or NG'}  "+" ".join(f"{x:+5.1f}" for x in np.nanmedian([r[4][j] for r in R if r[2] == k and r[3] == end], 0)))
                print(f"   M minus N, pairs     "+" ".join(f"{x:+5.1f}" for x in np.nanmedian([x["b"][j]-x["a"][j] for (w, _), x in P.items() if len(x) == 2 and (w in CODA | NG) == end], 0)))
