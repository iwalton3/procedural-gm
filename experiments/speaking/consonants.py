"""python3 -I experiments/speaking/consonants.py <name>=<pickle of residual.py tell>:<state> ...   which consonant is furthest off, one table: OUT=<pickle> residual.py tell ... writes the pickles. For every sound and place: heard difference a moment, people among themselves (over: how much more ours has, with its error over clips), what is always the same way (by third and region, less its error), and in which direction. Sorted by over x how often; the last column: sum of the two shares"""
import sys, os, collections, pickle; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np, residual as Q
def cells(C, F):
    M = Q.merged(C); per = lambda k: F[k]/F[k][0, 0] if k in F and F[k][0, 0] >= 30 else sum((v for q, v in F.items() if q[0] == k[0]), np.zeros((Q.ROWS, 6)))/max(1, sum(v[0, 0] for q, v in F.items() if q[0] == k[0])); allof = sum(v[4].sum() for v in M.values()); o = {}
    for k in sorted({k[:2] for k in M}):
        if k[0] == "pause" or k[0] in Q.VOW: continue
        q3 = [q for q in M if q[:2] == k]; o_ = sum(M[q] for q in q3); f = sum(per(q)*M[q][0, 0] for q in q3); n = o_[0, 0]; one = np.array([[sum(v[4].sum() for q, v in c.items() if q[:2] == k)-sum(per(q)[4].sum()*v[0, 0] for q, v in c.items() if q[:2] == k), sum(v[0, 0] for q, v in c.items() if q[:2] == k)] for c in C.values() if any(q[:2] == k for q in c)]); m = one[:, 0].sum()/n; e = np.sqrt(((one[:, 0]-m*one[:, 1])**2).sum())/n; way = []
        for th in range(3):
            v = M.get((*k, th))
            if v is not None and v[0, 0]: way += [(v[3, r]/v[0, 0], th+1, Q.REG[r][0]) for r in range(6)]
        o[k] = dict(n=n, clips=len(one), res=o_[4].sum()/n, floor=f[4].sum()/n, over=m, err=e, share=100*one[:, 0].sum()/allof, way=sorted(way, key=lambda w: -abs(w[0]))[:4])
    return o
if __name__ == "__main__":
    T = {}
    for a in sys.argv[1:]: n, q = a.split("=", 1); f, s = q.rsplit(":", 1); R = pickle.load(open(f, "rb")); T[n] = cells(R[s], Q.merged(R["people"]))
    names = list(T); keys = sorted({k for t in T.values() for k in t}, key=lambda k: -np.mean([T[n][k]["over"] if k in T[n] else 0 for n in names])); print("sound place | "+" | ".join(f"{n}: over two people (error), of so many clips; residual, floor" for n in names))
    for k in keys:
        if max(T[n][k]["clips"] if k in T[n] else 0 for n in names) < 6: continue
        print(f"{k[0]:3s} {k[1]:6s} | "+" | ".join(f"{T[n][k]['over']:+5.1f} ({T[n][k]['err']:.1f}) {T[n][k]['clips']:3d}; {T[n][k]['res']:4.1f} {T[n][k]['floor']:4.1f}; "+", ".join(f"{t}: {r} {d:+.0f}" for d, t, r in T[n][k]["way"][:3]) if k in T[n] else "-" for n in names))
