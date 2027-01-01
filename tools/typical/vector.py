"""python3 -I tools/typical/vector.py: some thirty traits for every singer, one number each, brought to D4: the recordings into work/women-men/vectors.pkl (ignored by git), and out of them, pooled, docs/research/usual.json: what is usual among women and among men, how the traits go together, and how far from the middle real singers lie. Prints the tests of it. usual.py measures ours against that file."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from source import *; from traits import note as heard; import hisses
USUAL = ROOT/"docs/research/usual.json"; D4 = 62; CLASS = dict(IY="i", i="i", EH="e", e="e", AA="a", a="a", OW="o", o="o", UW="u", u="u"); X8 = np.log2(np.arange(1, 9))
# name -> (what is read from one note, digits). Resonances as logarithms, so that a spread is a share
FOLDS = {"folds 1-2, dB": lambda n: -n["S"][1], "folds 1-3, dB": lambda n: -n["S"][2], "folds 1-4, dB": lambda n: -n["S"][3], "folds 1-8, dB": lambda n: -n["S"][7], "R3, log": lambda n: np.log(n["R"][2]), "R4, log": lambda n: np.log(n["R"][3]), "R5, log": lambda n: np.log(n["R"][4])}
SOUND = {"1st partial of all, dB": "partial 1 of all", "1-2 kHz of all, dB": "1-2 kHz of all", "2-3 kHz of all, dB": "2-3 kHz of all", "3-4.5 kHz of all, dB": "3-4.5 kHz of all", "4.5-7 kHz of all, dB": "4.5-7 kHz of all", "7-10 kHz of all, dB": "7-10 kHz of all", "voice over noise 0-1 kHz, dB": "voice over noise 0-1 kHz", "voice over noise 1-2 kHz, dB": "voice over noise 1-2 kHz", "voice over noise 2-4 kHz, dB": "voice over noise 2-4 kHz", "voice over noise 4-7.5 kHz, dB": "voice over noise 4-7.5 kHz", "partials 2-4 wander, dB": "partials 2-4 wander", "partials 5-10 wander, dB": "partials 5-10 wander", "neighbours in step": "neighbours in step", "jitter, %": "jitter", "shimmer, dB": "shimmer"}
MOVE = {"vibrato, log cents": "vibrato depth", "vibrato, share of notes": "vibrato share", "vibrato, per second": "vibrato rate", "begins inside a phrase, cents": "begins, cents (inside)", "brighter when louder, dB per dB": "brighter when louder, inside a note"}
WHOLE = ["louder upwards, dB per octave", "loudness, spread of notes, dB", "folds 1-2 upwards, dB per octave", "folds 1-4 upwards, dB per octave", "R1 against the women's vowels, log", "R2 against the women's vowels, log", "S begins at, log Hz", "S middle, log Hz", "S against vowels, dB"]
TRAITS = [*FOLDS, *SOUND, *MOVE, *WHOLE]
# what does not count towards the distance, and why
ASIDE = {"voice over noise 0-1 kHz, dB": "room and microphone", "voice over noise 1-2 kHz, dB": "room and microphone as much as breath", "voice over noise 2-4 kHz, dB": "room and microphone as much as breath", "voice over noise 4-7.5 kHz, dB": "room and microphone as much as breath", "jitter, %": "differs by collection", "shimmer, dB": "differs by collection", "partials 2-4 wander, dB": "room: echoes make partials wander", "vibrato, share of notes": "two halves of one singer do not agree", "vibrato, per second": "too few singers"}
def raw(takes, long, top=10300, moves=lambda t: True, most=150):
    """takes: [(arrays of same.notes_of, hisses, {note: vowel}, name)] -> {trait: [(note, value)]} and what only the whole singer has"""
    V = {t: [] for t in [*FOLDS, *SOUND, *MOVE]}; N = []; H = []; lev = []
    for t, (z, h, vow, name) in enumerate(takes):
        H += [d for d in h or [] if d["s"] == hisses.ANY]
        for k in range(int(z["n"])):
            f, i = z[f"f{k}"], z[f"i{k}"]; key_ = 69+float(i[4])/100
            if len(f) < 4 or not 100 < np.median(f) < 750: continue
            d = heard(f, z[f"P{k}"], z[f"N{k}"], z[f"c{k}"], z[f"e{k}"], z[f"h{k}"], i, None, top); m = moves(name)
            for a, b in SOUND.items(): V[a].append((key_, d.get(b, np.nan), t))
            if m: lev.append((key_, float(i[5]), t)); [V[a].append((key_, d.get(b, np.nan), t)) for a, b in MOVE.items()]
            N.append((f, z[f"P{k}"], z[f"N{k}"], key_, None, {"louder": float(np.clip(i[5], -12, 8))/10}, dict(t=t, vowel=(vow or {}).get(str(k)))))
    if len(N) < 12: return None
    if len(N) > most: N = [N[i] for i in np.random.default_rng(3).choice(len(N), most, replace=False)]
    _, S = singer(("", N, long)); [V[a].append((n["note"], f(n), n["tag"]["t"])) for n in S for a, f in FOLDS.items()]; vowels = [(n["tag"]["vowel"], n["note"], np.log(n["R"][0]), np.log(n["R"][1])) for n in S if n["tag"]["vowel"] and n["note"] < 68]
    return dict(notes=V, vowels=vowels, lev=lev, hiss=[(d["edge"], d["middle"], d["loud"]) for d in H] if top > 8000 else [])
def slope_of(a):
    a = np.array([(k, v) for k, v, *_ in a if np.isfinite(v)]).reshape(-1, 2); return float(np.polyfit((a[:, 0]-D4)/12, a[:, 1], 1)[0]) if len(a) >= 14 and a[:, 0].std() > 2 else np.nan
def traits_of(r, U, half=None):
    """one number a trait. U: {"per octave": {trait: how it changes with the note}, "vowels": {vowel: [log R1, log R2]} of the women}. half: only every other recording, or half of the notes of the only one"""
    pick = (lambda a: a) if half is None else (lambda a: [x for q, x in enumerate(a) if (x[2] % 2 if len({y[2] for y in a}) > 3 else int(q >= len(a)/2)) == half]); o = {}
    for t, a in r["notes"].items():
        a = [(x[0], np.log(max(x[1], 1)), x[2]) if "log cents" in t else x for x in a]; v = [x[1]-U["per octave"].get(t, 0)*(x[0]-D4)/12 for x in pick(a) if np.isfinite(x[1])]; o[t] = (float(np.mean(v)) if t.endswith("share of notes") else float(np.median(v))) if len(v) >= 6 else np.nan
    l = pick(r["lev"]); o[WHOLE[0]] = slope_of(l); o[WHOLE[1]] = float(np.subtract(*np.percentile([x[1] for x in l], [90, 10]))) if len(l) >= 12 else np.nan; o[WHOLE[2]] = slope_of(pick(r["notes"]["folds 1-2, dB"])); o[WHOLE[3]] = slope_of(pick(r["notes"]["folds 1-4, dB"])); C = {}
    w = r["vowels"] if half is None else r["vowels"][half::2]
    for v, k, a, b in w: C.setdefault(v, []).append((a, b))
    d = [np.median(x, 0)-U["vowels"][v] for v, x in C.items() if len(x) >= 2 and v in U["vowels"]]; o[WHOLE[4]], o[WHOLE[5]] = (np.mean(d, 0).tolist() if len(d) >= 2 else (np.nan, np.nan)); h = np.array(r["hiss"] if half is None else r["hiss"][half::2]).reshape(-1, 3); h = h[np.isfinite(h).all(1)]
    o[WHOLE[6]], o[WHOLE[7]], o[WHOLE[8]] = (float(np.log(np.median(h[:, 0]))), float(np.log(np.median(h[:, 1]))), float(np.median(h[:, 2]))) if len(h) >= 5 else (np.nan,)*3
    return o
# ---- distance
def centre(X):
    """middle and spread of each trait that a few odd singers cannot move"""
    m = np.nanmedian(X, 0); s = 1.4826*np.nanmedian(np.abs(X-m), 0); q = np.nanpercentile(X, [16, 84], 0); return m, np.maximum(np.maximum(s, (q[1]-q[0])/2), 1e-6)
def together(Z, lam):
    """correlations over the pairs that both exist, drawn towards none by lam, and made possible (no negative variance)"""
    Z = np.clip(Z, -3, 3); o = np.isfinite(Z); z = np.where(o, Z, 0); n = o.T.astype(float)@o; s = np.sqrt((z**2).T@o/np.maximum(n, 1)); C = (z.T@z/np.maximum(n, 1))/np.maximum(s*s.T, 1e-9); C = np.where(n >= 10, C, 0); C = (1-lam)*C+lam*np.eye(len(C)); w, v = np.linalg.eigh((C+C.T)/2); C = (v*np.maximum(w, .05))@v.T; d = np.sqrt(np.diag(C)); return C/d/d[:, None]
def far(x, m, s, C, use=None):
    """distance from the middle, with what goes together counted once; 1 is about an ordinary singer, whatever number of traits is known"""
    z = (np.asarray(x, float)-m)/s; o = np.isfinite(z)
    if use is not None: o &= use
    return float(np.sqrt(z[o]@np.linalg.solve(C[np.ix_(o, o)], z[o])/o.sum())) if o.sum() >= 6 else np.nan
def people():
    """the recordings: {(group, collection, singer): raw}"""
    P = {}; VS = {str(p): (t, v, p.parent.parent.name) for _, t, v, p in vocalset()}; words = json.loads((HERE/"vowels.json").read_text()); names = json.loads((HERE/"names.json").read_text()); L = json.loads((HERE/"lengths.json").read_text()); T = {}; low = {}
    for c, w, p in everybody():
        q = NOTES/f"{key(p)}.npz"
        if not q.exists() or c not in ("n20em", "vocadito", "lm-ssd", "covox", "vocalset", "musdb-cc"): continue
        if c == "covox" and "_cl_" in p.stem or c == "vocalset" and (str(p) not in VS or VS[str(p)][0] not in ("straight", "vibrato", "slow_forte", "slow_piano")): continue
        T.setdefault((c, w), []).append(p)
    for k, ps in T.items(): low[k] = np.percentile(np.concatenate([[69+float(z[f"i{q}"][4])/100 for q in range(int(z["n"]))] for z in (np.load(NOTES/f"{key(p)}.npz") for p in ps)]), 10)
    def who(c, w): return names.get(f"{c}/{w}") if c == "musdb-cc" else "women" if c in ("covox", "lm-ssd") or c == "vocalset" and w[0] == "f" else "men" if c == "vocalset" else "men" if low[c, w] < 50 else "women" if low[c, w] > 52 else None
    jobs = [((("studio "+g) if c == "musdb-cc" else g, c, w), ps, L.get(f"{c}/{w}", [1])[0], [VS.get(str(p)) for p in ps], [words.get(key(p), {}) for p in ps]) for (c, w), ps in T.items() if (g := who(c, w))]
    with cf.ProcessPoolExecutor(10) as ex: return {k: r for k, r in ex.map(person, jobs) if r}
def person(a):
    k, ps, long, vs, words = a; takes = []
    for p, v, w in zip(ps, vs, words): z = dict(np.load(NOTES/f"{key(p)}.npz")); song = v and v[2] == "excerpts"; takes.append((z, hisses.job(("", "", p)) if k[1] != "n20em" and (not v or song) else [], {str(i): v[1] for i in range(int(z["n"]))} if v and v[1] else w, "song" if not v or song else "scale"))
    return k, raw(takes, long, 7400 if k[1] == "n20em" else 10300, lambda n: n == "song")
def slopes(R):
    """how each trait changes when the same singer goes up an octave: pooled over singers, everybody's own middle taken off"""
    o = {}
    for t in [*FOLDS, *SOUND, *MOVE]:
        x, y = [], []
        for r in R: a = np.array([(k, np.log(max(v, 1)) if "log cents" in t else v) for k, v, *_ in r["notes"][t] if np.isfinite(v)]).reshape(-1, 2); a = a[:400] if len(a) > 400 else a; x += [((a[:, 0]-a[:, 0].mean())/12)/max(1, len(a))**.5] if len(a) > 5 else []; y += [(a[:, 1]-np.median(a[:, 1]))/max(1, len(a))**.5] if len(a) > 5 else []
        x, y = np.concatenate(x), np.concatenate(y); c = 2.5*np.std(y); w = np.abs(y) < c; o[t] = float((x[w]*y[w]).sum()/(x[w]**2).sum())
    return o
