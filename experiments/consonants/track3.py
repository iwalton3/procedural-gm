"""The first three resonances of a clip as smooth ways, for wayfinder.py: linear prediction every 5 ms at two sizes of throat and three orders gives candidates; the best three rising ones for every moment and the least jumps between moments are found together (Viterbi). ways(x, sr, kind) => times, [3 x n] Hz, how sure (0 to 1: how much of the candidates agree). kind: man, warm, high."""
import numpy as np, itertools
from scipy.signal import resample_poly
TOP = {"man": 5000, "warm": 5500, "high": 5800}; USUAL = {"man": (500, 1500, 2500), "warm": (590, 1750, 2850), "high": (620, 1850, 3000)}
def roots(y, order, sr):
    r = np.correlate(y, y, "full")[len(y)-1:len(y)+order]
    if r[0] <= 0: return []
    R = r[np.abs(np.subtract.outer(np.arange(order), np.arange(order)))]+np.eye(order)*r[0]*1e-7
    try: a = np.linalg.solve(R, r[1:order+1])
    except np.linalg.LinAlgError: return []
    z = np.roots(np.r_[1, -a]); z = z[z.imag > .01]; return [(f, b) for f, b in zip(np.angle(z)*sr/2/np.pi, -np.log(np.abs(z)+1e-12)*sr/np.pi) if 180 < f < sr/2-250 and b < 700]
def ways(x, sr, kind, step=.005, win=.026):
    C = []; T = np.arange(win/2, len(x)/sr-win/2, step)
    for top in (TOP[kind], TOP[kind]*1.1):
        up = 200; down = int(round(sr*up/(2*top))); y = resample_poly(x, up, down); s = sr*up/down; y = np.append(y[0], y[1:]-.96*y[:-1]); n = int(win*s); w = np.hamming(n); C.append([[q for o in (10, 11) for q in roots(y[a:a+n]*w, o, s)] if (a := int((t-win/2)*s)) >= 0 and a+n <= len(y) else [] for t in T])
    U = np.log(USUAL[kind]); S = []; E = []; A = []
    for i in range(len(T)):
        P = sorted(C[0][i]+C[1][i]); G = []      # candidates that lie together are one
        for f, b in P:
            if G and f < G[-1][0][-1]*1.07: G[-1][0].append(f); G[-1][1].append(b)
            else: G.append(([f], [b]))
        G = [(np.mean(f), np.mean(b), len(f)) for f, b in G if np.mean(f) < 4300]; tri = [(a, b, c) for a, b, c in itertools.combinations(G, 3)]
        if len(G) >= 2: tri += [(a, b, None) for a, b in itertools.combinations(G, 2)]
        if not tri: S.append(np.full((1, 3), np.nan)); E.append(np.array([4.])); A.append(np.zeros(1)); continue
        F = np.array([[q[0] if q else np.nan for q in t] for t in tri]); e = np.array([sum((.6-.15*min(4, q[2])+q[1]/500*.5) if q else 1.6 for q in t)+np.nansum(((np.log([q[0] if q else np.nan for q in t])-U)/np.array([.5, .42, .2]))**2)*.12+sum(.35*g[2]/4 for g in G if g[1] < 250 and (t[-1] is None or g[0] < t[-1][0]) and g not in t) for t in tri]); k = np.argsort(e)[:14]; S.append(F[k]); E.append(e[k]); A.append(np.array([sum(min(4, q[2]) for q in t if q)/12 for t in tri])[k])
    back = []; cost = E[0]
    for i in range(1, len(T)):
        with np.errstate(all="ignore"): D = np.abs(np.log(S[i][:, None]/S[i-1][None])); D = np.where(np.isnan(D), .06, np.minimum(D, .5))@np.array([.8, 1.2, 1.2])*6
        m = cost[None]+D; k = m.argmin(1); back.append(k); cost = m[np.arange(len(k)), k]+E[i]
    j = int(cost.argmin()); o = [j]
    for k in back[::-1]: j = int(k[j]); o.append(j)
    o = o[::-1]; return T, np.array([S[i][j] for i, j in enumerate(o)]).T, np.array([A[i][j] for i, j in enumerate(o)])
