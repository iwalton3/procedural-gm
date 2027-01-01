"""python3 -I experiments/consonants/dyed.py name=<folder>[,<folder>] ... [KIND=warm]   a first D and a first T behind a vowel, inside a line (dees.json: we dyed / we tied), one voice at a time, middle of the kinds: ms from the vowel's end (12 dB down) to the opening; the voice (90 to 400 Hz) at .2 .5 .8 of that way, dB against the vowel; the burst in the 12 ms after it against the vowel behind, dB, at .4-1.5 1.5-3 3-5.5 5.5-10 kHz; ms from the opening until the voice is 3 dB under full, and until 1 to 3.5 kHz are 6 dB under theirs; how loud 90-400 and 1000-3500 are 5, 15, 30 and 50 ms after it; 4 to 10 kHz against the vowel 3, 10, 18, 28 and 40 ms after it. For each: D, T, and D minus T of the same voice (first a way's own, paired)"""
import sys, os, glob, json, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt
B = [(90, 400), (400, 1500), (1500, 3000), (3000, 5500), (5500, 10000), (1000, 3500), (4000, 10000)]; O = [butter(3, b, "bandpass", fs=SR, output="sos") for b in B]; L = {t[1]: t for t in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "dees.json")))}
NAMES = ["shut", "hum .2", ".5", ".8", "burst .4", "1.5", "3", "5.5", "voice", "mouth", "low 5", "15", "30", "50", "mid 5", "15", "30", "50", "hiss 3", "10", "18", "28", "40"]
def one(f):
    b = os.path.basename(f)[:-4].split("-"); t = L.get(b[0])
    if not t: return None
    try: c = Clip(f)
    except Exception: return None
    word = t[4] if b[2] == "a" else t[5]; i = next((i for i, q in enumerate(c.T) if q[0] >= 0 and q[0] < len(c.words) and c.words[q[0]] == word and q[1] in ("D", "T")), None)
    if not i or c.T[i-1][1] not in VOW or c.T[i+1][1] not in VOW: return None
    Y = [np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in O]; p, s, v = c.T[i-1], c.T[i], c.T[i+1]; g = lambda y, q, w=.008: c.lev(Y[y], q, w); pre = c.lev(c.all, np.arange(p[2], p[3], .004), .02).max(); q = np.arange(max(p[2], p[3]-.05), v[2], .001); k = np.flatnonzero(c.lev(c.all, q, .01) < pre-12); e = float(q[k[0]]) if len(k) else s[2]
    q = np.arange(e+.01, min(v[3], v[2]+.05), .001); h = sum(10**(g(y, q+.003, .005)/10) for y in (2, 3, 4)); h0 = sum(10**(g(y, q-.004, .005)/10) for y in (2, 3, 4)); r = 10*np.log10(h/h0)
    if len(r) < 8: return None
    o = float(q[np.argmax(r > .75*r.max())]); after = np.arange(o+.03, min(v[3], o+.16), .004)
    if len(after) < 5: return None
    top = [g(y, after, .02).max() for y in range(7)]; full = c.lev(c.all, after, .02).max(); lowb = g(0, np.arange(p[2], e, .004), .02).max(); u = np.arange(o, v[3], .001); on = lambda y, d: next((1000*float(z-o) for z, l in zip(u, g(y, u, .012)) if l > top[y]-d), np.nan)
    return dict(id=b[0], who=b[1], T=word == t[5], kind=next((k for k in ("man", "warm", "high") if b[1].startswith(k)), "?"), x=[1000*(o-e)]+[float(g(0, e+z*(o-e), .012)-lowb) for z in (.2, .5, .8)]+[float(g(y, np.arange(o, o+.012, .002), .006).max()-full) for y in (1, 2, 3, 4)]+[on(0, 3), on(5, 6)]+[float(g(0, o+m/1000, .012)-top[0]) for m in (5, 15, 30, 50)]+[float(g(5, o+m/1000, .012)-top[5]) for m in (5, 15, 30, 50)]+[float(g(6, o+m/1000, .006)-full) for m in (3, 10, 18, 28, 40)])
if __name__ == "__main__":
    A = {}; only = os.environ.get("KIND")
    for a in sys.argv[1:]:
        n, D = a.split("=", 1); F = [f for d in D.split(",") for f in glob.glob(d+"/d[0-9]*.wav")]
        with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 4))) as X: A[n] = [r for r in X.map(one, F, chunksize=8) if r and (not only or r["kind"] == only)]
    print(" "*17+"n "+" ".join(f"{x:>6s}" for x in NAMES)); mid = lambda Q: np.mean([np.nanmedian([r["x"] for r in Q if r["kind"] == k], 0) for k in ("man", "warm", "high") if sum(r["kind"] == k for r in Q) > 3], 0)
    for w in ("D", "T"):
        for n, R in A.items(): Q = [r for r in R if r["T"] == (w == "T")]; print(f"{w} {n:12s}{len(Q):4d} "+" ".join(f"{x:6.0f}" for x in mid(Q)))
    for n, R in A.items():
        P = collections.defaultdict(dict); [P[r["id"], r["who"]].__setitem__(r["T"], np.array(r["x"], float)) for r in R]; d = np.array([p[False]-p[True] for p in P.values() if len(p) == 2]); print(f"D-T {n:10s}{len(d):4d} "+" ".join(f"{x:+6.0f}" for x in np.nanmedian(d, 0)))
