"""python3 -I tools/typical/height.py [all|yardstick]   what trained singers change when the same vowel goes up. The model of the builder: a mouth that stays in Hz (seven resonances with widths for each vowel, one colour for the person) and folds that go with the partial (1 2 3 4 6 9 14).
read(): partials of all notes on scales, arpeggios and long notes (notes/ of same.py). tables(): resonances and folds may change with the note (every quarter octave) and with loudness, fitted together over all vowels of a singer. test(): mouth and folds from the low notes only, then the higher ones foretold; what is missed, and which rule mends it for singers left out. errors(): the same on singers who never were, with known answers. yardstick(): how wide a resonance looks in a shape without partials.
all: everything, with what height_speech.py and height_held.py have kept, into docs/research/height.json. Pooled numbers only: one vote a singer, women and men apart."""
import sys, os, re, json, pathlib; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import numpy as np, torch
ROOT = pathlib.Path(__file__).resolve().parents[2]; HERE = ROOT/"refs/typical-singing/work/women-men"; dev = "cuda" if torch.cuda.is_available() else "cpu"; T = lambda a: torch.tensor(np.asarray(a, np.float32), device=dev); I = lambda a: torch.tensor(np.asarray(a), device=dev).long()
VOW = "ieaou"; HOW = dict(slow_piano=0, pp=0, straight=1, vibrato=1, slow_forte=2, forte=2, belt=3, breathy=4); HM = 60; H = np.arange(1, HM+1); TOP = 8000; KN = np.log2([1, 2, 3, 4, 6, 9, 14]); OK_ = np.arange(0, 1.51, .25); NK = len(OK_); REG = [150, 350, 600, 900, 1300, 1800, 2400, 3100, 3900, 5000, 8000]
# published middle vowels of men and women, rounded; upper resonances of a throat of usual length
REF = dict(i=[(300, 2250, 3000), (360, 2700, 3350)], e=[(530, 1850, 2550), (620, 2150, 2950)], a=[(720, 1200, 2550), (850, 1400, 2850)], o=[(480, 880, 2550), (540, 980, 2850)], u=[(330, 850, 2350), (390, 950, 2750)]); UP = [(3500, 4300, 5400, 6600), (4100, 5000, 6300, 7600)]; B0 = np.log2([80, 100, 150, 220, 300, 420, 520])
def peak(a):
    z, n = a; import zipfile, subprocess; x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-t", "80", "-f", "f32le", "-ac", "1", "-ar", "44100", "-"], input=zipfile.ZipFile(z).read(n), capture_output=True).stdout, np.float32); return pathlib.PurePosixPath(n).stem, float(20*np.log10(np.abs(x).max()+1e-9)) if len(x) else np.nan
def gains():
    """how loud every recording is as it was made, dB: the notes were read with their peaks at 1"""
    p = HERE/"height-gains.json"
    if not p.exists():
        import zipfile, concurrent.futures as cf; z = ROOT/"refs/vocalset/VocalSet11.zip"; N = [n for n in zipfile.ZipFile(z).namelist() if re.match(r"FULL/(female|male)\d+/(arpeggios|scales|long_tones)/(%s)/[^/]+\.wav$" % "|".join(HOW), n)]
        with cf.ProcessPoolExecutor(10) as ex: p.write_text(json.dumps(dict(ex.map(peak, [(str(z), n) for n in N], chunksize=8))))
    return json.loads(p.read_text())
def read():
    R = []; G = gains()
    for q in sorted((HERE/"notes").glob("vs-*.npz")):
        t, r = q.stem[3:].split("__"); m = re.match(r"([fm])(\d+)_(scales|arpeggios|long)_.*_([aeiou])(\(\d\))?$", r)
        if not m: continue
        z = np.load(q)
        for k in range(int(z["n"])):
            f, P, N, i = z[f"f{k}"], z[f"P{k}"].astype(float), z[f"N{k}"].astype(float), z[f"i{k}"]
            if len(f) < 5: continue
            R.append((m[1]+m[2], VOW.index(m[4]), HOW[t], m[3][0], np.median(f), G.get(r, np.nan), np.median(P, 0)[:HM], np.median(N, 0)[:HM], len(f), t, r))
    return R
def table(R):
    """notes as arrays; o: octaves over the low note of the singer (the tenth lowest of a hundred of his scale notes)"""
    who = sorted({r[0] for r in R}); s = np.array([who.index(r[0]) for r in R]); f = np.array([r[4] for r in R]); sc = np.array([r[3] != "l" for r in R]); low = np.array([np.percentile(f[(s == k) & sc], 10) for k in range(len(who))]); L = np.stack([r[6] for r in R]); N = np.stack([r[7] for r in R]); F = f[:, None]*H
    w = (F < TOP)*np.clip((L-N-3)/6, 0, 1)*np.minimum(1, 8/H); v, t, o = np.array([r[1] for r in R]), np.array([r[2] for r in R]), np.log2(f/low[s]); lev = np.array([r[5] for r in R])+10*np.log10((10**(L/10)*(F < TOP)).sum(1)); l = np.zeros(len(R))
    for k in range(len(who)):                                                    # loudness in 10 dB over what is usual for this singer and vowel on low notes at middle loudness
        for q in range(5): u = (s == k) & (v == q); k_ = u & (t < 3) & (o < .3) & np.isfinite(lev); l[u] = (lev[u]-np.median(lev[k_ & (t == 1)] if (k_ & (t == 1)).sum() > 1 else lev[k_]))/10 if k_.any() else np.nan
    ok = np.isfinite(l); w[~ok] = 0; l = np.clip(np.nan_to_num(l), -2, 2.5); return dict(l=l, who=who, man=np.array([w[0] == "m" for w in who]), s=s, v=np.array([r[1] for r in R]), t=np.array([r[2] for r in R]), f=f, o=np.log2(f/low[s]), L=np.where(w > 0, L, -60.), w=w, low=low, kind=np.array([r[3] for r in R]))
