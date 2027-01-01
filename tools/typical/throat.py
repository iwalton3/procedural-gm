"""python3 -I tools/typical/throat.py: resonances 1 to 5 of sung notes, fitted to their partials (same.py), where linear prediction fails because the partials lie too far apart. Run by itself it prints how wrong it is: on made-up partials with known resonances, and on our own voices, whose resonances the engine knows.
Kept in work/women-men/throat.json: for each recording a list of [note, resonances 1-5 in Hz, widths 1-5, how far the 1st partial is over the fit, tilt of the folds in dB per octave, error of the fit in dB, the hole in Hz]."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from same import *
LO, HI, KC, KB = 100, 6200, 7, 7; LN = 10/np.log(10)
# One and the same loose expectation for everybody, so that it cannot make women and men differ: a throat of any length (a spread of 15%, shared by all resonances) and a pattern on it. Six resonances, and the seventh is a hole: the pockets
# beside the voice box swallow what lies there, and without it the cliff over resonance 4 cannot be drawn. With a resonance too few or an expectation for each by itself the 3rd is taken for the 2nd in long throats
C0 = np.log([600, 1650, 2800, 3800, 4850, 6000, 4700]); CS = np.array([.35, .3, .07, .05, .06, .06, .08]); LONG = .15; B0 = np.log([100, 130, 190, 260, 350, 400, 500]); BS = np.full(7, .4); SIGN = np.array([1, 1, 1, 1, 1, 1, -1.])[None, :, None]; S0, SS = -7., 4.
PRIOR = lambda cs, long: np.linalg.inv(np.block([[np.diag(cs**2)+long**2, np.zeros((KC, KB+1))], [np.zeros((KB+1, KC)), np.diag(np.r_[BS, SS]**2)]]))
PATTERN = np.log([600, 1700, 2950, 3950, 5100, 6400, 5000])                                        # the same where lengths() says 1
STARTS = [(a, b, c) for a in (400, 700) for b in (1100, 1500, 2200) for c in (.85, .95, 1.06, 1.18)]
def groups(f, P, N, n=6):
    """frames of a note, in up to n pieces: [(Hz, dB, weight)] of the partials below HI"""
    m = len(f); k = min(n, max(1, m//3)); F, L, G, A = [], [], [], []
    for q, i in enumerate(np.array_split(np.arange(m), k)):
        f0 = f[i].mean(); h = np.arange(1, int(HI/f0)+1); h = h[h <= P.shape[1]]
        l = db((10**(P[i][:, h-1].astype(float)/10)).mean(0)); s = l-db((10**(N[i][:, h-1].astype(float)/10)).mean(0)); w = np.where(s > 6, 1., .4)*np.where(h == 1, .35, 1); ok = h*f0 > LO; F.append(h[ok]*f0); L.append(l[ok]); G.append(np.full(ok.sum(), q)); A.append(w[ok]/k**.5)
    return np.concatenate(F), np.concatenate(L), np.concatenate(G), np.concatenate(A)
def model(T, F, grad=False):
    c, b, s = np.exp(T[:, :KC]), np.exp(T[:, KC:KC+KB]), T[:, -1]; u2 = (F[:, None]/c[..., None])**2; r = u2*(b/c)[..., None]**2; D = (1-u2)**2+r; o = np.log2(np.maximum(F, 50)/1000); Y = -LN*(SIGN*np.log(D)).sum(1)+s[:, None]*o
    if not grad: return Y
    return Y, np.concatenate([-LN*SIGN*(4*u2*(1-u2)-4*r)/D, -LN*SIGN*2*r/D, o[:, None]], axis=1)
def fit(notes, rounds=30, own=None):
    """notes: [(f, P, N)]. Returns resonances, widths, 1st partial over the fit, tilt, error. own: (middles, spreads) of one singer's upper resonances from a first round: they hardly move from vowel to vowel"""
    X = [groups(*n) for n in notes]; B = len(X); M = max(len(x[0]) for x in X); F, L, A = (np.zeros((B, M)) for _ in range(3)); G = np.full((B, M), -1)
    for i, (f, l, g, a) in enumerate(X): m = len(f); F[i, :m], L[i, :m], G[i, :m], A[i, :m] = f, l, g, a
    F[A == 0] = 1000; ng = G.max()+1; O = (G[:, None] == np.arange(ng)[None, :, None])*A[:, None]**2; O = O/(O.sum(-1, keepdims=True)+1e-9)
    flat = lambda Y: Y-np.take_along_axis(np.concatenate([np.einsum("bgm,bm->bg", O, Y), np.zeros((B, 1))], 1), G % (ng+1), 1)           # every piece has a loudness of its own
    mu, K2 = np.r_[C0, B0, S0], PRIOR(CS, LONG)*1.5**2
    if own: mu[:KC], K2 = own[0], PRIOR(own[1], .02)*1.5**2
    best = np.full(B, 1e18); keep = np.zeros((B, len(mu))); Y0 = flat(L)
    for a, b, c in STARTS:
        T = np.tile(mu, (B, 1)); T[:, 0], T[:, 1] = np.log(a), np.log(b); T[:, 2:KC] += 0 if own else np.log(c); lam = np.full(B, 1.); cost = None; full = lambda T: ((A*huber(Y0-flat(model(T, F))))**2).sum(1)+np.einsum("bk,kl,bl->b", T-mu, K2, T-mu)
        for _ in range(rounds):
            Y, J = model(T, F, True); e = Y0-flat(Y); w = A*np.minimum(1, 6/np.maximum(np.abs(e), 1e-9))**.5; K = J.shape[1]; J = np.stack([flat(J[:, k]) for k in range(K)], 1)*w[:, None]; H = np.einsum("bkm,blm->bkl", J, J)+K2; g = np.einsum("bkm,bm->bk", J, e*w)-(T-mu)@K2
            if cost is None: cost = full(T)
            d = np.linalg.solve(H+lam[:, None, None]*np.einsum("bkk->bk", H)[:, None]*np.eye(K), g[..., None])[..., 0]; T2 = T+np.clip(d, -1, 1); c2 = full(T2); ok = c2 < cost; T[ok] = T2[ok]; cost = np.where(ok, c2, cost); lam = np.where(ok, lam/3, lam*4).clip(1e-4, 1e6)
        up = cost < best; best[up] = cost[up]; keep[up] = T[up]
    c, b, hole = np.exp(keep[:, :5]), np.exp(keep[:, KC:KC+5]), np.exp(keep[:, 6]); Y = model(keep, F); e = Y0-flat(Y); rms = np.sqrt((A*e**2).sum(1)/(A.sum(1)+1e-9)); 
    # 1st partial: against the fit through all the others
    first = []
    for i, (f, l, g, a) in enumerate(X):
        z = []
        for q in range(g.max()+1): k = g == q; y = Y[i, :len(f)][k]; o = np.arange(k.sum()) > 0; z.append((l[k]-y)[0]-np.average((l[k]-y)[o][:6], weights=a[k][o][:6]) if k.sum() > 3 else np.nan)
        first.append(np.nanmedian(z) if np.isfinite(z).any() else np.nan)
    return c, b, np.array(first), keep[:, -1], rms, hole
