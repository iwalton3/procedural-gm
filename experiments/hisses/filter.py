"""OMP_NUM_THREADS=1 python3 -I experiments/hisses/filter.py <what> <single.pkl> [<single.pkl> ...]   which filter a hiss has gone through, out of single.py (docs/research/hiss-filter.md)
  size     how large everybody's mouth is: how far the spectra of all their vowels lie to the right of the mean ones (times, laid on each other), beside the sex and the pitch
  explain  how much of the shape of a single hiss (dB every 190 Hz from .9 to 11.4 kHz, its level taken off) is said by the sound, the kind of voice, the size, the person's vowels, the neighbours, the person, person and neighbours; always for people the prediction has not seen, or other places of the same person; the floor is another take of the same person at the same place
  one      one law for everybody: how high S SH ... lie in a person as a power of their size, from two kinds for the third, beside a table per kind and beside two takes
  leak     resonances of the vowel beside it seen in the hiss: at the beginning, in the middle, at the end; against those of other vowels of the same person
  share    how much of the bumps of a person's own vowels (dB less their mean over 1.5 kHz) stands in the person's own hisses, by region
  slide    how far a hiss lies from its own middle, and how unlike it is, 0 to 80 ms from its border, and by neighbour
  lips     S and SH before and behind rounded lips
  room     peaks and their widths in hisses and vowels, everybody laid on each other by size"""
