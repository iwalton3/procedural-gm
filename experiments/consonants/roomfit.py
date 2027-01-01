"""python3 -I experiments/consonants/roomfit.py <folder of clips with .json>[,<folder>] [out.json]   the room in front of the narrow place, fitted to the hisses of single people (mean of the middle 60 % of all of one sound by one person, dB, 1 to 11 kHz): power = plateau * lean * ((f2-z2)2 + (f z/Qz)2) / ((f2-r2)2 + (f r/Q)2) + floor, r: resonance of the room, z = share * r the dip under it, lean: dB an octave over r; for SH ZH CH JH a second hump. Prints every person and the middles by kind; how far the fit is off, dB. Numbers for ROOMS in src/hiss.js"""
import os; [os.environ.setdefault(k, "1") for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS")]; import sys, glob, json, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.environ["SOUNDS"] = "S,Z,SH,ZH,CH,JH,F,TH,V,DH"; from hissdetail import look, HZ, db; from scipy.optimize import least_squares
B = (HZ >= 1000) & (HZ <= 11200); F = HZ[B]/1000; WG = 1/np.sqrt(F)          # every octave counts alike
def model(q, f, two):
    top, r, Q, share, Qz, lean, floor, tilt = q[:8]; z = share*r; P = ((f*f-z*z)**2+(f*z/Qz)**2)/((f*f-r*r)**2+(f*r/Q)**2)*10**((top+lean*np.log2(np.maximum(f, r)/r))/10)
    if two: P = P+10**((top+q[8]-4.343*(np.log2(f/q[9])/q[10])**2)/10)
    return 10*np.log10(P+10**((top+floor+tilt*np.log2(f/2))/10))
def fit(D, two, lo, hi):
    best = None
    for r0 in np.geomspace(lo*1.15, hi*.87, 5):
        x0 = [D.max()-3, r0, 1.5, .75, 3, -3, -18, 0]+([-6, r0*2, .3] if two else []); L = [-100, lo, .5, .4, .7, -14, -40, -6]+([-25, r0*1.25, .12] if two else []); U = [0, hi, 6, .95, 12, 6, -6, 6]+([3, 10, .8] if two else [])
        s = least_squares(lambda q: (model(q, F, two)-D)*WG, np.clip(x0, np.array(L)+1e-6, np.array(U)-1e-6), bounds=(L, U), loss="soft_l1", f_scale=2)
        if best is None or s.cost < best.cost: best = s
    return best.x, float(np.sqrt(np.mean((model(best.x, F, two)-D)**2)))
def job(a): (p, w), D, two, lo, hi = a; x, e = fit(D, two, lo, hi); return p, w, x.tolist(), e
if __name__ == "__main__":
    R = collections.defaultdict(list)
    with cf.ProcessPoolExecutor(6) as EX:
        for q in EX.map(look, [f for d in sys.argv[1].split(",") for f in sorted(glob.glob(d+"/*.wav"))], chunksize=4):
            for r in q: R[r[1], r[0]].append(r[2])
        J = []
        for (p, w), L in sorted(R.items()):
            if len(L) < 4: continue
            k = 1.0 if w.startswith("man") else 1.35; two = p in ("SH", "ZH", "CH", "JH"); J.append(((p, w), db(np.mean(L, 0))[B], two, (1.9 if two else 2.8)*k, (4.2 if two else 6.2)*k))
        out = list(EX.map(job, J))
    names = "top r Q share Qz lean floor tilt second at wide".split()
    for p in dict.fromkeys(o[0] for o in out):
        for kind in ("man", "warm", "high"):
            G = [o for o in out if o[0] == p and o[1].startswith(kind)]
            if G: M = np.median([o[2] for o in G], 0); print(f"{p:2s} {kind:4s} {len(G)} people, off {np.median([o[3] for o in G]):.1f} dB | "+", ".join(f"{n} {v:.2f}" for n, v in zip(names, M))+" | r of each "+" ".join(f"{o[2][1]:.1f}" for o in G))
    if len(sys.argv) > 2: json.dump(out, open(sys.argv[2], "w"))
