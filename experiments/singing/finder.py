"""The body finder: a model of a voice run backwards. From a sound to the throat that made it (Izzie's idea, 2026-12-29).
A person is the same all the time: how long the throat is, where resonance 4 lies and the distance of those above it, how wide resonances are, a colour (that of the microphone too), the shape of the folds. A moment (10 ms) is where resonances 1 to 3 lie, how steeply the partials fall, how strong the 1st is beside that, and how loud it is. It does not know which vowel is sung, so that it cannot read a vowel out of a book instead of out of the sound, and it says how sure it is: on high notes the partials lie far apart and R1 may lie under the note.
python3 -I experiments/singing/finder.py check [people] [seconds]   on throats that never were, out of the tube of anatomy.py (another formula than the finder's), whose resonances are known: how far off, by pitch
python3 -I experiments/singing/finder.py ours <wav of ../made-up/sung.mjs with TRACKS=1> ...   the same on our own singers, by what the engine says
python3 -I experiments/singing/finder.py people man|high|warm <folder to keep what was read> <wav> ...   the bodies of many, every clip one person: middle and quartiles
from finder import read, find   read(x, kind) -> partials; find([clips of one person], man) -> person, moments"""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../made-up"), os.path.join(HERE, "../../tools/typical")]
ARGS = sys.argv[1:]; sys.argv = ["", "x"]; os.environ.setdefault("KIND", "high")
import numpy as np, torch; import concurrent.futures as cf
dev = "cuda" if torch.cuda.is_available() else "cpu"; HM = 48; H = np.arange(1, HM+1); STEP = .01; TOP = 8000; KN = np.log2([1, 2, 3, 4, 6, 9, 14, 48]); CK = np.geomspace(150, 9000, 12)
T = lambda a: torch.tensor(np.asarray(a, np.float32), device=dev); lin = lambda x, k: np.stack([np.interp(x, k, np.eye(len(k))[i]) for i in range(len(k))], -1)

