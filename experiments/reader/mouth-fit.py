"""python3 -I experiments/reader/mouth-fit.py <borders.npz of mouth-borders.py> <out folder>   what our mouth lacks round a border, people minus ours, with fewer and fewer numbers: pair.json (every pair of sounds), sum.json (what the sound before the border needs + what the one behind it needs, all vowels alike), each.json (the same with every vowel by itself), broad.json, fine.json (pair.json without and with only what is narrower than an octave), even.json (the same without time: one shape for the 35 ms before and one for those behind), five.json (that in five regions, smooth between them), fam.json (that by families of sounds). For PAIRS= of mouth-swap.mjs"""
import sys, json, numpy as np
Z = np.load(sys.argv[1]); R, E, N = Z["R"], np.maximum(Z["E"].astype(np.float32), -42), [str(x) for x in Z["names"]]; OUT = sys.argv[2]; V = set("AA AE AH AO AY EH ER EY IH IY OW UH UW".split()); P = len(N); MID = 90*(11500/90)**(np.arange(1, 41)/41); T = np.arange(-7, 8)
fam = lambda s: "A" if s in V else s; F = sorted({fam(s) for s in N}); fi = np.array([F.index(fam(s)) for s in N]); BIG = {"M": "N", "NG": "N", "N": "N", "P": "P", "T": "P", "K": "P", "B": "B", "D": "B", "G": "B", "F": "F", "TH": "F", "HH": "F", "S": "S", "SH": "S", "CH": "S", "JH": "S", "Z": "S", "ZH": "S", "V": "D", "DH": "D", "L": "L", "R": "L", "W": "L", "Y": "L"}
def means(w):
    m = R[:, 0] == w; k = ((R[m, 1]*P+R[m, 2])*P+R[m, 3]).astype(int); S = np.zeros((3*P*P, 15, 40)); C = np.zeros(3*P*P); np.add.at(S, k, E[m]); np.add.at(C, k, 1); return S, C
(Sp, Cp), (So, Co) = means(0), means(1); ok = (Cp >= 5) & (Co >= 1); D = np.zeros_like(Sp); D[ok] = Sp[ok]/Cp[ok][:, None, None]-So[ok]/Co[ok][:, None, None]; W = np.where(ok, np.minimum(Co, 20), 0).reshape(3, P, P); D = D.reshape(3, P, P, 15, 40)
fade = np.clip((5.5-np.abs(T))/2, 0, 1)[:, None]                       # nothing from 55 ms on
def put(name, f):
    out = {"add": 1}
    for l in range(P):
        for r in range(P):
            x = f(l, r)
            if x is not None: out[f"{N[l]} {N[r]}"] = (np.clip(x, -14, 14)*fade).round(1).tolist()
    json.dump(out, open(f"{OUT}/{name}.json", "w"))
wp = W.sum(0); Dp = (D*W[..., None, None]).sum(0)/np.maximum(wp, 1)[..., None, None]
def solve(group, X, side=None):
    """least squares: X[l, r] = a[g(l)] + b[g(r)], a little held back"""
    g = np.array(group); G = g.max()+1; A = np.zeros((2*G, 2*G)); B = np.zeros((2*G, X.shape[2]*X.shape[3]))
    for l in range(P):
        for r in range(P):
            w = wp[l, r]
            if w: i, j = g[l], G+g[r]; A[i, i] += w; A[j, j] += w; A[i, j] += w; A[j, i] += w; v = w*X[l, r].ravel(); B[i] += v; B[j] += v
    s = np.linalg.solve(A+np.eye(2*G)*8, B).reshape(2*G, X.shape[2], X.shape[3]); return lambda l, r: s[g[l]]+s[G+g[r]], s
five = [(300, 800), (800, 1600), (1600, 2900), (2900, 5000), (5000, 11500)]; low = (80, 300)
def smooth(x):
    reg = [low, *five]; c = [np.sqrt(a*b) for a, b in reg]; y = [x[..., (MID >= a) & (MID < b)].mean(-1) for a, b in reg]; y = np.stack(y, -1); return np.apply_along_axis(lambda v: np.interp(np.log(MID), np.log(c), v), -1, y), y