CK = np.geomspace(150, 9000, 12); lin = lambda x, k: np.stack([np.interp(x, k, np.eye(len(k))[i]) for i in range(len(k))], -1)
def above(F, long): c = (7800+1150*torch.arange(12, device=dev))*long[..., None]; return -4.343*torch.log((1-(F[..., None]/c)**2)**2+(F[..., None]*.13/c)**2).sum(-1)
LOOSE = .3                                                                        # how freely widths may change, doublings
class Fit(torch.nn.Module):
    """all singers side by side, each with numbers of his own. D["O"] (notes x K) instead of the steps of a quarter octave: other things that may move mouth and folds, each by itself"""
    def __init__(s, D, moves=True):
        super().__init__(); S = len(D["who"]); s.D = D; s.moves = moves; z = lambda *a: torch.nn.Parameter(torch.zeros(*a, device=dev)); s.S = S
        R_ = D.get("ref") or [REF[v] for v in VOW]; V = len(R_); K = D["O"].shape[1] if "O" in D else NK-1; s.F0 = T(np.array([[[12*np.log2(x) for x in (*r[0 if m else 1], *UP[0 if m else 1])] for r in R_] for m in D["man"]])); s.long, s.dF, s.dB, s.C, s.f0, s.fT = z(S, 1, 1), z(S, V, 7), z(S, V, 7), z(S, 12), z(S, 7), z(S, 8); s.fO, s.fTO, s.M, s.MT, s.W = z(S, K, 8), z(S, 8), z(S, V, K, 4), z(S, 4), z(S, K, 3)
        s.i, s.v, s.l = I(D["s"]), I(D["v"]), T(D["l"])[:, None]; F = D["f"][:, None]*H; s.F = T(F); s.lF = T(12*np.log2(F)); s.Y, s.w = T(D["L"]), T(D["w"]); s.O = T(D["O"] if "O" in D else lin(np.clip(D["o"], 0, OK_[-1]), OK_)[:, 1:]); s.o = T(D["o"]).clamp(0, 1.5); s.HK = T(np.c_[lin(np.log2(H), KN), np.log2(H)/3]); s.CH = T(lin(np.log(F), np.log(CK))); s.g = torch.zeros(len(F), 1, device=dev)
    def mouth(s): return s.F0+s.long*1+s.dF, T(B0)+s.dB
    def parts(s, add=None):
        """add: what a rule changes: dict of resonances (n x 7 in half steps), widths (n x 3, log2), folds (n x HM dB), hz (n x HM dB)"""
        a = add or {}; F, B = s.mouth(); c, b = F[s.i, s.v], B[s.i, s.v]
        if s.moves: m = (s.M[s.i, s.v]*s.O[..., None]).sum(1)+s.MT[s.i]*s.l; c = c+torch.cat([m, m[:, 3:].expand(-1, 3)*.7], 1); b = b+torch.nn.functional.pad((s.W[s.i]*s.O[..., None]).sum(1), (0, 4))
        if "res" in a: c = c+a["res"]
        if "least" in a: c = torch.cat([torch.maximum(c[:, :1], a["least"]), c[:, 1:]], 1)
        if "wide" in a: b = b+a["wide"]
        z = 2**((s.lF[:, None]-c[..., None])/6); r = 2**(2*b-c/6); y = -4.343*torch.log((1-z)**2+z*r[..., None]).sum(1)+above(s.F, 2**(s.long[s.i, 0]/12)*T(np.where(s.D["man"], 1, 1.15))[s.i, None])
        k = torch.nn.functional.pad(s.f0[s.i], (0, 1))+s.fT[s.i]*s.l                # seven departures from a straight fall, which nobody can tell from a colour; its change is the eighth number, dB for three octaves of partials
        if s.moves: k = k+(s.fO[s.i]*s.O[..., None]).sum(1)+s.fTO[s.i]*s.o[:, None]*s.l
        fo = k@s.HK.T-7.5*T(np.log2(H))
        if "folds" in a: fo = fo+a["folds"]
        if "turn" in a: q = torch.log2(T(H))[None]+a["turn"]; fo = sum(k[:, j:j+1]*u for j, u in enumerate(hat(q)))+k[:, 7:]*q/3-7.5*q
        y = y+(s.CH*s.C[s.i][:, None]).sum(-1)
        return y+(a["hz"] if "hz" in a else 0), fo
    def level(s, y):
        with torch.no_grad():
            e = s.Y-y
            for _ in range(3): r = s.w*(6/(e-s.g).abs().clamp(min=6)); s.g = (r*e).sum(1, keepdim=True)/r.sum(1, keepdim=True).clamp(min=1e-6)
        return y+s.g
    def loss(s, use):
        m, f = s.parts(); e = s.Y-s.level(m+f); a = e.abs(); h = torch.where(a < 6, a**2, 12*a-36)*s.w; c = (h.sum(1)*use).sum()/9
        q = lambda x, d: ((x/d)**2).sum(); p = q(s.long, 1.5)+q(s.dF[..., :2], 3)+q(s.dF[..., 2:], 1.3)+q(s.dB, .45)+q(s.C, 5)+q(s.C[:, 2:]-2*s.C[:, 1:-1]+s.C[:, :-2], 3)+q(s.f0, 4)+q(s.fT[:, :7], 3)+q(s.fT[:, 7:], 8)
        if s.moves: z = torch.nn.functional.pad(s.M, (0, 0, 1, 0)); d = s.M if "O" in s.D else z[:, :, 1:]-z[:, :, :-1]; u = d/T([1.6, 1.1, .6, .6]); p = p+(torch.where(u.abs() < 1, u**2, 2*u.abs()-1)).sum()*1.5+q(s.MT, 1.5)+q(s.W, LOOSE)+q(s.fO if "O" in s.D else torch.diff(torch.nn.functional.pad(s.fO, (0, 0, 1, 0)), dim=1), 2)+q(s.fTO, 3)
        return c+3*p
    def go(s, use, steps=1500):
        P = [p for n, p in s.named_parameters() if s.moves or n not in ("fO", "fTO", "M", "MT", "W")]; use = T(use); O = torch.optim.Adam([dict(params=[p for p in P if p.shape[-1:] != (3,)], lr=.06)]+[dict(params=[p for p in P if p.shape[-1:] == (3,)], lr=.03)])
        for k in range(steps):
            for g in O.param_groups: g["lr"] = (.08 if k < steps*.6 else .02)
            O.zero_grad(); l = s.loss(use); l.backward(); O.step()
        return float(l.detach())