def huber(e): a = np.abs(e); return np.where(a < 6, e, np.sign(e)*np.sqrt(np.maximum(12*a-36, 0)))
# How long a throat is, without counting resonances: the averaged treble of somebody, slid along the frequencies until it lies on that of everybody. What it holds on to is the cliff over resonance 4 and the hole behind it
G = np.log2(np.geomspace(1200, 9000, 140)); DG = G[1]-G[0]; OURSELVES = ("bright", "warm", "man")
def envelope(p):
    """p: a recording that same.py has read, or what notes_of() gave"""
    if not isinstance(p, dict):
        q = NOTES/f"{key(p)}.npz"
        if not q.exists(): return None
        p = np.load(q)
    z = p; num, den, n = np.zeros(len(G)), np.zeros(len(G)), 0
    for k in range(int(z["n"])):
        f, P = z[f"f{k}"], z[f"P{k}"].astype(float); F = np.log2(f[:, None]*np.arange(1, P.shape[1]+1)); use = (F > np.log2(1500)) & (F < np.log2(6000)); Y = P-np.array([P[i][use[i]].mean() for i in range(len(f))])[:, None]; idx = (F-G[0])/DG; ok = (idx > -.5) & (idx < len(G)-.5); j = np.rint(idx[ok]).astype(int); K = np.exp(-.5*(np.arange(-8, 9)*DG/.045)**2)
        s, c = np.convolve(np.bincount(j, Y[ok], len(G)), K, "same"), np.convolve(np.bincount(j, None, len(G)), K, "same"); num += np.where(c > 0, s/np.maximum(c, 1e-9), 0); den += c > 0; n += 1
    return (num/np.maximum(den, 1e-9), n) if n else None
