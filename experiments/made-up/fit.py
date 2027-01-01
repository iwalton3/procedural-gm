"""python3 -I experiments/made-up/fit.py <folder of made-up voices> <scratch folder> [rounds] [who: small, bright] [start.json]   turns the knobs of our high singer until she lies inside the distribution of many made-up natural voices (beside.py). A search by a cloud of tries that moves and shrinks (cross entropy). Never one voice as the goal: every trait counts by its place in the pool. Prints the traits before and after, and the settings; best.json in the scratch folder."""
import sys, os, json, glob, subprocess, shutil, threading, time; import concurrent.futures as cf; import numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import beside
KNOBS = {  # name: (start, spread, lowest, highest)
 "size": (1.38, .04, 1.26, 1.46), "f2": (11.5, 2.5, 3, 15), "f3": (15.7, 3, 5, 22), "f4": (20.5, 3.5, 7, 30), "f8": (27.5, 4, 12, 42), "slope": (-.28, .08, -.36, .05), "jaw": (1.31, .1, 1.05, 1.6), "husky": (.95, .7, .4, 6),
 "w1": (1, .3, .8, 2.4), "w2": (1, .35, .8, 3), "w3": (1, .4, .8, 3.5), "up": (1, .04, .9, 1.12), "even": (0, .3, 0, 1), "cwide": (1, .5, .8, 4), "sheen": (0, .3, 0, 1), "hump": (0, 3, -12, 4), "glare": (-8.5, 2, -16, 0), "from": (1800, 300, 900, 2400), "stir": (0, .4, 0, 2), "quick": (.25, .15, 0, 1.2), "slack": (8, 3, 0, 20), "beat": (0, .1, 0, .6), "closing": (0, 1.5, 0, 9), "over": (0, .4, 0, 1.5)}
for k, v in json.loads(os.environ.get("KNOBS", "{}")).items(): KNOBS[k] = tuple(v)   # KNOBS='{"size":[1.32,0.02,1.26,1.35]}': other limits
N = list(KNOBS); ST, SD, LO, HI = (np.array([KNOBS[k][i] for k in N], float) for i in range(4))
def settings(v):
    d = dict(zip(N, v)); f = sorted([d["f2"], d["f3"], d["f4"], d["f8"]]); r = lambda x, n=3: round(float(x), n)
    return {"size": r(d["size"]), "folds": [r(x, 2) for x in f]+[r(d["slope"])], "light": 0, "keep": 0, "jaw": r(d["jaw"]), "husky": r(d["husky"]), "wide": [r(d["w1"]), r(d["w2"]), r(d["w3"])], "crown": {"up": r(d["up"]), "even": r(d["even"]), "wide": r(d["cwide"])}, "sheen": r(d["sheen"]), "body": [[4200, r(d["hump"], 2), .8]], "glare": r(d["glare"], 2), "from": round(float(d["from"])), "stir": r(d["stir"]), "beat": r(d["beat"]), "closing": r(d["closing"], 2), "over": r(d["over"]), "tied": {"quick": r(d["quick"]), "slack": r(d["slack"], 2)}}
use = lambda k: (not k.startswith("tone") or float(k.split()[1]) > 2400) and k not in ("partial 11", "partial 12", "1st over 3rd", "voice over noise 0-1 kHz")
WEIGHT = lambda k: .7 if k.startswith("tone") else .5 if k.startswith("partial") else 1.5 if k.startswith(("ups", "step", "1st")) else .6 if "varies" in k else 1
def pool(d):
    with cf.ProcessPoolExecutor(8) as E: R = [o for _, o in E.map(beside.clip, sorted(glob.glob(d+"/*.wav")), chunksize=2)]
    out = {}
    for k in {k for r in R for k in r}:
        v = np.array([r[k] for r in R if k in r])
        if len(v) >= 20 and use(k[0]): a, m, z = np.percentile(v, [16, 50, 84]); out[k] = (m, max((z-a)/2, 1e-3))
    return out
