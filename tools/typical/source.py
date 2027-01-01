"""python3 -I tools/typical/source.py [collection]: folds and mouth apart. For each singer one course of the partials of the folds (1 to 12, and a slope above), which may change with the note and with loudness, and for each note a mouth of its own, fitted together: what all vowels have in common belongs to the folds.
Keeps every note in work/women-men/source.pkl (ignored by git). `check` prints how wrong it is on our own voices singing scales, where the engine knows the truth."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from throat import *; import pickle, warnings; warnings.filterwarnings("ignore")
HMX, SIG, MOST = 40, 2.5, 260; WAY, STIFF = .13, 3; HS = np.arange(1, HMX+1)
# a tube has resonances without end, and each props up what lies below it: from the seventh on they are taken as known, at even distances
def above(F, long): c = (7300+1150*np.arange(16))*long; return -LN*np.log((1-(F[..., None]/c)**2)**2+(F[..., None]*.13/c)**2).sum(-1)
def solve(F, L, A, G, mu, K2, T, rounds):
    ng = G.max()+1; B, K = len(F), mu.shape[-1]; O = (G[:, None] == np.arange(ng)[None, :, None])*A[:, None]**2; O = O/(O.sum(-1, keepdims=True)+1e-9); at = G % (ng+1)
    flat = lambda Y: Y-np.take_along_axis(np.concatenate([np.einsum("bgm,bm->bg", O, Y), np.zeros((B, 1))], 1), at, 1)
    Y0 = flat(L); full = lambda T: ((A*huber(Y0-flat(model(T, F))))**2).sum(1)+np.einsum("bk,bkl,bl->b", T-mu, K2, T-mu); cost = full(T); lam = np.full(B, .3); I = np.eye(K)
    for _ in range(rounds):
        Y, J = model(T, F, True); e = Y0-flat(Y); w = A*np.minimum(1, 6/np.maximum(np.abs(e), 1e-9))**.5; Jm = np.einsum("bgm,bkm->bkg", O, J); Jm = np.concatenate([Jm, np.zeros((B, K, 1))], 2); J = (J-np.take_along_axis(Jm, np.repeat(at[:, None], K, 1), 2))*w[:, None]; H = J@J.transpose(0, 2, 1)+K2; g = np.einsum("bkm,bm->bk", J, e*w)-np.einsum("bk,bkl->bl", T-mu, K2)
        d = np.linalg.solve(H+lam[:, None, None]*np.einsum("bkk->bk", H)[:, None]*I, g[..., None])[..., 0]; T2 = T+np.clip(d, -.6, .6); c2 = full(T2); ok = c2 < cost; T = np.where(ok[:, None], T2, T); cost = np.where(ok, c2, cost); lam = np.where(ok, lam/3, lam*4).clip(1e-4, 1e6)
    return T, cost
def singer(a):
    """notes: [(f, P, N, note, vowel, dict of what may change the folds)] -> for each note resonances, widths, partials of the folds, error"""
    who, notes, long = a; X = [groups(n[0], n[1], n[2], 3) for n in notes]; B = len(X); M = max(len(x[0]) for x in X); F, L, A = np.full((B, M), 1000.), np.zeros((B, M)), np.zeros((B, M)); G = np.full((B, M), -1); H = np.zeros((B, M), int); f0 = np.array([np.median(n[0]) for n in notes])
    for i, (f, l, g, w) in enumerate(X): m = len(f); F[i, :m], L[i, :m], G[i, :m], A[i, :m] = f, l, g, w; H[i, :m] = np.rint(f/[f[g == q][0] for q in g]).astype(int) if True else 0
    A = np.where(H == 1, A/.35, A); H = np.clip(H, 1, HMX); L = L-above(F, long)*(A > 0); key = np.array([n[3] for n in notes]); cols = sorted({c for n in notes for c in n[5]}); knots = np.arange(np.floor(key.min()/4)*4, key.max()+4, 4); nk = len(knots)          # the folds may change with the note, but not from one note to the next: a line that bends every four semitones
    D = np.c_[np.maximum(0, 1-np.abs(key[:, None]-knots)/4), np.array([[n[5].get(c, 0) for c in cols] for n in notes]).reshape(B, len(cols))]; bend = np.diff(np.eye(nk), axis=0); ridge = np.zeros((D.shape[1],)*2); ridge[:nk, :nk] = STIFF*bend.T@bend+1e-3*np.eye(nk); ridge[range(nk, len(ridge)), range(nk, len(ridge))] = 2
    S = np.tile(-7.5*np.log2(HS), (B, 1)); mu = np.tile(np.r_[PATTERN+np.log(long), B0, 0.], (B, 1)); cs = np.array([.35, .3, .08, .05, .07, .07, .07]); K = np.linalg.inv(np.block([[np.diag(cs**2)+.03**2, np.zeros((KC, KB+1))], [np.zeros((KB+1, KC)), np.diag(np.r_[BS, 1.5]**2)]]))*SIG**2; K2 = np.tile(K, (B, 1, 1)); T = None; V = [n[4] for n in notes]
    pick = lambda: np.take_along_axis(S, H-1, 1)
    for it in range(13):
        Lt = L-pick()
        if it in (0, 4):
            best = np.full(B, 1e18); keep = np.zeros_like(mu)
            for r1 in (400, 700):
                for r2 in (1000, 1500, 2200):
                    for c in (.94, 1.07): T0 = mu.copy(); T0[:, 0], T0[:, 1] = np.log(r1), np.log(r2); T0[:, 2:KC] += np.log(c); T1, k = solve(F, Lt, A, G, mu, K2, T0, 12); u = k < best; best[u] = k[u]; keep[u] = T1[u]
            T = keep
        else: T, best = solve(F, Lt, A, G, mu, K2, T, 5)
        Y = model(np.c_[T[:, :-1], np.zeros(B)], F); E = L-Y; R = np.full((B, HMX), np.nan)         # what is left once the mouth is taken off
        for i in range(B):
            z = []
            for q in range(G[i].max()+1): k = (G[i] == q) & (A[i] > 0); v = np.full(HMX, np.nan); v[H[i, k]-1] = E[i, k]; o = np.isfinite(v[:12]); v -= np.mean(v[:12][o]-S[i, :12][o]); z.append(v)
            R[i] = np.nanmean(z, 0)
        for h in range(HMX):                                                             # the course of the folds: middle, per octave, per loudness; robust, each partial by itself
            o = np.isfinite(R[:, h])
            if o.sum() < 5: S[:, h] = np.nan; continue
            w = np.ones(o.sum()); y = R[o, h]; d = D[o]
            for _ in range(4): b = np.linalg.solve((d*w[:, None]).T@d+ridge, (d*w[:, None]).T@y); w = 1/np.maximum(1, np.abs(y-d@b)/4)
            S[:, h] = D@b
        x = np.log2(HS); 
        for i in range(B):                                                               # above the 7th a smooth line: there the note knows too little to tell folds from mouth
            o = np.isfinite(S[i]) & (HS >= 5) & (HS*f0[i] < HI)
            if o.sum() > 4: p = np.polyfit(x[o], S[i, o], 2 if o.sum() > 8 else 1); u = HS >= 7; S[i, u] = np.polyval(p, np.minimum(x[u], x[o].max()))
        S = np.where(np.isfinite(S), S, np.nanmin(S, 1, keepdims=True)); S -= S[:, :1]
        if it in (3, 6, 9) and any(V):                                                           # the same vowel of the same singer: resonances 1 and 2 near each other, where the notes are near each other: high notes open the mouth
            for v in set(V)-{None}:
                k = np.array([a == v for a in V])
                if k.sum() >= 6:
                    now = T[:, :2].copy()
                    for i in np.flatnonzero(k): c = k & (np.abs(key-key[i]) <= 3.5); mu[i, :2] = np.median(now[c], 0) if c.sum() >= 4 else np.median(now[k], 0)
                    
                    for i in np.flatnonzero(k): K2[i] = np.linalg.inv(np.linalg.inv(K/SIG**2)-np.diag(np.r_[.35**2-WAY**2, .3**2-.1**2, np.zeros(KC-2+KB+1)]))*SIG**2
    e = L-pick()-model(T, F); out = []
    for i, n in enumerate(notes):
        o = A[i] > 0; r = []
        for q in range(G[i].max()+1): k = o & (G[i] == q); r.append(e[i, k]-np.average(e[i, k], weights=A[i, k]**2))
        s = R[i, :12]-R[i, 0]; out.append(dict(note=float(n[3]), vowel=n[4], how=n[5], tag=n[6] if len(n) > 6 else None, R=np.exp(T[i, :5]).tolist(), B=np.exp(T[i, KC:KC+5]).tolist(), hole=float(np.exp(T[i, 6])), tilt=float(T[i, -1]), S=s.tolist(), smooth=S[i, :12].tolist(), err=float(np.sqrt(np.mean(np.concatenate(r)**2)))))
    return who, out
LOUD = {"slow_forte": "loud", "forte": "loud", "belt": "belt", "slow_piano": "soft", "pp": "soft", "breathy": "breathy"}
def collect(pat):
    """{(collection, singer): notes}"""
    D = {}; VS = {str(p): (t, v) for _, t, v, p in vocalset()}; words = json.loads((HERE/"vowels.json").read_text()) if (HERE/"vowels.json").exists() else {}
    for c, w, p in everybody():
        q = NOTES/f"{key(p)}.npz"
        if not re.search(pat, c) or not q.exists(): continue
        z = np.load(q)
        for k in range(int(z["n"])):
            f, i = z[f"f{k}"], z[f"i{k}"]
            if len(f) < 4 or not 100 < np.median(f) < 750: continue
            n = 69+float(i[4])/100; tag = dict(take=key(p), k=k, lev=float(i[5]))
            if c.startswith(("scales", "made")): v = p.stem[-1]; how = {}
            elif str(p) in VS: t, v = VS[str(p)]; how = {LOUD[t]: 1} if t in LOUD else {}; tag["how"] = LOUD.get(t, "middle")
            else: v = words.get(key(p), {}).get(str(k)); how = {"louder": float(np.clip(i[5], -12, 8))/10}
            D.setdefault((c, w), []).append((f, z[f"P{k}"], z[f"N{k}"], n, v, how, tag))
    r = np.random.default_rng(2)
    for s, L_ in D.items():
        if len(L_) > MOST: B_ = {}; [B_.setdefault((int(n[3]//3), n[4], n[6].get("how")), []).append(n) for n in r.permutation(np.array(L_, object)).tolist() if True]; Q = []; i = 0; \
            exec("while len(Q) < MOST:\n    [Q.append(b[i]) for b in B_.values() if len(b) > i]\n    i += 1", dict(Q=Q, B_=B_, MOST=MOST, i=0)); D[s] = Q[:MOST]
    return {s: n for s, n in D.items() if len(n) >= 8}
def made():
    """people who never were: throats after published vowels of women and men (person.mjs REF, rounded), folds of three kinds, 2 dB of scatter, noise as in recordings; with the vowels known and not"""
    r = np.random.default_rng(8); REF = dict(i=[(308, 2254, 2972), (365, 2703, 3349)], e=[(534, 1820, 2528), (647, 2115, 2946)], a=[(712, 1174, 2520), (850, 1346, 2857)], o=[(480, 900, 2450), (530, 990, 2800)], u=[(344, 873, 2288), (393, 1000, 2734)]); h = np.arange(1, HMX+1); jobs, true = [], {}
    for kind, fall in (("gentle", lambda h: 5*np.log2(h)), ("usual", lambda h: 6*np.minimum(np.log2(h), 2)+7*np.maximum(np.log2(h)-2, 0)+(h > 1)*2), ("steep", lambda h: 11*np.log2(h))):
        for woman in (1, 0):
            for named in (1, 0):
                for q in range(8):
                    z = np.exp(r.normal(0, .04)); up = np.array([(3500, 4180)[woman], (4400, 5200)[woman], (5500, 6500)[woman], (4300, 5300)[woman]])*z*np.exp(r.normal(0, .04, 4)); notes = []; s = (kind, "woman" if woman else "man", named, q)
                    for v in "ieaou":
                        c0 = np.array(REF[v][woman])*z*np.exp(r.normal(0, .04, 3))
                        for n in r.integers(55, 70, 9) if woman else r.integers(45, 60, 9):
                            c = np.r_[c0*np.exp(r.normal(0, .04, 3)), up[:3], up[3]]; b = np.array([85, 110, 160, 220, 300, 400, 450])*np.exp(r.normal(0, .25, 7)); f = 440*2**((n-69)/12)*2**(r.normal(0, .25, 9)/12); F = f[:, None]*h; T = np.r_[np.log(c), np.log(b), 0.][None]; P = model(T, F.reshape(1, -1)).reshape(F.shape)+above(F, 1.1*z if woman else .95*z)-fall(h)+r.normal(0, 2, HMX)+r.normal(0, 1, F.shape); notes.append((f, P, P-np.interp(F, [0, 1000, 4000, 8000], [30, 17, 8, 3]), float(n), v if named else None, {}))
                    jobs.append((s, notes, 1.1 if woman else .92)); true[s] = -fall(h)[:12]
    with cf.ProcessPoolExecutor(10) as ex: R = dict(ex.map(singer, jobs))
    print("people who never were: the partials of the folds as read minus as they are, dB; middle [lowest, highest] of 8 singers")
    for k in dict.fromkeys(s[:3] for s in R): q = np.array([np.nanmedian([n["S"] for n in R[s]], 0)-true[s] for s in R if s[:3] == k]); print(f"  {k[0]:7s} {k[1]:6s} vowels {'known  ' if k[2] else 'unknown'}: "+"  ".join(f"1-{h} (is {-true[(*k, 0)][h-1]:.0f}) {-np.median(q[:, h-1]):+.1f} [{-q[:, h-1].max():+.1f}, {-q[:, h-1].min():+.1f}]" for h in (2, 3, 4, 8)))
if __name__ == "__main__":
    pat = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] != "check" else None; out = HERE/"source.pkl"
    if pat:
        D = collect(pat); LG = lengths(); old = pickle.load(open(out, "rb")) if out.exists() else {}
        with cf.ProcessPoolExecutor(10) as ex: new = dict(ex.map(singer, [(s, n, LG.get("/".join(s), [1])[0]) for s, n in D.items()]))
        old.update(new); pickle.dump(old, open(out, "wb")); print(len(new), "singers,", sum(map(len, new.values())), "notes")
    else:
        O = pickle.load(open(out, "rb")); W = []; g = lambda f, c, b: -LN*np.log((1-(f/c)**2)**2+(f*b/c**2)**2)
        for (c, w), N in O.items():
            if not c.startswith("scales"): continue
            Z = {v: (json.loads((HERE/"ours-scales"/f"{w}_{v}.json").read_text()), np.load(NOTES/f"ours-scales__{w}_{v}.npz")) for v in "aeiou" if (NOTES/f"ours-scales__{w}_{v}.npz").exists()}
            for n in N:
                J, z = Z[n["vowel"]]; m = [x for x in J["notes"] if abs(x["key"]-n["note"]) < .7]; q = [k for k in range(int(z["n"])) if abs(69+z[f"i{k}"][4]/100-n["note"]) < .02]
                if not m or not q: continue
                h = np.arange(1, 9)*float(np.median(z[f"f{q[0]}"])); s, u = J["size"], J["wide"]; up = [(3300, 190), (3850, 260), (4900, 480), (5900, 640), (7000, 850), (8300, 1050), (9900, 1300)]+[(9900+1150*i, .13*(9900+1150*i)*s) for i in range(1, 60)]      # the mouth that the engine really used: what the sound has beyond it are the folds
                S = np.median(z[f"P{q[0]}"].astype(float), 0)[:8]-sum(g(h, f, b*u) for f, b in zip(m[0]["F"], (85, 115, 160)))-sum(g(h, f*s, b) for f, b in up); W.append((c[7:], w, n["note"], n["vowel"], n["S"], S-S[0], n["R"], [*m[0]["F"], J["upper"][0]], n["B"], J["wide"]))
        made()
        for kinds, nm in ((("knownwoman", "knownman"), "made-up singers"), (("bright", "warm", "man"), "our singers of today")):
            print(f"{nm}: the partials of the folds as read minus as they are, dB; one number a singer: middle [lowest, highest]")
            for kind in kinds:
                for lo, hi in ((44, 53), (53, 59), (59, 65), (65, 69), (69, 74)):
                    Q = {}; [Q.setdefault(x[1], []).append(np.array(x[4])[[1, 2, 3, 7]]-np.array(x[5])[[1, 2, 3, 7]]) for x in W if x[0] == kind and lo <= x[2] < hi]
                    if len(Q) >= 3: q = np.array([np.nanmedian(v, 0) for v in Q.values()]); print(f"  {kind:11s} notes {lo}-{hi}, {len(q):2d}: "+"  ".join(f"1-{h} {-np.median(q[:, i]):+.1f} [{-q[:, i].max():+.1f}, {-q[:, i].min():+.1f}]" for i, h in enumerate((2, 3, 4, 8))))
            print("  the folds as they are (from the sound, with the mouth that the engine used taken off), and the fall in dB per octave from the 1st to the 8th partial, as it is / as read")
            for kind in kinds:
                for lo, hi in ((53, 59), (59, 65), (65, 69)):
                    Q, R8 = {}, {}; x8 = np.log2(np.arange(1, 9)); k8 = lambda s: -float((x8*np.asarray(s)[:8]).sum()/(x8**2).sum())
                    for x in W:
                        if x[0] == kind and lo <= x[2] < hi and np.isfinite(x[4][:8]).all(): Q.setdefault(x[1], []).append(x[5][:8]); R8.setdefault(x[1], []).append(k8(x[4]))
                    if len(Q) >= 5: q = -np.median([np.median(v, 0) for v in Q.values()], 0); print(f"  {kind:11s} notes {lo}-{hi}: 1-2 {q[1]:.1f}  1-3 {q[2]:.1f}  1-4 {q[3]:.1f}  1-8 {q[7]:.1f}   fall {np.median([k8(np.median(v, 0)) for v in Q.values()]):.1f} / {np.median([np.median(v) for v in R8.values()]):.1f}")
            print("  resonances, error in % by vowel, one number a singer: middle (half of them within)")
            for kind in kinds:
                for v in "ieaou":
                    Q = {}; [Q.setdefault(x[1], []).append(100*np.log(np.array(x[6][:4])/np.array(x[7]))) for x in W if x[0] == kind and x[3] == v and x[2] < 70]; q = np.array([np.nanmedian(u, 0) for u in Q.values()]); print(f"  {kind:11s} {v}: "+"  ".join(f"R{i+1} {np.median(q[:, i]):+5.1f} ({np.median(np.abs(q[:, i]-np.median(q[:, i]))):.1f})" for i in range(4)))
