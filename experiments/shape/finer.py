"""python3 -I experiments/shape/finer.py <shards of speakers.py> <the same through hear.py> <data.npz of prep.py> <out folder> <part> <of>, then once more with only the out folder and 'join': for every clip that prep.py kept the shape in 40 bands every 5 ms instead of 10, and in 14 regions how much of it is noise, dB (bench.py)"""
import sys, os, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np
from bench import shape5, shares, MID, HOP
def fourteen(S): d = 10*np.log10(np.clip(S, 1e-4, 1)); d = np.pad(d, ((0, 0), (1, 1)), "edge"); return np.stack([d[:, 3*j:3*j+3].mean(1) for j in range(14)], 1)      # middles: bands 0, 3, 6 .. 39
if __name__ == "__main__":
    if sys.argv[-1] == "join": F = sorted(glob.glob(sys.argv[1]+"/part*.npz")); Z = [dict(np.load(f)) for f in F]; o = np.concatenate([z["c"] for z in Z]); by = {}; [by.update({int(c): (z["E"][a:b], z["S"][a:b]) for c, a, b in zip(z["c"], np.cumsum([0, *z["n"]]), np.cumsum(z["n"]))}) for z in Z]; k = sorted(by); assert k == list(range(len(k))); np.savez(sys.argv[1]+"/fine.npz", E=np.concatenate([by[c][0] for c in k]), S=np.concatenate([by[c][1] for c in k]), n=np.array([len(by[c][0]) for c in k])); print(len(k), "clips"); sys.exit()
    CL, HD, DATA, OUT, PART, OF = *sys.argv[1:5], int(sys.argv[5]), int(sys.argv[6]); os.makedirs(OUT, exist_ok=True); Z = np.load(DATA); D = list(zip(Z["i"].tolist(), Z["kind"].tolist(), Z["who"].tolist(), Z["n"].tolist(), Z["ne"].tolist())); n, a_, d_, X = np.cumsum([0, *Z["n"]]), Z["a"], Z["d"], Z["X"][:, 3]; c = 0; R = dict(c=[], n=[], E=[], S=[])
    for f in sorted(glob.glob(HD+"/s*.npz")):
        H = dict(np.load(f)); nf = np.cumsum([0, *H["nf"]]); S = None; key = {}
        for q in range(len(H["i"])):
            if c >= len(D) or (int(H["i"][q]), int(H["kind"][q]), str(H["who"][q]), int(H["n"][q]), int(H["ne"][q])) != D[c]: continue
            if c % OF == PART:
                if S is None: S = dict(np.load(f"{CL}/{os.path.basename(f)}")); L = np.diff(S["at"]); key = {(int(i), str(w), int(k), int(l)//(HOP*2)): j for j, (i, w, k, l) in enumerate(zip(S["i"], S["who"], S["kind"], L))}
                j = key[(D[c][0], D[c][2], D[c][1], D[c][4])]; x = S["x"][S["at"][j]:S["at"][j+1]].astype(np.float64)/32768; f0 = H["f0"][nf[q]:nf[q+1]].astype(float); k = len(x)//HOP; f0 = np.resize(f0, k); v = f0 > 0; t = np.arange(k); g = np.interp(t, t[v], f0[v]); E = shape5(x, f0); fr = np.zeros(k, bool)
                for a, d, p in zip(a_[n[c]:n[c+1]], d_[n[c]:n[c+1]], X[n[c]:n[c+1]]):
                    if p == 1: fr[int(a*200)+2:max(int(a*200)+4, int((a+d)*200))] = True
                R["c"].append(c); R["n"].append(k); R["E"].append(np.clip(E-E[fr].mean(0), -55, 30).astype(np.float16)); R["S"].append(fourteen(shares(x, g, v)).astype(np.float16))
            c += 1
        if PART == 0: print(os.path.basename(f), c, flush=True)
    assert c == len(D), (c, len(D)); np.savez(f"{OUT}/part{PART}.npz", c=np.array(R["c"]), n=np.array(R["n"]), E=np.concatenate(R["E"]), S=np.concatenate(R["S"]))
