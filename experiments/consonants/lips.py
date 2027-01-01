"""python3 -I experiments/consonants/lips.py <folder of twincheck.py>[,<folder>] [records.json] [name=<folder of sing.mjs or misheard.mjs> ...]   F V TH DH (and S for comparison) in single people and in ours, from the moment the voice stops until it is back. For every one: ms (the time in which the voice is 12 dB down; for V and DH what the aligner says); loud: dB of all of it over 1 kHz in its middle half against the loudest 20 ms of the vowels beside; hum: 80-400 Hz in the middle; first, last: its first and last 15 ms over 1 kHz against the middle; tilt: 6-11 kHz against 1-3 kHz; low: .5-1.5 kHz against 1.5-6; gap: the quietest 5 ms within 25 ms before the voice is back, against the middle; peak: how far the strongest of nine regions stands out of the middle of them (is it flat?); turn: the same tilt in the last 25 ms minus that of the middle (does it change on the way out?); F2, F3: resonances 12 ms after the voice is back, half steps against 70 ms after; rise: ms until the voice has come from -12 to -3 dB. Sorted by sound, by what stands before (V vowel or voice, 0 pause, C noise or stop) and after (V vowel, R L Y W, 0 pause, C). Then ours: how many lie between the 5th and the 95th of a hundred of single people of that kind in the same place."""
import sys, os, glob, json, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt
B = lambda *b: butter(4, b, "bandpass", fs=SR, output="sos"); BD = {"voice": B(80, 900), "hum": B(80, 400), "up": B(1000, 11000), "top": B(6000, 11000), "mid": B(1000, 3000), "low": B(500, 1500), "body": B(1500, 6000)}; NINE = [1000, 1500, 2100, 2800, 3600, 4500, 5600, 7000, 8500, 10800]
def take(c, i):
    w, p, a, b, *_ = c.T[i]; ref = c.ref(i); o = {}
    if not hasattr(c, "Q"): c.Q = {k: np.cumsum(np.r_[0, sosfiltfilt(s, c.x)**2]) for k, s in BD.items()}
    L = lambda k, t, W=.01: c.lev(c.Q[k], np.atleast_1d(t), W)-ref
    pv, nx = c.T[i-1] if i else [-1, "SIL", 0, 0], c.T[i+1] if i+1 < len(c.T) else [-1, "SIL", b, b]; kind = lambda q, near: "0" if q[1] in ("SIL", ".") or not near else "V" if q[1] in VOW else q[1] if q[1] in ("R", "L", "Y", "W") else "N" if q[1] in ("N", "M", "NG", "V", "DH", "Z") else "C"; o["before"], o["after"] = kind(pv, a-pv[3] < .03), kind(nx, nx[2]-b < .03)
    if p in ("F", "TH", "S"):
        t = np.arange(max(0, a-.06), b+.08, .001); V = L("voice", t); mid = int(np.argmin(abs(t-(a+b)/2))); x = mid
        while x > 0 and V[x-1] < -12: x -= 1
        z = mid
        while z < len(t)-1 and V[z+1] < -12: z += 1
        if V[mid] >= -12: return None
        ta, tb = (max(t[x], a-.05) if o["before"] in "VRLYWN" else a), (min(t[z], b+.06) if o["after"] in "VRLYWN" else b)
    else: ta, tb = a, b
    d = tb-ta
    if d < .02: return None
    o["ms"] = 1000*d; m = np.arange(ta+.25*d, tb-.25*d+.001, .002); e = lambda k, q: 10*np.log10(np.mean(10**(L(k, q, .008)/10))); o["loud"] = e("up", m); o["hum"] = e("hum", m); o["first"] = e("up", np.array([ta+.006, ta+.012]))-o["loud"]; o["last"] = e("up", np.array([tb-.012, tb-.006]))-o["loud"]; o["tilt"] = e("top", m)-e("mid", m); o["low"] = e("low", m)-e("body", m); g = np.arange(tb-.025, tb+.002, .001); o["gap"] = float(L("up", g, .005).min())-o["loud"]
    y = c.x[int((ta+.2*d)*SR):int((tb-.2*d)*SR)]; f = np.fft.rfftfreq(4096, 1/SR); P = np.abs(np.fft.rfft(y*np.hanning(len(y)), 4096))**2; R = [10*np.log10(P[(f >= u) & (f < v)].mean()+1e-12) for u, v in zip(NINE, NINE[1:])]; o["peak"] = max(R)-np.median(R); o["where"] = float(np.sqrt(NINE[int(np.argmax(R))]*NINE[int(np.argmax(R))+1])/1000)
    q = np.arange(tb-.025, tb-.004, .002); o["turn"] = e("top", q)-e("mid", q)-o["tilt"]
    if o["after"] in "VRLYW" and tb+.09 < len(c.x)/SR:
        fm = lambda s: np.nanmedian([(c.formants(s+u)+[np.nan]*3)[:3] for u in (-.004, 0, .004)], 0); A, Z = fm(tb+.012), fm(tb+.07); o["F2"], o["F3"] = (12*np.log2(A[1:3]/Z[1:3])).tolist(); s = np.arange(tb, tb+.12, .001); V = L("voice", s); r = np.where(V > -3)[0]; o["rise"] = float(r[0]) if len(r) else 120.
    return {k: (float(v) if not isinstance(v, str) else v) for k, v in o.items()}