def halves(X): a, b = X[..., 4:7, :].mean(-2, keepdims=True), X[..., 8:11, :].mean(-2, keepdims=True); z = X[..., 7:8, :]; return np.concatenate([np.repeat(a, 7, -2), (a+b)/2, np.repeat(b, 7, -2)], -2)
put("pair", lambda l, r: Dp[l, r] if wp[l, r] >= 2 else None)
f, s = solve(fi, Dp); put("sum", lambda l, r: f(l, r)); every, _ = solve(np.arange(P), Dp); put("each", lambda l, r: every(l, r)); wide = np.array([[np.exp(-.5*((i-j)/4)**2) for j in range(40)] for i in range(40)]); wide /= wide.sum(1, keepdims=True); put("broad", lambda l, r: Dp[l, r]@wide.T if wp[l, r] >= 2 else None); put("fine", lambda l, r: Dp[l, r]-Dp[l, r]@wide.T if wp[l, r] >= 2 else None); h, _ = solve(fi, halves(Dp)); put("even", lambda l, r: h(l, r)); five_, _ = smooth(halves(Dp)); k, s5 = solve(fi, five_); put("five", lambda l, r: k(l, r))
bg = sorted(set(BIG.values())|{"A"}); bi = np.array([bg.index("A" if x in V else BIG[x]) for x in N]); q, sf = solve(bi, five_); put("fam", lambda l, r: q(l, r))
def left(f): d = [((Dp[l, r]-f(l, r))[3:12]**2).mean()*wp[l, r] for l in range(P) for r in range(P) if wp[l, r] >= 2]; return np.sqrt(sum(d)/wp[wp >= 2].sum())
print("numbers and dB left, of", round(left(lambda l, r: 0*Dp[l, r]), 2)); print("sum", 2*len(F)*600, round(left(f), 2)); print("each", 2*P*600, round(left(every), 2)); print("even", 2*len(F)*80, round(left(h), 2)); print("five", 2*len(F)*12, round(left(k), 2)); print("fam", 2*len(bg)*12, round(left(q), 2))
_, y = smooth(s5); show = lambda v: " ".join(f"{x:+5.1f}" for x in v)
print("\nwhat is missing, dB in <300, 300-800, -1600, -2900, -5000, up: as the sound before a border (its end | the beginning of the next) and as the one behind (the end of the one before | its beginning)")
G = len(F)
for i, n in enumerate(F): print(f"{n:3} {int(wp[fi == i].sum()):5} {show(y[i, 3])} | {show(y[i, 11])}   || {int(wp[:, fi == i].sum()):5} {show(y[G+i, 3])} | {show(y[G+i, 11])}")
# how many patterns are behind all pairs: way<K>.json: the first K main patterns of pair.json, each with one number for every pair
ok = np.argwhere(wp >= 2); w = wp[wp >= 2]; X = (np.clip(Dp, -14, 14)*fade)[wp >= 2].reshape(len(ok), -1); M0 = (w[:, None]*X).sum(0)/w.sum(); U, s, Vt = np.linalg.svd((X-M0)*np.sqrt(w)[:, None], full_matrices=False); print("\nshare of all pairs' difference in the mean and the first patterns:", round(float((w*(np.ones(len(w))*(M0**2).sum())).sum()/(w*(X**2).sum(1)).sum()), 2), (np.cumsum(s**2)/(w*(X**2).sum(1)).sum()).round(2)[[0, 1, 2, 3, 5, 9, 19, 39]])
for K in (0, 1, 3, 6, 12, 30):
    Y = M0+(X-M0)@Vt[:K].T@Vt[:K]; at = {tuple(p): y.reshape(15, 40) for p, y in zip(ok, Y)}; out = {"add": 1, **{f"{N[l]} {N[r]}": y.round(1).tolist() for (l, r), y in at.items()}}; json.dump(out, open(f"{OUT}/way{K}.json", "w"))
np.savez(OUT+"/ways.npz", mean=M0.reshape(15, 40), ways=Vt[:12].reshape(12, 15, 40), score=(X-M0)@Vt[:12].T, pairs=ok, w=w, names=np.array(N))
# how well does one have to know who stands there: fam1.json: every pair, all vowels alike; fam4.json: vowels in four groups; rough.json: that in six regions at seven moments; rough6.json: that by six patterns
VG = {**dict.fromkeys("IY IH EY Y".split(), "i"), **dict.fromkeys("EH AE AH ER AY".split(), "e"), **dict.fromkeys("AA AO".split(), "a"), **dict.fromkeys("OW UH UW".split(), "u")}
def grouped(g):
    acc = {}
    for (l, r), ww, x in zip(ok, w, X): a = acc.setdefault((g(N[l]), g(N[r])), [0, 0*x]); a[0] += ww; a[1] = a[1]+ww*x
    return {k: (a[0], a[1]/(a[0]+2)) for k, a in acc.items()}
def save(name, G, g, n=None):
    json.dump({"add": 1, **{f"{a} {b}": G[g(a), g(b)][1].reshape(15, 40).round(1).tolist() for a in N for b in N if (g(a), g(b)) in G}}, open(f"{OUT}/{name}.json", "w")); print(f"{name:8}{len(G):5} kinds of borders; dB left {np.sqrt(sum(ww*((x-G[g(N[l]), g(N[r])][1])**2).reshape(15, 40)[3:12].mean() for (l, r), ww, x in zip(ok, w, X))/w.sum()):.2f}")
g1 = lambda s: "A" if s in V else s; g4 = lambda s: VG.get(s, s) if s in V else s; G1, G4 = grouped(g1), grouped(g4); save("fam1", G1, g1); save("fam4", G4, g4)
def rough(x):
    x = x.reshape(15, 40); reg = [low, *five]; c = np.log([np.sqrt(a*b) for a, b in reg]); y = np.stack([x[:, (MID >= a) & (MID < b)].mean(1) for a, b in reg], 1); at = [1, 3, 5, 7, 9, 11, 13]; y = np.stack([y[max(0, q-1):q+2].mean(0) if q != 7 else y[q] for q in at]); t = np.stack([np.interp(np.arange(15), at, v) for v in y.T], 1); return np.stack([np.interp(np.log(MID), c, v) for v in t]).ravel(), y
R4 = {k: (n_, rough(x)[0]) for k, (n_, x) in G4.items()}; save("rough", R4, g4); K = list(R4); A = np.stack([R4[k][1] for k in K]); q = np.array([R4[k][0] for k in K]); m0 = (q[:, None]*A).sum(0)/q.sum(); u_, s_, v_ = np.linalg.svd((A-m0)*np.sqrt(q)[:, None], full_matrices=False); B6 = m0+(A-m0)@v_[:6].T@v_[:6]; save("rough6", {k: (n_, x) for k, n_, x in zip(K, q, B6)}, g4)
