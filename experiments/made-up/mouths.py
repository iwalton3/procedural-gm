"""KIND=high|warm|man python3 -I experiments/made-up/mouths.py <folder of made-up voices> <out.npz>   the shape of the mouth without the partials (shape() of swap.py), for every sound that every made-up person says, at five moments of it. For the pool only: what is learned from it are means and spreads over many people.
With ours=<folder> [as=<settings.json>]: the same of our singer, who says what each of them says at the same times (alike.mjs); the folder keeps what was read of the clips.
Saves: S (sound, moment, 120 steps from 120 to 10000 Hz, dB against the loudness of the moment), what (person, sound, the one before, the one after, seconds, pitch, loudness), hz, and more: pitch (5) and loudness (5) at the five moments, seconds since the phrase began and until it ends, stress of the syllable (1, 0, -1 = not known)."""
import sys, os, glob, json, threading, io, contextlib; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; folder, OUT = sys.argv[1:3]; MORE = dict(a.split("=", 1) for a in sys.argv[3:]); sys.argv = ["", "", ""]; import numpy as np, alike as A, beside as B, swap; import concurrent.futures as cf
HZ = 120*2**(np.arange(120)/119*np.log2(10000/120)); AT = (.1, .3, .5, .7, .9)
def one(a):
    f, path, sound, heavy = a; x = B.load(sound); K = len(x)//swap.HOP
    if sound != f: T = json.load(open(MORE["ours"]+"/"+os.path.basename(f)+".json")); f0 = 440*2**((np.interp(np.arange(K)*swap.HOP/B.SR, np.arange(len(T["pitch"]))*T["step"], T["pitch"])-69)/12)
    else: p = A.follow(x, *A.RANGE[A.KIND]); t = np.arange(len(p))*.005; ok = p > 0; f0 = np.interp(np.arange(K)*swap.HOP/B.SR, t[ok], p[ok])
    E = swap.shape(x, np.clip(f0, 60, 700))*4.343; lev = 10*np.log10((10**(E[:, swap.fr < 9000]/10)).sum(1))[:, None]; E = E-lev; out, what = [], []; more = []; pause = [-1e9]+[(a, b) for w, s, a, b in path if w < 0]; q_ = 0
    for i, (w, s, a, b) in enumerate(path):
        if w < 0: continue
        k = [min(K-1, int((a+(b-a)*u)*A.STEP*B.SR/swap.HOP)) for u in AT]; out.append([np.interp(HZ, swap.fr, E[max(0, j-1):j+2].mean(0)) for j in k]); said = A.TEXT[int(os.path.basename(f).split("-t")[1].split("-")[0])].lower().replace(".", "").replace(",", "").split(); s = "NG" if s == "N" and "ng" in said[w] and (i+1 == len(path) or path[i+1][0] != w) else s; near = lambda j: path[j][1] if 0 <= j < len(path) else "SIL"; t0_ = max([b for a_, b in pause[1:] if b <= a]+[0]); t1_ = min([a_ for a_, b_ in pause[1:] if a_ >= b]+[path[-1][3]]); more.append([*f0[k], *lev[k, 0], (a-t0_)*A.STEP, (t1_-b)*A.STEP, heavy[q_] if q_ < len(heavy) else -1]); q_ += 1; what.append((os.path.basename(f), s, near(i-1), near(i+1), (b-a)*A.STEP, float(np.median(f0[k[0]:k[-1]+1])), float(lev[k[2], 0])))
    return np.array(out, np.float32), what, more
if __name__ == "__main__":
    F = sorted(glob.glob(folder+"/*.wav"))
    if "ours" not in MORE:
        from phones import Model; M = Model(); J = [(f, [tuple(q) for q in h[1]], f, [int(s.get("heavy", 0)) for s in h[3] for _ in s["ph"]]) for f in F for h in [A.heard(f, M)]]
    else:
        O = MORE["ours"]; os.makedirs(O, exist_ok=True); as_ = json.load(open(MORE["as"])) if "as" in MORE else {}; todo = [f for f in F if not os.path.exists(f"{O}/{os.path.basename(f)}.json")]
        if todo: from phones import Model; M = Model()
        for f in todo:
            with contextlib.redirect_stdout(io.StringIO()): T = A.read(f, M)
            T["path"] = [(int(q[0]), str(q[1]), int(q[2]), int(q[3])) for q in A.heard(f, M)[1]]; json.dump(T, open(f"{O}/{os.path.basename(f)}.json", "w"))
        NP = [A.node("serve", A.KIND) for _ in range(9)]; [s.stdout.readline() for s in NP]; free = list(NP); lock = threading.Lock()
        def say(f):
            with lock: s = free.pop()
            b = os.path.basename(f); s.stdin.write(json.dumps({"from": f"{O}/{b}.json", "out": f"{O}/{b}", "as": as_})+"\n"); s.stdin.flush(); r = s.stdout.readline().strip()
            with lock: free.append(s)
            assert r == "done", r; return (f, json.load(open(f"{O}/{b}.json"))["path"], f"{O}/{b}", [])
        with cf.ThreadPoolExecutor(9) as ex: J = list(ex.map(say, F))
        for s in NP: s.stdin.close()
    with cf.ProcessPoolExecutor(int(os.environ.get("JOBS", 9))) as ex: R = list(ex.map(one, J))
    W = [w for r in R for w in r[1]]; np.savez_compressed(OUT, S=np.concatenate([r[0] for r in R]), hz=HZ, what=np.array([w[:4] for w in W]), num=np.array([w[4:] for w in W], float), more=np.array([m for r in R for m in r[2]], np.float32)); print(A.KIND, len(F), "people,", len(W), "sounds")
