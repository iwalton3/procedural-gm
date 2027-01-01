"""python3 -I tools/typical/into_r.py people (reads every token, a minute or two), pool (docs/research/into-r.json and its tables), check <folders of ours-now.mjs with TRACKS=1> (how wrong the reading is; ROOM=1: in a made-up room with noise), ours <folder> [more folders] (ours beside people, needs no refs/): how a held vowel goes into the R or L behind it.
Words and borders: same_words.py. Resonances: the partials of courses.py, a course through the whole token with a third resonance that may fall as far as an R needs (courses.py holds it near its usual place). Single singers stay in refs/typical-singing/work/into-r/."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import courses; from courses import *; from throat import model, fit, PATTERN, B0, KC, KB; from scipy.linalg import solveh_banded
HERE_R = WORK/"into-r"; OUT = ROOT/"docs/research/into-r.json"; PROCS = min(5, int(os.environ.get("PROCS", 5))); FQ = FR/2; HI_ = 5200; BANDS = ((300, 1000), (1200, 2400), (2400, 4000)); AT = (10, 30, 50, 70, 90)
FRONT, BACK = "IY IH EH AE EY AY".split(), "AO OW UW UH AA".split(); NOT = ("R", "L", "M", "N", "NG"); PLAIN = ("EH", "IH", "AO", "AA"); INTO = {"EH": "EH R", "IH": "IH R", "IY": "IH R", "AO": "AO R", "UH": "UH R", "AA": "AA R"}; KINDS = ["EH R", "IH R", "AO R", "UH R", "AA R", "ER", "EH", "IH", "AO", "AA", "front L", "back L"]
SIZES = {"short": (0, .25), "middle": (.25, .6), "long": (.6, 9), "all": (0, 9)}; VOWELS = set(FRONT+BACK+["AH", "AW", "OY", "ER"])
MARGIN = 4.; SLOPE_, WIDE, LOOSE, FOURTH = 3., (1., 1.8), (.4, .35, .3, .25), (1, .87, .76)
GRID, CURVE = np.linspace(np.log2(100), np.log2(5400), 180), 1.
def course(F, L, A, rest, sig=3., still=(.06, .06, .06, .03)):
    """resonances 1 to 3 (4 is nearly fixed) of one token, frames x 3. rest: what is the same in the whole recording (upper resonances, widths, tilt)"""
    n = len(F); K = 4; rest, curve, floor = rest; loose = LOOSE; lf = np.log2(np.maximum(F, 60)); low = (F > 300) & (F < 1000)
    near = L-db((10**(L/10)*low).sum(1)/np.maximum(low.sum(1), 1))[:, None] < np.interp(lf, np.log2(STEPS), floor)+MARGIN; near &= F > 1200       # what is always there in this recording (room, breath, an engine's fixed ring): it hides what lies under it, so there the model may be too low but not too high
    L = L-np.interp(lf, GRID, curve); W = np.where(near, 0, A)**2; o = np.log2(np.maximum(F, 60)/1000); s0 = W.sum(1)+1e-9; o = (o-((o*W).sum(1)/s0)[:, None])*(A > 0); s2 = (o*o*W).sum(1)+(sig/SLOPE_)**2
    def flat(Y):
        """without the loudness of the frame and, up to SLOPE_ dB an octave, without its slope; Y: frames x (more x) partials"""
        t = (slice(None),)+(None,)*(Y.ndim-2); Y = Y-((Y*W[t]).sum(-1)/s0[t[:-1]+(...,)] if Y.ndim == 2 else (Y*W[t]).sum(-1)/s0[:, None])[..., None]; return Y-((Y*(o*W)[t]).sum(-1)/(s2 if Y.ndim == 2 else s2[:, None]))[..., None]*o[t]
    Y0 = flat(L); mu = np.r_[np.log(600), np.log(1600), rest[2]-.15, rest[3]]; Q = sig**2/np.array(still)**2; R = sig**2/np.array(loose)**2; fix = []
    for x in WIDE: f = np.tile(rest[4:], (n, 1)); f[:, KC-4+1:KC-4+3] += np.log(x); fix.append(f)
    def cost(U, fixed): e = Y0-flat(model(np.c_[U, fixed], F)); e = np.abs(np.where(near, np.minimum(e, 0), e)); return (A*A*np.where(e < 6, e*e, 12*e-36)).sum()+(np.diff(U, axis=0)**2*Q).sum()+((U-mu)**2*R).sum()
    ramp = np.clip((np.linspace(0, 1, n)-.25)/.5, 0, 1); S = []
    for a in (1000, 1450, 2000):
        for b in (1100, 1450, 1900):
            for c, d in ((1, 1), (1, .75), (.95, .6), (.75, .6)):
                if b < np.exp(rest[2])*d*.95: U = np.c_[np.full(n, np.log(550)), np.log(a)+(np.log(b/a))*ramp, rest[2]+np.log(c)+np.log(d/c)*ramp, np.full(n, rest[3])]; [S.append((cost(V, f), len(S), V, f)) for f in fix for x in FOURTH if np.exp(rest[3])*x > 1.12*np.exp(U[:, 2].max()) or x == 1 for y in (0, .5) for V in [np.c_[U[:, 0]+y*(1-ramp), U[:, 1:3], U[:, 3]+np.log(x)]] if y == 0 or a > 1000]
    best = None
    for c0, _, U, fixed in sorted(S, key=lambda s: s[:2])[:6]:
        lam = .1
        for _ in range(14):
            Y, J = model(np.c_[U, fixed], F, True); J = J[:, :K]; e = Y0-flat(Y); e = np.where(near, np.minimum(e, 0), e); w = A*np.minimum(1, 6/np.maximum(np.abs(e), 1e-9))**.5*((e != 0) | ~near); J = flat(J)*w[:, None]; H = J@J.transpose(0, 2, 1); g = np.einsum("ikm,im->ik", J, e*w)-(U-mu)*R; d = np.diff(U, axis=0)*Q; dg = np.arange(K); H[:, dg, dg] += R; H[:-1, dg, dg] += Q; H[1:, dg, dg] += Q; g[:-1] += d; g[1:] -= d
            ab = np.zeros((K+1, n*K))                          # lower bands: inside a frame up to K-1 beside the diagonal, to the next frame K
            for i in range(K):
                for j in range(i+1): ab[i-j, j::K] = H[:, i, j]
            ab[K, :(n-1)*K] = -np.tile(Q, n-1); up = False
            for _ in range(4):
                z = ab.copy(); z[0] *= 1+lam; x = solveh_banded(z, g.ravel(), lower=True).reshape(n, K); V = U+np.clip(x, -.3, .3); c1 = cost(V, fixed)
                if c1 < c0: up = c0-c1 > 1e-3*c0; U, c0, lam = V, c1, lam/5; break
                lam = lam*8
            if not up: break
        if best is None or c0 < best[0]: best = (c0, U)
    return np.exp(np.sort(best[1], 1)[:, :3]), best[0]/n
def partials(r, a, b):
    P = r["P"][a:b].astype(float); f0 = r["f0"][a:b].astype(float); h = np.arange(1, P.shape[1]+1); F = f0[:, None]*h; u = (F > 100) & (F < HI_) & np.isfinite(P); m = max(4, int(u.sum(1).max())); Z = r["noise"][a:b]; clear = np.ones_like(F)
    for k, (lo, hi) in enumerate(((0, 1000), (1000, 2000), (2000, 4000), (4000, 7000))): clear[(F >= lo) & (F < hi) & (Z[:, k] < 5)[:, None]] = .3
    A = clear*np.where(h == 1, .35, 1)*u; return F[:, :m], np.where(u, P, -100)[:, :m], A[:, :m], f0
STEPS = np.geomspace(300, 5000, 50)
def spread(F, L, A):
    """the outline of some frames in 50 steps from 300 to 5000 Hz, dB: strongest partials within a sixth of an octave, smoothed"""
    u = A > 0; x, y = np.log2(F[u]), 10**(L[u]/10); K = np.exp(-.5*((np.log2(STEPS)[:, None]-x)/.09)**2); return db((K*y).sum(1)/(K.sum(1)+1e-9))
def usual(r, V, more=()):
    """upper resonances, widths and tilt of a recording from its plain vowels, as courses.py would start from"""
    K = []
    for a, b in V:
        for i in range(a, b-7, 12): P = r["P"][i:i+8].astype(float); f = r["f0"][i:i+8].astype(float); P = np.where(np.isfinite(P), P, -100); np.isfinite(f).all() and K.append((f, P, np.full(P.shape, -200.)))
    if len(K) < 3: return None
    S = []
    for a, b in V+more:
        for i in range(a, b-3, 4): F, L, A, _ = partials(r, i, i+4); np.isfinite(F).all() and (A > 0).any(1).all() and S.append(spread(F, L, A))
    S = np.array(S); floor = np.percentile(S-db((10**(S[:, STEPS < 1000]/10)).mean(1))[:, None], 10, axis=0)
    K = [K[i] for i in np.linspace(0, len(K)-1, min(60, len(K))).astype(int)]; c, w, _, tilt, _, hole = fit(K, 14); s = np.log(np.median(c[:, 3])/np.exp(PATTERN[3])); num, den = np.zeros(len(GRID)), np.full(len(GRID), 1e-3)
    for (f, P, _), ck, wk, tk, hk in zip(K, c, w, tilt, hole):          # what the recording (or an engine) adds everywhere, whatever is sung: the mean of what the fit leaves over
        F = f.mean()*np.arange(1, P.shape[1]+1); u = (F > 100) & (F < HI_); F = F[u]; e = db((10**(P/10)).mean(0))[u]-model(np.r_[np.log(ck), PATTERN[5]+s, np.log(hk), np.log(wk), B0[5:], tk][None], F[None])[0]; e -= np.median(e); G_ = np.exp(-.5*((np.log2(F)[:, None]-GRID)/.05)**2); num += (np.clip(e, -20, 20)[:, None]*G_).sum(0); den += G_.sum(0)
    return np.r_[0, 0, PATTERN[2]+s, np.log(np.median(c[:, 3])), np.log(np.median(c[:, 4])), PATTERN[5]+s, np.log(np.median(hole)), np.log(np.median(w, 0)), B0[5:], np.median(tilt)], CURVE*num/den, floor
def tokens(S):
    """S: [(word or None in a pause, sound, from, to, syllable's end)] -> [(kind, from, to, what comes after)]"""
    out = []
    for i, (w, p, a, b, last) in enumerate(S):
        if w is None or p not in VOWELS: continue
        nx = S[i+1] if i+1 < len(S) else None; two = S[i+2] if i+2 < len(S) else None; near = lambda s, t: s is not None and s[0] is not None and s[2]-t < .07
        what = lambda s, t: "end" if not near(s, t) else "vowel" if s[1] in VOWELS else "consonant"
        if p == "ER": out.append(("ER", a, b, what(nx, b)))
        elif near(nx, b) and not last and nx[1] in ("R", "L") and nx[0] == w:
            k = INTO.get(p) if nx[1] == "R" else "front L" if p in FRONT else "back L" if p in BACK else None
            if k: out.append((k, a, nx[3], what(two, nx[3])))
        elif p in PLAIN and not (near(nx, b) and nx[1] in NOT) and b-a >= .1: out.append((p, a, b, what(nx, b)))
    return out
def read_one(a):
    """one recording -> its tokens with everything that is measured"""
    r, S = a; n = len(r["f0"]); T = tokens(S); fr = lambda t: int(round(t*FQ)); rest = usual(r, [(fr(a), min(n, fr(b))) for w, k, a, b, _ in S if w is not None and k in VOWELS and k != "ER" and b-a > .1], [(fr(a), min(n, fr(b))) for w, k, a, b, _ in S if w is not None and k in ("ER", "R", "L")]); out = []; many = {}
    if rest is None: return out
    for k, a, b, after in T:
        many[k] = many.get(k, 0)+1
        if k in PLAIN and many[k] > 14: continue
        i, j = max(0, fr(a)), min(n, fr(b)); ok = np.isfinite(r["f0"][i:j]) & np.isfinite(r["P"][i:j, 0]); E = r["E"][i:j]
        if ok.sum() < 6: continue
        ok &= E > E[ok].max()-25; q = max(runs(ok), key=lambda z: z[1]-z[0]); i, j = i+q[0], i+q[1]
        if j-i < 6 or (j-i)/FQ < .6*(b-a) and (j-i)/FQ < (b-a)-.15: continue
        F, L, A, f0 = partials(r, i, j); X, err = course(F, L, A, rest); lv = [db((10**(L/10)*((F >= lo) & (F < hi))).sum(1)) for lo, hi in BANDS]; al = db((10**(L/10)*(A > 0)).sum(1))
        out.append(dict(usual=float(np.exp(rest[0][2])), kind=k, after=after, i=i, j=j, d=(j-i)/FQ, key=69+12*np.log2(np.median(f0)/440), R=X, err=err, S=np.stack([spread(F[m:n_], L[m:n_], A[m:n_]) for m, n_ in zip(np.linspace(0, j-i, 11).astype(int)[:-1], np.maximum(np.linspace(0, j-i, 11).astype(int)[1:], np.linspace(0, j-i, 11).astype(int)[:-1]+1))]), E=r["E"][i:j].astype(float), B=np.stack(lv+[al], 1)))
    return out
def five(x, at=AT): n = len(x); c = np.interp(np.array(at)/100*(n-1), np.arange(n), x); return c
def move(r, up=None):
    """(way in log Hz, + is up; ms from the start to 10%, ms from 10 to 90%, ms after) of the largest change between the first half and the last"""
    x = np.log(r); n = len(x); h = max(2, n//2); a, b = np.median(x[:max(2, n//5)]), np.median(x[-max(2, n//5):]); s = 1 if (b > a if up is None else up) else -1; y = x*s; lo, hi = np.percentile(y[:h], 15), np.percentile(y[h:], 85); way = hi-lo
    if way < .02: return s*way, None, None, None
    t9 = next((i for i in range(n) if y[i] >= lo+.9*way and i >= n//5), n-1); t1 = next((i for i in range(t9, -1, -1) if y[i] <= lo+.1*way), 0); f = 1000/FQ; return s*way, t1*f, (t9-t1)*f, (n-1-t9)*f
UP = {"R3": lambda k: False if k.endswith("R") else None, "R2": lambda k: {"EH R": False, "IH R": False, "AO R": True, "UH R": True, "front L": False}.get(k)}
def numbers(z, R=None):
    """{name: number} of one token"""
    R = z["R"] if R is None else R; o = {}; D = 1000*z["d"]
    for q in range(3): o.update({f"R{q+1} {p}": v for p, v in zip(AT, five(R[:, q]))})
    m = max(2, int(.6*len(z["E"]))); o.update({f"loud {p}": v for p, v in zip(AT, five(z["E"])-z["E"][:m].max())})
    for q, n in enumerate(("low", "mid", "high")): o.update({f"{n} {p}": v for p, v in zip(AT, five(z["B"][:, q])-z["B"][:m, 3].max())})
    for q, n in ((2, "R3"), (1, "R2")):
        w, a, b, c = move(R[:, q], UP[n](z["kind"])); o[n+" way"] = 100*w; o[f"share {n} moves"] = 100.*(abs(w) >= .15 and b is not None and (q == 1 or w < 0))
        if " " not in z["kind"]: continue
        if abs(w) >= .15 and b is not None and z["d"] >= .1 and (q == 1 or w < 0): o.update({n+" begins": a, n+" takes": b, n+" stays": c, n+" begins %": 100*a/D, n+" takes %": 100*b/D, n+" stays %": 100*c/D, n+" ends %": 100*(a+b)/D})
    m = len(R); o["share R3 low"] = 100.*(np.median(R[int(.6*m):max(int(.6*m)+1, int(.95*m)), 2]) < .78*z["usual"]); o["length"] = D; o["key"] = z["key"]; return o
def grown(L):
    """how much of every ms that a token is longer goes to the time before the movement, the movement, the time after: slopes within one singer"""
    o = {}
    for n in ("R3", "R2"):
        X = [(z["length"], z[n+" begins"], z[n+" takes"], z[n+" stays"]) for z in L if n+" begins" in z]
        if len(X) < 6: continue
        X = np.array(X); d = X[:, 0]-X[:, 0].mean()
        if X[:, 0].std() < 80: continue
        s = d@(X[:, 1:]-X[:, 1:].mean(0))/(d@d); o.update({f"{n} grows, before": 100*s[0], f"{n} grows, movement": 100*s[1], f"{n} grows, after": 100*s[2]})
    return o
def cells(T, least=1):
    """T: [(sex, singer, token)] -> {sex: {kind: {size: {name: [one number a singer]}}}, n}"""
    G = {}
    for sex, who, z in T:
        o = z["o"] if "o" in z else numbers(z)
        for s, (lo, hi) in SIZES.items():
            if lo <= z["d"] < hi: G.setdefault((sex, z["kind"], s), {}).setdefault(who, []).append(o)
        if z["kind"].endswith("R"): G.setdefault((sex, z["kind"], "before a "+z["after"] if z["after"] != "end" else "at the end"), {}).setdefault(who, []).append(o)
        if z["kind"].endswith(" R") and o["share R3 moves"]: [G.setdefault((sex, k, s), {}).setdefault(who, []).append(o) for k in (z["kind"], "every vowel + R") for s in ["R3 falls"]+[f"R3 falls, {s}" for s, (lo, hi) in SIZES.items() if s != "all" and lo <= z["d"] < hi and k[0] == "e"]]
        if z["kind"].endswith(" R"): G.setdefault((sex, "every vowel + R", "all"), {}).setdefault(who, []).append(o); [G.setdefault((sex, "every vowel + R", s), {}).setdefault(who, []).append(o) for s, (lo, hi) in SIZES.items() if s != "all" and lo <= z["d"] < hi]
        if z["key"] < (62 if sex == "women" else 52): G.setdefault((sex, z["kind"], "low notes"), {}).setdefault(who, []).append(o)
    for sex, k in [(a, b) for a, b, s in list(G) if s == "all" and b in ("EH R", "IH R", "AO R", "AA R")]:          # the same singer's vowel without an R, its middle, taken away
        V, own = G[sex, k, "all"], G.get((sex, k[:2], "all"), {}); W = {who: [{f"R{q} {p}": np.median([o[f"R{q} {p}"] for o in L])-np.median([o[f"R{q} 50"] for o in own[who]]) for q in (1, 2, 3) for p in AT}] for who, L in V.items() if who in own}
        if W: G[sex, f"{k} minus {k[:2]}", "all"] = W
    out = {}
    for (sex, k, s), W in G.items():
        C = {}
        for who, L in W.items():
            for q in {q for o in L for q in o}: v = [o[q] for o in L if q in o]; C.setdefault(q, []).append(float((np.mean if q.startswith("share") else np.median)(v)))
            if k == "every vowel + R" and s == "all": [C.setdefault(q, []).append(v) for q, v in grown(L).items()]
        out.setdefault(sex, {}).setdefault(k, {})[s] = dict(singers=len(W), tokens=sum(map(len, W.values())), v=C)
    return out
def people():
    J = {r["name"].split("__")[1]: (w, g, r) for g, w, _, r in pickle.load(open(EAR/"courses.pkl", "rb")) if g in ("pop", "pop men") and w.startswith("n20em/")}; from same_words import syllables, good; job_, who = [], []; HERE_R.mkdir(exist_ok=True)
    for p in sorted((WORK/"same-words/people").glob("*.json")):
        L = json.loads(p.read_text())
        if "lines" not in L or p.stem not in J: continue
        w, g, r = J[p.stem]; S = []; base = 0
        for l in L["lines"]:
            if not good(l): continue
            ends = set(); at = 0; q = 0; seg = []
            for ph in l["ph"]: ends |= {at+j-1 for *_, j in syllables(ph)}; at += len(ph)
            for ww, s, a, b in l["seg"]:
                if ww < 0: seg.append((None, s, a, b, True)) if b-a >= .07 else None; continue
                seg.append((base+ww, s, a, b, q in ends)); q += 1
            S += seg+[(None, "", seg[-1][3], seg[-1][3]+1, True)]; base += len(l["ph"])
        job_.append(({k: r[k] for k in ("P", "f0", "noise", "E")}, S)); who.append(("women" if g == "pop" else "men", w))
    with cf.ProcessPoolExecutor(PROCS) as ex: R = list(ex.map(read_one, job_))
    T = [(*w, z) for w, r in zip(who, R) for z in r]; pickle.dump(T, open(HERE_R/"people.pkl", "wb")); print(len(T), "tokens")
def ours_one(p):
    """one of ours: (tokens, tokens with the true resonances where tracks are there)"""
    p = pathlib.Path(p); J = json.loads(p.with_suffix(".json").read_text()); r = job(str(p)+("#room" if os.environ.get("ROOM") else ""), False)
    if r is None: return []
    S = []; w = 0; was = None
    for t0, t1, vow, _, _, ph in J["sounds"]:
        if S and t0-S[-1][3] > .07: S.append((None, "", S[-1][3], t0, True))
        if vow:
            q = ph.split(); v = next((i for i, x in enumerate(q) if x in VOWELS), None); name = q[v] if v is not None else ph or "?"
            if S and S[-1][1] == name and S[-1][0] is not None and t0-S[-1][3] < .02 and v == 0: S[-1] = (*S[-1][:3], t1, v == len(q)-1); continue
            w += 1; S.append((w, name, t0, t1, v is None or v == len(q)-1)); was = len(q)-1-v if v is not None else 0
        elif was: was -= 1; S.append((w, ph, t0, t1, was == 0))
        else: S.append((w+1, ph, t0, t1, False))
    T = read_one((r, S)); t = p.with_name(p.stem+".tracks.json")
    if t.exists():
        tr = np.array(json.loads(t.read_text()), float)
        for z in T: q = np.minimum(np.rint(np.arange(z["i"], z["j"])/FQ*200).astype(int), tr.shape[1]-1); z["true"] = np.maximum(tr[1:4, q].T, 1)
    return T
def ours_all(folders):
    F = [p for f in folders for p in sorted(pathlib.Path(f).glob("*.wav"))]
    with cf.ProcessPoolExecutor(PROCS) as ex: R = list(ex.map(ours_one, map(str, F)))
    return [("men" if p.stem.startswith("man") else "women", str(p), z) for p, r in zip(F, R) for z in r]
q3 = lambda v, d=0: f"{np.median(v):.{d}f} [{np.percentile(v, 25):.{d}f}, {np.percentile(v, 75):.{d}f}]" if len(v) >= 5 else f"too few ({len(v)})"
LINES = [("R1 Hz", "R1", 0), ("R2 Hz", "R2", 0), ("R3 Hz", "R3", 0), ("loudness dB", "loud", 0), ("300-1000 Hz", "low", 0), ("1200-2400 Hz", "mid", 0), ("2400-4000 Hz", "high", 0)]
TIMES = ["length", "key", "share R2 moves", "share R3 moves", "share R3 low"]+[f"{n} {w}" for n in ("R2", "R3") for w in ("begins", "takes", "stays", "begins %", "takes %", "ends %", "grows, before", "grows, movement", "grows, after")]
def pool():
    T = pickle.load(open(HERE_R/"people.pkl", "rb")); C = cells(T); out = dict(what="into_r.py pool: students singing English pop (N20EMv2). [median, lower, upper quartile over singers, singers], one vote each; what fewer than 5 singers have is left out. AT % of vowel + R together. Levels: dB against the loudest moment of the vowel. begins, takes, stays: ms before, during (10 to 90% of the way) and after the movement, only where it goes over 15%; share: % of the tokens; grows: % of every ms that a longer token has more", at=AT, people={})
    for sex, K in C.items():
        for k, S in K.items():
            for s, c in S.items():
                if c["singers"] < 5: out["people"].setdefault(sex, {}).setdefault(k, {})[s] = dict(singers=c["singers"]); continue
                out["people"].setdefault(sex, {}).setdefault(k, {})[s] = dict(singers=c["singers"], tokens=c["tokens"], **{q: [round(float(x), 1 if q == "key" else 0) for x in np.percentile(v, [50, 25, 75])]+[len(v)] for q, v in sorted(c["v"].items()) if len(v) >= 5})
    [out.update({n: json.loads((HERE_R/f).read_text())}) for n, f in (("error of the method, on our own voices", "check.json"), ("the same in a made-up room with noise", "check-room.json")) if (HERE_R/f).exists()]; J = lambda x, d: json.dumps(x) if d == 0 or not isinstance(x, dict) else "{\n"+",\n".join(f"{json.dumps(a)}: {J(b, d-1)}" for a, b in x.items())+"\n}"; OUT.write_text(J(out, 4)+"\n"); print(OUT, OUT.stat().st_size)
    for sex in ("women", "men"):
        for k in [*KINDS, "every vowel + R", *(x for x in C[sex] if "minus" in x)]:
            for s, c in sorted(C[sex].get(k, {}).items()): print(f"{sex} {k}, {s}: {c['singers']} singers, {c['tokens']} tokens"); c["singers"] >= 5 and show(out["people"][sex][k][s])
f3 = lambda a: "too few" if not a else f"{a[0]:.0f} [{a[1]:.0f}, {a[2]:.0f}]"
def show(c):
    for t, q, _ in LINES: any(f"{q} {p}" in c for p in AT) and print(f"   {t:13s}"+"  ".join(f3(c.get(f"{q} {p}")) for p in AT))
    t = [f"{q} {f3(c[q])}"+(f" n{c[q][3]}" if c[q][3] < c["singers"] else "") for q in TIMES if q in c]; t and print("   "+"; ".join(t))
def beside(folders):
    """ours, read in the same way, beside people from the pooled file. true: what the engine used, where TRACKS=1 wrote it"""
    P = json.loads(OUT.read_text())["people"]; T = ours_all(folders); T or print("nothing to read in", *folders, "(no English words?)"); A = cells(T); B = cells([(s, w, {**z, "o": numbers(z, z["true"])}) for s, w, z in T if "true" in z]); m = lambda c, q: f"{np.median(c['v'][q]):.0f}" if c and q in c["v"] else "-"
    for sex in A:
        for k in [*KINDS, "every vowel + R"]:
            for s in ("all", "short", "middle", "long"):
                a, b, p = A[sex].get(k, {}).get(s), B.get(sex, {}).get(k, {}).get(s), P.get(sex, {}).get(k, {}).get(s, {})
                if not a: continue
                print(f"{sex} {k}, {s}: ours {a['tokens']} tokens of {a['singers']} songs; people {p.get('singers', 0)} singers, {p.get('tokens', 'too few')} tokens")
                for t, q, _ in LINES: print(f"   {t:13s}ours "+" ".join(f"{m(a, f'{q} {x}'):>5s}" for x in AT)+("   true "+" ".join(f"{m(b, f'{q} {x}'):>5s}" for x in AT) if b and q[0] == "R" else "")+"   people "+"  ".join(f3(p.get(f"{q} {x}")) for x in AT))
                for q in TIMES:
                    if q in a["v"]: print(f"   {q:22s} ours {m(a, q):>5s}"+(f"   true {m(b, q):>5s}" if b else "")+f"   people {f3(p.get(q))}")
def check(folders):
    """what is read against what the engine used"""
    T = [t for t in ours_all(folders) if "true" in t[2] and (t[2]["true"] > 50).all()]; print(len(T), "tokens of ours, error of what is read, one vote each token: middle (half within)"); h = lambda v, d=0: f"{np.median(v):+.{d}f} ({np.median(np.abs(np.array(v)-np.median(v))):.{d}f})" if len(v) >= 5 else f"- ({len(v)})"; X = {}
    for sex in ("women", "men"):
        lows = (0, 62, 67, 99) if sex == "women" else (0, 52, 57, 99)
        for name, pick in [("vowel + R", lambda z: z["kind"].endswith(" R")), *[(k, lambda z, k=k: z["kind"] == k) for k in ("EH R", "IH R", "AO R", "AA R", "ER")], ("plain vowels", lambda z: z["kind"] in PLAIN), *[(f"vowel + R, notes {a} to {b}", lambda z, a=a, b=b: z["kind"].endswith(" R") and a <= z["key"] < b) for a, b in zip(lows, lows[1:])]]:
            Z = [z for s, _, z in T if s == sex and pick(z)]
            if len(Z) < 5: print(f"{sex:6s}{name}: {len(Z)} tokens"); continue
            print(f"{sex:6s}{name}: {len(Z)} tokens, Hz off at 10 30 50 70 90%"); a = [(numbers(z), numbers(z, z["true"])) for z in Z]; o = {"tokens": len(Z)}
            for q in ("R1", "R2", "R3"): print("      ", q, "  ".join(h([x[f"{q} {p}"]-y[f"{q} {p}"] for x, y in a]) for p in AT)); o[q] = [[round(float(np.median(e))), round(float(np.median(np.abs(e-np.median(e)))))] for p in AT for e in [np.array([x[f"{q} {p}"]-y[f"{q} {p}"] for x, y in a])]]
            if "R" in name:
                for q in ("R3", "R2"):
                    c = [(x, y) for x, y in a if q+" begins" in y]; both = [(x, y) for x, y in c if q+" begins" in x]
                    if len(both) >= 5: o[q+" movement"] = {k: [round(float(np.median(e))), round(float(np.median(np.abs(e-np.median(e)))))] for k in ("way", "begins", "takes", "stays") for e in [np.array([x[f"{q} {k}"]-y[f"{q} {k}"] for x, y in both])]}; print(f"       {q}: moves over 15% in {len(c)}, read as such {len(both)}; way % {h([x[q+' way']-y[q+' way'] for x, y in both])}, begins ms {h([x[q+' begins']-y[q+' begins'] for x, y in both])}, takes ms {h([x[q+' takes']-y[q+' takes'] for x, y in both])} of {np.median([y[q+' takes'] for _, y in both]):.0f}, stays {h([x[q+' stays']-y[q+' stays'] for x, y in both])}; alike r = {np.corrcoef([x[q+' takes'] for x, _ in both], [y[q+' takes'] for _, y in both])[0, 1]:.2f}; said to move but does not {sum(q+' begins' in x and q+' begins' not in y for x, y in a)}")
            X.setdefault(sex, {})[name] = o
    return X
if __name__ == "__main__":
    import time; t0 = time.time(); w = sys.argv[1] if len(sys.argv) > 1 else ""
    if w == "people": people()
    elif w == "pool": pool()
    elif w == "ours": beside(sys.argv[2:])
    elif w == "check": X = check(sys.argv[2:]); HERE_R.exists() and (HERE_R/("check-room.json" if os.environ.get("ROOM") else "check.json")).write_text(json.dumps(X))
    print(round(time.time()-t0), "s")