def hat(q):
    q = q.clamp(0, float(KN[-1])-1e-4); K = [float(x) for x in KN]
    for j in range(7):
        u = torch.zeros_like(q)
        if j: a = (q-K[j-1])/(K[j]-K[j-1]); u = torch.where((q >= K[j-1]) & (q < K[j]), a, u)
        if j < 6: a = 1-(q-K[j])/(K[j+1]-K[j]); u = torch.where((q >= K[j]) & (q < K[j+1]), a, u)
        yield u
num = lambda x: x.detach().cpu().numpy()
def made(D, seed=3, still=False, widen=0.):
    """singers who never were, on the very notes of the real ones: a mouth of another formula (eleven poles, a pole with a zero beside it, bumps every few hundred Hz) that moves by known amounts, folds that change by known amounts, scatter as in the recordings"""
    r = np.random.default_rng(seed); S = len(D["who"]); s, v, t, o = D["s"], D["v"], D["t"], np.clip(D["o"], 0, 1.5); F = D["f"][:, None]*H; man = D["man"]; long = r.normal(0, 1, S)
    c = np.array([[[12*np.log2(x) for x in (*REF[q][0 if m else 1], *UP[0 if m else 1])] for q in VOW] for m in man])+long[:, None, None]+r.normal(0, 1, (S, 5, 7))*np.array([2, 1.6, .8, .8, .8, .8, .8]); b = B0+r.normal(0, .35, (S, 5, 7)); up = r.uniform(0, 1, (S, 5, 1))*np.array([[6, 3, 1, 3, 6]]).T+r.normal(0, .5, (S, 5, 1)); more = r.normal(0, 1, (S, 5, 3))*np.array([2, .7, .7])+r.normal(0, 1, (S, 1, 3))*.7; rate = np.concatenate([up, more], 2)*(not still); bend = r.uniform(.7, 1.6, S)
    m = rate[s, v]*(o**bend[s])[:, None]; m[:, 0] = m[:, 0] if still else np.maximum(m[:, 0], np.where(r.uniform(size=S)[s] < .5, 12*np.log2(D["f"]*1.02)-c[s, v, 0], -99)); C = c[s, v]+np.c_[m, m[:, 3:]*.7, m[:, 3:]*.7, m[:, 3:]*.7]; wd = r.normal(0, .5, (S, 3))*(not still)+widen; z = 2**((12*np.log2(F)[:, None]-C[..., None])/6); q = 2**(2*(b[s, v]+np.c_[wd[s]*o[:, None], np.zeros((len(s), 4))])-C/6); Y = -4.343*np.log((1-z)**2+z*q[..., None]).sum(1)
    for j in range(8): x = (8000+1200*j)*np.where(man, 1, 1.15)*2**(long/12)*(1+r.normal(0, .02, S)); u = F/x[s, None]; Y -= 4.343*np.log((1-u**2)**2+(.12*u)**2)
    nz, np_ = r.uniform(700, 3500, (2, S)); u = lambda x, w: 4.343*np.log((1-(F/x)**2)**2+(F*w/x**2)**2); Y += u(nz[s, None], 250)-u(nz[s, None]*(1+r.normal(0, .08, S))[s, None], 250)
    k = np.linspace(0, 8000, 33); W = r.normal(0, 1.5, (S, 5, 33))+r.normal(0, 2, (S, 1, 33)); Y += np.einsum("nhk,nk->nh", lin(F, k), W[s, v]); x = np.log2(H); fall = -r.uniform(5, 9, S); s0 = fall[s, None]*x+r.normal(0, 2, S)[s, None]*(H == 1); ch = r.normal(0, 3, (S, 7))+r.normal(0, 4, S)[:, None]*(np.arange(7) > 0)-r.uniform(0, 4, S)[:, None]*KN/2; ch[:, 0] = 0; ch *= not still; th = r.normal(0, 1, (S, 7))*1.5+r.uniform(1, 7, S)[:, None]*KN/3; Y += s0+np.einsum("nk,hk->nh", ch[s]*o[:, None]+th[s]*D["l"][:, None], lin(x, KN))+r.normal(0, 3.4, Y.shape)+r.normal(0, .8, S)[s, None]
    E = dict(D); E["L"] = np.where(D["w"] > 0, Y, -60.); E["true"] = dict(wd=wd, c=c, m=m, rate=rate, ch=ch, C=C, b=b); return E
