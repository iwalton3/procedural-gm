"""KIND=high|warm|man MOUTHS=<rules.json> python3 -I experiments/made-up/still.py <npz of mouths.py for the people> <folder that mouths.py ours= left> <scratch> <people> '{"name": {settings}, ...}'   how much the shape of a voice moves while it speaks, in five regions, dB, with this or that part of our singer switched off: what fills the hollows?"""
import sys, os, json, glob, threading; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; NPZ, OURS, TMP = sys.argv[1:4]; many, TRY = int(sys.argv[4]), json.loads(sys.argv[5]); sys.argv = ["", "x", "y", "ours="+sys.argv[2]]
import numpy as np, mouths as Q, alike as A; import concurrent.futures as cf
VOI = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW R L W Y M N NG".split()); HZ = Q.HZ; REG = [(120, 900), (900, 2000), (2000, 3500), (3500, 5500), (5500, 9000)]; Z = np.load(NPZ); SELF = {}
for p in set(Z["what"][:, 0]): SELF[p] = Z["S"][Z["what"][:, 0] == p]
def moves(X): X = X[..., :]; return [float((X[..., (HZ >= a) & (HZ < b)]-X[..., (HZ >= a) & (HZ < b)].mean((0, 1))).std((0, 1)).mean()) for a, b in REG]
def job(a): f, path, sound = a; S, W = Q.one(a); v = np.array([w[1] in VOI for w in W]); R = SELF[os.path.basename(f)][v]; O = S[v]; d = lambda A, B: float(np.sqrt((((A-A.mean((0, 1)))-(B-B.mean((0, 1))))**2)[..., HZ > 150].mean())); return moves(R), moves(O), d(R, O), [round(float(x), 1) for x in (O.mean((0, 1))-R.mean((0, 1)))[[10, 30, 50, 65, 80, 95, 110]]]
if __name__ == "__main__":
    T = sorted(glob.glob(OURS+"/*.json")); T = T[::max(1, len(T)//many)][:many]; name = [os.path.basename(t)[:-5] for t in T]; os.makedirs(TMP, exist_ok=True); P = [json.load(open(t))["path"] for t in T]; N = [A.node("serve", A.KIND, stderr=-3) for _ in range(6)]; [s.stdout.readline() for s in N]; free = list(N); lock = threading.Lock()
    def say(k, n, as_):
        with lock: s = free.pop()
        o = f"{TMP}/{k}-{n}"; s.stdin.write(json.dumps({"from": f"{OURS}/{n}.json", "out": o, "as": as_})+"\n"); s.stdin.flush(); r = s.stdout.readline().strip()
        with lock: free.append(s)
        assert r == "done", r; return o
    with cf.ProcessPoolExecutor(8) as ex, cf.ThreadPoolExecutor(6) as th:
        for q, (k, as_) in enumerate(TRY.items()):
            O = list(th.map(lambda n: say(q, n, as_), name)); R = list(ex.map(job, [("/"+n, p, o) for n, p, o in zip(name, P, O)])); m = lambda i: " ".join(f"{v:5.1f}" for v in np.mean([r[i] for r in R], 0))
            if not q: print(A.KIND, "0.1-0.9 0.9-2 2-3.5 3.5-5.5 5.5-9 kHz\n  people               ", m(0))
            print(f"  {k:22s}", m(1), f"  from the person {np.mean([r[2] for r in R]):.2f}   colour against them", m(3), flush=True)
    for s in N: s.stdin.close()
