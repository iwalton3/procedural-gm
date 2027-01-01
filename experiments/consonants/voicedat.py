"""python3 -I experiments/consonants/voicedat.py <folder of sing.mjs> <folder of the same songs, other version>   does the voice still begin on the beat for the ear? For every vowel behind a consonant: when the voice (100 to 1200 Hz) reaches half of its loudness, ms after the moment at which the first version's plan puts the vowel, by what stands before it; middle and one in ten late. And the hisses: how long S SH F are, and their loudest 20 ms against the voice of the line."""
import sys, os, glob, numpy as np, warnings, collections, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt; from onbeat import sones, EDGE
KIND = {**{p: "P T K" for p in "PTK"}, **{p: "B D G" for p in "BDG"}, **{p: "S SH F TH CH HH" for p in ("S", "SH", "F", "TH", "CH", "HH")}, **{p: "M N L R W Y" for p in "MNLRWY"}, **{p: "V Z DH JH" for p in ("V", "Z", "DH", "JH")}}
def one(a):
    f, g = a; A, B = Clip(f), Clip(g); out = []; hs = []
    VA, VB = ([i for i, q in enumerate(c.T) if q[1] in VOW] for c in (A, B))
    if len(VA) != len(VB): return [], []
    sh = B.T[VB[0]][2]-A.T[VA[0]][2]
    for i, j in zip(VA, VB):
        if not i or A.T[i-1][1] in VOW or A.T[i][2]-A.T[i-1][3] > .02: continue
        r = []
        for c, k in ((A, i), (B, j)):
            b = c.T[k][2]; x = c.x[int((b-.2)*SR):int((b+.15)*SR)]
            if len(x) < .34*SR: break
            s = sones(x, list(zip(EDGE[:9], EDGE[1:10]))); s = s-np.quantile(s, .05); top = s[200:330].max(); r.append(next((m for m in range(60, 330) if s[m] >= .5*top and s[m:m+15].min() > .45*top), 330)-200+1000*(b-(A.T[i][2]+(0 if c is A else sh))))
        if len(r) == 2: out.append((KIND.get(A.T[i-1][1], "?"), *r))
    for n, c in enumerate((A, B)):
        for q in c.T:
            if q[1] in ("S", "SH", "F"): hs.append((n, q[1], 1000*(q[3]-q[2])))
    return out, hs
if __name__ == "__main__":
    F = [(f, sys.argv[2]+"/"+os.path.basename(f)) for f in sorted(glob.glob(sys.argv[1]+"/*.wav")) if os.path.exists(sys.argv[2]+"/"+os.path.basename(f))]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 7))) as ex: R = list(ex.map(one, F))
    X = [r for a, _ in R for r in a]; H = [h for _, b in R for h in b]
    for k in ("P T K", "B D G", "S SH F TH CH HH", "V Z DH JH", "M N L R W Y"): L = np.array([r[1:] for r in X if r[0] == k]); print(f"{k:18s}{len(L):5d}  voice at {np.median(L[:, 0]):4.0f} > {np.median(L[:, 1]):4.0f} ms; one in ten later than {np.quantile(L[:, 0], .9):4.0f} > {np.quantile(L[:, 1], .9):4.0f}; more than 15 ms later than before: {100*np.mean(L[:, 1]-L[:, 0] > 15):.0f}%")
    for p in ("S", "SH", "F"): a, b = ([h[2] for h in H if h[0] == n and h[1] == p] for n in (0, 1)); print(p, len(a), "long:", " ".join(f"{x:.0f}" for x in np.quantile(a, [.1, .5, .9])), ">", " ".join(f"{x:.0f}" for x in np.quantile(b, [.1, .5, .9])))
