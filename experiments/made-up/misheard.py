"""python3 -I experiments/made-up/misheard.py <scratch of sungwords.py> <name> [name ...]   which words does the recogniser not understand, and what does it hear instead? Word by word over all songs of each group of settings: how often a word was sung, how often it arrived, and what came instead. Then by the sound a word begins and ends with."""
import sys, glob, json, collections as C; O, *N = sys.argv[1:]
def lay(a, b):
    D = [[i+j if not i*j else 0 for j in range(len(b)+1)] for i in range(len(a)+1)]
    for i in range(1, len(a)+1):
        for j in range(1, len(b)+1): D[i][j] = min(D[i-1][j]+1, D[i][j-1]+1, D[i-1][j-1]+(a[i-1] != b[j-1]))
    i, j, out = len(a), len(b), []
    while i or j:
        if i and j and D[i][j] == D[i-1][j-1]+(a[i-1] != b[j-1]): out.append((a[i-1], b[j-1])); i, j = i-1, j-1
        elif i and D[i][j] == D[i-1][j]+1: out.append((a[i-1], "-")); i -= 1
        else: out.append(("-", b[j-1])); j -= 1
    return out[::-1]
for n in N:
    W = C.defaultdict(C.Counter)
    for f in sorted(glob.glob(f"{O}/{n}-*.heard")):
        for a, b in lay(*json.load(open(f))): W[a][b] += 1
    L = sorted(((sum(c.values())-c[w], w, sum(c.values()), c) for w, c in W.items() if w != "-"), reverse=True); print(n, "words", sum(x[2] for x in L), "wrong", sum(x[0] for x in L), "added", sum(W["-"].values()))
    for bad, w, all_, c in L[:45]: print(f"  {w:10s}{bad:3d} of {all_:3d}  " + ", ".join(f"{b} {k}" for b, k in c.most_common(8) if b != w))
    for what, cut in (("begins", lambda w: w[:2] if w[:2] in ("TH", "SH", "CH", "WH") else w[0]), ("ends", lambda w: w[-2:] if w[-2:] in ("NG", "TH", "SH", "CH", "LL", "ER") else w[-1])):
        G = C.defaultdict(lambda: [0, 0]); [G[cut(w)].__setitem__(slice(None), [G[cut(w)][0]+bad, G[cut(w)][1]+all_]) for bad, w, all_, _ in L]; print("  " + what + ":", "  ".join(f"{k} {100*b/a:.0f}% of {a}" for k, (b, a) in sorted(G.items(), key=lambda x: -x[1][0]) if a > 14))
