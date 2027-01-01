"""python3 -I experiments/consonants/colours.py <folder of twincheck.py> <clip> <word a>/<sound> <word b>/<sound> [name=<folder>:<id>:<word>[:n] ...]   a vowel that was heard as another one ("star" as "stir"): said both ways by the same people. Half steps of the first three resonances at 20 50 80 % of the vowel over the middle of the same person's (or singer's) resonances in all vowels of the clip, so that throats do not count; then how many of the people lie on their side of the border, and ours. Few harmonics lie between the resonances of a high voice: read it for many people, not for one."""
import sys, glob, os, warnings, numpy as np; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW; from traits import border
import concurrent.futures as cf
def at(c, t): F = np.array([(c.formants(t+x)+[np.nan]*3)[:3] for x in (-.006, 0, .006)]); return np.nanmedian(F, 0)
def usual(c): return np.nanmedian([at(c, a+(b-a)*u) for w, p, a, b, *r in c.T if p in VOW and b-a > .05 for u in (.4, .6)], 0)
def look(a):
    f, w, p = a
    try: c = Clip(f); q = c.T[c.find(w, p)]; U = usual(c); return np.concatenate([12*np.log2(at(c, q[2]+(q[3]-q[2])*u)/U) for u in (.2, .5, .8)]), 1000*(q[3]-q[2])
    except Exception as e: return None
A = sys.argv[1:]; (wa, pa), (wb, pb) = (x.split("/") for x in A[2:4]); NAMES = [f"F{j} {u}%" for u in (20, 50, 80) for j in (1, 2, 3)]
with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: X, Y = ([r for r in ex.map(look, [(f, w, p) for f in sorted(glob.glob(f"{A[0]}/{A[1]}-*-{s}.wav"))]) if r] for s, w, p in (("a", wa, pa), ("b", wb, pb)))
O = {}
for x in A[4:]: n, r = x.split("=", 1); d, i, w = r.split(":", 2); O[n] = look((f"{d}/{i}.wav", w, pa))
print(f"{wa} | {wb}: {len(X)} | {len(Y)} people, {np.median([r[1] for r in X]):.0f} | {np.median([r[1] for r in Y]):.0f} ms; ours "+", ".join(f"{n} {r[1]:.0f}" for n, r in O.items() if r))
for k, n in enumerate(NAMES):
    x, y = (np.array([r[0][k] for r in L]) for L in (X, Y)); x, y = x[np.isfinite(x)], y[np.isfinite(y)]; b, s = border(x, y); right = ((s*(x-b) > 0).mean()+(s*(y-b) < 0).mean())/2
    if right > .72: print(f"  {n}: {np.median(x):5.1f} | {np.median(y):5.1f}, border {b:5.1f}, right in {100*right:.0f}%   "+"  ".join(f"{q} {r[0][k]:.1f}{'' if s*(r[0][k]-b) > 0 else ' WRONG SIDE'}" for q, r in O.items() if r))