def read(x, kind, track=None):
    """partials and what lies between them, dB, every 10 ms where there is a voice: dict(t, f0, P, N, run), run: number of the stretch without a gap. track: (Hz every 5 ms, 0 = no voice) if it is known"""
    import phases as ph_, alike as A, beside as B; SR = B.SR; M, L = 256, 4; A.KIND = kind
    if track is not None: keep = A.follow; A.follow = lambda x, lo, hi: np.asarray(track, float)
    ph, voiced, _ = ph_.track(x)
    if track is not None: A.follow = keep
    n = int(ph[-1]*M); u = np.interp(np.arange(n)/M, ph, np.arange(len(x))); m = len(x)//2*2; y = np.fft.irfft(np.r_[np.fft.rfft(x[:m]), np.zeros(m*3//2)], m*4)*4; y = np.interp(u*4, np.arange(m*4), y); v = np.interp(np.arange(n)/M, ph, voiced.astype(float)); sm = np.interp(np.arange(n)/M, ph, np.arange(len(x))/SR); w = np.hanning(M*L+1)[:-1]; f0 = np.gradient(ph)*SR
    last = sm[-1]-.03; out = []; j = 0; every = STEP
    for t in np.arange(.03, last, every):
        c = int(np.interp(t, np.arange(len(x))/SR, ph)*M); a = c-M*L//2
        if a < 0 or a+M*L > n or v[a+M//2:a+M*L-M//2].min() < .99: continue
        s = np.zeros((HM, 2))
        for d in (-M//4, 0, M//4):                                                # three places a quarter of a turn apart, or one strong pulse decides
            q = y[max(0, a+d):max(0, a+d)+M*L]
            if len(q) < M*L: continue
            C = abs(np.fft.fft(q*w)/w.sum())**2; k = H*L; s += np.c_[C[k], (C[k-2]+C[k+2])/2]
        out.append((t, float(np.interp(t, np.arange(len(x))/SR, f0)), *s.T))
    t = np.array([o[0] for o in out]); return dict(t=t, f0=np.array([o[1] for o in out]), P=10*np.log10(np.array([o[2] for o in out])+1e-13), N=10*np.log10(np.array([o[3] for o in out])+1e-13), run=np.cumsum(np.r_[0, np.diff(t) > STEP*3.5]))

B0 = np.log2([80, 100, 150]); UP4 = [(3450, 960), (4150, 1120)]; NEUT = [(.87, 1), (1, 1)]
def codes():
    """places of R1 R2 R3 for a woman of usual size, half steps; and what speaks against each of them before anything is heard"""
    g = lambda a, b, n: 12*np.log2(np.geomspace(a, b, n)); a, b, c = np.meshgrid(g(240, 1200, 24), g(650, 3200, 28), g(1700, 4100, 13), indexing="ij"); R = np.stack([a, b, c], -1).reshape(-1, 3); h = 2**(R/12); ok = (h[:, 1] > 1.2*h[:, 0]) & (h[:, 2] > 1.13*h[:, 1]) & (h[:, 1] < 3500-1.55*np.maximum(0, h[:, 0]-300)); R, h = R[ok], h[ok]; return R, before(T(R)).cpu().numpy()
def before(R):
    """R in half steps, for a woman of usual size"""
    h = 2**(R/12); r3 = 2800+.42*(h[..., 1]-1500).clamp(min=0); z = (R[..., 2]-12*torch.log2(r3))/1.5; far = (h[..., 1]-(3000-1.6*(h[..., 0]-300).clamp(min=0))).clamp(min=0)/250; low = (330-h[..., 0]).clamp(min=0)/40; return torch.where(z.abs() < 2.5, z**2/2, 1.25*z.abs())+far**2/2+low**2/2
def poles(lF, c, b):
    """dB of resonances at c (half steps) with widths b (log2 Hz), F: half steps"""
    z = 2**((lF[..., None, :]-c[..., None])/6); r = 2**(2*b-c/6); return -4.343*torch.log((1-z)**2+z*r[..., None]+1e-9)
class Finder:
    def __init__(s, D, man, size=None):
        s.D, s.man = D, man; F = D["f0"][:, None]*H; s.F, s.lF, s.lh = T(F), T(12*np.log2(F)), T(np.log2(H)); Y = D["P"]; Y = Y-Y.max(1, keepdims=True); s.Y = T(Y)
        s.w = T((F < TOP)*np.clip((D["P"]-D["N"]-3)/6, 0, 1)*np.clip((Y+75)/10, 0, 1)*np.minimum(1, 8/H)*np.where(F < 4500, 1, .5)); n = len(F); s.n = n; s.same = T(np.diff(D["run"]) == 0); s.HK = T(lin(np.log2(H), KN)); s.CH = T(lin(np.log(np.clip(F, 150, 9000)), np.log(CK)))
        s.X = torch.stack([torch.ones(HM, device=dev), -s.lh, (s.lh == 0).float()], -1); s.L = T(np.diag([1e-6, 1/2.2**2, 1/4**2])); s.SD = 3.
        z = lambda *a: torch.zeros(*a, device=dev, requires_grad=True); s.size = torch.tensor([12*np.log2(.87) if man else 0. if size is None else size], device=dev, dtype=torch.float32, requires_grad=True); s.r4, s.st, s.wid, s.col, s.fo = z(1), z(1), z(3), z(12), z(8); s.R = None
    def person(s): return [s.size, s.r4, s.st, s.wid, s.col, s.fo]
    def upper(s):
        a, b = UP4[1]; r = a*2**((s.size+s.r4)/12); d = b*2**((s.size+s.st)/12); c = 12*torch.log2(r+d*torch.arange(12, device=dev)); f = 2**(c/12); return poles(s.lF, c[None].expand(s.n, -1), torch.log2(55+14*f/1000+6*(f/1000)**2)[None].expand(s.n, -1)).sum(1)
    def fixed(s): return s.upper()+(s.CH*s.col).sum(-1)+s.HK@s.fo-7.5*s.lh
    def path(s, many=160):
        """the best way through all places, for every stretch"""
        with torch.no_grad():
            R, p = codes(); R, p = T(R), T(p); C = R+s.size; Y = s.Y-s.fixed(); cost = []; ba = T(B0)+s.wid; XtW = s.w[:, :, None]*s.X; A = torch.linalg.inv(torch.einsum("nhi,hj->nij", XtW, s.X)/s.SD**2+s.L)
            for i in range(0, s.n, 64):
                t = poles(s.lF[i:i+64, None], C[None], ba[None, None].expand(1, len(C), 3)).sum(2); e = Y[i:i+64, None]-t; b = torch.einsum("nhi,nch->nci", XtW[i:i+64], e)/s.SD**2; q = (s.w[i:i+64, None]*e*e).sum(-1)/s.SD**2-torch.einsum("nci,nij,ncj->nc", b, A[i:i+64], b); cost.append(q*.5*.6+p)
            cost = torch.cat(cost); v, k = cost.topk(many, 1, largest=False); Z = R[k]; back = []; now = v[0]
            for j in range(1, s.n):
                if s.same[j-1] > 0: d = ((Z[j-1][:, None]-Z[j][None])/T([1.3, 1.3, 1.])); d = (d**2).sum(-1)/2; tot = now[:, None]+torch.where(d < 6, d, 6+(d-6).clamp(min=0)**.5); m, b = tot.min(0); now = m+v[j]; back.append(b)
                else: b = torch.full((many,), int(now.argmin()), device=dev); now = now.min()+v[j]; back.append(b)
            q = int(now.argmin()); way = [q]
            for b in reversed(back): q = int(b[q]); way.append(q)
            way = torch.tensor(way[::-1], device=dev); s.R = (Z[torch.arange(s.n), way]).clone(); return s.R
    def parts(s, R, m): return s.fixed()+poles(s.lF, R+s.size, (T(B0)+s.wid)[None].expand(s.n, -1)).sum(1)+m@s.X.T
    def refine(s, steps=500, person=True):
        R = s.R.detach().clone().requires_grad_(True); m = torch.zeros(s.n, 3, device=dev)
        with torch.no_grad(): e = s.Y-s.fixed()-poles(s.lF, R+s.size, (T(B0)+s.wid)[None].expand(s.n, -1)).sum(1); XtW = s.w[:, :, None]*s.X; m = torch.linalg.solve(torch.einsum("nhi,hj->nij", XtW, s.X)/9+s.L, torch.einsum("nhi,nh->ni", XtW, e)/9)
        m = m.clone().requires_grad_(True); O = torch.optim.Adam([dict(params=[R], lr=.08), dict(params=[m], lr=.15)]+([dict(params=s.person(), lr=.04)] if person else []))
        for k in range(steps):
            if k == int(steps*.7): [g.update(lr=g["lr"]*.25) for g in O.param_groups]
            O.zero_grad(); e = (s.Y-s.parts(R, m))/s.SD; a = e.abs(); l = .6*(s.w*torch.where(a < 2, a*a/2, 2*a-2)).sum()+before(R).sum()+(m[:, 1]**2).sum()/2/2.2**2+(m[:, 2]**2).sum()/2/4**2
            d = (R[1:]-R[:-1])/T([.7, .7, .6]); l = l+(s.same[:, None]*(torch.sqrt(1+d*d)-1)*2).sum(); d = (m[1:, 1:]-m[:-1, 1:])/T([.5, 1.]); l = l+(s.same[:, None]*d*d/2).sum(); q = lambda x, v: ((x/v)**2).sum()/2*8
            l = l+q(s.size-(12*np.log2(.87) if s.man else 0), 1.6)+q(s.r4, 1.)+q(s.st, 1.)+q(s.wid, .4)+q(s.col, 5)+q(s.col[2:]-2*s.col[1:-1]+s.col[:-2], 3)+q(s.fo, 4); l.backward(); O.step()
        s.R, s.m = R.detach(), m.detach(); return float(l.detach())/s.n
    def sure(s):
        """how far off every moment may be by itself, half steps and dB, if the model is right: spread of R1 R2 R3, slope, 1st partial"""
        with torch.no_grad():
            J = []; y = s.parts(s.R, s.m)
            for j in range(3): d = torch.zeros(3, device=dev); d[j] = .1; J.append((s.parts(s.R+d, s.m)-y)/.1)
            J = torch.cat([torch.stack(J, -1), s.X[None].expand(s.n, -1, -1)], -1); I = torch.einsum("nhi,nh,nhj->nij", J, s.w*.6/s.SD**2, J)+torch.diag(T([1/36, 1/36, 1/4, 1e-6, 1/2.2**2, 1/16])); return torch.linalg.inv(I).diagonal(dim1=1, dim2=2).sqrt()[:, [0, 1, 2, 4, 5]].cpu().numpy()
    def go(s, rounds=2):
        for k in range(rounds): s.path(); s.refine(STEPS[k == rounds-1])
        n = lambda x: x.detach().cpu().numpy(); s.size.requires_grad_(False), s.r4.requires_grad_(False), s.st.requires_grad_(False); return dict(R=2**(n(s.R+s.size)/12), slope=n(s.m[:, 1]), first=n(s.m[:, 2]), sure=s.sure(), miss=n(torch.sqrt((s.w*(s.Y-s.parts(s.R, s.m))**2).sum(1)/s.w.sum(1))), size=float(2**(s.size/12)), r4=float(UP4[1][0]*2**((s.size+s.r4)/12)), step=float(UP4[1][1]*2**((s.size+s.st)/12)), wide=n(2**s.wid), colour=n(s.col), folds=n(s.fo))
def find(clips, man, rounds=2):
    """clips: what read() gave, all of one person"""
    D = {k: np.concatenate([c[k] for c in clips]) for k in ("t", "f0", "P", "N")}; r, o = [], 0
    for c in clips: r.append(c["run"]+o); o = r[-1][-1]+1 if len(r[-1]) else o
    D["run"] = np.concatenate(r); return dict(D, **Finder(D, man).go(rounds))

def never(a):
    """somebody who never was: a throat of anatomy.py that goes from vowel to vowel, folds of another formula, breath. -> sound, pitch every 5 ms, truth every 10 ms (R1 to R4, slope), size"""
    seed, man, lo, hi, secs = a; import anatomy as an, beside as B; r = np.random.default_rng(seed); S = an.S["man_story2008" if man and seed % 2 else "male_model" if man else "female_model"]; V = list(S); SR = B.SR; long = np.exp(r.normal(0, .06)); back = np.exp(r.normal(0, .06)); wide = np.exp(r.normal(0, .12)); wob = np.exp(np.convolve(r.normal(0, .25, 60), np.hanning(9)/4, "same")[:44])
    def shape(v): return np.array(S[v]["areas_cm2"])*wide*wob, S[v]["section_cm"]*long*np.where(np.arange(44) < 22, back, 1/back)
    n = int(secs/STEP); at = np.arange(n)*STEP; notes, t = [], 0
    while t < secs: d = r.uniform(.18, .7); notes.append((t, t+d, 12*np.log2(r.uniform(lo, hi)), V[r.integers(len(V))], r.uniform(-8, 0))); t += d
    key, A, dx, lev = np.zeros(n), np.zeros((n, 44)), np.zeros((n, 44)), np.zeros(n)
    for a_, b_, k, v, l in notes: q = (at >= a_) & (at < b_); s = shape(v); key[q], A[q], dx[q], lev[q] = k, np.log(s[0]), s[1], l
    calm = lambda x, m: np.apply_along_axis(lambda y: np.convolve(np.pad(y, m//2, mode="edge"), np.hanning(m+2)[1:-1]/np.hanning(m+2)[1:-1].sum(), "valid"), 0, x); key, lev = calm(key[:, None], 9)[:, 0], calm(lev[:, None], 9)[:, 0]; A, dx = np.exp(calm(A, 11)), calm(dx, 11); key = key+.4*np.sin(2*np.pi*5.5*at)*np.clip(np.sin(at*1.3), 0, 1); f0 = 2**(key/12)
    slope = r.uniform(10, 14)-6*.3*lev/8+calm(r.normal(0, 4, (n, 1)), 41)[:, 0]; first = r.uniform(-1, 5); bump = np.convolve(r.normal(0, 2.5, HM+8), np.ones(3)/3, "same")[:HM]*np.minimum(1, H/3); mic = np.interp(np.log(np.arange(50, 9001, 10)), np.log(np.geomspace(50, 9000, 12)), r.normal(0, 2, 12)); L, true = [], np.zeros((n, 4)); hz = an.F
    for j in range(0, n, 2):                                                       # the tube every 20 ms
        def tube(loss, pockets):
            t = an.Throat.__new__(an.Throat); t.A, t.dx, t.loss = A[j], dx[j].mean(), loss; t.fl = np.ones(44); t.at = {}
            for x, y in pockets: k = int(round(x/t.dx)); t.at[k] = t.at.get(k, 0)+y
            t.M = [an.line(a, d, loss) for a, d in zip(A[j], dx[j])]; t.zr = an.lips(A[j][-1]); return t.voice()
        y = tube(5., an.sinuses(woman=not man)); pk = an.peaks(tube(.6, an.sinuses(woman=not man)), 150, 9000); true[j:j+2] = (pk+[np.nan]*4)[:4]; h = f0[j]*H; q = h < 9000; g = np.full(HM, -200.); g[q] = 20*np.log10(np.interp(h[q], hz, y))+np.interp(h[q], np.arange(50, 9001, 10), mic); g += -slope[j]*np.log2(H)-first*(H > 1)+bump+lev[j]; L.append(g)
    N = int(secs*SR); ts = np.arange(N)/SR; f = np.interp(ts, at, f0); ph = 2*np.pi*np.cumsum(f)/SR; L = 10**(np.array(L)/20); x = np.zeros(N)
    for k in range(HM): x += np.interp(ts, at[::2], L[:, k])*np.cos((k+1)*ph+k*k*.05)*((k+1)*f < 9500)
    e = np.sqrt(np.convolve(x*x, np.ones(480)/480, "same")); z = np.fft.rfft(r.normal(size=N)); fr = np.fft.rfftfreq(N, 1/SR); z = np.fft.irfft(z*np.clip(fr/3000, .1, 1.5), N); x = x+z/z.std()*e*10**(r.uniform(-38, -26)/20)
    return x/abs(x).max()*.5, np.interp(np.arange(int(secs/.005))*.005, at, f0), dict(t=at, R=true, slope=slope, f0=f0), long
def table(E):
    for lo, hi in BANDS:
        q = (E[:, 0] >= lo) & (E[:, 0] < hi)
        if q.sum() > 100: print(f"  {lo}-{hi} Hz", q.sum(), " | ".join(f"R{j+1}: half within {np.nanmedian(abs(E[q, 1+j])):.1f}, 80% {np.nanpercentile(abs(E[q, 1+j]), 80):.1f}, middle {np.nanmedian(E[q, 1+j]):+.1f}, says {np.median(E[q, 4+j]):.1f}" for j in range(3)))
STEPS = (150, 300)                                                            # of the fit, in every round but the last, and in the last
BANDS = [(110, 160), (160, 230), (230, 330), (330, 460), (460, 650)]
def job(a): x, tr, W, long = never(a); return read(x, "man" if a[1] else "high", tr), W, long
def check(people=12, secs=12.):
    J = [(s, s < people, *((90, 420) if s < people else (160, 640)), secs) for s in range(2*people)]
    with cf.ProcessPoolExecutor(16) as ex: got = list(ex.map(job, J))
    for man in (True, False):
        E, size = [], []
        for (seed, m, *_), (D, W, long) in zip(J, got):
            if m != man: continue
            G = find([D], man); k = np.clip(np.round(G["t"]/STEP).astype(int), 0, len(W["t"])-1); E.append(np.c_[G["f0"], 12*np.log2(G["R"]/W["R"][k, :3]), G["sure"][:, :3], G["miss"], 12*np.log2(W["R"][k, 0]/G["f0"])]); size.append((long, G["size"]))
        E = np.concatenate(E); print("men" if man else "women", len(E), "moments; model misses", np.median(E[:, 7]).round(1), "dB; length of the throat against size found, correlation", np.corrcoef(np.log(np.array(size).T))[0, 1].round(2))
        table(E)
def clip(f, kind=None, to=None):
    """a recording as read() wants it, by our own pitch follower; what was read is kept beside it, or in the folder `to`"""
    import beside as B; keep = f[:-4]+".read.npz" if to is None else os.path.join(to, os.path.basename(f)[:-4]+".read.npz")
    if os.path.exists(keep) and os.path.getmtime(keep) > os.path.getmtime(f): return dict(np.load(keep))
    D = read(B.load(f), kind or ("man" if os.path.basename(f).startswith("m") else "high")); np.savez(keep, **D); return D
def ours(files):
    with cf.ProcessPoolExecutor(12) as ex: got = list(ex.map(clip, files))
    E = {True: [], False: []}
    for f, D in zip(files, got):
        man = os.path.basename(f).startswith("m"); W = np.array(json.load(open(f[:-4]+".tracks.json"))); G = find([D], man); k = np.clip(np.searchsorted(W[:, 0], G["t"]), 0, len(W)-1); ok = abs(W[k, 0]-G["t"]) < .02; e = 12*np.log2(G["R"]/W[k, 2:5]); e[~ok] = np.nan; E[man].append(np.c_[G["f0"], e, G["sure"][:, :3], G["miss"]]); print(os.path.basename(f), len(D["t"]), "size", round(G["size"], 3), "R4", round(G["r4"]), "every", round(G["step"]), "true R4", round(float(np.median(W[:, 5]))), "wide", G["wide"].round(2), "miss", np.median(G["miss"]).round(1), "pitch off", np.nanpercentile(abs(12*np.log2(G["f0"]/W[k, 1])), 95).round(2))
    for man in E:
        if E[man]: print("men" if man else "women"); table(np.concatenate(E[man]))
def person(D, man):
    """one row for a person: name -> number"""
    G = find([D], man); w = np.isfinite(G["miss"]); R = 12*np.log2(G["R"]); return G, dict(size=G["size"], R4=G["r4"], step=G["step"], wide1=G["wide"][0], wide2=G["wide"][1], wide3=G["wide"][2], f0=float(np.median(G["f0"])), miss=float(np.median(G["miss"][w])), R1lo=2**(np.percentile(R[:, 0], 10)/12), R1hi=2**(np.percentile(R[:, 0], 90)/12), R2lo=2**(np.percentile(R[:, 1], 10)/12), R2hi=2**(np.percentile(R[:, 1], 90)/12), R3mid=2**(np.median(R[:, 2])/12))
def people(kind, to, files):
    os.makedirs(to, exist_ok=True)
    with cf.ProcessPoolExecutor(14) as ex: got = list(ex.map(clip, files, [kind]*len(files), [to]*len(files)))
    P = [person(D, kind == "man")[1] for D in got if len(D["t"]) > 80]; print(kind, len(P), "people")
    for k in P[0]: a = np.percentile([p[k] for p in P], [25, 50, 75]); print(f"  {k:6} {a[1]:8.2f} [{a[0]:.2f}, {a[2]:.2f}]")
if __name__ == "__main__":
    if ARGS and ARGS[0] == "check": check(*[int(a) for a in ARGS[1:]])
    if ARGS and ARGS[0] == "ours": ours(ARGS[1:])
    if ARGS and ARGS[0] == "people": people(ARGS[1], ARGS[2], ARGS[3:])
