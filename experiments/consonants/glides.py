"""python3 -I experiments/consonants/glides.py <folder> <vowelends.json of it> [...]   how the first two resonances go through the vowel of price prize height hide, wrote rode rope robe and safe save, from its beginning to its end in tenths, Hz, middle of the men, the warm and the bright women; and in ms how long it stays in its first half (F1 not yet halfway down)"""
import sys, os, json, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip
def look(a):
    D, r = a; c = Clip(f"{D}/{r['f']}.wav"); words = [i for i, w in enumerate(c.words) if w == r["word"]]; w = words[r["nth"]-1]; V = next(q for q in c.T if q[0] == w and q[1] in ("AY", "OW", "EY", "IY", "AE")); a0 = V[2]; e = a0+r["vowel"]/1000; F = []
    for u in np.arange(.05, 1, .1): f = c.formants(a0+u*(e-a0)); F.append(f[:2] if len(f) > 1 else [np.nan]*2)
    return r, np.array(F)
if __name__ == "__main__":
    A = sys.argv[1:]; SET = "price prize height hide wrote rode rope robe safe save".split(); X = []
    with cf.ProcessPoolExecutor(5) as EX:
        for D, J in zip(A[::2], A[1::2]): X.append(list(EX.map(look, [(D, r) for r in json.load(open(J)) if r["word"] in SET and r["vowel"] > 60 and (len(r["who"]) < 7 or r["who"][-3:] in ("200", "350", "500") or not r["who"][-1].isdigit())], chunksize=8)))
    for kind in ("man", "warm", "high"):
        for w in SET:
            for n, L in enumerate(X):
                Q = [(r, F) for r, F in L if r["word"] == w and r["who"].startswith(kind)]
                if len(Q) < 3: continue
                M = np.nanmedian([F for _, F in Q], 0); ms = np.median([r["vowel"] for r, _ in Q]); f = M[:, 0]; hi, lo = np.nanmax(f[:6]), np.nanmin(f[5:]); half = next((i for i in range(int(np.nanargmax(f[:6])), 10) if f[i] < (hi+lo)/2), 9); print(f"{kind:5s}{w:7s}{'people' if n == 0 else 'ours  '} {len(Q):3d} {ms:4.0f} ms | F1 {' '.join('%4.0f' % x for x in f)} | F2 {' '.join('%4.0f' % x for x in M[:, 1])} | halfway down at {half*10+5} %")