import sys, pickle, collections; import numpy as np
SR, N = 24000, 256; F = np.fft.rfftfreq(N, 1/SR); SND = "S SH CH JH Z F TH V DH".split(); FV = np.fft.rfftfreq(1024, 1/SR); ROUND = set("UW OW AO UH OY W R".split()); FRONT = set("IY IH EY EH AE Y".split()); LF = np.linspace(np.log(700), np.log(9500), 240)
def smooth(D, n=3): k = np.hanning(n+2)[1:-1]; k /= k.sum(); return np.apply_along_axis(lambda v: np.convolve(np.pad(v, n//2, mode="edge"), k, "valid"), -1, D)
G = np.arange(938, 11400, 187.5)
def shape(P, sm=3): """dB on the grid G, mean 0""";  D = 10*np.log10(smooth(np.asarray(P, float), sm)+1e-13); d = np.array([np.interp(G, F, r) for r in np.atleast_2d(D)]); return (d-d.mean(1, keepdims=True)).reshape(np.shape(P)[:-1]+(len(G),))
def load(files):
    H, V, f0 = [], {}, {}
    for f in files: Z = pickle.load(open(f, "rb")); H += Z["H"]; V.update(Z["V"]); f0.update(Z["f0"])
    return H, V, f0
def warp(D, T, grid, lim=.45):
    """how far (natural log of the factor) D lies to the right of T, both on a grid of log Hz, their tilt and level taken out"""
    x = grid-grid.mean(); fit = lambda d, w: d-np.polyval(np.polyfit(x, d, 1, w=w), x); best = []
    S = np.linspace(-lim, lim, 181)
    for s in S: t = np.interp(grid-s, grid, T, left=np.nan, right=np.nan); ok = np.isfinite(t); w = ok*1.; t = np.where(ok, t, 0); a, b = fit(np.where(ok, D, 0), np.where(ok, 1, 1e-6)), fit(t, np.where(ok, 1, 1e-6)); best.append((a*b)[ok].sum()/np.sqrt((a[ok]**2).sum()*(b[ok]**2).sum()+1e-9))
    i = int(np.argmax(best)); d = 0
    if 0 < i < len(S)-1: a, b, c = best[i-1:i+2]; d = .5*(a-c)/(a-2*b+c-1e-12)
    return S[i]+d*(S[1]-S[0]), best[i]
def sizes(V, rounds=4):
    """for everybody: natural log of how much higher their vowel resonances lie than the mean of all"""
    who = sorted({w for w, _ in V}); vow = [v for v in "IY IH EH AE AA AO AH UW OW EY ER AY".split() if sum((w, v) in V for w in who) > .6*len(who)]; E = {(w, v): np.interp(LF, np.log(FV[1:]), 10*np.log10(smooth(V[w, v][0], 5)[1:]+1e-13)) for w in who for v in vow if (w, v) in V}; s = {w: 0. for w in who}
    for _ in range(rounds):
        T = {v: np.mean([np.interp(LF+s[w], LF, E[w, v]) for w in who if (w, v) in E], 0) for v in vow}; s = {w: float(np.median([warp(E[w, v], T[v], LF)[0] for v in vow if (w, v) in E])) for w in who}; m = np.mean(list(s.values())); s = {w: a-m for w, a in s.items()}
    return s
def explain(H, V, f0):
    """rms in dB of what is left, and in brackets how much of what can be said at all is said (0: only the sound; 100: as another take)"""
    s = sizes(V); who = sorted(s); kind = {h["who"]: h["kind"] for h in H}; vow = [v for v in "IY EH AE AO UW ER".split() if all((w, v) in V for w in who)]; GV = np.linspace(np.log(700), np.log(9500), 40)
    if vow: Y = np.array([np.r_[[*(lambda e: e-e.mean())(np.mean([np.interp(GV, np.log(FV[1:]), 10*np.log10(smooth(V[w, v][0], 9)[1:]+1e-13)) for v in vow], 0))]] for w in who])
    tot = collections.defaultdict(list)
    for p in SND:
        A = [h for h in H if h["p"] == p and h["n"] >= 8]; D = np.array([shape(h["mid"]) for h in A]); W = np.array([h["who"] for h in A]); C = np.array([f"{h['text']}.{h['i']}" for h in A]); K = np.array([kind[w] for w in W]); T = np.array([h["take"] for h in A]); Q = collections.defaultdict(list); [Q[w, c].append(d) for w, c, d in zip(W, C, D)]; two = [(a[0]-a[1]) for a in Q.values() if len(a) == 2]; floor = np.mean(np.square(two))/2 if len(two) > 20 else np.nan; e = collections.defaultdict(list)
        PM = {w: D[W == w].mean(0) for w in set(W)}; ws = sorted(PM); M = np.array([PM[w] for w in ws]); S = np.array([s[w] for w in ws]); KK = np.array([kind[w] for w in ws]); dev = D-np.array([PM[w] for w in W]); cm = lambda ok: {c: dev[ok & (C == c)].mean(0) for c in set(C[ok])}
        for j, w in enumerate(ws):
            o = np.arange(len(ws)) != j; m = M[o].mean(0); mine = np.flatnonzero(W == w); P = {"sound": m, "kind": M[o & (KK == KK[j])].mean(0)}
            X = np.c_[np.ones(o.sum()), S[o]-S[o].mean()]; B = np.linalg.lstsq(X, M[o], rcond=None)[0]; P["size"] = B[0]+B[1]*(S[j]-S[o].mean())
            X = np.c_[X, X[:, 1]**2]; B = np.linalg.lstsq(X, M[o], rcond=None)[0]; u = S[j]-S[o].mean(); P["size, bent"] = B[0]+B[1]*u+B[2]*u*u
            if vow: iw = [who.index(q) for q in ws]; Z = Y[iw]; mu = Z[o].mean(0); U = Z[o]-mu; g = U@U.T; lam = .3*np.trace(g)/len(g); al = np.linalg.solve(g+lam*np.eye(len(g)), M[o]-m); P["vowels"] = m+(Z[j]-mu)@U.T@al
            cd = cm(W != w)
            for i in mine:
                d = D[i]; nb = cd.get(C[i], 0); other = [q for q in mine if C[q] != C[i]]; pm = D[other].mean(0) if len(other) > 1 else m
                for k, v in P.items(): e[k].append(((d-v)**2).mean())
                e["neighbours"].append(((d-m-nb)**2).mean()); e["size+neighbours"].append(((d-P["size"]-nb)**2).mean()); e["person"].append(((d-pm)**2).mean()); e["person+neighbours"].append(((d-pm-nb)**2).mean())
        v0 = np.mean(e["sound"]); print(f"{p:3s} {len(A):5d}", "  ".join(f"{k} {np.mean(v)**.5:.1f} ({100*(v0-np.mean(v))/(v0-floor):.0f})" for k, v in e.items()), f" another take {floor**.5:.1f}")
        for k, v in e.items(): tot[k].append((v0-np.mean(v))/(v0-floor))
    print("mean over sounds:", "  ".join(f"{k} {100*np.nanmean(v):.0f}" for k, v in tot.items()))
LG = np.linspace(np.log(1100), np.log(11000), 200)
def logshape(P, sm=5): d = 10*np.log10(smooth(np.asarray(P, float), sm)+1e-13); return np.interp(LG, np.log(np.maximum(F, 1)), d)
def places(M, lim=.5, rounds=4):
    """for every person (rows, dB on LG) how far their hiss lies to the right of the mean of all, tilt and level aside; the mean of all is laid on itself"""
    s = np.zeros(len(M))
    for _ in range(rounds):
        T = np.nanmean([np.interp(LG+a, LG, m-m.mean(), left=np.nan, right=np.nan) for a, m in zip(s, M)], 0); ok = np.isfinite(T); T = np.interp(LG, LG[ok], T[ok]); s = np.array([warp(m, T, LG, lim)[0] for m in M]); s -= s.mean()
    return s
def one(H, V, f0):
    s = sizes(V); kind = {h["who"]: h["kind"] for h in H}; res = {}; nm = "man warm high".split(); keep = {}
    print("place: how far a hiss lies to the right of the mean (100 = an octave/.69; percent below). Law: place = b x size, fitted on two kinds. Error: rms in % of frequency over people of the third")
    for p in SND[:5]+["F", "TH"]:
        by = collections.defaultdict(list); [by[h["who"], h["take"]].append(h["mid"]/h["mid"][10:].mean()) for h in H if h["p"] == p]; ws = sorted({w for w, _ in by}); M = np.array([logshape(np.mean([x for (q, _), v in by.items() if q == w for x in v], 0)) for w in ws]); a = places(M); keep[p] = dict(zip(ws, a)); S = np.array([s[w] for w in ws]); K = np.array([kind[w] for w in ws]); T = np.nanmean([np.interp(LG+q, LG, m-m.mean(), left=np.nan, right=np.nan) for q, m in zip(a, M)], 0); T = np.interp(LG, LG[np.isfinite(T)], T[np.isfinite(T)]); tk = [(warp(logshape(np.mean(by[w, "0"], 0)), T, LG, .5)[0], warp(logshape(np.mean(by[w, "1"], 0)), T, LG, .5)[0]) for w in ws if (w, "0") in by and (w, "1") in by and min(len(by[w, "0"]), len(by[w, "1"])) > 4]; two = np.std([x-y for x, y in tk])/2**.5 if tk else np.nan
        b = np.polyfit(S, a, 1); r = np.corrcoef(S, a)[0, 1]; line = []; alls, allk, alln = [], [], []
        for k in range(3):
            o = K != k; B = np.polyfit(S[o], a[o], 1); e = a[~o]-np.polyval(B, S[~o]); t = a[~o]; loo = np.array([t[i]-np.delete(t, i).mean() for i in range(len(t))]); alls += list(e); allk += list(loo); inn = np.polyfit(S[~o], t, 1); loi = np.array([t[i]-np.polyval(np.polyfit(np.delete(S[~o], i), np.delete(t, i), 1), S[~o][i]) for i in range(len(t))]); alln += list(loi)
            line.append(f"{nm[k]}: at {100*(np.exp(t.mean())-1):+.0f}, law from the others {100*np.sqrt((e**2).mean()):.0f} (of it all off by {100*e.mean():+.0f}), table {100*np.sqrt((loo**2).mean()):.0f}")
        one_ = a-np.polyval(b, S); wi = np.concatenate([S[K == k]-S[K == k].mean() for k in range(3)]); wa = np.concatenate([a[K == k]-a[K == k].mean() for k in range(3)]); inside = (np.dot(wi, wa)/np.dot(wi, wi), np.corrcoef(wi, wa)[0, 1])
        # the whole curve: the mean of all but one kind, laid on each other, moved by the law, against the mean curve of the kind
        LGi = np.linspace(np.log(1400), np.log(9500), 120); cur = lambda m: m-m.mean(); eL, eK, eP = [], [], []
        for i in range(len(ws)):
            o = K != K[i]; tp = np.nanmean([np.interp(LG+q, LG, m-m.mean(), left=np.nan, right=np.nan) for q, m in zip(a[o], M[o])], 0); ok = np.isfinite(tp); B = np.polyfit(S[o], a[o], 1); u = cur(np.interp(LGi, LG, M[i])); eL.append(((u-cur(np.interp(LGi-np.polyval(B, S[i]), LG[ok], tp[ok])))**2).mean()); eP.append(((u-cur(np.interp(LGi-a[i], LG[ok], tp[ok])))**2).mean()); oo = (K == K[i]) & (np.arange(len(ws)) != i); eK.append(((u-cur(np.interp(LGi, LG, M[oo].mean(0))))**2).mean())
        two_db = [np.mean((cur(np.interp(LGi, LG, logshape(np.mean(by[w, "0"], 0))))-cur(np.interp(LGi, LG, logshape(np.mean(by[w, "1"], 0)))))**2)/2 for w in ws if (w, "0") in by and (w, "1") in by and min(len(by[w, "0"]), len(by[w, "1"])) > 4]
        dbs = f"whole curve 1.4-9.5 kHz, dB: law from the other kinds {np.mean(eL)**.5:.1f} ({' '.join(f'{np.mean([e for e, k in zip(eL, K) if k == q])**.5:.1f}' for q in range(3))}), table per kind {np.mean(eK)**.5:.1f} ({' '.join(f'{np.mean([e for e, k in zip(eK, K) if k == q])**.5:.1f}' for q in range(3))}), law and the person's own place {np.mean(eP)**.5:.1f}, two takes {np.mean(two_db)**.5:.1f}"
        print(f"{p:3s} place = {b[0]:.2f} x size, r {r:.2f} | law {100*np.sqrt(np.mean(np.square(alls))):.0f}, table per kind {100*np.sqrt(np.mean(np.square(allk))):.0f}, table and size inside {100*np.sqrt(np.mean(np.square(alln))):.0f}, two takes {100*two:.0f} | left over one line, mean of kind: {' '.join(f'{100*one_[K == k].mean():+.0f}' for k in range(3))} and inside a kind {100*np.mean([one_[K == k].std() for k in range(3)]):.0f}; inside a kind place = {inside[0]:.2f} x size, r {inside[1]:.2f}\n      "+"; ".join(line)+"\n      "+dbs+f"\n      if it went exactly as size, it would lie off by {' '.join(f'{100*(a[K == k]-S[K == k]).mean():+.0f}' for k in range(3))} % (man, warm, high)"); res[p] = dict(zip(ws, one_))
    L = [p for p in SND[:5] if p in res]; ws = [w for w in res["S"] if all(w in res[p] for p in L)]; C = np.corrcoef(np.array([[res[p][w] for w in ws] for p in L])); print("what is left when size is taken off, does it belong to the person? likeness between their sounds:"); [print("  ", p, " ".join(f"{q} {C[i, j]:.2f}" for j, q in enumerate(L) if j != i)) for i, p in enumerate(L)]
    return keep, res
def peaks(P, lo=900, hi=11000):
    """resonances of a vowel out of its spectrum without partials: tops of the curve, bent by its second derivative, Hz"""
    d = 10*np.log10(smooth(np.asarray(P, float), 9)+1e-13); c = -np.gradient(np.gradient(smooth(d, 9))); i = np.flatnonzero((c[1:-1] > c[:-2]) & (c[1:-1] >= c[2:]) & (c[1:-1] > .004))+1; f = FV[i]; return f[(f > lo) & (f < hi)]
def ripple(d, grid, wide=1500):
    n = int(wide/(grid[1]-grid[0]))|1; return d-smooth(d, n)
def leak(H, V, f0):
    """a) likeness (correlation) of the ripples of the hiss and of the vowel beside it, dB less their mean over 1.5 kHz, after the mean hiss of the person and the mean vowel of the person are taken off, so that only what belongs to THIS vowel is left. b) how much of the vowel's ripple the hiss has (slope). Control: the vowel of another place in the same person and take"""
    r = np.random.default_rng(1); GR = np.arange(700, 11300, 94.)
    print("likeness of the hiss with the vowel beside it, by region (control: another vowel of the same person); slope = share of the vowel's ripple found in the hiss")
    for p in SND:
        for side, key, idx in (("vowel before", "vp", (0, 2, 4)), ("vowel after", "vn", (4, 2, 0))):
            A = [h for h in H if h["p"] == p and h[key] is not None]
            if len(A) < 60: continue
            Vw = np.array([ripple(np.interp(GR, FV, 10*np.log10(smooth(h[key], 7)+1e-13)), GR) for h in A]); W = np.array([h["who"] for h in A]); mv = {w: Vw[W == w].mean(0) for w in set(W)}; line = []
            for j, nm in zip(idx, ("next to it", "middle", "far end")):
                X = np.array([ripple(np.interp(GR, F, 10*np.log10(smooth(h["five"][j], 3)+1e-13)), GR) for h in A]); mx = {w: X[W == w].mean(0) for w in set(W)}; x = X-np.array([mx[w] for w in W]); y = Vw-np.array([mv[w] for w in W]); sh = np.arange(len(A))
                for w in set(W): i = np.flatnonzero(W == w); sh[i] = np.roll(i, 1+r.integers(max(1, len(i)-1)))
                o = []
                for lo, hi in ((900, 2000), (2000, 3200), (3200, 5000), (5000, 8000), (8000, 11000)): m = (GR >= lo) & (GR < hi); a, b = x[:, m], y[:, m]; c = y[sh][:, m]; o.append(f"{(a*b).sum()/np.sqrt((a**2).sum()*(b**2).sum()):+.2f}({(a*c).sum()/np.sqrt((a**2).sum()*(c**2).sum()):+.2f}) {(a*b).sum()/(b**2).sum():+.2f}")
                line.append(f"{nm}: "+" | ".join(o))
            print(f"{p:3s} {side:12s} {len(A):4d}  "+"\n                       ".join(line))
    print("and the person's own mean hiss against their own mean vowel (another person of the same kind): ")
    ws = sorted({h["who"] for h in H}); kind = {h["who"]: h["kind"] for h in H}; Y = {w: ripple(np.interp(GR, FV, 10*np.log10(np.mean([smooth(V[w, v][0], 9)/V[w, v][0][30:400].mean() for v in ("IY", "EH", "AE", "AO", "UW", "AH", "IH") if (w, v) in V], 0)+1e-13)), GR) for w in ws}
    for p in SND:
        X = {w: ripple(np.interp(GR, F, 10*np.log10(np.mean([smooth(h["mid"], 3)/h["mid"][10:].mean() for h in H if h["who"] == w and h["p"] == p], 0)+1e-13)), GR) for w in ws}; o = []
        for lo, hi in ((900, 2000), (2000, 3200), (3200, 5000), (5000, 8000), (8000, 11000)): m = (GR >= lo) & (GR < hi); c = lambda a, b: np.corrcoef(a[m], b[m])[0, 1]; own = np.mean([c(X[w], Y[w]) for w in ws]); oth = np.mean([c(X[w], Y[q]) for w in ws for q in ws if q != w and kind[q] == kind[w]]); o.append(f"{own:+.2f}({oth:+.2f})")
        print(f"{p:3s} "+" | ".join(o))
LL = np.linspace(np.log(700), np.log(11300), 260)
def laid(M, s): return np.nanmean([np.interp(LL+q, LL, m-np.nanmean(m), left=np.nan, right=np.nan) for q, m in zip(s, M)], 0)
def tops(c, much=.35):
    """tops of a curve on LL that stand out by so many dB over the higher of the valleys beside them: Hz, dB over the line between the valleys, width in % at half that height"""
    ok = np.flatnonzero(np.isfinite(c)); o = []; i = [k for k in ok[1:-1] if c[k] > c[k-1] and c[k] >= c[k+1]]; v = [ok[0]]+[k for k in ok[1:-1] if c[k] < c[k-1] and c[k] <= c[k+1]]+[ok[-1]]
    for k in i:
        l, r = max(q for q in v if q < k), min(q for q in v if q > k)
        if c[k]-max(c[l], c[r]) < much: continue
        base = np.interp(k, [l, r], [c[l], c[r]]); h = c[k]-base; j = np.arange(l, r+1); w = j[c[j]-np.interp(j, [l, r], [c[l], c[r]]) > h/2]; o.append((np.exp(LL[k]), h, 100*(LL[w[-1]]-LL[w[0]])))
    return o
def room(H, V, f0):
    """hisses and vowels of all people, their frequency axes stretched by the size of each: what stands at the same place in everybody belongs to the body. Hz for a mouth of the size 1.00 (men .82, warm 1.08, bright 1.13 of it), (dB over its valleys, width in %)"""
    s = sizes(V); kind = {h["who"]: h["kind"] for h in H}; ws = sorted(s); S = np.array([s[w] for w in ws]); K = np.array([kind[w] for w in ws]); say = lambda T: "  ".join(f"{f:.0f} ({h:.1f}, {w:.0f})" for f, h, w in T); print("size by kind", [f"{np.exp(S[K == k].mean()):.2f}, inside {100*S[K == k].std():.0f} %" for k in range(3)])
    vm = np.array([np.interp(LL, np.log(FV[1:]), np.mean([(lambda d: d-d[30:400].mean())(10*np.log10(smooth(V[w, v][0], 9)+1e-13)) for v in ("IY", "EH", "AE", "AO", "UW", "AH", "IH") if (w, v) in V], 0)[1:]) for w in ws]); print("vowels, mean of seven  ", say(tops(laid(vm, S))))
    for v in ("IY", "IH", "EH", "AE", "AH", "AO", "OW", "UW"): q = [i for i, w in enumerate(ws) if (w, v) in V]; print(f"  {v:3s}", say(tops(laid(np.array([np.interp(LL, np.log(FV[1:]), 10*np.log10(smooth(V[ws[i], v][0], 9)+1e-13)[1:]) for i in q]), S[q]))))
    for p in SND:
        A = collections.defaultdict(list); [A[h["who"]].append(h["mid"]/h["mid"][10:].mean()) for h in H if h["p"] == p]; M = np.array([np.interp(LL, np.log(np.maximum(F, 1)), 10*np.log10(smooth(np.mean(A[w], 0), 3)+1e-13)) for w in ws]); print(f"{p:3s} all ", say(tops(laid(M, S)))); [print(f"    {n:5s}", say(tops(laid(M[K == k], S[K == k])))) for k, n in enumerate(("man", "warm", "high"))]
def share(H, V, f0):
    s = sizes(V); ws = sorted(s); GR = np.arange(700, 11300, 94.); S = np.array([s[w] for w in ws]); Q = np.c_[np.ones(len(ws)), S]; off = lambda y: y-Q@np.linalg.lstsq(Q, y, rcond=None)[0]; R = [(900, 2000), (2000, 3200), (3200, 5000), (5000, 8000), (8000, 11000)]
    y = np.array([ripple(np.interp(GR, FV, 10*np.log10(np.mean([smooth(V[w, v][0], 9)/V[w, v][0][30:400].mean() for v in ("IY", "EH", "AE", "AO", "UW", "AH", "IH") if (w, v) in V], 0)+1e-13)), GR) for w in ws]); y = off(y); print("dB of the hiss for a dB of the vowels, what size says taken off both; regions", R)
    for p in SND:
        A = [h for h in H if h["p"] == p]; x = off(np.array([ripple(np.interp(GR, F, 10*np.log10(np.mean([smooth(h["mid"], 3)/h["mid"][10:].mean() for h in A if h["who"] == w], 0)+1e-13)), GR) for w in ws])); print(f"{p:3s}", " ".join(f"{(x[:, m]*y[:, m]).sum()/(y[:, m]**2).sum():+.2f}" for lo, hi in R for m in [(GR >= lo) & (GR < hi)]))
def slide(H, V, f0):
    """how far (% of frequency) the whole hiss lies from the person's own middle of that sound, by ms from its border and by what is beside it; error over people. And how unlike its middle it still is there (dB rms over 1.5 to 9.5 kHz, level taken off, mean of clips of a person; 0 when it has arrived)"""
    CLS = {"front vowel": "IY IH EY EH AE Y", "back vowel": "AA AH AO AY AW ER", "round": "UW OW UH OY W", "R L": "R L", "other consonant or pause": "- P T K B D G M N NG F S SH TH Z V DH CH JH HH"}; ms = [0, 8, 16, 24, 34, 46, 60, 80]; iLG = (LG > np.log(1500)) & (LG < np.log(9500))
    for p in SND:
        A = [h for h in H if h["p"] == p]; T = {w: logshape(np.mean([h["mid"]/h["mid"][10:].mean() for h in A if h["who"] == w], 0)) for w in {h["who"] for h in A}}
        for side, key, nb in (("behind its beginning, after", "after", "prev"), ("before its end, before", "before", "next")):
            for c, l in CLS.items():
                B = [h for h in A if h[nb] in l.split() and h["secs"] > .07]; P = collections.defaultdict(list); [P[h["who"]].append(h) for h in B]; P = {w: q for w, q in P.items() if len(q) >= 3}
                if len(P) < 15: continue
                sl, un = [], []
                for j in range(8):
                    a, d = [], []
                    for w, q in P.items():
                        X = np.array([h[key][j]/np.nanmean(h[key][j][10:]) for h in q]); X = X[np.isfinite(X).all(1)]
                        if len(X) < 3: continue
                        x = logshape(X.mean(0)); a.append(warp(x, T[w], LG, .5)[0]); u, v = x[iLG], T[w][iLG]; d.append(np.std(u-v))
                    sl.append(f"{100*np.mean(a):+4.0f}" if len(a) > 10 else "   -"); un.append(f"{np.mean(d):4.1f}" if len(d) > 10 else "   -"); er = 100*np.std(a)/max(1, len(a))**.5 if a else 0
                print(f"{p:3s} {side:28s} {c:26s} {len(P):3d} people  ms {' '.join(f'{m:4d}' for m in ms)}\n{'':66s}% {' '.join(sl)}  (error {er:.0f})\n{'':65s}dB {' '.join(un)}")
def lips(H, V, f0):
    """S SH Z CH JH with a rounded vowel behind (or in front) against the same with a front vowel, middle of the hiss, same people: how far it lies lower in %, and the difference by regions, dB (level over .9 kHz taken off); then F and TH"""
    REG = [(900, 2000), (2000, 3200), (3200, 4500), (4500, 6500), (6500, 8500), (8500, 11000)]; print("regions", REG); kind = {h["who"]: h["kind"] for h in H}
    for p in ("S", "SH", "Z", "CH", "JH", "F", "TH"):
        A = [h for h in H if h["p"] == p]; T = {w: logshape(np.mean([h["mid"]/h["mid"][10:].mean() for h in A if h["who"] == w], 0)) for w in {h["who"] for h in A}}
        for nm, nb in (("behind", "next"), ("in front", "prev")):
            G = {}
            for c, l in (("round", ROUND-{"R"}), ("front", FRONT)):
                P = collections.defaultdict(list); [P[h["who"]].append(h["mid"]/h["mid"][10:].mean()) for h in A if h[nb] in l]; G[c] = {w: np.mean(q, 0) for w, q in P.items() if len(q) >= 2}
            ws = sorted(set(G["round"]) & set(G["front"]))
            if len(ws) < 15: continue
            d = np.array([warp(logshape(G["round"][w]), T[w], LG, .5)[0]-warp(logshape(G["front"][w]), T[w], LG, .5)[0] for w in ws]); K = np.array([kind[w] for w in ws]); R = np.array([[10*np.log10(G["round"][w][(F >= lo) & (F < hi)].mean()/G["front"][w][(F >= lo) & (F < hi)].mean()) for lo, hi in REG] for w in ws]); print(f"{p:3s} rounded {nm:8s} {len(ws):3d} people: {100*d.mean():+.1f} % ({100*d.std()/len(ws)**.5:.1f}); men {100*d[K == 0].mean():+.0f} warm {100*d[K == 1].mean():+.0f} bright {100*d[K == 2].mean():+.0f} | dB {' '.join(f'{v:+.1f}' for v in R.mean(0))}")
if __name__ == "__main__":
    what, *f = sys.argv[1:]; Z = load(f); print(f"{len(Z[0])} hisses, {len({h['who'] for h in Z[0]})} people"); globals()[what](*Z)
