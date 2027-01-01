"""python3 -I experiments/consonants/traits.py <folder of twincheck.py> [name=<folder of ours> ...] [only=floors,fan]   which trait tells the sound that was sung from the one that was heard, in the made-up people themselves (twins.json): the same person says both. For every trait: in how many people it is larger in the first word, the middle of both, and how well one border between the two piles tells them apart (percent, borders from the others when a person is judged). Then ours, moment by moment: the value and on which side of that border it lies.
Traits, all dB against the loudest 20 ms of the vowels beside: deep, the softest moment; mute, ms in which the voice (80-900 Hz) is under -25 dB; gone, ms in which everything is under -30; long, ms in which the voice is under -12; jump and drop, most dB that 900 Hz to 11 kHz gain or lose within 10 ms where the sound opens and closes; hiss, the loudest 10 ms over 2.6 kHz while the voice is under -12; air, ms of it within 10 dB of that and over -45; low, mid and top: of the first 15 ms after it opens, 0.4-1.6, 1.6-4 and 4-11 kHz against each other; bright, 1.3-3 against .3-.9 kHz in the middle of the sound; f2in, f2out, f3out: resonances 15 ms before it closes and 15 ms after it opens, half steps against those in the middle of the vowel; swing, how far (half steps) the second resonance goes in the first 60 ms of the vowel."""
import sys, os, json, glob, numpy as np, concurrent.futures as cf; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); from moment import Clip, VOW, SR, butter, sosfiltfilt
#  what stands in the first line and in the second: [word, sound]
WHERE = {"floors": "floors F|vores V", "fan": "fan F|van V", "few": "few F|view V", "ferry": "ferry F|very V", "board": "board B|war W", "bell": "bell B|well W", "bay": "bay B|way W", "chips": "chips CH|jokes JH", "pipes": "pipes P:-1|pucks K:-1", "pikes": "pipes P:-1|pikes K:-1", "shops": "shops P:-1|shafts F:-1", "cups": "cups P:-1|cuffs F:-1", "good": "good G|your Y", "said": "said D|set T", "gate": "gate G|date D", "go": "go G|dough D", "goat": "goat G|boat B", "we're": "we're W|they're DH", "we": "we W|they DH", "nose": "nose Z:-1|nove V:-1", "need": "need N|mead M", "net": "net N|met M", "nail": "nail N|mail M", "night": "night N|might M", "new": "new N|my M", "joke": "joke JH|choke CH", "jeep": "jeep JH|cheap CH", "cheap": "cheap CH|jeep JH", "stood": "stood D:-1|stook K:-1"}
FILE = {"said": "good"}; BD = {k: butter(4, b, "bandpass", fs=SR, output="sos") for k, b in {"voice": (80, 900), "up": (900, 11000), "hf": (2600, 11000), "lo": (400, 1600), "mi": (1600, 4000), "to": (4000, 11000), "dark": (300, 900), "lite": (1300, 3000)}.items()}
def traits(c, i):
    w, p, a, b, *_ = c.T[i]; ref = c.ref(i)
    if not hasattr(c, "Z"): c.Z = {k: np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for k, o in BD.items()}
    t0 = max(a-.05, .01); t1 = b+.05; t = np.arange(t0, t1, .0025); lev = lambda k, t, W=.008: c.lev(c.Z[k], t, W)-ref; A = c.lev(c.all, t)-ref; V = lev("voice", t); U = lev("up", t); H = lev("hf", t, .01); core = (t > a-.03) & (t < b+.03); lows = V < -12; o = {}
    m = t[core][int(np.argmin(A[core]))]; o["deep"] = A[core].min(); o["mute"] = 2.5*(V < -25).sum(); o["gone"] = 2.5*(A < -30).sum(); o["long"] = 2.5*lows.sum(); g = U[4:]-U[:-4]; k = int(np.argmax(g)); o["jump"] = g[k]; open_ = t[k+2]; o["drop"] = -(g[t[2:-2] < open_].min() if (t[2:-2] < open_).any() else 0)
    s = H[lows] if lows.any() else np.array([-60.]); o["hiss"] = s.max(); o["air"] = 2.5*((H > max(s.max()-10, -45)) & lows).sum(); q = [lev(z, np.array([open_+.008]), .015)[0] for z in ("lo", "mi", "to")]; o["low"] = q[0]-max(q[1:]); o["mid"] = q[1]-max(q[0], q[2]); o["top"] = q[2]-max(q[:2]); mids = np.array([(a+b)/2]); o["bright"] = (lev("lite", mids, .03)-lev("dark", mids, .03))[0]
    def f(t, j): F = c.formants(t); return F[j] if len(F) > j else np.nan
    nx = c.T[i+1] if i+1 < len(c.T) and c.T[i+1][1] in VOW else None; pv = c.T[i-1] if i and c.T[i-1][1] in VOW else None; st = lambda x, y: 12*np.log2(x/y)
    if nx: mv = nx[2]+min(.09, .5*(nx[3]-nx[2])); L = [f(b+x, 1) for x in (.012, .018)]; o["f2out"] = st(np.nanmean(L), f(mv, 1)); o["f3out"] = st(np.nanmean([f(b+x, 2) for x in (.012, .018)]), f(mv, 2)); D = [f(b+x, 1) for x in np.arange(.005, .066, .01)]; o["swing"] = st(np.nanmax(D), np.nanmin(D))
    if pv: o["f2in"] = st(np.nanmean([f(a-x, 1) for x in (.012, .018)]), f(pv[3]-min(.09, .5*(pv[3]-pv[2])), 1))
    return {k: float(v) for k, v in o.items()}