def slide(T, E, most=.42):
    """(how alike, octaves) of E against T, whatever its level and slope"""
    best = (-9, 0)
    for s in np.arange(-most, most+.001, .01):
        Y = np.interp(G+s, G, E, left=np.nan, right=np.nan); k = (G > np.log2(1900)) & (G < np.log2(6200)) & np.isfinite(Y)
        if k.sum() < 60: continue
        X = np.c_[np.ones(k.sum()), G[k]]; r = lambda y: y-X@np.linalg.lstsq(X, y, rcond=None)[0]; u, v = r(T[k]), r(Y[k]); best = max(best, ((u*v).sum()/np.sqrt((u*u).sum()*(v*v).sum()), s))
    return best
def lengths():
    """{"collection/singer": [how much shorter than the middle of all, how alike]}, kept in lengths.json"""
    F = everybody()
    with cf.ProcessPoolExecutor(10) as ex: R = list(ex.map(envelope, [str(f[2]) for f in F], chunksize=8))
    S = {}; [S.setdefault((c, w), []).append(r) for (c, w, _), r in zip(F, R) if r]; S = {k: np.average([x[0] for x in v], axis=0, weights=[x[1] for x in v]) for k, v in S.items() if sum(x[1] for x in v) >= 6}; people = [k for k in S if not k[0].split(":")[-1] in OURSELVES]; T = np.mean([S[k] for k in people], 0)
    for _ in range(4): sh = {k: slide(T, S[k]) for k in people}; m = np.mean([v[1] for v in sh.values()]); T = np.nanmean([np.interp(G+sh[k][1]-m, G, S[k]) for k in people], 0)
    L = {"/".join(k): [2**(v := slide(T, S[k]))[1], v[0]] for k in S}; (HERE/"lengths.json").write_text(json.dumps(L)); np.save(HERE/"everybody.npy", np.stack([G, T])); return L
def recording(a):
    p, long = a
    q = NOTES/f"{key(p)}.npz"
    if not q.exists(): return None
    z = np.load(q); n = int(z["n"]); K = [k for k in range(n) if len(z[f"f{k}"]) >= 4 and 110 < np.median(z[f"f{k}"]) < 720]
    if len(K) > 90: K = [K[i] for i in np.linspace(0, len(K)-1, 90).astype(int)]
    if not K: return None
    X = [(z[f"f{k}"], z[f"P{k}"], z[f"N{k}"]) for k in K]; c, b, h, s, r, o = fit(X, own=(PATTERN+np.log(long), np.array([.35, .3, .08, .05, .07, .07, .07])) if long else None)
    return [[k, round(69+float(z[f"i{k}"][4])/100, 2), *np.round(c[i], 0).tolist(), *np.round(b[i], 0).tolist(), round(float(h[i]), 2), round(float(s[i]), 2), round(float(r[i]), 2), round(float(o[i]))] for i, k in enumerate(K)]
def truth(p):
    """resonances 1 to 5 as our engine had them during every note"""
    J = json.loads(pathlib.Path(p).with_suffix(".json").read_text()); z = np.load(NOTES/f"{key(p)}.npz"); out = {}
    for k in range(int(z["n"])):
        i = z[f"i{k}"]; a, b = i[0]+i[2], i[0]+i[3]; S = [(min(b, s[1])-max(a, s[0]), s[4]) for s in J["sounds"] if s[2] and min(b, s[1]) > max(a, s[0])]
        if S and max(S)[0] > .7*(b-a): out[k] = [*max(S)[1], *J["upper"][:3]]
    return out
