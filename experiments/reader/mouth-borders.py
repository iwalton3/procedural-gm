"""python3 -I experiments/reader/mouth-borders.py <data.npz> <folder of DUMP=1 mouth-swap.mjs> <out.npz>   our own mouth, the network and made-up people round every border between two sounds: the shape (40 bands, dB against one's own vowels) from 70 ms before to 70 ms after it, and who stands there. Rows: who (0 people, 1 ours, 2 the network), kind of voice, sound before, border, sound after, both lengths, both weights, ms from vowel to vowel. Then show(): tables"""
import sys, glob, json, numpy as np
V = set("AA AE AH AO AY EH ER EY IH IY OW UH UW".split()); AT = np.arange(-7, 8)*.01
def rows(S, E, frm, who, kind, out):
    """S: [sound, from, to, heavy] of a stretch without pauses"""
    mid = [(a+b)/2 for s, a, b, h in S if s in V]
    for (s, a, b, h), (r, c, d, g) in zip(S[:-1], S[1:]):
        if c-b > .012: continue
        q = (b-frm)*100+AT*100; i = np.floor(q).astype(int); u = (q-i)[:, None]
        if i[0] < 0 or i[-1]+1 >= len(E): continue
        m = b if (s in V) == (r in V) else (c+d)/2 if s in V else (a+b)/2; l = [x for x in mid if x < m-.001]; n = [x for x in mid if x > m+.001]
        out[0].append([who, kind, NAMES.index(s), NAMES.index(r), 1000*(b-a), 1000*(d-c), h, g, 1000*(n[0]-l[-1]) if l and n else 0]); out[1].append((E[i]*(1-u)+E[i+1]*u).astype(np.float16))
if __name__ == "__main__":
    Z = np.load(sys.argv[1]); NAMES = [str(x) for x in Z["sounds"]]; out = [], []
    for f in glob.glob(sys.argv[2]+"/*.json"):
        J = json.load(open(f)); S = J["S"]
        for who, e in ((1, ".own"), (2, ".net")): E = np.fromfile(f[:-5]+e, np.float32).reshape(-1, 40); rows(S, np.maximum(E, -60), J["from"], who, J["kind"], out)
    n = np.cumsum([0, *Z["n"]]); ne = np.cumsum([0, *Z["ne"]]); X, A, D, EE = Z["X"], Z["a"], Z["d"], Z["E"]; r = np.random.default_rng(1)
    for c in r.permutation(len(Z["n"]))[:int(sys.argv[4]) if len(sys.argv) > 4 else 5000]:
        q = slice(n[c], n[c+1]); E = EE[ne[c]:ne[c+1]].astype(np.float32); rows([[NAMES[p], a, a+d, h] for p, h, a, d in zip(X[q, 0], X[q, 1], A[q], D[q])], E, 0, 0, int(Z["kind"][c]), out)
    np.savez(sys.argv[3], R=np.array(out[0], np.float32), E=np.array(out[1]), names=np.array(NAMES)); print(len(out[0]), "borders")
