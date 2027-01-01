"""KIND=high|warm|man MOUTHS=<rules.json> python3 -I experiments/made-up/level.py <npz of mouths.py for the people> <folder that mouths.py ours= left> <scratch> <people> [rounds]   the voice adds a colour of its own to the shapes of rules.py (pulses, breath, chest). Measures what comes out against the people, on average over all vowels and R L W Y, and takes it off the mean colour in a table of its own, <rules.json>.<kind>. merge=<rules.json>: puts the three together again."""
import sys, os, json, glob, threading; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]
if sys.argv[1].startswith("merge="):
    f = sys.argv[1][6:]; R = json.load(open(f)); [R["people"].__setitem__(i, json.load(open(f"{f}.{k}"))["people"][i]) for i, k in enumerate(R["kinds"])]; json.dump(R, open(f, "w"), separators=(",", ":")); print("merged"); sys.exit()
NPZ, OURS, TMP = sys.argv[1:4]; many, rounds = int(sys.argv[4]), int(sys.argv[5]) if len(sys.argv) > 5 else 3; sys.argv = ["", "x", "y", "ours="+OURS]
import numpy as np, mouths as Q, alike as A; import concurrent.futures as cf
SET = set("AA AE AH AO AY EH ER EY IH IY OW UH UW R L W Y".split()); Z = np.load(NPZ); SELF = {p: Z["S"][Z["what"][:, 0] == p] for p in set(Z["what"][:, 0])}; HZ = Q.HZ
def job(a): n, p, o = a; X, W = Q.one(("/"+n, p, o)); v = np.array([w[1] in SET for w in W]); return (X[v]-SELF[n][v]).mean((0, 1))
if __name__ == "__main__":
    T = sorted(glob.glob(OURS+"/*.json")); T = T[::max(1, len(T)//many)][:many]; name = [os.path.basename(t)[:-5] for t in T]; P = [json.load(open(t))["path"] for t in T]; os.makedirs(TMP, exist_ok=True); src = os.environ["MOUTHS"]; mine = src+"."+A.KIND; R = json.load(open(src)); me = R["people"][R["kinds"].index(A.KIND)]; kn = np.array(R["knots"]); at = lambda d: np.array([np.average(d, weights=np.exp(-(np.log2(HZ/k)/.3)**2)) for k in kn])
    with cf.ProcessPoolExecutor(8) as ex, cf.ThreadPoolExecutor(6) as th:
        for r in range(rounds+1):
            json.dump(R, open(mine, "w"), separators=(",", ":")); N = [A.node("serve", A.KIND, stderr=-3, env={**os.environ, "MOUTHS": mine}) for _ in range(6)]; [s.stdout.readline() for s in N]; free = list(N); lock = threading.Lock()
            def say(n):
                with lock: s = free.pop()
                o = f"{TMP}/level-{n}"; s.stdin.write(json.dumps({"from": f"{OURS}/{n}.json", "out": o, "as": {"mouths": {}}})+"\n"); s.stdin.flush(); q = s.stdout.readline().strip()
                with lock: free.append(s)
                assert q == "done", q; return o
            O = list(th.map(say, name)); [s.stdin.close() for s in N]; d = np.mean(list(ex.map(job, zip(name, P, O))), 0); d = d-np.average(d, weights=(HZ > 150) & (HZ < 5000)); e = at(d); print(A.KIND, f"round {r}: off by {np.sqrt((d[(HZ > 150) & (HZ < 9000)]**2).mean()):.1f} dB;", *e.round(1), flush=True)
            if r < rounds: me["mean"] = (np.array(me["mean"])-.85*np.where(kn < 150, 0, e)).round(2).tolist()
