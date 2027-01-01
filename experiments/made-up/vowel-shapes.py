"""KIND=high|warm|man python3 -I experiments/made-up/vowel-shapes.py <folder of made-up voices> <scratch of gaps.py>   the shape of every vowel, in made-up people and in ours: dB in bands of a third of an octave, against the mean of all vowels of the same voices. First the mean itself. A tube of rubber has one shape that hardly changes: which vowel does not get away from the mean, and where?"""
import sys, os, json, glob, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; import numpy as np, alike as A, beside as B
SR, NF = B.SR, 8192; F = 200*2**(np.arange(0, 17)/3); fr = np.arange(NF//2+1)*SR/NF
def shapes(x, path):
    out = collections.defaultdict(list); W = 1200; w = np.hanning(W)
    for a, p, i, j in path:
        if p not in A.VOW or j-i < 5: continue
        m = int((i+j)/2*A.STEP*SR); s = [x[m+d-W//2:m+d+W//2] for d in (-240, 0, 240)]
        if min(map(len, s)) < W: continue
        P = np.mean([abs(np.fft.rfft(q*w, NF))**2 for q in s], 0); P = P/P[(fr > 90) & (fr < 9000)].sum(); out[p].append([10*np.log10(P[(fr >= f*2**(-1/4)) & (fr < f*2**(1/4))].sum()+1e-9) for f in F])
    return out
def pool(R): G = collections.defaultdict(list); [G[k].extend(v) for r in R for k, v in r.items()]; return {k: np.array(v) for k, v in G.items()}
if __name__ == "__main__":
    from phones import Model; M = Model(); folder, OUT = sys.argv[1:3]; T = sorted(glob.glob(OUT+"/*.json")); base = lambda t: os.path.basename(t)[:-5]
    X = pool([shapes(B.load(folder+"/"+base(t)), json.load(open(t))["path"]) for t in T]); Y = pool([shapes(B.load(OUT+"/ours-"+base(t)), A.heard(OUT+"/ours-"+base(t), M)[1]) for t in T]); V = [v for v in sorted(X, key=lambda v: -len(X[v])) if len(X[v]) >= 8 and len(Y.get(v, [])) >= 8]
    mx, my = (np.mean([z[v].mean(0) for v in V], 0) for z in (X, Y)); r = lambda z: " ".join(f"{q:5.0f}" for q in z); print(f"{A.KIND}\n{'Hz':22s}"+r(F)); print(f"{'mean, people':22s}"+r(mx)); print(f"{'mean, ours less':22s}"+r(my-mx)); print("each vowel against the mean: people, ours, and how far ours gets of the way (1 = as far)")
    for v in V: a, b = X[v].mean(0)-mx, Y[v].mean(0)-my; print(f"{v} {len(X[v]):3d} people           {r(a)}\n       ours             {r(b)}   {a@b/(a@a):.2f}")
