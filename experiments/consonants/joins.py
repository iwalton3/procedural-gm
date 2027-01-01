"""python3 -I experiments/consonants/joins.py <folder of stems.mjs> <id,id> <name,name>   every last stop (before a pause) of some passages: does it belong to the note before it, and is it to be heard under the band? shut: ms from the moment the mouth shuts (the steepest fall of the voice) until it is let go. end: dB of the note 15 to 35 ms before it shuts, against its loudest 20 ms. burst-end: the loudest 5 ms of the release against that; burst-peak: against the loudest 20 ms. long: ms until it is 15 dB down. band: the release (loudest 20 ms) against the band in the same third of the spectrum (T D 3.5-9 kHz, K G 1.2-3.5, P B .5-2) and moment, as they are in the song.
python3 -I experiments/consonants/joins.py people <folder of twincheck.py>[,<folder>]   the same for made-up people, without a band: 10, 50 and 90 of a hundred"""
import sys, os, glob, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, load, butter, sosfiltfilt
UP = butter(4, (1000, 11000), "bandpass", fs=SR, output="sos"); LOW = butter(4, (80, 1500), "bandpass", fs=SR, output="sos"); REG = {"T": (3500, 9000), "D": (3500, 9000), "K": (1200, 3500), "G": (1200, 3500), "P": (500, 2000), "B": (500, 2000)}
def finals(c):
    for i, q in enumerate(c.T):
        n = c.T[i+1] if i+1 < len(c.T) else None
        if q[1] in list("PTKBDG") and i > 1 and (n is None or n[1] in ("SIL", ".") or n[2]-q[3] >= .05): yield i
def look(c, i):
    a, b = c.T[i][2:4]; ref = c.ref(i)
    if not hasattr(c, "J"): c.J = [np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (UP, LOW)]
    U = lambda t, W=.005: c.lev(c.J[0], t, W)-ref; L = lambda t, W=.01: c.lev(c.J[1], t, W)-ref; t = np.arange(a-.01, b+.12, .001); u = U(t, .004); g = np.array([u[k+2:k+8].max()-u[max(0, k-7):k-1].mean() if k > 7 and k+8 < len(u) else 0 for k in range(len(u))]); g[u < -55] = 0; k = int(np.argmax(g))
    if g[k] < 7: return {"let": False}
    tb = t[k]+.002; s = np.arange(max(c.T[i-1][2], a-.12), tb-.004, .001); v = L(s); d = np.array([v[max(0, j-10):j+1].mean()-v[j:j+20].min() if j+5 < len(v) else 0 for j in range(len(v))]); ts = s[int(np.argmax(d))]; e = c.lev(c.all, np.arange(ts-.035, ts-.012, .002), .02)-ref; B = c.lev(c.all, np.arange(tb-.002, tb+.05, .001), .005)-ref; m = int(np.argmax(B)); z = c.lev(c.all, np.arange(tb+m/1000, tb+m/1000+.2, .001), .008)-ref; long = next((j for j in range(len(z)) if z[j] < z[0]-15), 200)
    return {"let": True, "at": tb, "shut": 1000*(tb-ts), "end": float(np.median(e)), "burst-end": float(B[m]-np.median(e)), "burst-peak": float(B[m]), "long": float(long)}
KEYS = ["shut", "end", "burst-end", "burst-peak", "long", "band"]
def one(f):
    try: c = Clip(f); return f, [(c.T[i][1], c.T[i-1][1], look(c, i)) for i in finals(c)]
    except Exception as e: return f, []
if __name__ == "__main__":
    if sys.argv[1] == "people":
        G = collections.defaultdict(list); F = [f for d in sys.argv[2].split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".json")]
        with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: R = [(os.path.basename(f).split("-")[1], *q) for f, L in ex.map(one, F, chunksize=8) for q in L]
        for w, p, pv, o in R: G[("N" if pv in ("N", "NG", "M") else "")+p].append((w, o))
        for n in sorted(G): L = [o for _, o in G[n] if o["let"]]; print(f"{n:3s} {len(L):4d} of {len(G[n]):4d} let go  "+"  ".join(f"{k} "+" ".join(f"{x:.0f}" for x in np.nanquantile([o[k] for o in L], [.1, .5, .9])) for k in KEYS[:5]) if len(L) > 5 else f"{n} too few")
        sys.exit()
    D, ids, names = sys.argv[1], sys.argv[2].split(","), sys.argv[3].split(",")
    for id in ids:
        band = load(f"{D}/{id}-band.wav"); C = {n: Clip(f"{D}/{id}-{n}.wav") for n in names}; V = {n: load(f"{D}/{id}-{n}-voice.wav") for n in names}
        for i in finals(C[names[0]]):
            w, p = C[names[0]].T[i][:2]; word = C[names[0]].words[w]; F = butter(4, REG[p], "bandpass", fs=SR, output="sos"); print(f"{id:7s} {word:10s} {C[names[0]].T[i-1][1]}-{p}")
            for n in names:
                c = C[n]; j = max((k for k, q in enumerate(c.T) if q[0] == w and q[1] == p), default=None)
                if j is None: print(f"   {n:6s} none"); continue
                o = look(c, j)
                if not o["let"]: print(f"   {n:6s} not let go"); continue
                t = o["at"]-.2; cut = lambda x, a, b: sosfiltfilt(F, x[max(0, int((t-.1)*SR)):int((t+.2)*SR)])[int((.1+a)*SR):int((.1+b)*SR)]; e = lambda y: 10*np.log10((y**2).mean()+1e-14); vo = max(e(cut(V[n], x, x+.02)) for x in (0, .005, .01, .02)); o["band"] = vo-e(cut(band, -.02, .06)); print(f"   {n:6s} "+"  ".join(f"{k} {o[k]:4.0f}" for k in KEYS))