def grade(P, R):
    Z = {}
    for k, (m, s) in P.items():
        v = [r[k] for r in R if k in r]
        if v: Z[k] = (np.median(v)-m)/s
    w = np.array([WEIGHT(k[0]) for k in Z]); z = np.array(list(Z.values())); return float((w*np.where(abs(z) < 3, z**2, 6*abs(z)-9)).sum()/w.sum()), Z
class Singer:
    def __init__(s, who): s.p = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "ours.mjs"), "serve", who], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True); s.p.stdout.readline()
    def sing(s, dir, many, as_, first=1): s.p.stdin.write(json.dumps({"dir": dir, "many": many, "as": as_, "first": first})+"\n"); s.p.stdin.flush(); return s.p.stdout.readline().strip()
if __name__ == "__main__":
    people, T = sys.argv[1:3]; rounds = int(sys.argv[3]) if len(sys.argv) > 3 else 8; who = sys.argv[4] if len(sys.argv) > 4 else "small"; JOBS = int(os.environ.get("JOBS", 16)); t0 = time.time(); P = pool(people); S = [Singer(who) for _ in range(JOBS)]; free = list(range(JOBS)); lock = threading.Lock(); EX = cf.ProcessPoolExecutor(JOBS); os.makedirs(T, exist_ok=True)
    def one(i, as_, many=3, first=1):
        with lock: j = free.pop()
        d = f"{T}/try{i}"; shutil.rmtree(d, ignore_errors=True); ok = S[j].sing(d, many, as_, first)
        with lock: free.append(j)
        if ok != "done": return 99, {}
        return grade(P, [o for _, o in EX.map(beside.clip, sorted(glob.glob(d+"/*.wav")))])
    mu, sd = ST.copy(), SD.copy(); rng = np.random.default_rng(5); best = (99, None, None)
    if len(sys.argv) > 5: mu = np.array([json.load(open(sys.argv[5]))["knobs"][k] for k in N]); sd = SD*.5
    with cf.ThreadPoolExecutor(JOBS) as TH:
        a, Z0 = one("now", {}); print(f"as she is {a:.2f}", flush=True)
        for r in range(rounds):
            X = np.clip(mu+sd*rng.standard_normal((32, len(N))), LO, HI); X[0] = np.clip(mu, LO, HI)
            if best[1] is not None: X[1] = best[1]
            G = list(TH.map(lambda t: one(*t), [(i, settings(x)) for i, x in enumerate(X)])); g = np.array([q[0] for q in G]); o = np.argsort(g); E = X[o[:9]]; mu = .3*mu+.7*E.mean(0); sd = .4*sd+.6*(E.std(0)+.04*SD)
            if g[o[0]] < best[0]: best = (g[o[0]], X[o[0]], G[o[0]][1])
            print(f"round {r+1}: best {g[o[0]]:.2f}, middle {np.median(g):.2f}, centre {g[0]:.2f}, {time.time()-t0:.0f} s", flush=True); json.dump({"grade": best[0], "knobs": dict(zip(N, map(float, best[1]))), "centre": dict(zip(N, map(float, mu))), "as": settings(best[1])}, open(T+"/best.json", "w"))
        new = {}; new["best, new people"] = one("n1", settings(best[1]), 4, 40); new["centre, new people"] = one("n2", settings(np.clip(mu, LO, HI)), 4, 40); new["as she is, new people"] = one("n3", {}, 4, 40)
    for k, v in new.items(): print(f"{k}: {v[0]:.2f}")
    A, B, C = new["as she is, new people"][1], new["best, new people"][1], new["centre, new people"][1]
    for k in sorted(A, key=lambda k: -abs(A[k]))[:34]: print(f"{k[0]:44} {beside.BINS[k[1]][0]} Hz   now {A[k]:+.1f}   best {B.get(k, np.nan):+.1f}   centre {C.get(k, np.nan):+.1f}")
    print(json.dumps(settings(best[1]))); print("centre", json.dumps(settings(np.clip(mu, LO, HI))))
    for s in S: s.p.stdin.close()