def folds_at(M, o, l=0.):
    """singers x 7, dB against partial 1 at o octaves over the low note and 10*l dB over the usual loudness, less what they are on the low note at usual loudness. l: a number for each singer or one for all"""
    k = lin(np.array([o]), OK_)[0, 1:]; l = np.ones(M.S)*l; y = np.einsum("skh,k->sh", num(M.fO), k)+num(M.fT)*l[:, None]+num(M.fTO)*l[:, None]*o; y = y@np.c_[np.eye(7), KN/3].T; return y-y[:, :1]
def moved(M):
    """for each singer, vowel and step: resonances 1 to 4 in half steps against the low note"""
    return np.concatenate([np.zeros((M.S, 5, 1, 4)), num(M.M)], 2)
def truth(E):
    out = np.full((len(E["who"]), 5, NK, 4), np.nan)
    for q in range(len(E["who"])):
        for v in range(5):
            for k, x in enumerate(OK_):
                u = (E["s"] == q) & (E["v"] == v) & (abs(E["o"]-x) < .13)
                if u.sum() >= 2: out[q, v, k] = E["true"]["m"][u].mean(0)
    return out-out[:, :, :1]
def seen(D):                                                                     # how many notes a singer has at a vowel and step
    return np.array([[[((D["s"] == q) & (D["v"] == v) & (abs(D["o"]-x) < .13) & (D["t"] < 3)).sum() for x in OK_] for v in range(5)] for q in range(len(D["who"]))])
def pooled(x, least=5):
    x = np.asarray(x, float); x = x[np.isfinite(x)]; return None if len(x) < least else [round(float(q), 2) for q in np.percentile(x, [50, 25, 75])]+[len(x)]
def check(D):
    E = made(D); M = Fit(E); M.go((E["t"] < 3)*1.); G, W = moved(M), truth(E); G = G-G[:, :, :1]; n = seen(D); fo = np.stack([folds_at(M, x) for x in OK_[1:]], 1); out = {}
    for g, nm in ((0, "women"), (1, "men")):
        q = D["man"] == g
        for k in range(4):
            for v in range(5): e = np.where(n[q, v] > 2, (G-W)[q, v, :, k], np.nan); out[f"{nm} R{k+1} {VOW[v]}"] = [None if np.isfinite(x).sum() < 5 else (round(float(np.nanmedian(np.abs(x))), 2), round(float(np.nanmedian(x)), 2)) for x in e.T]
        F = num(M.mouth()[0])[q]-E["true"]["c"][q]; out[f"{nm} place"] = [[round(float(np.median(np.abs(F[:, v, k]))), 2) for v in range(5)] for k in range(4)]
        a = fo[q][:, 3]-fo[q][:, 3, :1]; b = E["true"]["ch"][q]; out[f"{nm} folds, one octave"] = [(round(float(np.median(np.abs(x))), 1), round(float(np.median(x)), 1)) for x in (a-b).T]; out[f"{nm} folds, width of truth"] = np.abs(b).mean(0).round(1).tolist()
    return out
def cat(*a): return torch.cat(a, 1)
NH = HM
def near(M, q, o, v):
    """R1 and R2 go a part of the way (q0, q1 in tenths for an octave) to a common place (q2, q3 in half steps from the mean of the five vowels of this singer)"""
    c = M.mouth()[0][..., :2]; mid = c.mean(1)+q[2:]; d = (mid[M.i]-c[M.i, v])*q[:2]/10*o[:, None]; return torch.nn.functional.pad(d, (0, 5))
def floor(M, q, o, v, loud=False):
    """for any vowel: R1 is held over the note by a soft floor (q0 half steps over the note, q1 how soft), R2 goes q2 tenths of the way in an octave to a common place, q3 half steps from the mean of the five vowels. loud: seven more numbers, folds for 10 dB"""
    c = M.mouth()[0][M.i, v]; p = torch.exp(q[1]/2)/3; g = lambda n: torch.logaddexp(c[:, 0]*p, (n+q[0])*p)/p; f = M.lF[:, 0]; d1 = g(f)-g(f-12*M.o.clamp(min=0)); mid = M.mouth()[0][..., 1].mean(1)[M.i]+q[3]; d2 = (mid-c[:, 1])*q[2]/10*o; r = dict(res=torch.nn.functional.pad(torch.stack([d1, d2], 1), (0, 5)))
    if loud: r["folds"] = (q[4:]*M.l0)@T(lin(np.log2(H), KN)).T
    return r
