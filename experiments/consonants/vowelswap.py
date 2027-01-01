"""python3 -I experiments/consonants/vowelswap.py <folder of clips> <vowelends.json of them> <out folder>   made-up people with one thing of the twin put in, for twinheard.py: length/: the vowel of the last word as long as in the same person's twin ("niece" with the vowel of "knees" and the other way round; WSOLA, the pitch stays); same/: stretched to its own length, so that what the cutting does is known; hiss/: the consonant from the twin, from where the vowel ends; vowel/: the vowel from the twin and the consonant its own"""
import sys, os, json, collections, numpy as np, soundfile as sf
SRC, J, OUT = sys.argv[1:4]; R = json.load(open(J)); G = collections.defaultdict(dict)
for r in R:
    if r["nth"] == 2 and r["next"] == "end": G[r["who"], r["pair"]][r["voiced"]] = r
def wsola(x, n, sr):
    if len(x) < .03*sr: return np.interp(np.linspace(0, len(x)-1, n), np.arange(len(x)), x)
    W = min(int(.02*sr), len(x)//3)//2*2; h = W//2; win = np.hanning(W+1)[:W]; y = np.zeros(n+2*W); w = np.zeros(n+2*W); tol = int(.006*sr); last = None
    for o in range(0, n+h, h):
        c = int(o/max(1, n)*(len(x)-W)); c = min(max(0, c), len(x)-W)
        if last is not None:
            want = x[last+h:last+h+W]; lo, hi = max(0, c-tol), min(len(x)-W, c+tol)
            if len(want) == W and hi > lo: c = lo+int(np.argmax([want@x[k:k+W] for k in range(lo, hi+1)]))
        y[o:o+W] += x[c:c+W]*win; w[o:o+W] += win; last = c
    return y[:n]/np.maximum(w[:n], .3)
def glue(parts, sr):
    f = int(.004*sr); out = parts[0]
    for p in parts[1:]:
        k = min(f, len(out), len(p))
        if not k: out = np.r_[out, p]; continue
        u = np.linspace(0, 1, k); out = np.r_[out[:-k], out[-k:]*(1-u)+p[:k]*u, p[k:]]
    return out
n = 0
for (who, pair), g in G.items():
    if len(g) < 2: continue
    C = {}
    for v, r in g.items():
        x, sr = sf.read(f"{SRC}/{r['f']}.wav"); T = json.load(open(f"{SRC}/{r['f']}.json")); W = max(q[0] for q in T); S = [q for q in T if q[0] == W]; V = [q for q in S if q[1][:2] in ("AA", "AE", "AH", "AO", "AW", "AY", "EH", "ER", "EY", "IH", "IY", "OW", "OY", "UH", "UW")]; a = int(V[0][2]*sr); e = min(len(x), a+int(r["vowel"]/1000*sr)); C[v] = (x[:a], x[a:e], x[e:], r["f"], sr)
    for v in (0, 1):
        (p, vo, c, f, sr), (_, vo2, c2, _, _) = C[v], C[1-v]; lev = lambda y: np.sqrt((y**2).mean()+1e-12)
        for kind, y in (("length", [p, wsola(vo, len(vo2), sr), c]), ("same", [p, wsola(vo, len(vo), sr), c]), ("hiss", [p, vo, c2*lev(vo)/lev(vo2)]), ("vowel", [p, vo2*lev(vo)/lev(vo2), c])):
            os.makedirs(f"{OUT}/{kind}", exist_ok=True); sf.write(f"{OUT}/{kind}/{f}.wav", np.clip(glue(y, sr), -1, 1), sr); open(f"{OUT}/{kind}/{f}.txt", "w").write(open(f"{SRC}/{f}.txt").read())
        n += 1
print(n, "clips each")
