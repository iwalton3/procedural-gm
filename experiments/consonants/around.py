"""python3 -I experiments/consonants/around.py name=<folder of twincheck.py or humsay.mjs>[,<folder>] ...   M against N in pairs of one person, moment by moment and band by band: M minus N in dB (each against its vowel), middle of all pairs, and * where it has the same sign in more than 70% of them, ** 85. Beginnings: ms from the opening; ends: ms from the closing. The bands are times SIZE of the voice"""
import sys, os, glob, numpy as np, collections, warnings, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt; from hums import SIZE, PAIR
CODA = {"sun", "line", "cone", "run"}; B = [(250, 500), (500, 800), (800, 1100), (1100, 1500), (1500, 2000), (2000, 2600), (2600, 3300), (3300, 4200), (4200, 5500), (5500, 7500)]; TB = np.arange(-30, 91, 10); TE = np.arange(-90, 31, 10); HP = butter(4, (800, 4000), "bandpass", fs=SR, output="sos")
def run(f):
    b = os.path.basename(f)[:-4].split("-")
    if b[0] not in PAIR or b[0] == "new" or len(b) < 3: return None
    try: c = Clip(f)
    except Exception: return None
    s = SIZE[next(k for k in SIZE if b[1].startswith(k))]; end = b[0] in CODA; p = "N" if b[2] == "a" else "M"; w = {"need": ("need", "mead"), "net": ("net", "met"), "nail": ("nail", "mail"), "night": ("night", "might"), "knock": ("knock", "mock"), "nap": ("nap", "map"), "sun": ("sun", "sum"), "line": ("line", "lime"), "cone": ("cone", "comb"), "run": ("run", "rum")}[b[0]][b[2] == "b"]
    if w not in c.words: return None
    i = next((i for i, q in enumerate(c.T) if q[1] == p and q[0] == c.words.index(w)), None)
    if not i or i+1 >= len(c.T): return None
    E = np.cumsum(np.r_[0, sosfiltfilt(HP, c.x)**2]); z = c.T[i][2 if end else 3]; sign = -1 if end else 1; t = np.arange(z-.04, z+.04, .001); y = sign*(c.lev(E, t+.005, .008)-c.lev(E, t-.005, .008)); z = t[int(np.argmax(y-.25*abs(t-z)*1000/20))]; ref = c.ref(i); tt = z+(TE if end else TB)/1000
    return b[0], b[1], b[2], end, np.array([c.lev(np.cumsum(np.r_[0, sosfiltfilt(butter(4, (lo*s, min(hi*s, 11500)), "bandpass", fs=SR, output="sos"), c.x)**2]), tt, .010)-ref for lo, hi in B])
if __name__ == "__main__":
    for a in sys.argv[1:]:
        n, D = a.split("=", 1)
        with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: R = [r for r in ex.map(run, [f for d in D.split(",") for f in sorted(glob.glob(d+"/*-[ab].wav"))], chunksize=8) if r]
        P = collections.defaultdict(dict); [P[r[0], r[1]].__setitem__(r[2], r) for r in R]
        for end in (False, True):
            X = np.array([x["b"][4]-x["a"][4] for x in P.values() if len(x) == 2 and x["a"][3] == end]); T = TE if end else TB; print(f"{n}: M minus N, {'ends, ms from the closing' if end else 'beginnings, ms from the opening'} ({len(X)} pairs)"); print("  kHz       "+"".join(f"{t:+6d}" for t in T))
            for k, (lo, hi) in enumerate(B): m = np.median(X[:, k], 0); u = np.mean(X[:, k] > 0, 0); u = np.maximum(u, 1-u); print(f"  {lo/1000:.2f}-{hi/1000:.2f} "+"".join(f"{x:+4.0f}{'**' if v > .85 else '* ' if v > .7 else '  '}" for x, v in zip(m, u)))