def one(a):
    f, where = a
    try: c = Clip(f); return f, traits(c, c.find(*where.split()))
    except Exception as e: return f, repr(e)
def border(x, y):
    """the border between two piles that puts most on their side, and which side the first lies on"""
    z = np.sort(np.r_[x, y]); B = (z[1:]+z[:-1])/2; r = [((x > b).mean()+(y < b).mean(), b, 1) for b in B]+[((x < b).mean()+(y > b).mean(), b, -1) for b in B]; best = max(q[0] for q in r); L = [q for q in r if q[0] > best-1e-9]; q = L[len(L)//2]; return q[1], q[2]
if __name__ == "__main__":
    np.seterr(all="ignore"); import warnings; warnings.filterwarnings("ignore"); D = sys.argv[1]; O = dict(a.split("=", 1) for a in sys.argv[2:]); only = O.pop("only", ",".join(WHERE)).split(",")
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 9))) as ex:
        for n in only:
            wa, wb = WHERE[n].split("|"); F = [(f, wa if f[-5] == "a" else wb) for f in sorted(glob.glob(f"{D}/{FILE.get(n, n)}-*.wav"))]; T = dict(ex.map(one, F)); P = {}
            for f, t in T.items():
                if isinstance(t, dict): _, who, h = os.path.basename(f)[:-4].split("-"); P.setdefault(who, {})[h] = t
            both = [p for p in P if len(P[p]) == 2]; keys = sorted({k for p in both for h in "ab" for k in P[p][h]}); rows = []
            for k in keys:
                G = [(P[p]["a"].get(k, np.nan), P[p]["b"].get(k, np.nan)) for p in both]; G = np.array([g for g in G if np.isfinite(g).all()])
                if len(G) < 6: continue
                hit = 0
                for j in range(len(G)): R = np.delete(G, j, 0); b, s = border(R[:, 0], R[:, 1]); hit += int(s*(G[j, 0]-b) > 0)+int(s*(G[j, 1]-b) < 0)
                b, s = border(G[:, 0], G[:, 1]); rows.append((hit/2/len(G), k, int((G[:, 0] > G[:, 1]).sum()), len(G), *np.median(G, 0), b, s))
            print(f"\n== {n}: {wa} | {wb}, {len(both)} people"); rows.sort(reverse=True); ours = {}
            for name, d in O.items():
                for f in sorted(glob.glob(f"{d}/*.wav")):
                    if not os.path.exists(f[:-4]+".txt"): continue
                    word, snd = wa.split(); W = Clip.__new__(Clip); txt = open(f[:-4]+".txt").read().lower().replace(",", "").split()
                    for j in range(txt.count(word)):
                        r = one((f, f"{word}:{j+1} {snd}"))[1]; ours[f"{name} {os.path.basename(f)[:-4]}{j+1 if j else ''}"] = r if isinstance(r, dict) else print(name, f, r) or {}
            for r in rows[:int(os.environ.get("ROWS", 7))]: print(f"  {r[1]:7s} apart {100*r[0]:3.0f}%  larger in the first {r[2]:2d} of {r[3]}  middle {r[4]:6.1f} | {r[5]:6.1f}  border {r[6]:6.1f} "+("  ours: "+", ".join(f"{q} {v[r[1]]:.1f}{'' if r[7]*(v[r[1]]-r[6]) > 0 else ' WRONG SIDE'}" for q, v in ours.items() if r[1] in v) if ours else ""), flush=True)