def floor_(loud): return lambda q, M, o, v: floor(M, q, o, v, loud)
def rules():
    """name: (how many numbers, what they change). o: octaves over the low note, from its edge on; v: which vowel; f: the note in half steps"""
    lh, z = T(np.log2(H))[None], lambda o, n: torch.zeros(len(o), n, device=dev); hk = T(lin(np.log2(H), KN)); one = lambda q, v: q[v][:, None]
    res = lambda o, *q: dict(res=torch.nn.functional.pad(torch.stack([x*o for x in q], 1), (0, 7-len(q))))
    r1 = lambda q, M, o, v: res(o, q[0]); region = lambda M, a, b: ((M.F > a) & (M.F < b)).float()
    return {"nothing": (0, lambda q, M, o, v: {}), "R1 up, all vowels alike": (1, r1), "R1 up, each vowel its own": (5, lambda q, M, o, v: res(o, q[v])), "R1 never under x times the note": (1, lambda q, M, o, v: dict(least=(M.lF[:, :1]+q[0]))),
        "all resonances up alike": (1, lambda q, M, o, v: dict(res=(q[0]*o)[:, None].expand(-1, 7))), "R1 R2 R3 R4 up, each its own": (4, lambda q, M, o, v: res(o, *q)), "R1 R2 R3 R4 up, each its own, by vowel": (20, lambda q, M, o, v: res(o, *q.view(4, 5)[:, v])),
        "vowels nearer to each other": (4, lambda q, M, o, v: dict(res=near(M, q, o, v))), "vowels nearer to each other + R1 never under the note": (4, lambda q, M, o, v: dict(res=near(M, q, o, v), least=M.lF[:, :1])),
        "R1 softly over the note, R2 nearer to a middle": (4, floor_(False)), "R1 softly over the note, R2 nearer to a middle, folds by loudness": (11, floor_(True)),
        "folds steeper": (1, lambda q, M, o, v: dict(folds=q[0]*o[:, None]*lh)), "first partial louder": (1, lambda q, M, o, v: dict(folds=torch.nn.functional.pad((q[0]*o)[:, None], (0, NH-1)))), "folds partly in Hz": (1, lambda q, M, o, v: dict(turn=q[0]*o[:, None])), "folds, seven numbers": (7, lambda q, M, o, v: dict(folds=(q*o[:, None])@hk.T)),
        "folds, seven by height and seven by loudness": (14, lambda q, M, o, v: dict(folds=(q[:7]*o[:, None]+q[7:]*M.l0)@hk.T)), "folds, seven by loudness": (7, lambda q, M, o, v: dict(folds=(q*M.l0)@hk.T)), "folds steeper, by loudness": (1, lambda q, M, o, v: dict(folds=q[0]*M.l0*lh)),
        "2.4 to 3.9 kHz": (1, lambda q, M, o, v: dict(hz=q[0]*o[:, None]*region(M, 2400, 3900))), "colour, twelve numbers in Hz": (12, lambda q, M, o, v: dict(hz=o[:, None]*(M.CH@q))), "R1 R2 R3 wider": (3, lambda q, M, o, v: dict(wide=torch.nn.functional.pad(q/12*o[:, None], (0, 4)))),
        "R1 by vowel + folds steeper": (6, lambda q, M, o, v: dict(**res(o, q[v]), folds=q[5]*o[:, None]*lh)), "R1 by vowel + folds seven": (12, lambda q, M, o, v: dict(**res(o, q[v]), folds=(q[5:]*o[:, None])@hk.T)),
        "R1 R2 by vowel + folds seven": (17, lambda q, M, o, v: dict(**res(o, q[v], q[5+v]), folds=(q[10:]*o[:, None])@hk.T)), "R1 to R4 by vowel + folds seven": (27, lambda q, M, o, v: dict(**res(o, *q[:20].view(4, 5)[:, v]), folds=(q[20:]*o[:, None])@hk.T)),
        "R1 R2 by vowel + folds seven by height and by loudness": (24, lambda q, M, o, v: dict(**res(o, q[v], q[5+v]), folds=(q[10:17]*o[:, None]+q[17:]*M.l0)@hk.T)),
        "R1 R2 by vowel": (10, lambda q, M, o, v: res(o, q[v], q[5+v])), "R1 R2 by vowel + folds seven by loudness": (17, lambda q, M, o, v: dict(**res(o, q[v], q[5+v]), folds=(q[10:]*M.l0)@hk.T)), "R1 R2 by vowel + folds by loudness + 1.3 to 1.8 and 2.4 to 3.9 kHz": (19, lambda q, M, o, v: dict(**res(o, q[v], q[5+v]), folds=(q[10:17]*M.l0)@hk.T, hz=o[:, None]*(q[17]*region(M, 1200, 1900)+q[18]*region(M, 2400, 3900)))),
        "R1 to R4 by vowel + folds seven + colour + widths": (42, lambda q, M, o, v: dict(**res(o, *q[:20].view(4, 5)[:, v]), folds=(q[20:27]*o[:, None])@hk.T, hz=o[:, None]*(M.CH@q[27:39]), wide=torch.nn.functional.pad(q[39:]/12*o[:, None], (0, 4))))}
EDGE = .3
def miss(M, add=None, total=False):
    y, f = M.parts(add); p = y+f
    if total: u = M.F < 5000; q = lambda a: 10*torch.log10((10**(a/10)*u*(M.w > 0)).sum(1, keepdim=True)+1e-9); return (M.Y-q(M.Y))-(p-q(p))
    return M.Y-M.level(p)
def learn(M, rule, use, steps=250):
    n, how = rule; q = torch.zeros(n, device=dev, requires_grad=True); o = (M.o-EDGE/2).clamp(min=0); u = T(use)
    if n:
        O = torch.optim.Adam([q], lr=.25)
        for k in range(steps): O.zero_grad(); e = miss(M, how(q, M, o, M.v)); a = e.abs(); l = ((torch.where(a < 8, a**2, 16*a-64)*M.w).sum(1)*u).sum()/u.sum()+.02*(q**2).sum(); l.backward(); O.step()
    global LAST; LAST = num(miss(M, how(q, M, o, M.v), True)); return q.detach(), num(miss(M, how(q, M, o, M.v)))
