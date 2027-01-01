"""python3 -I tools/typical/bodies_sure.py [people of each sex] [seconds]   what can be believed of the body finder in recordings: throats that never were (never() of experiments/singing/finder.py, here with a 1st partial that changes from moment to moment as well), dry, and in a made-up room with noise at 16 kHz, like the recordings of N20EMv2. For each number: does it follow the truth inside one singer (how much of a change arrives, 1 = all; correlation), and how far off it is after the singer's own middle is taken out. Moments of 10 ms; and whole notes, where slope and 1st partial are fitted once more without the finder's holding back (loose() of bodies_laws.py).
The same for our own singers comes out of bodies_laws.py, where the truth of the engine is one of the four columns."""
import sys, os, inspect, concurrent.futures as cf; ARGS = sys.argv[1:]; sys.argv = ["", "x"]; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../experiments/singing")]
import numpy as np, finder as F, phases, bodies, bodies_laws as BL; from scipy.signal import resample_poly
code = inspect.getsource(F.never)
for a, b in (("first = r.uniform(-1, 5);", "first = r.uniform(-1, 5)+calm(r.normal(0, 4, (n, 1)), 41)[:, 0];"), ("-first*(H > 1)", "-first[j]*(H > 1)"), ("slope=slope, f0=f0)", "slope=slope, first=first, lev=lev, f0=f0)")): assert code.count(a) == 1, a; code = code.replace(a, b)
exec(code, F.__dict__)
def job(a):
    os.environ["CUDA_VISIBLE_DEVICES"] = ""; import hear; x, tr, W, long = F.never(a); out = []
    y = resample_poly(hear.room(resample_poly(x, 147, 80), a[0]+1), 80, 147)[:len(x)]; y = resample_poly(resample_poly(y, 2, 3), 3, 2)[:len(x)]
    return [F.read(z, "man" if a[1] else "high", tr) for z in (x, y)], W
if __name__ == "__main__":
    n, secs = int(ARGS[0]) if ARGS else 8, float(ARGS[1]) if len(ARGS) > 1 else 20.; J = [(100+s, s < n, *((90, 420) if s < n else (160, 640)), secs) for s in range(2*n)]
    with cf.ProcessPoolExecutor(12) as ex: got = list(ex.map(job, J))
    NOTE = []
    for man in (False, True):
        for how in (0, 1):
            E = []
            for i, ((seed, m, *_), (D, W)) in enumerate(zip(J, got)):
                if m != man: continue
                G = F.find([D[how]], man); k = np.clip(np.round(G["t"]/F.STEP).astype(int), 0, len(W["t"])-1); loud = 10*np.log10((10**(G["P"]/10)).sum(1)); a = np.c_[12*np.log2(G["R"]), G["slope"], G["first"]]; b = np.c_[12*np.log2(W["R"][k, :3]), W["slope"][k], W["first"][k]]; E.append((np.full(len(k), i), G["f0"], a, b))
                X, w = bodies.rest(F, G, G, man); key = 12*np.log2(G["f0"]); cut = np.flatnonzero(np.diff(k, prepend=-9) > 3)
                for u in range(0, len(k)-15, 15):                                       # 150 ms, as long as the middle of a sung vowel
                    if k[u+14]-k[u] == 14 and np.ptp(W["R"][k[u:u+15], 1]) < 400: s = slice(u, u+15); NOTE.append((i, how, m, np.median(G["f0"][s]), *BL.loose(X[s], w[s]), W["slope"][k[s]].mean(), W["first"][k[s]].mean(), *np.median(a[s, 3:], 0)))
            I, f0, A, Z = (np.concatenate(x) for x in zip(*E)); print("\n"+("men" if man else "women"), "in a room" if how else "dry", len(I), "moments")
            for lo, hi in ((0, 9999),)+(((90, 200), (200, 420)) if man else ((160, 330), (330, 640))):
                row = []
                for j, name in enumerate(("R1", "R2", "R3", "slope", "first")):
                    a, b = A[:, j].copy(), Z[:, j].copy(); ok = np.isfinite(a) & np.isfinite(b) & (f0 >= lo) & (f0 < hi)
                    for i in np.unique(I): q = (I == i) & ok; a[q] -= np.median(a[q]); b[q] -= np.median(b[q])
                    a, b = a[ok], b[ok]; s = (a@b)/(b@b); near = abs(a-b) < 6; row.append(f"{name}: arrives {(a[near]@b[near])/(b[near]@b[near]):.2f}, r {np.corrcoef(a[near], b[near])[0, 1]:.2f}, half within {np.median(abs(a-b)):.2f}")
                print(f"  {lo}-{hi} Hz  "+" | ".join(row))
            Q = np.array([n for n in NOTE if n[1] == how and n[2] == man], float); row = []
            for name, x, y in (("slope", 4, 6), ("first", 5, 7), ("slope of the finder", 8, 6), ("first of the finder", 9, 7)):
                a, b = Q[:, x].copy(), Q[:, y].copy()
                for i in np.unique(Q[:, 0]): q = Q[:, 0] == i; a[q] -= np.median(a[q]); b[q] -= np.median(b[q])
                near = abs(a-b) < 8; row.append(f"{name}: arrives {(a[near]@b[near])/(b[near]@b[near]):.2f}, r {np.corrcoef(a[near], b[near])[0, 1]:.2f}, half within {np.median(abs(a-b)):.2f}")
            print("  whole notes  "+" | ".join(row))
