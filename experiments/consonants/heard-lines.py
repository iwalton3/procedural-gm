"""python3 experiments/consonants/heard-lines.py [<folder of sing.mjs, whole songs>]   which consonants were heard wrong in experiments/reviews/heard-lines.txt: the sounds of both lines laid beside each other (least changes, a consonant for a like one costs less), content words only. on: before the vowel, co: behind it. sung, wrong, as what; and how often each occurs in whole songs, per 100 consonants. OUT=file.json"""
import re, os, sys, json, glob, collections; HERE = os.path.dirname(os.path.abspath(__file__)); D = {}
for l in open(HERE+"/../../refs/cmudict/cmudict.dict"): w, *ph = l.split("#")[0].split(); D.setdefault(w, [re.sub(r"\d", "", q) for q in ph])
D.update(goke="G OW K".split(), tee="T IY".split(), mar="M AA R".split(), cose="K OW S".split(), co="K OW".split(), lolly="L AA L IY".split())
V = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split()); SMALL = set("the a an can will may could should would might must did my her with to and at in for of".split()); CLASS = {p: i for i, g in enumerate(("P T K B D G CH JH", "F V TH DH S Z SH ZH HH", "M N NG", "L R W Y")) for p in g.split()}
def sounds(t):
    o = []
    for w in t.lower().split():
        P = D[w]; v = [i for i, p in enumerate(P) if p in V]
        for i, p in enumerate(P): o.append((p, None if p in V else "on" if not v or i < v[-1] and any(k > i for k in v) and (i < v[0] or P[i+1] in V or i+1 < len(P) and P[i+1] in "LRWY" and i+2 < len(P) and P[i+2] in V) else "co", w in SMALL))
    return o
def cost(a, b): return 0 if a == b else (.7 if a in V and b in V else 3 if (a in V) != (b in V) else .8 if CLASS[a] == CLASS[b] else 1.1)
def lay(a, b):
    n, m = len(a), len(b); C = [[0]*(m+1) for _ in range(n+1)]
    for i in range(n+1):
        for j in range(m+1):
            if i or j: C[i][j] = min(([C[i-1][j]+1] if i else [])+([C[i][j-1]+1] if j else [])+([C[i-1][j-1]+cost(a[i-1][0], b[j-1][0])] if i and j else []))
    o = []; i, j = n, m
    while i or j:
        if i and j and abs(C[i][j]-C[i-1][j-1]-cost(a[i-1][0], b[j-1][0])) < 1e-9: i -= 1; j -= 1; o.append((a[i], b[j][0]))
        elif i and abs(C[i][j]-C[i-1][j]-1) < 1e-9: i -= 1; o.append((a[i], "-"))
        else: j -= 1
    return o[::-1]
R = collections.defaultdict(collections.Counter)
for l in open(HERE+"/../reviews/heard-lines.txt"):
    if l[0] == "#" or "|" not in l: continue
    s, h = l.strip().split(" | ")
    for (p, side, small), q in lay(sounds(s), sounds(h)):
        if side and not small: R[p, side][q] += 1
F = collections.Counter()
for d in sys.argv[1:]:
    for f in glob.glob(d+"/*.json"):
        T = json.load(open(f))
        for i, q in enumerate(T):
            if q[1] in V or q[1] in (".", "SIL", "?"): continue
            F[q[1], "on" if i+1 < len(T) and T[i+1][0] == q[0] and (T[i+1][1] in V or i+2 < len(T) and T[i+2][1] in V and T[i+2][0] == q[0]) else "co"] += 1
al = sum(F.values()) or 1; o = {}
for k in sorted(set(R) | {k for k in F if F[k] > .002*al}, key=lambda k: -(1-R[k][k[0]]/max(1, sum(R[k].values())))): n = sum(R[k].values()); w = n-R[k][k[0]]; o[" ".join(k)] = [n, w, round(100*F[k]/al, 2)]; print(f"{k[0]:3s}{k[1]} sung {n:3d} wrong {w:3d}  {100*w/n if n else 0:3.0f}%   {100*F[k]/al:4.1f} of 100 in songs   "+", ".join(f"{q} {c}" for q, c in R[k].most_common() if q != k[0]))
if os.environ.get("OUT"): json.dump(o, open(os.environ["OUT"], "w"))
