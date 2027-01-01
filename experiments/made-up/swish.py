"""KIND=high|warm|man python3 -I experiments/made-up/swish.py <folder of made-up voices> <folder that mouths.py ours= left> <scratch> [people] ['{"name": {settings}, ...}']   does the treble of a voice flicker as one? Izzie heard something "swishy": in vowels, how strongly each region over 2 kHz moves 15 to 60 times a second (share of its strength), and how alike two neighbouring regions move (0 = each by itself, 1 = all of the treble as one). People, ours, and ours with other settings."""
import sys, os, json, glob, threading; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; folder, OURS, TMP = sys.argv[1:4]; many = int(sys.argv[4]) if len(sys.argv) > 4 else 12; TRY = json.loads(sys.argv[5]) if len(sys.argv) > 5 else {}; sys.argv = ["", "", ""]
import numpy as np, alike as A, beside as B; import concurrent.futures as cf; from scipy.signal import butter, sosfiltfilt, hilbert
SR = B.SR; BANDS = [(1000, 1700), (2000, 2800), (2800, 3800), (4000, 5000), (5000, 6200), (6200, 7500), (7500, 9000)]
def one(a):
    f, path = a; x = B.load(f); E = []
    for lo, hi in BANDS: e = abs(hilbert(sosfiltfilt(butter(4, [lo, hi], "band", fs=SR, output="sos"), x))); e = sosfiltfilt(butter(3, 65, fs=SR, output="sos"), e); E.append((e, sosfiltfilt(butter(2, [15, 60], "band", fs=SR, output="sos"), e)))
    m, c = [], []
    for w, p, a, b in path:
        if p in A.VOW and (b-a)*A.STEP > .09: i, j = int((a*A.STEP+.025)*SR), int((b*A.STEP-.025)*SR); L = [m_[i:j]/np.maximum(e[i:j].mean(), 1e-9) for e, m_ in E]; m.append([np.sqrt((l**2).mean()) for l in L]); c.append([np.corrcoef(u, v)[0, 1] for u, v in zip(L, L[1:])])
    return m, c
def table(name, J, ex): R = list(ex.map(one, J)); m, c = (np.array([v for r in R for v in r[k]]) for k in (0, 1)); print(f"  {name:14s} moves "+" ".join(f"{v:.2f}" for v in np.median(m, 0))+"   together "+" ".join(f"{v:5.2f}" for v in np.median(c, 0))+f"   ({len(m)} vowels)", flush=True)
if __name__ == "__main__":
    T = sorted(glob.glob(OURS+"/*.json")); T = T[::max(1, len(T)//many)][:many]; P = [json.load(open(t))["path"] for t in T]; name = [os.path.basename(t)[:-5] for t in T]; os.makedirs(TMP, exist_ok=True); print(A.KIND, "regions:", " ".join(f"{a/1000:g}-{b/1000:g}" for a, b in BANDS), "kHz")
    with cf.ProcessPoolExecutor(8) as ex:
        table("people", [(folder+"/"+n, p) for n, p in zip(name, P)], ex); table("ours", [(OURS+"/"+n, p) for n, p in zip(name, P)], ex); N = [A.node("serve", A.KIND, stderr=-3) for _ in range(6)]; [s.stdout.readline() for s in N]; free = list(N); lock = threading.Lock()
        def say(k, n, as_):
            with lock: s = free.pop()
            o = f"{TMP}/{k}-{n}"; s.stdin.write(json.dumps({"from": f"{OURS}/{n}.json", "out": o, "as": as_})+"\n"); s.stdin.flush(); r = s.stdout.readline().strip()
            with lock: free.append(s)
            assert r == "done", r; return o
        with cf.ThreadPoolExecutor(6) as th:
            for q, (k, as_) in enumerate(TRY.items()): O = list(th.map(lambda n: say(q, n, as_), name)); table(k, list(zip(O, P)), ex)
        for s in N: s.stdin.close()
