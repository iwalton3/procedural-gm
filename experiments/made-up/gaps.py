"""KIND=high|warm|man python3 -I experiments/made-up/gaps.py <folder of made-up voices> <scratch> [people] [settings.json]   how loud every kind of consonant is against the vowels beside it, in made-up people and in ours, who says the same words at the same times (alike.mjs). "Too much cutout in the voice, needs more sustain": where does our sound fall away and theirs does not?
settings.json: what to change in our singer, {...} as for pulseVoice."""
import sys, os, json, glob, collections, threading, concurrent.futures as cf; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; import numpy as np, alike as A, beside as B; from scipy.signal import butter, sosfiltfilt
SR = B.SR; KIND = A.KIND; HOP = 120
KINDS = {"M N NG": "M N NG", "L": "L", "R": "R", "W": "W", "Y": "Y", "V DH Z ZH": "V DH Z ZH", "B D G": "B D G", "P T K": "P T K", "S SH F TH CH HH": "S SH F TH CH JH HH"}; OF = {p: k for k, v in KINDS.items() for p in v.split()}
def levels(x):
    out = []
    for lo, hi in ((90, 11000), (90, 1000), (1000, 4000)): y = sosfiltfilt(butter(3, [lo, hi], "band", fs=SR, output="sos"), x)**2; w = np.hanning(481); out.append(10*np.log10(np.convolve(y, w/w.sum(), "same")[::HOP]+1e-9))
    return np.array(out)
def table(x, path, got):
    L = levels(x); k = lambda f: int(f*A.STEP*SR/HOP); P = [q for q in path]
    for i, (w, p, a, b) in enumerate(P):
        if p not in OF: continue
        l = next((q for q in P[i-1::-1] if i and (q[1] in A.VOW or q[0] < 0)), None); r = next((q for q in P[i+1:] if q[1] in A.VOW or q[0] < 0), None); near = [q for q in (l, r) if q and q[0] >= 0]
        if len(near) < 2: continue                                     # only between two vowels, no pause
        v = np.mean([np.sort(L[:, k(q[2]):k(q[3])+1], 1)[:, -6:].mean(1) for q in near], 0); s = L[:, k(a):k(b)+1]; got[OF[p]].append([*(s.mean(1)-v), s[0].min()-v[0], (b-a)*10])
    v = [q for q in P if q[1] in A.VOW]
    for p, q in zip(v, v[1:]):
        if any(z[0] < 0 for z in P[P.index(p):P.index(q)]): continue
        a, b = k((p[2]+p[3])/2), k((q[2]+q[3])/2); s = L[0, a:b+1]; top = min(s[0], s[-1]); got["vowel to vowel"].append([0, 0, 0, s.min()-top, (s < top-15).sum()*HOP/SR*1000])
if __name__ == "__main__":
    from phones import Model; M = Model(); folder, OUT = sys.argv[1:3]; many = int(sys.argv[3]) if len(sys.argv) > 3 else 12; as_ = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else {}; os.makedirs(OUT, exist_ok=True)
    F = sorted(glob.glob(folder+"/*.wav")); F = F[::max(1, len(F)//many)][:many]; T = {}
    for f in F:
        c = f"{OUT}/{os.path.basename(f)}.json"
        if not os.path.exists(c):
            import io, contextlib
            with contextlib.redirect_stdout(io.StringIO()): t = A.read(f, M)
            t["path"] = [list(map(lambda z: z if isinstance(z, str) else int(z), q)) for q in A.heard(f, M)[1]]; json.dump(t, open(c, "w"))
        T[f] = c
    S = [A.node("serve", KIND) for _ in range(6)]; [s.stdout.readline() for s in S]; free = list(S); lock = threading.Lock()
    def one(f):
        with lock: s = free.pop()
        o = f"{OUT}/ours-{os.path.basename(f)}"; s.stdin.write(json.dumps({"from": T[f], "out": o, "as": as_})+"\n"); s.stdin.flush(); r = s.stdout.readline().strip()
        with lock: free.append(s)
        assert r == "done", r; return o
    with cf.ThreadPoolExecutor(6) as ex: O = list(ex.map(one, F))
    for s in S: s.stdin.close()
    G = [collections.defaultdict(list), collections.defaultdict(list)]
    for f, o in zip(F, O): table(B.load(f), json.load(open(T[f]))["path"], G[0]); table(B.load(o), A.heard(o, M)[1], G[1])
    print(f"{KIND}: {len(F)} made-up people | ours.  dB against the vowels beside it: all, under 1 kHz, 1 to 4 kHz, deepest; ms")
    for k in [*KINDS, "vowel to vowel"]: a, b = (np.array(g[k]) for g in G); q = lambda z: " ".join(f"{v:6.1f}" for v in np.median(z, 0)); print(f"  {k:16s} {len(a):4d}  {q(a)}   | {q(b)}   | ours less {' '.join(f'{v:6.1f}' for v in np.median(b, 0)-np.median(a, 0))}")