if __name__ == "__main__":
    if len(sys.argv) > 1:
        F = [f for f in everybody() if re.search(sys.argv[1], f[0])]; out = HERE/"throat.json"; old = json.loads(out.read_text()) if out.exists() else {}
        L = lengths()
        with cf.ProcessPoolExecutor(10) as ex: R = list(ex.map(recording, [(str(p), L.get(f"{c}/{w}", [None])[0]) for c, w, p in F], chunksize=1))
        old.update({key(p): r for (_, _, p), r in zip(F, R) if r}); out.write_text(json.dumps(old)); print(sum(len(r) for r in R if r), "notes fitted")
    r = np.random.default_rng(4); print("made-up partials: resonances drawn at random, 1 dB of scatter; error in % (middle, and half of the notes within), by pitch")
    for f0 in (175, 220, 262, 311, 370, 440):
        n = 120; th = np.exp(r.uniform(np.log(.95), np.log(1.3), n)); c = np.stack([np.exp(r.uniform(np.log(320), np.log(750), n)), np.exp(r.uniform(np.log(950), np.log(2100), n))]+[x*np.exp(r.normal(0, .05, n)) for x in (2500, 3450, 4450, 5500, 4300)], 1)*th[:, None]; b = np.array([90, 120, 180, 250, 350, 400, 500])*np.exp(r.normal(0, .25, (n, 7))); T = np.concatenate([np.log(c), np.log(b), r.normal(-7, 2, (n, 1))], 1); Q = []
        for i in range(n): f = f0*2**(r.normal(0, .3, 24)/12); h = np.arange(1, 50); F = f[:, None]*h; Y = model(np.tile(T[i], (1, 1)), F.reshape(1, -1)).reshape(F.shape)+r.normal(0, 1, F.shape); Q.append((f, Y, np.full(F.shape, -200.)))
        e, w, *_ = fit(Q); d = 100*np.log(e/c[:, :5]); print(f"  {f0} Hz: "+"  ".join(f"R{k+1} {np.median(d[:, k]):+.1f} ({np.median(np.abs(d[:, k])):.1f})" for k in range(5))+"   widths, times: "+" ".join(f"{np.median(w[:, k]/b[:, k]):.2f}" for k in range(3)))
    A = json.loads((HERE/"throat.json").read_text()); S = []
    for kind in ("bright", "warm", "man"):
        E = []
        for p in sorted((HERE/"ours").glob(f"{kind}-*.wav")):
            t = truth(p); e = [[x[1], *x[2:7], *t[x[0]]] for x in A.get(f"ours__{p.stem}", []) if x[0] in t]; E += e; e = np.array([x for x in e if 51.5 <= x[0] < 69.5]) if e else np.zeros((0, 1))
            if len(e) > 8: q = np.median(e, 0); S.append([kind, *(100*np.log(q[1:5]/q[6:10])), 100*np.log(q[4]/q[3]/(q[9]/q[8])), q[4]-q[3]-(q[9]-q[8])])
        E = np.array(E); d = 100*np.log(E[:, 1:5]/E[:, 6:10]); six = 100*np.log(E[:, 5]/E[:, 11])
        for lo, hi in ((45, 52), (52, 58), (58, 62), (62, 66), (66, 71)):
            k = (E[:, 0] >= lo) & (E[:, 0] < hi); e = d[k]
            if len(e) > 25: print(f"our {kind}, notes {lo}-{hi} ({len(e)}): "+"  ".join(f"R{j+1} {np.median(e[:, j]):+.1f} ({np.median(np.abs(e[:, j]-np.median(e[:, j]))):.1f})" for j in range(4))+f"  [5th against the engine's 6th {np.median(six[k]):+.1f}]")
    L = json.loads((HERE/"lengths.json").read_text()); print("shorter than the middle of all people, against the size that the engine was given:")
    for kind in OURSELVES: q = [(v[0], json.loads((HERE/"ours"/f"{k.split('/')[1]}.json").read_text())["size"]) for k, v in L.items() if k.startswith(kind+"/")]; a, b = np.array(q).T; print(f"  our {kind}: {np.median(a):.3f} for a size of {np.median(b):.3f}; one by one {np.median(a/b):.3f} [{(a/b).min():.3f}, {(a/b).max():.3f}]")
    print("one number a singer, notes E3 to A4, error in %: middle [lowest, highest]")
    for kind in ("bright", "warm", "man"): e = np.array([s[1:] for s in S if s[0] == kind]); print(f"  our {kind}, {len(e)} singers: "+"  ".join(f"{n} {np.median(e[:, j]):+.1f} [{e[:, j].min():+.1f}, {e[:, j].max():+.1f}]" for j, n in enumerate(("R1", "R2", "R3", "R4", "R4/R3", "R4-R3 Hz"))))
