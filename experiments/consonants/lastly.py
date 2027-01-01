"""python3 -I experiments/consonants/lastly.py <folder of twincheck.py>[,<folder>] [out.json] [name=<folder of misheard.mjs>]   how the last stops of a line are let go, from the very moment on, single people: power in 13 regions (airs.py), dB against the loudest 20 ms of the vowel, 0-8, 8-20, 20-35, 35-55, 55-80, 80-110 ms after it. Sorted by sound: T, D, ND (after N), ST, KF and KB (K after a vowel in front or in the back), P, B, G. How many people let it go at all; the middle of them; how far they lie apart (middle distance); ours measured the same way. Each person counts once per sound. out.json: { kind: { sound: { n, let: share, rows, silence, hum } } }, pooled."""
import sys, os, glob, json, warnings, collections, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt
ED = [80, 300, 550, 1000, 1500, 2100, 2800, 3600, 4500, 5600, 7000, 8500, 10000, 11900]; CUT = [(0, 8), (8, 20), (20, 35), (35, 55), (55, 80), (80, 110)]; FRONT = set("IY IH EY EH AE AY".split()); UP = butter(4, (1000, 11000), "bandpass", fs=SR, output="sos"); LOW = butter(4, (80, 900), "bandpass", fs=SR, output="sos"); HUM = butter(4, (80, 400), "bandpass", fs=SR, output="sos")
def last(c):
    """the last stops before a pause: [name, index]"""
    o = []
    for i, q in enumerate(c.T):
        if q[1] not in list("PTKBDG") or i < 2: continue
        n = c.T[i+1] if i+1 < len(c.T) else None
        if n and n[1] not in ("SIL", ".") and n[2]-q[3] < .06: continue
        a = c.T[i-1][1]; v = next((r[1] for r in c.T[i-1::-1] if r[1] in VOW), "AH"); o.append(("N"+q[1] if a in ("N", "NG", "M") else "S"+q[1] if a == "S" else q[1]+("F" if v in FRONT else "B") if q[1] == "K" else q[1], i))
    return o
def goes(c, i):
    a, b = c.T[i][2:4]; ref = c.ref(i); U = np.cumsum(np.r_[0, sosfiltfilt(UP, c.x)**2]); V = np.cumsum(np.r_[0, sosfiltfilt(LOW, c.x)**2]); H = np.cumsum(np.r_[0, sosfiltfilt(HUM, c.x)**2]); t = np.arange(a-.01, b+.12, .001); u = c.lev(U, t, .004)-ref; g = np.array([u[k+2:k+8].max()-u[max(0, k-7):k-1].mean() if k > 7 and k+8 < len(u) else 0 for k in range(len(u))]); g[u < -48] = 0; k = int(np.argmax(g))
    if g[k] < 9 or u[k+2:k+10].max() < -42: return None
    s = np.arange(t[k]-.001, t[k]+.006, .0002); w = c.lev(U, s, .0015); tb = s[int(np.argmax(np.diff(w, prepend=w[0]+0)))]; P = []
    for x, y in CUT:
        z = c.x[int((tb+x/1000)*SR):int((tb+y/1000)*SR)]; n = 4096; f = np.fft.rfftfreq(n, 1/SR); p = np.abs(np.fft.rfft(z*np.hanning(len(z)+2)[1:-1], n))**2/(np.hanning(len(z)+2)**2).sum()/n*2; P.append([10*np.log10(p[(f >= l) & (f < h)].sum()+1e-12)-ref for l, h in zip(ED, ED[1:])])
    tv = np.arange(c.T[i-1][2], tb-.002, .001); v = c.lev(V, tv, .008)-ref; loud = np.where(v > np.percentile(v, 60)-12)[0]; gap = 1000*(tb-tv[loud[-1]]) if len(loud) else np.nan; sh = np.arange(max(a, tb-.05), tb-.008, .002); return {"rows": np.array(P), "silence": gap, "hum": float(np.median(c.lev(H, sh, .01)-ref)) if len(sh) else np.nan, "all": float(max(c.lev(c.all, np.arange(tb, tb+.02, .001), .005))-ref)}
def one(f):
    try: c = Clip(f); return f, [(n, goes(c, i)) for n, i in last(c)]
    except Exception as e: return f, repr(e)
def table(R, show=True, out=None):
    G = collections.defaultdict(lambda: collections.defaultdict(list))
    for f, L in R:
        if isinstance(L, str): print(f, L); continue
        who = os.path.basename(f)[:-4]; who = who.replace("-", "") if who.startswith(("man-", "warm-", "high-")) else who.split("-")[1] if "-" in who else who
        for n, r in L: G[n][who].append(r)
    for n in sorted(G):
        for kind in ("man", "warm", "high", ""):
            W = {w: r for w, r in G[n].items() if (w.startswith(kind) if kind else not w.startswith(("man", "warm", "high")))}
            if not W: continue
            go = {w: [q for q in r if q] for w, r in W.items()}; P = [np.median([q["rows"] for q in r], 0) for r in go.values() if r]; m = sum(map(len, W.values())); let = sum(map(len, go.values()))/m; print(f"\n{n} {kind or 'ours'}: {len(W)} people, {m} times, let go {100*let:.0f}%", end="")
            if not P: print(); continue
            M = np.median(P, 0); one_ = lambda k: np.nanmedian([np.nanmedian([q[k] for q in r]) for r in go.values() if r]); print(f", {one_('silence'):.0f} ms after the voice, loudest {one_('all'):.0f} dB, hum before it {one_('hum'):.0f}, apart {np.median(np.abs(np.array(P)-M)):.0f} dB")
            for (x, y), r in zip(CUT, M): print(f"  {x:3d}-{y:3d}"+"".join(f"{v:4.0f}" for v in r)+f"  | {10*np.log10((10**(r/10)).sum()):4.0f}")
            if out is not None: out.setdefault(kind or "ours", {})[n] = {"people": len(P), "let": round(let, 2), "rows": M.round(1).tolist(), "silence": round(float(one_("silence"))), "hum": round(float(one_("hum")))}
if __name__ == "__main__":
    A = sys.argv[1:]; F = [f for d in A[0].split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".json")]; SKIP = [x for x in os.environ.get('SKIP', '').split(',') if x]; ONLY = [x for x in os.environ.get('ONLY', '').split(',') if x]; F = [f for f in F if not any(x in os.path.basename(f).split('-') for x in SKIP) and (not ONLY or any(x in os.path.basename(f).split('-') for x in ONLY))]; F = [f for f in F if not f.endswith(("-folds.wav", "-breath.wav", "-hiss.wav", "-air.wav", "-gasp.wav"))]; out = {}
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: R = list(ex.map(one, F, chunksize=8))
    table(R, out=out)
    if len(A) > 1: json.dump(out, open(A[1], "w"))
