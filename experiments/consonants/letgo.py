"""python3 -I experiments/consonants/letgo.py people=<folder>[,<folder>] ours=<folder of humsay.mjs> ...   N against M where the mouth opens into the vowel. The moment is found alike in all: the steepest rise of .8 to 4 kHz (8 ms windows, over 10 ms) within 45 ms of the border. From 40 ms before it to 60 after: loudness of .4 to .8 kHz, 1.25 to 2.3 and 2.3 to 3.5 (times SIZE of the voice, against the vowel) and the second resonance against what it is 70 ms after. PAIRS: in what share of the pairs of one person a measure is greater in N than in M."""
import sys, os, glob, warnings, collections, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt; from hums import SIZE, PAIR
T = np.arange(-40, 61, 10); CODA = {"sun", "line", "cone", "run"}; B = [(400, 800), (1250, 2300), (2300, 3500)]
def run(f):
    b = os.path.basename(f)[:-4].split("-")
    if b[0] not in PAIR-CODA or len(b) < 3: return []
    try: c = Clip(f)
    except Exception: return []
    kind = next(k for k in SIZE if b[1].startswith(k)); s = SIZE[kind]; C = [np.cumsum(np.r_[0, sosfiltfilt(butter(4, (lo*s, hi*s), "bandpass", fs=SR, output="sos"), c.x)**2]) for lo, hi in B+[(800, 4000)]]
    for i, q in enumerate(c.T[:-1]):
        if q[1] != ("N" if b[2] == "a" else "M") or c.T[i+1][1] not in VOW or c.T[i+1][0] != q[0] or c.words[q[0]] in ("in", "again", "my") and b[0] != "new" or c.words[q[0]] == "found": continue
        z = q[3]; t = np.arange(z-.045, z+.045, .001); y = c.lev(C[3], t+.005, .008)-c.lev(C[3], t-.005, .008); z = t[int(np.argmax(y))]; ref = c.ref(i); tt = z+T/1000; L = np.array([c.lev(k, tt, .010)-ref for k in C[:3]]); F = [c.formants(x) for x in tt]; F2 = np.array([f[1] if len(f) > 1 else np.nan for f in F]); end = np.nanmedian([f[1] if len(f) > 1 else np.nan for f in (c.formants(z+x) for x in (.065, .07, .075))]); return [(b[0], b[1], kind, b[2], L, 12*np.log2(F2/end), y.max(), 1000*(z-q[3]))]
    return []
if __name__ == "__main__":
    A = {a.split("=")[0]: [f for d in a.split("=")[1].split(",") for f in sorted(glob.glob(d+"/*-[ab].wav"))] for a in sys.argv[1:]}
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: A = {n: [r for x in ex.map(run, F, chunksize=8) for r in x] for n, F in A.items()}
    print("ms from the opening".ljust(34)+" ".join(f"{x:+4d}" for x in T))
    for n, R in A.items():
        for w, name in enumerate((".4-.8 kHz", "1.25-2.3", "2.3-3.5", "second resonance")):
            G = lambda r: r[5] if w == 3 else r[4][w]
            for k in "ab": print(f"{n:7s} {name:17s}{'N' if k == 'a' else 'M'}       "+" ".join(f"{x:4.0f}" if w < 3 else f"{x:4.1f}" for x in np.nanmedian([G(r) for r in R if r[3] == k], 0)))
            P = collections.defaultdict(dict); [P[r[0], r[1]].__setitem__(r[3], G(r)) for r in R]; D = np.array([x["a"]-x["b"] for x in P.values() if len(x) == 2]); print(f"{n:7s} {name:17s}N over M % "+" ".join(f"{100*np.nanmean(np.where(np.isnan(d), np.nan, d > 0)):4.0f}" for d in D.T)+f"  ({len(D)})")
        up = np.array([r[4][1][5]-r[4][1][3]-(r[4][0][5]-r[4][0][3]) for r in R]); k = np.array([r[3] for r in R]); print(f"{n:7s} how much more 1.25 to 2.3 kHz gains than .4 to .8, from 10 ms before to 10 after: N {np.median(up[k == 'a']):+.0f}, M {np.median(up[k == 'b']):+.0f} dB; steepest rise in 10 ms: N {np.median([r[6] for r in R if r[3] == 'a']):.0f}, M {np.median([r[6] for r in R if r[3] == 'b']):.0f} dB; opening after the border: {np.median([r[7] for r in R]):+.0f} ms")
