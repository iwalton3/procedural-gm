"""KIND=.. python3 -I experiments/made-up/peaks.py <scratch of colour.py> people=<folder> name=<folder> ...   how far the peaks and valleys of the mouth stand out in vowels, dB, by region, and how well they lie where the person has them (1 = exactly): resonances that are too wide make a voice nasal and buzzy, too narrow ones ring. people must be the first folder."""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; TMP, SETS = (sys.argv+[""])[1], [a.split("=", 1) for a in sys.argv[2:]]; sys.argv = ["", "", ""]; import numpy as np, alike as A, beside as B, swap; import concurrent.futures as cf
fr = swap.fr; G = np.exp(-((fr[:, None]-fr[None])/700.)**2); G /= G.sum(1, keepdims=True); BD = [(200, 700), (700, 1300), (1300, 2300), (2300, 3500), (3500, 5000), (5000, 8000)]
def one(a):
    f, t = a; T = json.load(open(t)); x = B.load(f); K = len(x)//swap.HOP; at = np.arange(K)*swap.HOP/B.SR; f0 = np.clip(440*2**((np.interp(at, np.arange(len(T["pitch"]))*T["step"], T["pitch"])-69)/12), 70, 700); k = np.array([int((x_+(y-x_)*u)*250) for q in T["notes"] for p, x_, y in q["phones"] if p in A.VOW for u in (.3, .5, .7)]); E = swap.shape(x, f0)[k[k < K-1]]*4.343; return E-E@G.T, k
if __name__ == "__main__":
    N = [os.path.basename(t)[:-5] for t in sorted(glob.glob(TMP+"/v*.wav.json"))]
    with cf.ProcessPoolExecutor(9) as ex:
        R = {n: list(ex.map(one, [(f"{d}/{c}", f"{TMP}/{c}.json") for c in N])) for n, d in SETS}; P = R[SETS[0][0]]
        print(A.KIND, "regions, Hz:", " ".join(f"{a}-{b}" for a, b in BD))
        for n, r in R.items():
            m = [min(len(p[0]), len(q[0])) for p, q in zip(P, r)]; X, Y = np.concatenate([p[0][:k] for p, k in zip(P, m)]), np.concatenate([q[0][:k] for q, k in zip(r, m)]); b = [(fr >= a) & (fr < c) for a, c in BD]; print(f"  {n:10s} stands out", " ".join(f"{np.sqrt((Y[:, q]**2).mean()):5.1f}" for q in b), "   in place", " ".join(f"{(X[:, q]*Y[:, q]).mean()/np.sqrt((X[:, q]**2).mean()*(Y[:, q]**2).mean()):5.2f}" for q in b))
