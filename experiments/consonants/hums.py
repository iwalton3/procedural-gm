"""python3 -I experiments/consonants/hums.py people=<folder of twincheck.py>[,<folder>] ours=<folder of sing.mjs> ...   N against M (and NG) in the hum itself, by its partials: over the strong hum lies a gap, and over the gap a stripe that lies low in M, where the whole closed mouth takes part, and higher in N, behind the tongue. For every hum of 40 ms and more: strength of the partials (joined by straight lines, dB) from .85 to 1.35 kHz (low) and 1.6 to 1.9 (high), times SIZE of the kind of voice, against the strongest under 350: in its middle, in its first and its last 20 ms.
PAIRS=1: pairs of the same person and line (need, mead), in what share M has more low against high than N. SHAPE=1: the mean spectrum of N, M and NG by kind of voice, every 100 Hz, and N against M in it. CPUS=6"""
import sys, os, glob, warnings, collections, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR
SIZE = {"man": 1, "warm": 1.12, "high": 1.18}; GRID = np.arange(100, 5000, 50); PAIR = {"need", "net", "nail", "night", "new", "knock", "nap", "sun", "line", "cone", "run"}
def partials(c, t, hz, w):
    """dB of every partial up to 5 kHz in w seconds around t"""
    n = int(w*SR); a = int(t*SR)-n//2; x = c.x[max(0, a):a+n]
    if len(x) < n: return None
    X = np.abs(np.fft.rfft(x*np.hanning(n), 8192))/n; f = SR/8192; K = np.arange(1, int(5000/hz)+1); y = np.array([X[max(0, int((k-.3)*hz/f)):int((k+.3)*hz/f)+1].max() for k in K]); return K*hz, 20*np.log10(y+1e-7)
def run(f):
    try: c = Clip(f)
    except Exception: return []
    b = os.path.basename(f)[:-4].split("-"); who = b[1] if len(b) > 2 else b[0]+b[1]; kind = next(k for k in SIZE if who.startswith(k)); s = SIZE[kind]; R = []
    for i, q in enumerate(c.T):
        if q[1] not in ("M", "N", "NG") or q[3]-q[2] < .04: continue
        A, Z = q[2], q[3]; p, n = c.T[i-1] if i else None, c.T[i+1] if i+1 < len(c.T) else None; place = "on" if n and n[1] in VOW and n[0] == q[0] else "co"; row = []
        for t in ((A+Z)/2, A+.014, Z-.014):
            v, hz = c.voice(t); o = partials(c, t, hz, max(.028, min(.05, 3.2/hz)) if hz else .03) if v > .6 else None
            if o is None or len(o[0]) < 5: row.append(None); continue
            E = np.interp(GRID, *o); hum = max(y for x, y in zip(*o) if x < max(350*s, hz*1.1)); g = lambda lo, hi: E[(GRID >= lo*s) & (GRID <= hi*s)].mean()-hum; row.append((g(850, 1350), g(1600, 1900), hz, E-hum))
        R.append((b[0], who, kind, b[-1] if len(b) > 2 else "", q[1], place, c.words[q[0]] if 0 <= q[0] < len(c.words) else "", Z-A, row))
    return R
if __name__ == "__main__":
    D = {a.split("=")[0]: [f for d in a.split("=")[1].split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".json") and not f.endswith(("-voice.wav", "-mix.wav"))] for a in sys.argv[1:]}
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: D = {n: [r for x in ex.map(run, F, chunksize=8) for r in x] for n, F in D.items()}
    when = ("middle", "first 20 ms", "last 20 ms")
    for n, R in D.items():
        for kind in SIZE:
            for place in ("on", "co"):
                print(f"{n:8s}{kind:5s}{'before' if place == 'on' else 'behind'} the vowel ", end="")
                for w in range(3):
                    v = {p: np.array([r[8][w][:2] for r in R if r[2] == kind and r[5] == place and r[4] == p and r[8][w]]) for p in "NM"}
                    if min(map(len, v.values())) < 5: print(f"| {when[w]}: too few ", end=""); continue
                    print(f"| {when[w]}: "+", ".join(f"{p} {np.median(x[:, 0]):.0f} {np.median(x[:, 1]):.0f}" for p, x in v.items())+f", low against high {np.median(v['N'][:, 0]-v['N'][:, 1]):+.0f} {np.median(v['M'][:, 0]-v['M'][:, 1]):+.0f} ", end="")
                print(f"({sum(r[2] == kind and r[5] == place and r[4] == 'N' for r in R)}, {sum(r[2] == kind and r[5] == place and r[4] == 'M' for r in R)})")
        if os.environ.get("PAIRS"):
            T = {}
            for r in R:
                if r[0] in PAIR and r[4] in "NM" and r[6] not in ("found", "at", "in", "my", "on", "know", "again", "him", "them", "his"): T.setdefault((r[0], r[1]), {}).setdefault(r[3], []).append(r)
            for w in range(3):
                W = collections.defaultdict(list)
                for (word, who), x in T.items():
                    if len(x) < 2: continue
                    a, b = (next((r for r in x[k] if r[4] == p and r[8][w]), None) for k, p in (("a", "N"), ("b", "M")))
                    if a and b: d = [r[8][w][0]-r[8][w][1] for r in (a, b)]; W[word].append(d[1]-d[0]); W[a[2]].append(d[1]-d[0]); W["all"].append(d[1]-d[0])
                print("  pairs,", when[w]+":", " ".join(f"{k} {100*np.mean(np.array(v) > 0):.0f}% ({np.median(v):+.0f} dB, {len(v)})" for k, v in W.items()))
        if os.environ.get("SHAPE"):
            for kind in SIZE:
                M = {}
                for p in ("N", "M", "NG"):
                    P = collections.defaultdict(list); [P[r[1]].append(r[8][0][3]) for r in R if r[2] == kind and r[4] == p and r[8][0]]
                    if P: M[p] = np.median([np.mean(x, 0) for x in P.values()], 0)
                print(f"  {n} {kind}: Hz  "+" ".join(f"{int(g):4d}" for g in GRID[2::4]));  [print(f"  {p:15s}"+" ".join(f"{x:4.0f}" for x in (E if p != 'M-N' else M['M']-M['N'])[2::4])) for p, E in [*M.items(), ("M-N", M["N"])]]