def vowel_centres(R):
    C = {}
    for r in R:
        c = {}; [c.setdefault(v, []).append((a, b)) for v, _, a, b in r["vowels"]]; [C.setdefault(v, []).append(np.median(x, 0)) for v, x in c.items() if len(x) >= 2]
    return {v: np.median(x, 0).tolist() for v, x in C.items() if len(x) >= 5}
def loglik(x, m, s, C, use):
    z = (x-m)/s; o = np.isfinite(z) & use; K = C[np.ix_(o, o)]; return float(-.5*(z[o]@np.linalg.solve(K, z[o])+np.linalg.slogdet(K)[1])-np.log(s[o]).sum()) if o.sum() >= 6 else np.nan
CORE = np.array([t not in ASIDE for t in TRAITS])
def both(W, Mn, lam):
    """one spread and one set of correlations for women and men together, each taken from the middle of their own: then only what tells them apart decides which side somebody is on, not how odd they are"""
    a, b = centre(W), centre(Mn); s = np.sqrt((a[1]**2+b[1]**2)/2); return a[0], b[0], s, together(np.concatenate([(W-a[0])/s, (Mn-b[0])/s]), lam)
def side(x, mw, mm, s, C):
    """over 0: nearer to the women, under 0: nearer to the men; 1 is about a third of the way from the border to the middle"""
    o = np.isfinite(x) & CORE; w = np.linalg.solve(C[np.ix_(o, o)], ((mw-mm)/s)[o]); z = np.clip((x-(mw+mm)/2)/s, -3, 3)[o]; return float(w@z/np.sqrt(w@((mw-mm)/s)[o]))
