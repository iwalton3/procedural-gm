"""OMP_NUM_THREADS=1 python3 -I experiments/hisses/donors.py <out> <people folder> ...   the moving pictures of all hisses of people.py (as again.py sees them) in one file, so that again.py can put the hiss of another moment (`otherown`: the same voice; `otherkind`: another one of the same kind, nearest in size) in place of this one: what a rule could reach at best that does not know this very hiss. <out>.npy and <out>.json"""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, HERE+"/../shape", HERE+"/../reader"]; import numpy as np, soundfile as sf; from again import stft, blur, SR, N, HOP, HISS
def one(f):
    from bench import Turns; R = json.load(open(f[:-4]+".json")); x, _ = sf.read(f); k = len(x)//120; f0 = np.resize(440*2**((np.array(R["key5"])-69)/12), k); v = np.resize(np.array(R["voiced"]), k) > 0; rest = Turns(x, f0, v).rest; ph = R["phones"]; o = []; nb = lambda j, a, b: ph[j][0] if 0 <= j < len(ph) and max(ph[j][1]-b, a-ph[j][2]) < .05 else "-"
    for i, (p, a, b) in enumerate(ph):
        lo, hi = int((a-.008)*SR), int((b+.008)*SR)
        if p not in HISS or b-a < .035 or lo < N or hi+N > len(x): continue
        P = np.abs(stft(rest[lo:hi]))**2; o.append(((10*np.log10(blur(blur(P, 5).T, 3).T+1e-12)).astype(np.float16), dict(p=p, who=R["who"].split("#")[0], prev=nb(i-1, a, b), next=nb(i+1, a, b), secs=b-a)))
    return o
if __name__ == "__main__":
    import concurrent.futures as cf; OUT, *D = sys.argv[1:]
    with cf.ProcessPoolExecutor(6) as ex: G = [g for r in ex.map(one, [f for d in D for f in sorted(glob.glob(d+"/*.wav"))], chunksize=8) for g in r]
    n = np.cumsum([0]+[len(g[0]) for g in G]); np.save(OUT+".npy", np.concatenate([g[0] for g in G])); json.dump([dict(g[1], at=int(a), n=int(b-a)) for g, a, b in zip(G, n, n[1:])], open(OUT+".json", "w")); print(len(G), "hisses")