def test(D, only=None, folds=5, loud=0.):
    """what is missed when the low notes foretell the high ones; how much each rule mends for singers it was not learned from"""
    w0 = D["w"]; base = (D["t"] < 3); low = base & (D["o"] <= EDGE); M = Fit(D, moves=False); M.go(low*1., 1200); M.l0 = M.l; M.l = M.l*loud; [p.requires_grad_(False) for p in M.parameters()]; S = len(D["who"]); out = {}; w = D["w"]
    def rms(e, k): q = {i: (e[u]**2*w[u]).sum()/w[u].sum() for i in range(S) if (u := (D["s"] == i) & k).sum() > 8}; return np.array([q[i]**.5 if i in q else np.nan for i in range(S)])
    up = base & (D["o"] > .375)
    for nm, r in rules().items():
        if only and nm not in only: continue
        both = np.zeros_like(w)
        for g, sex in ((False, "women"), (True, "men")):
            mine = D["man"] == g; ids = np.flatnonzero(mine); E = np.zeros_like(w); Q = []
            for j in range(folds if r[0] else 1):
                left = ids[j::folds] if r[0] else ids; tr = up & np.isin(D["s"], np.setdiff1d(ids, left)); q, e = learn(M, r, tr); k = np.isin(D["s"], left); E[k] = e[k]; both[k] = LAST[k]; Q.append(num(q))
            if r[0]: q, _ = learn(M, r, up & np.isin(D["s"], ids)); Q = num(q)
            out[f"{sex}: {nm}"] = dict(miss=pooled(rms(E, up)[mine]), steps=[(pooled(rms(E, base & (abs(D["o"]-x) < .13))[mine]) or [None])[0] for x in OK_], numbers=[round(float(x), 2) for x in np.ravel(Q)] if r[0] else [])
        c = cells(D, both)
        for _, sex in two: out[f"{sex}: {nm}"]["shared"] = c[sex]
    return M, out
def twice(D):
    """the same singer, vowel, note and way of singing in another take: what nobody can foretell"""
    out = {}; w = D["w"]
    for g, sex in ((False, "women"), (True, "men")):
        Q = []
        for i in np.flatnonzero(D["man"] == g):
            e, n = 0, 0
            for v in range(5):
                for t in range(3):
                    k = np.flatnonzero((D["s"] == i) & (D["v"] == v) & (D["t"] == t) & (D["o"] > .375))
                    for a in range(len(k)):
                        for b in k[a+1:]:
                            if abs(D["o"][k[a]]-D["o"][b]) < .03: u = np.minimum(w[k[a]], w[b]); x = D["L"][k[a]]-D["L"][b]; x = x-(x*u).sum()/max(u.sum(), 1e-6); e += (x**2*u).sum(); n += u.sum()
            Q.append((e/n)**.5)
        out[sex] = pooled(Q)
    return out
def bias(D, e, by):
    """median over notes of a singer, then over singers, real minus foretold in dB (e: miss(total=True)); by: list of masks notes x partials"""
    out = {}
    for g, sex in ((False, "women"), (True, "men")):
        for nm, k in by.items():
            row = []
            for x in OK_[1:]:
                o = (D["t"] < 3) & (abs(D["o"]-x) < .13); q = []
                for i in np.flatnonzero(D["man"] == g): u = (D["s"] == i) & o; z = e[u][k[u] & (D["w"][u] > .02)]; q.append(np.median(z) if len(z) >= 8 else np.nan)
                row.append(pooled(q))
            out[f"{sex} {nm}"] = row
    return out
def cells(D, e):
    """the part of the miss that all share: the middle over singers for every vowel, partial 1 to 9 and step, and how large it is over all of them, dB"""
    h = np.broadcast_to(H, e.shape); B = bias(D, e, {f"{v}{n}": (h == n) & (D["v"] == k)[:, None] for k, v in enumerate(VOW) for n in range(1, 10)}); return {sex: round(float(np.sqrt(np.mean([x[0]**2 for k, r in B.items() if k.startswith(sex) for x in r[1:5] if x]))), 2) for _, sex in two}
def missed(D, e):
    F = D["f"][:, None]*H; V = {"all vowels": np.ones(len(F), bool)} | {v: D["v"] == k for k, v in enumerate(VOW)}; h = np.broadcast_to(H, F.shape)
    return {"by partial": bias(D, e, {f"{v}, partial {n}": (h == n) & k[:, None] for v, k in V.items() for n in (1, 2, 3, 4, 5, 6, 9, 14)}), "by region": bias(D, e, {f"{v}, {a}-{b} Hz": (F >= a) & (F < b) & k[:, None] for v, k in V.items() for a, b in zip(REG, REG[1:])})}
def own(D):
    """as far as one can get with changes that are the singer's own: learned from his scales, tried on his arpeggios"""
    a = D["kind"] == "a"; M = Fit(D); M.go(((D["t"] < 3) & ~a)*1.); e = num(miss(M)); w = D["w"]; k = a & (D["t"] < 3) & (D["o"] > .375); return {sex: pooled([((e[u]**2*w[u]).sum()/w[u].sum())**.5 for i in np.flatnonzero(D["man"] == g) if (u := (D["s"] == i) & k).sum() > 5]) for g, sex in ((False, "women"), (True, "men"))}
