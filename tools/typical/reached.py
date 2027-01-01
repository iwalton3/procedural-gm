"""python3 -I tools/typical/reached.py train|cells|check|fit|pool: our settings for real singers. A network learns from people-table.mjs what the settings of many.mjs do to the partials (train). Every woman and every man then gets the settings whose sound comes closest to hers or his: partials 1 to 12 and four bands, by vowel and note, with the measured resonances and folds as a loose guide (fit). What a recording cannot tell is held: larynx 1, widths as the engine has them (WIDE=1.4 for a second run), noise out of it.
check: do settings that are known come back? pool: docs/research/settings-of-people.json, nothing about a single singer. Settings of singers stay in work/women-men/ (ignored by git)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vector import *; import torch, subprocess; torch.set_num_threads(8); DEV = "cuda" if torch.cuda.is_available() else "cpu"; NET = HERE/"net.pt"; TABLE = HERE/"table"; WIDE = float(os.environ.get("WIDE", 1)); HOW = float(os.environ.get("HOW", .05)); VOW = "ieaou"
RANGE = dict(size=(.75, 1.6, 1), larynx=(1, 1.000001, 1), even=(-.3, 1.7, 0), thick=(.7, 3, 1), step=(-9, 10, 0), fall=(1, 17, 0), later=(-3, 14, 0), rise=(-.7, .4, 0), wide1=(.75, 2, 1), wide2=(.75, 2, 1), veiled=(.0008, .005, 1), bright=(-1, 1.7, 0), air=(-18, 10, 0), calm=(-.3, 1.5, 0), jaw=(1.03, 1.6, 0)); KEYS = list(RANGE); LOWER = np.array([np.log(a) if r else a for a, b, r in RANGE.values()]); UPPER = np.array([np.log(b) if r else b for a, b, r in RANGE.values()]); RATIO = np.array([r for *_, r in RANGE.values()], bool); FREE = [k for k in KEYS if k not in ("larynx", "wide1", "wide2", "veiled")]; IX = [KEYS.index(k) for k in FREE]
unit = lambda t: (np.where(RATIO, np.log(np.maximum(t, 1e-9)), t)-LOWER)/(UPPER-LOWER); inner = lambda u: LOWER+u*(UPPER-LOWER)            # 0 to 1 within the range; and the settings themselves, those with a ratio as logarithms
class Net(torch.nn.Module):
    def __init__(s, w=384): super().__init__(); s.a = torch.nn.Linear(len(KEYS)+5+3, w); s.b = torch.nn.ModuleList([torch.nn.Sequential(torch.nn.Linear(w, w), torch.nn.GELU(), torch.nn.Linear(w, w)) for _ in range(3)]); s.c = torch.nn.Linear(w, 16); s.register_buffer("m", torch.zeros(16)); s.register_buffer("s", torch.ones(16))
    def forward(s, u, v, n):
        x = torch.nn.functional.gelu(s.a(torch.cat([u*2-1, v, n[..., None], (n[..., None]*3).sin(), (n[..., None]*3).cos()], -1)))
        for b in s.b: x = x+b(x)
        return s.c(x)*s.s+s.m
note_in = lambda n: (n-57.5)/16.5
def table():
    L_ = [json.loads(l) for f in sorted(TABLE.glob("*.jsonl")) for l in open(f)]; T = unit(np.array([x["t"] for x in L_])); T[:, KEYS.index("larynx")] = 0; return T, np.array([x["n"] for x in L_]), np.clip(np.array([x["y"] for x in L_], float).reshape(len(L_), 5, 8, 16), -75, 0)
def train(epochs=60):
    T, K, Y = table(); n = len(T)*19//20; torch.manual_seed(0); net = Net().to(DEV); t = lambda a: torch.tensor(a, dtype=torch.float32, device=DEV); T, K, Y = t(T), note_in(t(K)), t(Y); net.m[:] = Y[:n].mean((0, 1, 2)); net.s[:] = Y[:n].std((0, 1, 2)); E = torch.eye(5, device=DEV); B = 512; opt = torch.optim.AdamW(net.parameters(), 1e-3, weight_decay=1e-4); steps = epochs*(n//B*4); sch = torch.optim.lr_scheduler.OneCycleLR(opt, 2.5e-3, steps)
    for i in range(steps):
        q = torch.randint(0, n, (B*4,), device=DEV); v = torch.randint(0, 5, (B*4,), device=DEV); k = torch.randint(0, 8, (B*4,), device=DEV); e = (net(T[q], E[v], K[q, k])-Y[q, v, k])/8; loss = torch.nn.functional.smooth_l1_loss(e, torch.zeros_like(e), beta=.2); opt.zero_grad(); loss.backward(); opt.step(); sch.step()
    with torch.no_grad(): P = torch.stack([torch.stack([net(T[n:], E[[v]].expand(len(T)-n, 5), K[n:, k]) for k in range(8)], 1) for v in range(5)], 1); e = (P-Y[n:]).abs().flatten(0, 2)
    torch.save(net.state_dict(), NET); print(f"{n} voices learnt, {len(T)-n} never seen: misses by, dB (partials 1 to 12, four bands):", np.round(e.median(0).values.cpu().numpy(), 1).tolist(), "nine in ten within", np.round(e.quantile(.9, 0).cpu().numpy(), 1).tolist())
def load_net(): n = Net().to(DEV); n.load_state_dict(torch.load(NET, map_location=DEV)); n.eval(); [p.requires_grad_(False) for p in n.parameters()]; return n
# ---- what a singer does: cells of (vowel, note)
def spoken():
    f = HERE/"mouths.json"
    if not f.exists(): f.write_text(subprocess.run(["node", "--input-type=module", "-e", f"import {{ VOWELS }} from '{ROOT}/src/plan.js'; import {{ SUNG }} from '{ROOT}/src/styles.js'; console.log(JSON.stringify(['IY','EH','AA','o','UW'].map(k => [VOWELS[k][0], SUNG.woman.vowels[k][0]])))"], capture_output=True, text=True, check=True).stdout)
    return np.array(json.loads(f.read_text()), float)                # vowel x (speaking man, women who sing at size 1.3) x resonance
def classed(N, U, man=False):
    """which of the five vowels a note without a word is, by its resonances 1 and 2 against those of all women, moved as a whole for this singer"""
    C = np.array([U["vowels"][v] for v in VOW]); r = np.array([[np.log(n["R"][0]), np.log(n["R"][1])] for n in N]); off = np.array([-.17, -.13]) if man else np.zeros(2); base = off.copy(); w = np.array([1/.16, 1/.14])
    for _ in range(8): d = (((r[:, None]-C-off)*w)**2).sum(-1); a = d.argmin(1); ok = d.min(1) < 4; off = (base*4+((r-C[a])*ok[:, None]).sum(0))/(4+ok.sum())
    return [VOW[i] if m < 3 else None for i, m in zip(a, d.min(1))]
def cells(N, load, labels):
    """[(vowel, note, 16 levels, how sure of each, 16 times whether the level is only noise and so an upper limit)] of the notes N of one singer"""
    G_ = {}
    for n, v in zip(N, labels):
        if not v or n["tag"].get("how") in ("belt", "breathy"): continue
        z = load(n["tag"]["take"]); k = n["tag"]["k"]; f = z[f"f{k}"]; p = (10**(z[f"P{k}"].astype(float)/10)).mean(0); q = (10**(z[f"N{k}"].astype(float)/10)).mean(0); f0 = float(np.median(f)); h = np.arange(1, len(p)+1)*f0; tot = p[h < 10000].sum(); band = lambda a: [a[(h >= lo) & (h < hi)].sum() for lo, hi in ((1000, 2000), (2000, 3000), (3000, 4500), (4500, 7000))]; L_ = db(np.r_[p[:12], band(p)]/tot); s = db(np.r_[p[:12], band(p)]/(np.r_[q[:12], band(q)]*.4+1e-20))
        G_.setdefault((v, round(n["note"]/1.5)), []).append((n["note"], L_, s < 5))
    out = []
    for (v, _), a in G_.items(): Y = np.array([x[1] for x in a]); out.append((VOW.index(v), float(np.mean([x[0] for x in a])), np.clip(np.median(Y, 0), -75, 0), np.sqrt(((np.std(Y, 0) if len(a) > 2 else 4)**2+1)/len(a)+2.**2), np.mean([x[2] for x in a], 0) > .5))
    return out
def guide(N, labels):
    """the folds and the resonances as source.py read them: ([1st over 2nd, 3rd, 4th, 8th], their note), {vowel: log R1 to R3}. Resonance 4 is left out: it reads some per cent too high on our engine, and with it `even` did not come back"""
    low = [n for n in N if n["note"] < 66 and n["tag"].get("how") not in ("belt", "breathy")] or N; F_ = np.nanmedian([[-n["S"][i] for i in (1, 2, 3, 7)] for n in low], 0); M_ = {}; [M_.setdefault(VOW.index(v), []).append(np.log(n["R"][:3])) for n, v in zip(N, labels) if v and n["note"] < 67]; return dict(folds=F_, at=float(np.median([n["note"] for n in low])), R={v: np.median(x, 0) for v, x in M_.items() if len(x) >= 2})
def singers():
    """{(group, collection, singer): (notes, vowels)} out of source.pkl"""
    from fitted import group
    S = pickle.load(open(HERE/"source.pkl", "rb")); U = json.loads(USUAL.read_text()); D = {}; sure = {}
    for (c, w), N in S.items():
        if c.startswith("made"): D[c, c, w] = (N, [n["vowel"] for n in N]); continue
        if c.startswith("scales:") or c in ("ursing", "ravdess", "scales"): continue
        N = [n for n in N if (g := group(c, w, n["tag"]["take"]))]
        if len(N) < 12: continue
        g = group(c, w, N[0]["tag"]["take"]); a = classed(N, U, g.split()[-1] in ("men", "man")); known = [n["vowel"] for n in N]
        if g.startswith("our"): J = {}; known = [J.setdefault(n["tag"]["take"], vowels_in(n["tag"]["take"])).get(str(n["tag"]["k"])) for n in N]
        [sure.setdefault(g, []).append((x == y, y is None)) for x, y in zip(known, a) if x]; D[g, c, w] = (N, [x or y for x, y in zip(known, a)])
    print("vowels guessed from the resonances where the word says which it is: right", {g: f"{100*np.mean([x for x, n in v if not n]):.0f}% of {len(v)}, no guess {100*np.mean([n for _, n in v]):.0f}%" for g, v in sure.items() if len(v) > 30}); return D
def vowels_in(take): from usual import vowels_of; return vowels_of(HERE/"ours"/f"{take.split('__')[1]}.wav", np.load(NOTES/f"{take}.npz"))
def everything(D, half=None):
    """cells and guides of everybody; half: only every other note"""
    o = {}
    for k, (N, lab) in D.items():
        Z = {}; load_ = lambda t: Z.setdefault(t, np.load(NOTES/f"{t}.npz")); i = range(len(N)) if half is None else [q for q in range(len(N)) if hash_(N[q]["tag"]["take"], q) == half]; n, l = [N[q] for q in i], [lab[q] for q in i]
        if len(n) >= 8 and (c := cells(n, load_, l)) and len(c) >= 4: o[k] = (c, guide(n, l))
    return o
def hash_(take, q, S={}): return S.setdefault(take, len(S)) % 2 if take.startswith(("n20em", "vs-", "covox")) else q % 2
# ---- the search
def solve(X, net, starts=32, steps=350, how=HOW, seed=0):
    """X: {who: (cells, guide)} -> {who: (settings from 0 to 1, how far off in dB, what is left in every cell)}"""
    who = list(X); M_ = max(len(X[w][0]) for w in who); S = len(who); t = lambda a: torch.tensor(np.asarray(a), dtype=torch.float32, device=DEV); V, K_, L_, E, C_, W = np.zeros((S, M_, 5)), np.zeros((S, M_)), np.zeros((S, M_, 16)), np.ones((S, M_, 16)), np.zeros((S, M_, 16)), np.zeros((S, M_)); GF, GA, GR, GW = np.zeros((S, 4)), np.zeros(S), np.zeros((S, 5, 3)), np.zeros((S, 5, 1))
    for i, w in enumerate(who):
        c, g = X[w]; nv = np.bincount([x[0] for x in c], minlength=5)
        for j, (v, n, y, s, q) in enumerate(c): V[i, j, v] = 1; K_[i, j] = note_in(np.clip(n, 41, 74)); L_[i, j] = y; E[i, j] = s; C_[i, j] = q; W[i, j] = nv[v]**-.5
        GF[i], GA[i] = g["folds"], g["at"]
        for v, r in g["R"].items(): GR[i, v], GW[i, v] = r, 1
    W = W/W.sum(1, keepdims=True); mouths = t(np.log(spoken())); V, K_, L_, E, C_, W, GF, GA, GR, GW = map(t, (V, K_, L_, E, C_, W, GF, GA, GR, GW)); lo, hi = t(LOWER), t(UPPER); torch.manual_seed(seed); held = {"larynx": 0., "wide1": float(unit(np.where(RATIO, WIDE, 0))[KEYS.index("wide1")]), "wide2": float(unit(np.where(RATIO, WIDE, 0))[KEYS.index("wide2")]), "veiled": float((np.log(.0015)-LOWER[KEYS.index("veiled")])/(UPPER-LOWER)[KEYS.index("veiled")])}
    a = torch.randn(starts, S, len(FREE), device=DEV)*1.2; a.requires_grad_(True); opt = torch.optim.Adam([a], .08); sch = torch.optim.lr_scheduler.CosineAnnealingLR(opt, steps, .004); I = {k: KEYS.index(k) for k in KEYS}
    def full(a): u = torch.zeros(*a.shape[:2], len(KEYS), device=DEV); [u.__setitem__((..., I[k]), x) for k, x in held.items()]; return u.index_copy(2, torch.tensor(IX, device=DEV), torch.sigmoid(a))
    def cost(a, parts=False):
        u = full(a); P = net(u[:, :, None].expand(-1, -1, M_, -1), V.expand(starts if len(a) > 1 else 1, -1, -1, -1), K_.expand(len(a), -1, -1)); e = P-L_; e = torch.where((C_ > 0) & (e < 0), torch.zeros_like(e), e); r = e/E; c = (torch.where(r.abs() < 2, r**2, 4*r.abs()-4).mean(-1)*W).sum(-1); s = lo+u*(hi-lo); g = lambda k: s[..., I[k]]
        way = 1+g("rise")*(((GA-69)/12+1).clamp(-1, 1.6)); f = torch.stack([g("step")+g("fall"), g("step")+1.585*g("fall"), g("step")+2*g("fall"), g("step")+2*g("fall")+g("later")], -1)*way[..., None]; m = mouths[:, 0]+(mouths[:, 1]-mouths[:, 0])*g("calm")[..., None, None]+g("size")[..., None, None]
        z = (((f-GF)/torch.tensor([3., 3.5, 4., 7.], device=DEV))**2).mean(-1)+((((m-GR)/torch.tensor([.1, .1, .1], device=DEV))**2*GW).sum((-1, -2))/(3*GW.sum((-1, -2))+1e-6)); j = c+how*z+.01*(a**2).mean(-1)
        return (j, e, c, z) if parts else j
    for _ in range(steps): opt.zero_grad(); j = cost(a); j.sum().backward(); opt.step(); sch.step()
    with torch.no_grad(): j, e, c, z = cost(a, True); b = j.argmin(0); i = torch.arange(S, device=DEV); u = full(a)[b, i].cpu().numpy(); e = e[b, i].cpu().numpy(); c = c[b, i].cpu().numpy(); z = z[b, i].cpu().numpy()
    return {w: dict(u=u[i], cost=float(c[i]), guide=float(z[i]), left=e[i, :len(X[w][0])], cells=[(x[0], x[1]) for x in X[w][0]], off=float(np.sqrt((np.minimum(np.abs(e[i, :len(X[w][0]), :12]), 15)**2).mean()))) for i, w in enumerate(who)}
def say(u): x = inner(np.asarray(u)); return {k: float(np.exp(x[i]) if RATIO[i] else x[i]) for i, k in enumerate(KEYS)}
FILE = HERE/f"settings-{WIDE:g}-{HOW:g}.pkl"
def fit():
    """everybody, whole and in two halves"""
    D = singers(); net = load_net(); R = dict(whole=solve(everything(D), net), one=solve(everything(D, 0), net), two=solve(everything(D, 1), net)); pickle.dump(R, open(FILE, "wb")); import collections; print({g: n for g, n in collections.Counter(k[0] for k in R["whole"]).items()}); how_far(R["whole"])
GROUPS = ["pop women", "covox women", "trained women", "pop men", "trained men", "our bright", "our warm", "our man", "madewoman", "mademan"]
def how_far(R):
    print("how close our engine comes, dB over partials 1 to 12, one number a singer:"); [print(f"  {g:14s} {len(v):3d} singers: {np.median(v):.1f} [{np.percentile(v, 25):.1f}, {np.percentile(v, 75):.1f}]") for g in GROUPS if len(v := [r["off"] for k, r in R.items() if k[0] == g]) >= 5]
def repeats():
    """how well singers repeat themselves: the same vowel on the same note in two halves of what they sang, dB over partials 1 to 12, as one of the two against their middle. No setting can be closer than this"""
    D = singers(); a, b = everything(D, 0), everything(D, 1); o = {}
    for k in a.keys() & b.keys():
        x = {(c[0], round(c[1]/1.5)): c for c in a[k][0]}; y = {(c[0], round(c[1]/1.5)): c for c in b[k][0]}; e = [np.minimum(np.abs(x[q][2]-y[q][2])[:12], 15) for q in x.keys() & y.keys()]
        if len(e) >= 4: o.setdefault(k[0], []).append(float(np.sqrt((np.array(e)**2).mean()/2)))
    print("how well singers repeat themselves, dB:", {g: f"{np.median(o[g]):.1f} ({len(o[g])})" for g in GROUPS if len(o.get(g, [])) >= 5}); return {g: round(float(np.median(v)), 2) for g, v in o.items() if len(v) >= 5}
def parts():
    """of what is left between a singer and our engine at the best settings (dB squared, partials 1 to 12): what does not repeat in her own two halves, what is the same in her whole group (there our engine is wrong for everybody), and what is hers alone and comes back"""
    D = singers(); h = [everything(D, 0), everything(D, 1)]; net = load_net(); R = pickle.load(open(FILE, "rb"))["whole"]; E = torch.eye(5, device=DEV); Q = {}; out = {}
    for k in h[0].keys() & h[1].keys() & R.keys():
        z = []
        for c in (h[0][k][0], h[1][k][0]):
            with torch.no_grad(): p = net(torch.tensor(np.tile(R[k]["u"], (len(c), 1)), dtype=torch.float32, device=DEV), E[[x[0] for x in c]], note_in(torch.tensor([np.clip(x[1], 41, 74) for x in c], dtype=torch.float32, device=DEV))).cpu().numpy()
            z.append({(x[0], round(x[1]/3)): np.clip(p[i]-x[2], -15, 15)[:12] for i, x in enumerate(c)})
        Q.setdefault(k[0], []).append(z)
    for g in GROUPS:
        if len(Q.get(g, [])) < 5: continue
        com = {}; [com.setdefault(q, []).append((a[q]+b[q])/2) for a, b in Q[g] for q in a.keys() & b.keys()]; mean_ = {q: np.mean(v, 0) for q, v in com.items() if len(v) >= 5}; a_, b_, m_ = [], [], []
        for a, b in Q[g]:
            for q in a.keys() & b.keys() & mean_.keys(): a_.append(a[q]); b_.append(b[q]); m_.append(mean_[q])
        a_, b_, m_ = map(np.array, (a_, b_, m_)); tot = ((a_**2+b_**2)/2).mean(); same = (a_*b_).mean(); n_ = np.mean([len(v) for q, v in com.items() if len(v) >= 5]); every = ((m_**2).mean()-same/n_)/(1-1/n_); out[g] = dict(n=len(Q[g]), all=round(float(tot), 1), chance=round(float(100*(tot-same)/tot)), everybody=round(float(100*every/tot)), own=round(float(100*(same-every)/tot))); print(f"{g:14s} ({len(Q[g])}): {tot:.0f} dB2: does not repeat {out[g]['chance']}%, the same in everybody {out[g]['everybody']}%, hers alone {out[g]['own']}%")
    return out
def check():
    """settings that are known, from the sound on; and two halves of one singer"""
    R = pickle.load(open(FILE, "rb")); T = {k: json.loads((HERE/"made"/f"{k[2]}.settings").read_text()) for k in R["whole"] if k[0].startswith("made")}; W = [k for k in R["whole"] if k[0] in ("pop women", "covox women", "trained women")]; M_ = [k for k in R["whole"] if k[0] in ("pop men", "trained men")]; u = lambda h, k: inner(R[h][k]["u"]); out = {}
    a = np.array([u("whole", k) for k in T]); b = np.array([np.where(RATIO, np.log(np.maximum([T[k][q] for q in KEYS], 1e-9)), [T[k][q] for q in KEYS]) for k in T]); w = np.array([u("whole", k) for k in W]); two = {g: [k for k in ks if k in R["one"] and k in R["two"]] for g, ks in (("women", W), ("men", M_))}
    print(f"{len(T)} made-up voices from the sound on; halves: {len(two['women'])} women, {len(two['men'])} men (groups' own middles taken off)\nsetting      made-up: middle error, half within, r | spread among women | halves of a singer agree: women, men")
    for q in IX:
        e = a[:, q]-b[:, q]; h = {}
        for g, ks in two.items():
            x, y = np.array([u("one", k)[q] for k in ks]), np.array([u("two", k)[q] for k in ks]); c = [k[0] for k in ks]; 
            for z in (x, y):
                for v in set(c): i = np.array([v == d for d in c]); z[i] -= np.median(z[i])
            r = np.corrcoef(x, y)[0, 1]; h[g] = 2*r/(1+r)
        out[KEYS[q]] = dict(error=float(np.median(np.abs(e-np.median(e)))), lean=float(np.median(e)), r=float(np.corrcoef(a[:, q], b[:, q])[0, 1]), halves=h["women"], halves_men=h["men"], spread=float((np.percentile(w[:, q], 84)-np.percentile(w[:, q], 16))/2)); o = out[KEYS[q]]; print(f"{KEYS[q]:8s} {o['lean']:+7.3f} {o['error']:7.3f} {o['r']:5.2f} | {o['spread']:6.3f} | {h['women']:5.2f} {h['men']:5.2f}{'   (as logarithm)' if RATIO[q] else ''}")
    return out
def unreached():
    """what no setting reaches: what is left over in the same direction in most singers of a group"""
    R = pickle.load(open(FILE, "rb"))["whole"]; how_far(R); names = [str(h) for h in range(1, 13)]+["1-2k", "2-3k", "3-4.5k", "4.5-7k"]; OUT_ = []
    for g in GROUPS:
        X = [r for k, r in R.items() if k[0] == g]
        if len(X) < 5: continue
        print(f"\n{g}: ours minus theirs at the best settings, dB, middle over singers; * where three quarters of them lie on one side and it is over 1.5 dB\n             "+" ".join(f"{n:>7s}" for n in names))
        for v in range(5):
            for nm, lo, hi in (("low", 0, 61.5), ("high", 61.5, 99)):
                Y = [np.mean([e for (a, n), e in zip(r["cells"], r["left"]) if a == v and lo <= n < hi], 0) for r in X if any(a == v and lo <= n < hi for a, n in r["cells"])]
                if len(Y) < 5: continue
                q = np.percentile(Y, [50, 25, 75], 0); mark = (np.abs(q[0]) > 1.5) & (q[1]*q[2] > 0); print(f"{VOW[v]} {nm:4s} ({len(Y):2d}) "+" ".join(f"{m:+6.1f}{'*' if k else ' '}" for m, k in zip(q[0], mark))); OUT_ += [dict(who=g, vowel=dict(i="ee", e="eh", a="ah", o="oh", u="oo")[VOW[v]], notes="under D4" if nm == "low" else "D4 and up", what=f"partial {n}" if n.isdigit() else n+"Hz", n=len(Y), median=round(float(q[0, j]), 2), q1=round(float(q[1, j]), 2), q3=round(float(q[2, j]), 2)) for j, n in enumerate(names)]
    return OUT_
def share_of_group(x, g):
    """how much of the differences between singers is only the group they belong to"""
    e = [x[g == c] for c in set(g)]; N, k = len(x), len(e); sb, sw = sum(len(v)*(v.mean()-x.mean())**2 for v in e), sum(((v-v.mean())**2).sum() for v in e); return round(float(max(0, (sb-(k-1)*sw/(N-k))/(sb+sw+sw/(N-k)))), 2)
PEOPLE = ROOT/"docs/research/settings-of-people.json"; TRUST = dict(r=.7, halves=.5)
def off_with(X, u, net):
    """how far off, in dB, everybody is with one and the same settings"""
    o = {}; E = torch.eye(5, device=DEV)
    for k, (c, g) in X.items():
        with torch.no_grad(): p = net(torch.tensor(np.tile(u, (len(c), 1)), dtype=torch.float32, device=DEV), E[[x[0] for x in c]], note_in(torch.tensor([np.clip(x[1], 41, 74) for x in c], dtype=torch.float32, device=DEV))).cpu().numpy()
        e = p-np.array([x[2] for x in c]); e = np.where(np.array([x[4] for x in c]) & (e < 0), 0, e)[:, :12]; o[k] = float(np.sqrt((np.minimum(np.abs(e), 15)**2).mean()))
    return o
def pool():
    """settings-of-people.json: which settings vary among people, by how much and together with what. Pooled only"""
    R = pickle.load(open(FILE, "rb"))["whole"]; sure = check(); keep = [k for k in FREE if sure[k]["r"] >= TRUST["r"] and sure[k]["halves"] >= TRUST["halves"]]; ix = [KEYS.index(k) for k in keep]; print("\ntrusted:", keep, " left out:", [k for k in FREE if k not in keep]); X = {g: {k: inner(r["u"]) for k, r in R.items() if k[0] in gs} for g, gs in dict(women=("pop women", "covox women", "trained women"), men=("pop men", "trained men")).items()}; import vector; net = load_net(); C_ = everything(singers()); out = dict(what="Settings of our engine (many.mjs) that come closest to real singers, pooled: tools/typical/reached.py. Where log is true, centre and spread are of the natural logarithm.", settings=keep, log=[bool(RATIO[i]) for i in ix], held=dict(larynx=1, wide1=WIDE, wide2=WIDE, veiled=.0015), trust={k: {a: round(b, 3) for a, b in sure[k].items()} for k in FREE}, range={k: list(RANGE[k][:2]) for k in keep}); vector.CORE = np.ones(len(keep), bool)
    for g, x in X.items():
        A = np.array(list(x.values())); Z = A[:, ix]; m, s = centre(Z); lam = shrink(Z); C = together((Z-m)/s, lam); d = left_out(Z, lam); full = np.array([np.median(A[:, q]) for q in range(len(KEYS))]); mid = {k: float(np.exp(full[q]) if RATIO[q] else full[q]) for q, k in enumerate(KEYS)}; own = {k: R[k]["off"] for k in x}; same = off_with({k: C_[k] for k in x}, (full-LOWER)/(UPPER-LOWER), net); gain = [1-(own[k]/same[k])**2 for k in x]
        by = {q: {k: round(float(np.median(A[[i for i, w in enumerate(x) if w[0] == q], KEYS.index(k)])), 3) for k in keep} for q in dict.fromkeys(w[0] for w in x) if sum(w[0] == q for w in x) >= 5}
        out[g] = dict(n=len(A), centre=np.round(m, 4).tolist(), spread=np.round(s, 4).tolist(), shrinkage=lam, correlation=np.round(C, 3).tolist(), distance={str(q): round(float(np.nanpercentile(d, q)), 3) for q in QS}, others={k: round(mid[k], 4) for k in FREE if k not in keep}, groups=by, share_of_group={k: share_of_group(A[:, KEYS.index(k)], np.array([w[0] for w in x])) for k in keep}); print("   share of the differences that is only the group:", out[g]["share_of_group"])
        print(f"\n{g}: {len(A)} singers, drawn {lam} of the way to none"); [print(f"   {k:7s} {np.exp(m[i]) if RATIO[ix[i]] else m[i]:7.2f}  spread {s[i]:.2f}{' (x'+format(np.exp(s[i]), '.2f')+')' if RATIO[ix[i]] else '':9s} | "+"  ".join(f"{q}: {np.exp(v[k]) if RATIO[ix[i]] else v[k]:.2f}" for q, v in by.items())) for i, k in enumerate(keep)]
        raw_ = np.corrcoef(np.clip((Z-m)/s, -3, 3).T); print("   together (raw correlation):", ", ".join(f"{keep[i]}~{keep[j]} {raw_[i, j]:+.2f}" for i, j in sorted(((i, j) for i in range(len(keep)) for j in range(i)), key=lambda q: -abs(raw_[q])) if abs(raw_[i, j]) > .3)); w, v = np.linalg.eigh(raw_); o = np.argsort(-w); out[g]["directions"] = [dict(share=round(float(w[q]/w.sum()), 3), of={k: round(float(v[i, q]*np.sign(v[np.argmax(np.abs(v[:, q])), q])), 2) for i, k in enumerate(keep)}) for q in o[:4]]; [print(f"   direction {n+1}, {100*x_['share']:.0f}% of the differences: "+", ".join(f"{k} {a:+.2f}" for k, a in sorted(x_["of"].items(), key=lambda q: -abs(q[1])) if abs(a) > .25)) for n, x_ in enumerate(out[g]["directions"])]
        print(f"   off with the middle of all: {np.median(list(same.values())):.1f} dB, with their own settings {np.median(list(own.values())):.1f}; own settings explain {100*np.median(gain):.0f}% [{100*np.percentile(gain, 25):.0f}, {100*np.percentile(gain, 75):.0f}]"); out[g]["fit"] = dict(off_with_middle_dB=round(float(np.median(list(same.values()))), 2), off_with_own_dB=round(float(np.median(list(own.values()))), 2), explained=round(float(np.median(gain)), 3))
        out[g]["_"] = (m, s, C, d)
    print(); out["ours"] = {}
    for g, side_ in (("our bright", "women"), ("our warm", "women"), ("our man", "men")):
        Z = np.array([inner(r["u"])[ix] for k, r in R.items() if k[0] == g]); m, s, C, d = out[side_]["_"]; e = np.array([far(z, m, s, C) for z in Z]); p = np.array([100*np.mean(d < x) for x in e]); z = np.median((Z-m)/s, 0); print(f"{g} ({len(Z)}) among {side_}: percentile {np.percentile(p, 0):.0f} / {np.median(p):.0f} / {np.percentile(p, 100):.0f}, beyond 95%: {np.sum(e > np.percentile(d, 95))}; spreads from the middle: "+", ".join(f"{k} {a:+.1f}" for k, a in zip(keep, z))); out["ours"][g] = dict(n=len(Z), percentile=[round(float(np.percentile(p, q)), 1) for q in (0, 50, 100)], beyond95=int(np.sum(e > np.percentile(d, 95))), spreads={k: round(float(a), 2) for k, a in zip(keep, z)})
    for a, b in (("men", "women"), ("women", "men")): m, s, C, d = out[b]["_"]; e = np.array([far(inner(R[k]["u"])[ix], m, s, C) for k in X[a]]); print(f"{a} measured as {b}: {100*np.mean(e > np.percentile(d, 90)):.0f}% beyond the 90% line")
    for g in X: del out[g]["_"]
    out["left_over"] = dict(repeats_dB=repeats(), parts_percent=parts()); w14 = HERE/f"settings-1.4-{HOW:g}.pkl"
    if WIDE == 1 and w14.exists(): B = pickle.load(open(w14, "rb"))["whole"]; out["with_resonances_1.4_times_as_wide"] = {g: {k: [round(float((np.exp if RATIO[KEYS.index(k)] else np.asarray)(np.median([inner(q[n]["u"])[KEYS.index(k)] for n in x]))), 3) for q in (R, B)] for k in FREE} for g, x in X.items()}
    out["unreached"] = unreached(); PEOPLE.write_text(json.dumps(out, separators=(",", ":")).replace('"women":{"n"', '\n"women":{"n"').replace('"men":{"n"', '\n"men":{"n"').replace('"unreached"', '\n"unreached"').replace('{"who"', '\n{"who"')+"\n")
if __name__ == "__main__":
    globals()[sys.argv[1]]()