def run(f):
    try: c = Clip(f)
    except Exception: return []
    n = os.path.basename(f)[:-4]; who = n.split("-")[1] if n.count("-") == 2 else n; line = n.split("-")[0]; R = []
    for i, q in enumerate(c.T):
        if q[1] in ("F", "V", "TH", "DH", "S") and 0 < i:
            try: o = take(c, i)
            except Exception: o = None
            if o: R.append({"p": q[1], "who": who, "line": line, "file": n, "i": i, "next": c.T[i+1][1] if i+1 < len(c.T) else "SIL", **o})
    return R
KEYS = ["ms", "loud", "hum", "first", "last", "gap", "tilt", "low", "peak", "where", "turn", "F2", "F3", "rise"]; kindof = lambda w: next((k for k in ("man", "warm", "high") if k in w), "")
def load(D, cache=None):
    if cache and os.path.exists(cache): return json.load(open(cache))
    F = [f for d in D.split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".json") and not f.endswith(("-folds.wav", "-breath.wav", "-hiss.wav", "-gasp.wav"))]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: R = [r for L in ex.map(run, F, chunksize=8) for r in L]
    if cache: json.dump(R, open(cache, "w"))
    return R
if __name__ == "__main__":
    A = [a for a in sys.argv[1:] if "=" not in a]; O = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a); KIND = dict(x.split(":") for x in os.environ.get("KINDS", "").split(",") if x); P = load(A[0], A[1] if len(A) > 1 else None); G = collections.defaultdict(list); [G[r["p"], kindof(r["who"]), r["before"] if r["before"] in "0C" else "V", r["after"] if r["after"] in ("R", "L", "0", "C", "V") else "V"].append(r) for r in P]
    med = lambda L: "".join(f"{np.nanmedian([r.get(k, np.nan) for r in L]) if any(k in r for r in L) else np.nan:7.1f}" for k in KEYS); print(f"{'':26s}"+"".join(f"{k:>7s}" for k in KEYS)); Q = {n: load(d) for n, d in O.items()}
    for key in sorted(G):
        if len(G[key]) < 8 or key[0] == "S" and key[2:] != ("V", "V"): continue
        print(f"{key[0]:3s}{key[1]:5s}{key[2]}_{key[3]} people {len(G[key]):4d}"+med(G[key]).replace("nan", "  ."))
        for n, R in Q.items():
            K = [r for r in R if (r["p"], KIND.get(r["file"]) or kindof(r["who"]), r["before"] if r["before"] in "0C" else "V", r["after"] if r["after"] in ("R", "L", "0", "C", "V") else "V") == key]
            if K: print(f"      > {n:9.9s} {len(K):4d}   "+med(K).replace("nan", "  ."))
    for n, R in Q.items():
        for p in ("F", "V", "TH", "DH"):
            T = collections.defaultdict(list)
            for r in R:
                key = (r["p"], KIND.get(r["file"]) or kindof(r["who"]), r["before"] if r["before"] in "0C" else "V", r["after"] if r["after"] in ("R", "L", "0", "C", "V") else "V")
                if r["p"] != p or len(G.get(key, [])) < 12: continue
                for k in KEYS:
                    y = [q[k] for q in G[key] if k in q and np.isfinite(q[k])]
                    if k in r and np.isfinite(r[k]) and len(y) > 11: a, b = np.quantile(y, [.05, .95]); T[k].append(-1 if r[k] < a else 1 if r[k] > b else 0)
            if T: print(f"{n:9.9s} {p:2s} within people, % (below / above): "+"  ".join(f"{k} {100*np.mean(np.array(v) == 0):.0f} ({100*np.mean(np.array(v) < 0):.0f}/{100*np.mean(np.array(v) > 0):.0f})" for k, v in T.items())+f"  | {max(map(len, T.values()))}")