LAB = ("0", "1/4", "1/2", "3/4", "1", "1 1/4", "1 1/2"); PN = (1, 2, 3, 4, 6, 9, 14); two = ((False, "women"), (True, "men"))
def change(D, use=None):
    """the fit in which everything may move, and per singer: resonances 1 to 4 by vowel and step, widths, folds by height and loudness"""
    M = Fit(D); M.go(((D["t"] < 3) if use is None else use)*1.); n = seen(D); m = np.where((n >= 2)[..., None], moved(M), np.nan); F, B = M.mouth(); F, B = num(F), num(B); lo = np.log2(D["low"])*12
    lv = np.array([[np.median(D["l"][u]) if (u := (D["s"] == q) & (abs(D["o"]-x) < .13) & (D["t"] == 1)).sum() > 3 else np.nan for x in OK_] for q in range(M.S)])
    at = np.stack([folds_at(M, x) for x in OK_], 1); real = np.stack([folds_at(M, x, np.nan_to_num(lv[:, k])) for k, x in enumerate(OK_)], 1); more = folds_at(M, 0., 1.); more_up = folds_at(M, .75, 1.)-folds_at(M, .75, 0.)
    gone = (n >= 2).any(1).sum(0) < 1; return M, dict(m=m, F=F, B=B, low=lo, lv=lv, at=at, real=real, more=more, more_up=more_up, W=np.concatenate([np.zeros((M.S, 1, 3)), num(M.W)], 1), MT=num(M.MT), above=F[..., 0][:, :, None]+np.nan_to_num(m[..., 0], nan=np.nan)-lo[:, None, None]-12*OK_[None, None])
def tables(D, wrong=None):
    """pooled; wrong: how far the same fit is off on singers who never were (half steps, half of them within), so that nothing unknown is printed"""
    M, C = change(D); out = {}
    for g, sex in two:
        q = D["man"] == g; o = out[sex] = {}
        for k in range(4): o[f"R{k+1}, half steps against the low note"] = {v: [None if wrong and (wrong[sex][k][j][x] is None or wrong[sex][k][j][x] > (1, 1, .6, .6)[k]) else pooled(C["m"][q, j, x, k]) for x in range(NK)] for j, v in enumerate(VOW)}
        o["R1 over the note, half steps"] = {v: [None if wrong and (wrong[sex][0][j][x] is None or wrong[sex][0][j][x] > 1) else pooled(C["above"][q, j, x]) for x in range(NK)] for j, v in enumerate(VOW)}
        o["R1 to R4 on the low note, Hz"] = {v: [round(float(2**(np.median(C["F"][q, j, k])/12))) for k in range(4)] for j, v in enumerate(VOW)}; o["widths, doublings"] = {f"R{k+1}": [pooled(C["W"][q, x, k]) for x in range(NK)] for k in range(3)}
        o["louder with height (middle loudness), 10 dB"] = [pooled(C["lv"][q, x]) for x in range(NK)]
        for nm, a in (("folds by height at the same loudness, dB against partial 1", C["at"]), ("folds by height as sung, with the loudness that goes with it", C["real"])): o[nm] = {f"{n}": [pooled(a[q, x, k]) for x in range(NK)] for k, n in enumerate(PN)}
        o["folds for 10 dB more, low note"] = {f"{n}": pooled(C["more"][q, k]) for k, n in enumerate(PN)}; o["folds for 10 dB more, 3/4 octave up"] = {f"{n}": pooled(C["more_up"][q, k]) for k, n in enumerate(PN)}; o["resonances for 10 dB more, half steps"] = {f"R{k+1}": pooled(C["MT"][q, k]) for k in range(4)}
    return M, C, out
def errors(D, seeds=(3, 4, 5)):
    """singers who never were: how far the movement of each resonance, vowel and step is off, half of the singers within; the same for folds and widths"""
    A = {sex: [[[[] for _ in OK_] for _ in VOW] for _ in range(4)] for _, sex in two}; fo = {sex: [] for _, sex in two}; wi = {sex: [] for _, sex in two}
    for sd in seeds:
        E = made(D, sd); M, C = change(E); W = truth(E); G = C["m"]-C["m"][:, :, :1]
        for g, sex in two:
            q = D["man"] == g; e = np.where(np.isfinite(W[q]), G[q]-W[q], np.nan)
            for k in range(4):
                for v in range(5):
                    for x in range(NK): A[sex][k][v][x] += [t for t in e[:, v, x, k] if np.isfinite(t)]
            fo[sex].append(np.stack([C["at"][q, x]-E["true"]["ch"][q]*OK_[x] for x in range(NK)], 1)); wi[sex].append((C["W"][q]-E["true"]["wd"][q][:, None]*OK_[None, :, None], np.abs(E["true"]["wd"][q][:, None]*OK_[None, :, None])))
    r = lambda a: None if len(a) < 5 else round(float(np.median(np.abs(a))), 2); return {sex: [[[r(A[sex][k][v][x]) for x in range(NK)] for v in range(5)] for k in range(4)] for _, sex in two}, {sex: dict(middle=np.median(np.concatenate(fo[sex]), 0).round(1).T.tolist(), half=np.median(np.abs(np.concatenate(fo[sex])), 0).round(1).T.tolist()) for _, sex in two}, {sex: dict(half=np.median(np.abs(np.concatenate([a for a, _ in wi[sex]])), 0).round(2).T.tolist(), true=np.median(np.concatenate([a for _, a in wi[sex]]), 0).round(2).T.tolist()) for _, sex in two}
