"""python3 -I experiments/consonants/stripes.py people=<folder>[,<folder>] ours=<folder> ...   how strong the hum of N and M is against the loudest 20 ms of the vowels beside it, dB: its strongest partial under 350 Hz, .4 to .8 kHz, .85 to 1.35, 1.6 to 1.9, 2.3 to 3.5 (mean of the partials, times SIZE); talk and half singing (-slow) apart; and by height (half steps over the usual pitch of the kind). Then the first stripe over the gap, person by person, in their mean spectrum (men only, whose partials lie close enough): where it is and how wide, 3 dB down."""
import sys, os, glob, warnings, collections, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, SR; from hums import SIZE, GRID, partials
B = [(400, 800), (850, 1350), (1600, 1900), (2300, 3500)]
def run(f):
    try: c = Clip(f)
    except Exception: return []
    b = os.path.basename(f)[:-4].split("-"); who = b[1] if len(b) > 2 else b[0]+b[1]; kind = next(k for k in SIZE if who.startswith(k)); s = SIZE[kind]; R = []
    for i, q in enumerate(c.T):
        if q[1] not in ("M", "N") or q[3]-q[2] < .05: continue
        t = (q[2]+q[3])/2-.004; v, hz = c.voice(t)
        if v < .6 or not hz: continue
        def spec(t, hz):
            o = partials(c, t, hz, max(.028, min(.05, 3.2/hz))); return o if o and len(o[0]) > 4 else None
        o = spec(t, hz); near = [z for z in ([c.T[i-1]] if i else [])+([c.T[i+1]] if i+1 < len(c.T) else []) if z[1] not in ("SIL", ".")]; best = None
        for z in near:
            for u in np.arange(z[2]+.02, z[3]-.015, .01):
                vv, h = c.voice(u); p = spec(u, h) if vv > .6 and h else None
                if p: e = 10*np.log10(np.sum(10**(p[1]/10))); best = max(best or -999, e)
        if o is None or best is None: continue
        E = np.interp(GRID, *o); R.append((who, kind, q[1], hz, [max(y for x, y in zip(*o) if x < max(350*s, hz*1.1))-best]+[E[(GRID >= lo*s) & (GRID <= hi*s)].mean()-best for lo, hi in B], E-best))
    return R
if __name__ == "__main__":
    A = {a.split("=")[0]: [f for d in a.split("=")[1].split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".json") and not f.endswith(("-voice.wav", "-mix.wav"))] for a in sys.argv[1:]}
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: A = {n: [r for x in ex.map(run, F, chunksize=8) for r in x] for n, F in A.items()}
    for n, R in A.items():
        for kind in SIZE:
            for p in "NM":
                for name, sel in (("talk", lambda r: "slow" not in r[0]), ("half sung", lambda r: "slow" in r[0])) if n == "people" else ((n, lambda r: True),):
                    X = [r for r in R if r[1] == kind and r[2] == p and sel(r)]
                    if len(X) > 4: m = np.median([r[4] for r in X], 0); print(f"{name:10s}{kind:5s}{p}  hum {m[0]:4.0f}   .4-.8 {m[1]:4.0f}   .85-1.35 {m[2]:4.0f}   1.6-1.9 {m[3]:4.0f}   2.3-3.5 {m[4]:4.0f}   at {np.median([r[3] for r in X]):.0f} Hz ({len(X)})")
        for p in "NM":
            W = collections.defaultdict(list); [W[r[0]].append(r[5]) for r in R if r[1] == "man" and r[2] == p]; o = []
            for who, x in W.items():
                if len(x) < 6: continue
                E = np.mean(x, 0); lo, hi = np.searchsorted(GRID, (750, 2600)); k = next((k for k in range(lo, hi) if E[k] > E[k-1] and E[k] >= E[k+1] and E[k] > min(E[lo-6:k])+3), None)
                if k is None: continue
                a = k; z = k
                while a > 0 and E[a] > E[k]-3: a -= 1
                while z < len(E)-1 and E[z] > E[k]-3: z += 1
                o.append((GRID[k], GRID[z]-GRID[a], E[k]))
            if o: o = np.array(o); print(f"  {n}, men, {p}: first stripe at {np.median(o[:, 0]):.0f} Hz ({np.quantile(o[:, 0], .2):.0f} to {np.quantile(o[:, 0], .8):.0f}), {np.median(o[:, 1]):.0f} Hz wide ({np.quantile(o[:, 1], .2):.0f} to {np.quantile(o[:, 1], .8):.0f}), {np.median(o[:, 2]):.0f} dB, in {len(o)} of {len(W)}")