def shrink(X):
    """how far to draw the correlations towards none: what predicts singers left out best (ten groups)"""
    g = np.random.default_rng(1).integers(0, 10, len(X)); best = []
    for lam in np.arange(.1, 1.01, .1):
        l = 0
        for q in range(10):
            m, s = centre(X[g != q]); C = together((X[g != q]-m)/s, lam); l += sum(loglik(np.where(np.abs(x-m) < 4*s, x, np.nan), m, s, C, CORE) for x in X[g == q])
        best.append((l, round(float(lam), 1)))
    return max(best)[1]
def left_out(X, lam):
    d = []
    for i in range(len(X)): Y = np.delete(X, i, 0); m, s = centre(Y); d.append(far(X[i], m, s, together((Y-m)/s, lam), CORE))
    return np.array(d)
QS = [5, 10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 95, 97.5, 99]
if __name__ == "__main__":
    f = HERE/"vectors.pkl"
    if len(sys.argv) > 1 or not f.exists(): pickle.dump(people(), open(f, "wb"))
    R = pickle.load(open(f, "rb")); G = {g: {k: r for k, r in R.items() if k[0] == g} for g in ("women", "men", "studio men")}; V = vowel_centres(G["women"].values()); U = {g: {"per octave": slopes(G[g].values()), "vowels": V} for g in ("women", "men")}; heap = {"lm-ssd": "vocadito"}; pc = lambda v: f"{100*np.mean(v):.0f}%"
    X = {g: np.array([[traits_of(r, U[g if g == "women" else "men"])[t] for t in TRAITS] for r in G[g].values()]) for g in G}; col = {g: np.array([heap.get(k[1], k[1]) for k in G[g]]) for g in G}; out = {"what": "Traits of real singers, pooled: tools/typical/vector.py. Every number is a middle or a spread over at least five singers. How to use it: tools/typical/usual.py", "at": "D4", "template": [np.round(a, 4).tolist() for a in np.load(HERE/"everybody.npy")], "traits": TRAITS, "aside": ASIDE}; Z = {}
    H = [np.array([[traits_of(r, U["women"], h)[t] for t in TRAITS] for r in G["women"].values()]) for h in (0, 1)]; cs = ["n20em", "vocadito", "covox", "vocalset"]
    for h in H:
        for c in cs: h[col["women"] == c] -= np.nanmean(h[col["women"] == c], 0)
    for g in ("women", "men"):
        x = X[g]; m, s = centre(x); lam = shrink(x); C = together((x-m)/s, lam); d = left_out(x, lam); Z[g] = (m, s, C, d); T = []
        for j, t in enumerate(TRAITS):
            o = np.isfinite(x[:, j]); q = [x[(col[g] == c) & o, j] for c in cs]; e = [v for v in q if len(v) >= 5]; N, k = sum(map(len, e)), len(e); al = np.concatenate(e) if e else np.zeros(1); sb, sw = sum(len(v)*(v.mean()-al.mean())**2 for v in e), sum(((v-v.mean())**2).sum() for v in e); w2 = max(0, (sb-(k-1)*sw/(N-k))/(sb+sw+sw/(N-k))) if k > 1 else np.nan; b = np.isfinite(H[0][:, j]) & np.isfinite(H[1][:, j]); r = np.corrcoef(H[0][b, j], H[1][b, j])[0, 1] if g == "women" and b.sum() > 9 else np.nan
            T.append(dict(trait=t, n=int(o.sum()), centre=round(float(m[j]), 4), spread=round(float(s[j]), 4), per_octave=round(U[g]["per octave"].get(t, 0), 4), counts=bool(CORE[j]), between_collections=None if w2 != w2 else round(float(w2), 2), halves_agree=None if r != r else round(float(2*r/(1+r)), 2)))
        out[g] = dict(n=len(x), collections={{"n20em": "students, pop", "vocadito": "amateurs, pop", "covox": "trained, pop and lullaby", "vocalset": "classical singers, scales and songs"}[c]: int((col[g] == c).sum()) for c in cs if (col[g] == c).sum() >= 5}, shrinkage=lam, traits=T, correlation=np.round(C, 3).tolist(), distance={str(q): round(float(np.nanpercentile(d, q)), 3) for q in QS})
    lb = max(out["women"]["shrinkage"], out["men"]["shrinkage"]); mwb, mmb, sb, Cb = both(X["women"], X["men"], lb); out["between"] = dict(spread=np.round(sb, 4).tolist(), correlation=np.round(Cb, 3).tolist(), shrinkage=lb)
    out["vowels"] = {v: np.round(x, 4).tolist() for v, x in V.items()}; USUAL.write_text(json.dumps(out, separators=(",", ":")).replace('{"trait"', '\n{"trait"').replace('"women"', '\n"women"').replace('"men"', '\n"men"').replace('"correlation"', '\n"correlation"')+"\n")
    print("trait".ljust(36), " n   centre  spread | by collection: students, amateurs, trained pop, classical | share of the variance that is the collection | two halves of a singer agree | men")
    for j, t in enumerate(TRAITS): a, b = out["women"]["traits"][j], out["men"]["traits"][j]; x = X["women"][:, j]; print(f"{t:36s} {a['n']:3d} {a['centre']:8.2f} {a['spread']:6.2f} | "+" ".join(f"{np.nanmedian(v):8.2f}" if np.isfinite(v := x[col['women'] == c]).sum() >= 5 else "       -" for c in cs)+f" | {a['between_collections'] if a['between_collections'] is not None else '-':>5} | {a['halves_agree'] if a['halves_agree'] is not None else '-':>5} | {b['centre']:8.2f} [{b['n']}]{'' if a['counts'] else '   aside: '+ASIDE[t]}")
    mw, sw, Cw, dw = Z["women"]; mm, sm, Cm, dm = Z["men"]; q95, q90 = np.nanpercentile(dw, 95), np.nanpercentile(dw, 90); print(f"\nwomen: {len(dw)} singers, {CORE.sum()} traits count, correlations drawn {out['women']['shrinkage']} of the way to none; men {len(dm)}, {out['men']['shrinkage']}"); print("distance of real women, each left out:", out["women"]["distance"])
    print("a real woman beyond the 90% / 95% line (by construction 10 and 5):", pc(dw > q90), pc(dw > q95), "; by collection beyond 90%:", {c: pc(dw[col["women"] == c] > q90) for c in cs}); 
    for c in cs:                                    # is one collection usual to the others?
        a = X["women"][col["women"] != c]; m, s = centre(a); C = together((a-m)/s, out["women"]["shrinkage"]); l = left_out(a, out["women"]["shrinkage"]); d = np.array([far(x, m, s, C, CORE) for x in X["women"][col["women"] == c]]); print(f"   {c:9s} judged by the other collections alone: {pc(d > np.nanpercentile(l, 90))} beyond their 90% line, {pc(d > np.nanpercentile(l, 95))} beyond 95%, middle distance {np.nanmedian(d):.2f} against {np.nanmedian(l):.2f}")
    for g in ("men", "studio men"): d = np.array([far(x, mw, sw, Cw, CORE) for x in X[g]]); d = d[np.isfinite(d)]; print(f"{g} ({len(d)}): middle distance from the women {np.median(d):.2f}, {pc(d > q90)} beyond the 90% line, {pc(d > q95)} beyond 95%, a man further away than a woman in {pc((d[:, None] > dw[np.isfinite(dw)]).ravel())} of pairs")
    # nearer to women or to men: each singer left out
    for g in G: v = np.array([side(x, *both(np.delete(X["women"], i, 0) if g == "women" else X["women"], np.delete(X["men"], i, 0) if g == "men" else X["men"], lb)) for i, x in enumerate(X[g])]); print(f"{g}: nearer to the women than to the men in {pc(v > 0)} of {len(v)}, middle of the side {np.median(v):+.2f} [{np.percentile(v, 25):+.2f}, {np.percentile(v, 75):+.2f}]"); out.setdefault("side", {})[g] = np.round(np.percentile(v, [10, 25, 50, 75, 90]), 2).tolist()
    w = np.linalg.solve(Cb+np.diag(np.where(CORE, 0, 1e9)), (mwb-mmb)/sb)*(mwb-mmb)/sb; print("what tells women from men, share of it:", ", ".join(f"{TRAITS[j]} {100*w[j]/w.sum():.0f}%" for j in np.argsort(-w)[:10]))
    USUAL.write_text(USUAL.read_text().rstrip()[:-1]+',\n"side":'+json.dumps(out["side"])+"}\n")