def by_table(D, C, parts, loud=0.):
    """the middle of the other singers, vowel by vowel and step by step, put on the mouth and folds that a singer has on low notes"""
    M = Fit(D, moves=False); M.go(((D["t"] < 3) & (D["o"] <= EDGE))*1., 1200); M.l = M.l*loud; w = D["w"]; up = (D["t"] < 3) & (D["o"] > .375); S = M.S; K = lin(np.clip(D["o"], 0, OK_[-1]), OK_); res, fo = np.zeros((len(w), 7)), np.zeros((len(w), HM)); hk = lin(np.log2(H), KN)
    med = lambda a: np.nan_to_num(np.nanmedian(a, 0))
    for i in range(S):
        u = D["s"] == i; ot = (D["man"] == D["man"][i]) & (np.arange(S) != i); m = med(C["m"][ot]); a = np.einsum("nk,nkj->nj", K[u], m[D["v"][u]])
        for k in range(4):
            if f"R{k+1}" in parts: res[u, k] = a[:, k]
        if "folds" in parts: f = med(C["real"][ot]); fo[u] = K[u]@f@hk.T
    e = num(miss(M, dict(res=T(res), folds=T(fo)))); q = np.array([((e[u]**2*w[u]).sum()/w[u].sum())**.5 for i in range(S) for u in [(D["s"] == i) & up]]); return {sex: pooled(q[D["man"] == g]) for g, sex in two}
def yardstick(true=(80, 100, 150, 220, 300)):
    """a tube with known resonances (near 500, 1500, 2500, 3500, 4500 Hz) at several notes, its shape without partials as in experiments/made-up/swap.py, and five resonances fitted to that shape: how much too wide they come out, doublings"""
    from scipy.signal import lfilter; from scipy.optimize import least_squares; from height_speech import shape, HZ; r = np.random.default_rng(0); SR, B = 44100, np.array(true, float); out = {}
    def model(q): f, b = np.exp(q[:5]), np.exp(q[5:10]); z = (HZ[:, None]/f)**2; return -4.343*np.log((1-z)**2+z*(b/f)**2).sum(1)+q[10]+q[11]*np.log2(HZ/500)
    for f0 in (110, 150, 200, 250, 300, 400):
        W = []
        for _ in range(60):
            F = np.array([500, 1500, 2500, 3500, 4500.])*np.exp(r.uniform(-1, 1, 5)*np.array([.3, .12, .08, .06, .05])); g = f0*np.exp(r.uniform(-.05, .05)); x = lfilter([1], [1, -.97], np.diff(np.floor(np.arange(SR)*g/SR+r.random()), prepend=0))
            for f, b in zip(F, B): p = np.exp(-np.pi*b/SR); a = [1, -2*p*np.cos(2*np.pi*f/SR), p*p]; x = lfilter([sum(a)], a, x)
            y = np.mean([shape(x+1e-6*r.normal(size=SR), SR, 20000+j*331, g) for j in range(4)], 0); u = (HZ > .8*g) & (HZ < 5200); q = least_squares(lambda q: np.r_[(model(q)-y)[u], (q[:5]-np.log(F))*20, (q[5:10]-np.log(B))*.3], np.r_[np.log(F), np.log(B*1.5), y.max(), -6], loss="soft_l1").x; W.append(np.log2(np.exp(q[5:10])/B))
        out[f0] = np.percentile(W, [50, 25, 75], axis=0).round(2).tolist()
    return out
def main():
    global LOOSE; import warnings; warnings.filterwarnings("ignore"); D = table(read()); J = dict(about="Pooled over singers: [median, lower quartile, upper quartile, singers]. One vote a singer. Steps: octaves over the low note, "+", ".join(LAB)+". Resonances in half steps against the low note, folds in dB against partial 1. See height.md.")
    J["resonances read from a shape without partials: too wide by, doublings (R1 to R5), at Hz"] = yardstick(); er = errors(D); J["error on singers who never were"] = {"resonances 1 to 4, i e a o u, by step, half steps (half of the singers within)": er[0], "folds, partials 1 2 3 4 6 9 14, by step, dB": er[1]}; J["scales"] = tables(D, er[0])[2]
    J["floor"] = {"another take of the same note": twice(D), "changes of the singer himself, learned from other takes": own(D)}; M, J["rules, tried on singers left out"] = test(D); J["missed"] = missed(D, num(miss(M, total=True))); E = made(D, still=True); Ms, o = test(E, only=["nothing"]); J["missed where nothing changes (made up)"] = dict(rule=o, **{k: {n: r for n, r in v.items() if "all vowels" in n} for k, v in missed(E, num(miss(Ms, total=True))).items()})
    LOOSE = 1.5; wid = lambda E: {sex: {f"R{k+1}": [(pooled(W[D["man"] == g][:, x, k]) or [None])[0] for x in range(NK)] for k in range(3)} for W in [change(E)[1]["W"]] for g, sex in two}; J["widths, doublings, by step"] = {"people": wid(D), "made up, as wide at every height": wid(made(D, 3)), "made up, .67 wider in an octave": wid(made(D, 3, widen=.67))}; LOOSE = .3
    for k in ("speech", "held"): J[dict(speech="speaking and singing", held="long held notes")[k]] = json.loads((HERE/f"height-{k}.json").read_text())
    (ROOT/"docs/research/height.json").write_text(json.dumps(J, separators=(",", ":")).replace('},"', '},\n"')); print("written")
if __name__ == "__main__": print(json.dumps(yardstick())) if sys.argv[1:] == ["yardstick"] else main()
