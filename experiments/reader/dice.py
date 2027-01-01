"""python3 -I experiments/reader/dice.py <scratch of gather.py>   do the rules of formula.mjs with their dice read as unlike each other as the small network does? Spread, steps, ends, pauses, how far two readings of one text are apart and how one vowel follows the other: network, rules with dice, older rules (score()), and made-up readers where the archive has the text (ARCHIVE=<refs/archive-2026-12/networks>). Texts that nothing was fitted to"""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np, fit, lab
L = [T for T in fit.load() if T.set != "learn"]; D = fit.ask(L, "dice"); P = lab.People() if os.path.exists(lab.ARCHIVE+"/data.npz") else None
def told(R):
    """R: [(text, readings [reader, sound, 6])]; every line: name, value"""
    f = {k: [] for k in ("spread of the tune, st", "vowel to vowel, st", "spread of loudness, vowels, dB", "vowel to vowel, dB", "spread of length, vowels (log)", "tune: inside a vowel, st")}; E = {k: [] for k in ("over", "more", "ask", "who")}; ups = {k: [] for k in E}; gap = {"over": [], "more": [], "none": []}; two = []; ac = [np.zeros(4), np.zeros(4)]; al = [np.zeros(4), np.zeros(4)]; secs = []
    for T, Y in R:
        v = T.v; f["spread of the tune, st"] += list(Y[:, v, 2].std(1)); f["spread of loudness, vowels, dB"] += list(Y[:, v, 4].std(1)); f["spread of length, vowels (log)"] += list(np.log(Y[:, v, 0]).std(1)); f["tune: inside a vowel, st"] += list(np.abs(Y[:, v, 3]-Y[:, v, 1]).mean(1)); f["vowel to vowel, st"] += list(np.abs(np.diff(Y[:, v, 2], axis=1)).mean(1)); f["vowel to vowel, dB"] += list(np.abs(np.diff(Y[:, v, 4], axis=1)).mean(1)); secs += list(T.n/Y[..., 0].sum(1))
        for i in np.flatnonzero(T.X[:, 7] > 0):
            m = T.X[i, 8]; k = "none" if not m else "more" if m < 3 else "over"
            if i < T.n-1 and not T.seam[i]: gap[k].append(np.c_[Y[:, i, 5] > .07, Y[:, i, 5]])
            if m: q = {5: "ask", 6: "who"}.get(m, "more" if m < 3 else "over"); h = T.heavy(T.w[i]); E[q] += list(Y[:, i, 3]); ups[q] += list(Y[:, i, 3]-Y[:, h, 2] > 1)
        if len(Y) > 1:
            n = len(Y)//2*2; d = Y[:n:2]-Y[1:n:2]; two += [[np.abs(np.log(Y[:n:2, :, 0]/Y[1:n:2, :, 0])).mean(), np.abs(d[:, v, 2]).mean(), np.abs(d[:, v, 4]).mean()]]
            for a, j in ((ac, 2), (al, 4)):
                e = d[:, v, j]; [a[0].__setitem__(l, a[0][l]+(e[:, l:]*e[:, :len(v)-l]).sum()) or a[1].__setitem__(l, a[1][l]+e[:, l:].size) for l in range(4) if len(v) > l]
    o = {k: np.mean(x) for k, x in f.items()}; o["sounds a second"] = np.mean(secs); o["   spread from reader to reader"] = np.std(secs)
    for k, n in (("over", "end of a statement"), ("more", "end before a comma"), ("ask", "end of a yes/no question"), ("who", "end of a who/what question")): o[n+", st"] = np.mean(E[k]); o["   spread"] = o.get("   spread", 0); o[n+", spread"] = np.std(E[k]); o[n+", go up, %"] = 100*np.mean(ups[k])
    del o["   spread"]
    for k, n in (("over", "full stop"), ("more", "comma"), ("none", "no sign")): g = np.concatenate(gap[k]); o[n+": how often a pause, %"] = 100*g[:, 0].mean(); o[n+": how long, ms"] = 1000*np.median(g[g[:, 0] > 0, 1]) if g[:, 0].any() else 0
    if two: t = np.mean(two, 0); o["two readings apart: length (log)"], o["   tune, st"], o["   loudness, dB"] = t; a = ac[0]/ac[1]; b = al[0]/al[1]; o["what a vowel does goes on in the next, tune"] = a[1]/a[0]; o["   in the one after"] = a[2]/a[0]; o["   loudness, in the next"] = b[1]/b[0]
    return o
old = lambda T: np.concatenate([T.O[..., :4], np.zeros(T.O.shape[:2]+(1,)), T.O[..., 4:]], -1)
C = [told([(T, T.Y.reshape(-1, T.n, 6)) for T in L]), told([(T, np.array(d).reshape(-1, T.n, 6)) for T, d in zip(L, D)]), told([(T, old(T)) for T in L])]; H = ["network", "rules+dice", "older"]
if P: H.append("people"); C.append(told([(T, np.stack([Y for _, Y in P.of(T.id)])) for T in L if T.id >= 0 and T.id in P.by]))
print(f"{'':48}"+"".join(f"{h:>12}" for h in H))
for k in C[0]: print(f"{k:48}"+"".join(f"{c.get(k, np.nan):12.2f}" for c in C))
