"""python3 -I tools/typical/larynx_fit.py [ours]   takes the voices of larynx_read.py apart: resonances for each vowel (many notes at once, because one note shows a resonance only where it has a partial) and one source for all vowels, then each single vowel again. Prints how closely it follows, in dB; the rest goes to refs/lem-singing/work/."""
import os; os.environ["OMP_NUM_THREADS"] = os.environ["OPENBLAS_NUM_THREADS"] = os.environ["MKL_NUM_THREADS"] = "2"
import sys, pickle, pathlib, concurrent.futures as cf, numpy as np
WORK = pathlib.Path(__file__).resolve().parents[2]/"refs/lem-singing/work"
VS = "iy ih eh ae aa ao ah uh uw er ax a i u e o".split(); R = 5
# where to begin: the vowels of a man from textbooks, as in src/plan.js
START = np.array([[290, 2230, 2950], [400, 1920, 2560], [550, 1770, 2490], [690, 1660, 2430], [740, 1110, 2450], [570, 850, 2430], [620, 1200, 2480], [450, 1050, 2300], [310, 900, 2230], [480, 1290, 1650], [600, 1250, 2480], [740, 1230, 2520], [300, 2220, 2980], [340, 1230, 2260], [490, 1880, 2520], [480, 860, 2450]], float)
WIDE = np.array([80, 100, 150, 200, 260], float); TOP = 7500; KN = np.log2(np.array([90, 180, 360, 720, 1440, 2880, 5760, 11520.])/1000)
def cells(T, keys):
    """median partials of every vowel on every note: levels [v, key, partial] and how loud each token is"""
    A = np.full((len(VS), len(keys), 90), np.nan); F0 = np.zeros((len(VS), len(keys))); n = np.zeros((len(VS), len(keys)), int)
    for i, v in enumerate(VS):
        for j, k in enumerate(keys):
            L = [t for t in T if t["v"] == v and t["key"] == k]; n[i, j] = len(L)
            if len(L) < 2: F0[i, j] = 440*2**((k-69)/12); continue
            H = np.array([level(t) for t in L]); ok = np.isfinite(H).mean(0) > .5; A[i, j, ok] = np.nanmedian(H[:, ok], axis=0); F0[i, j] = np.median([t["f0"] for t in L])
    return A, F0, n
def level(t):
    """partials in dB against the voice's own power from 200 to 4000 Hz; nothing where noise is as strong"""
    H = np.where(t["H"]-t["N"] > 4, t["H"], np.nan); f = t["f0"]*np.arange(1, 91); H = np.where(f < TOP, H, np.nan); k = np.isfinite(H) & (f > 80) & (f < 4000); return H-10*np.log10((10**(H[k]/10)).sum())
def torch_():
    import torch; torch.set_num_threads(2); torch.set_default_dtype(torch.float64); return torch
def res(torch, f, F, B): x = f/F; return -10*torch.log10((1-x*x)**2+(x*B/F)**2)
def notch(torch, f, Z, W, D): x = f/Z; a = (1-x*x)**2; return -10*torch.log10((a+(x*(W+D)/Z)**2)/(a+(x*W/Z)**2))
def hats(torch, f):
    """weights of the knots of the source, straight lines over the logarithm of the frequency"""
    x = torch.clamp((torch.log2(f/1000)-KN[0])/(KN[1]-KN[0]), 0, len(KN)-1.001); i = torch.floor(x); return torch.stack([torch.clamp(1-torch.abs(x-j), min=0) for j in range(len(KN))], -1)
BOX = np.array([[180, 1150], [650, 3300], [2100, 3800], [2700, 4500], [3300, 5000]], float)
def fit(J, starts, quick=None, pick=None):
    """J: [(name, tokens, keys)], voices that share a room and a microphone: what never moves, whoever sings, on whatever note, is not the voice's. quick: begin at an earlier answer. pick: which tokens count, for a second opinion"""
    torch = torch_(); h = np.arange(1, 91); G = len(J); V = len(VS); rows = []                                                # one row for each voice, vowel and note
    for g, (_, T, keys) in enumerate(J):
        A, F0, n = cells([t for t in T if pick is None or pick(t)], keys)
        rows += [(g, v, j, A[v, j], F0[v, j], n[v, j]) for v in range(V) for j in range(len(keys)) if n[v, j] >= 2]
    first = np.cumsum([0]+[len(x[2]) for x in J]); K = first[-1]; gi = np.array([r[0] for r in rows]); vi = np.array([r[1] for r in rows]); ki = np.array([first[r[0]]+r[2] for r in rows]); Y = np.array([r[3] for r in rows]); f = torch.tensor(np.array([r[4] for r in rows])[:, None]*h); ok = torch.tensor(np.isfinite(Y)); Y = torch.tensor(np.nan_to_num(Y)); w = ok*torch.tensor(np.sqrt(np.minimum([r[5] for r in rows], 20))/4.5)[:, None]*torch.clamp(1.25-f/9000, .3, 1)
    N = len(rows); hat = hats(torch, f); x = torch.log2(f/1000); lo, hi = np.log(BOX[:, 0]), np.log(BOX[:, 1]); FINE = 24; pos = torch.clamp(torch.log2(f/90)*3.9, 0, FINE-1.001); pi = torch.floor(pos).long(); pu = pos-pi; SAME = torch.tensor(np.array([[a == b for b in np.repeat(np.arange(G), np.diff(first))] for a in range(G)], float))
    SHAPES = [("F", (G, V, R)), ("B", (G, V, R)), ("up", (G, 3)), ("upB", (G, 3)), ("Z", (G, 3)), ("bend", (K, R)), ("S", (G, len(KN))), ("tilt", (K, 2)), ("low", (K, 3)), ("g", (N,)), ("C", (FINE,))]
    def unpack(p):
        q = {}; i = 0
        for name, shape in SHAPES: m = int(np.prod(shape)); q[name] = p[i:i+m].reshape(shape); i += m
        return q
    tl, th = torch.tensor(lo), torch.tensor(hi); box = lambda u: tl+(th-tl)*torch.sigmoid(u); unbox = lambda F: np.log((z := (np.clip(np.log(F), lo+.02, hi-.02)-lo)/(hi-lo))/(1-z))
    def still(q): return q["bend"]-(SAME.T@(SAME@q["bend"]/SAME.sum(1, keepdim=True)))                                          # what a note adds to the resonances of all vowels, in the mean nothing
    def parts(q):
        F = torch.exp(box(q["F"])[gi, vi]+still(q)[ki]); B = torch.exp(q["B"])[gi, vi]; up, uB, Z = torch.exp(q["up"])[gi], torch.exp(q["upB"])[gi], torch.exp(q["Z"])[gi]
        tract = sum(res(torch, f, F[:, i:i+1], B[:, i:i+1]) for i in range(R))+sum(res(torch, f, up[:, i:i+1], uB[:, i:i+1]) for i in range(3))+notch(torch, f, Z[:, :1], Z[:, 1:2], Z[:, 2:3]); low = torch.cat([q["low"][ki], torch.zeros(N, 87)], 1)
        src = (hat*q["S"][gi][:, None, :]).sum(2)+q["tilt"][ki][:, :1]*x+q["tilt"][ki][:, 1:]*x*x+low; return F, tract, src, q["C"][pi]*(1-pu)+q["C"][pi+1]*pu
    LB, LU, LZ = torch.log(torch.tensor(WIDE)), torch.log(torch.tensor([5600., 6900., 8300.])), torch.log(torch.tensor([4600., 250., 400.])); sq = lambda z: (z*z).sum()
    def held(p):
        """what is likely before anything is heard, as misses beside the ones from the sound"""
        q = unpack(p); L = box(q["F"]); H = torch.exp(L); mid = L.mean(1, keepdim=True); s, c = q["S"], q["C"]; soft = lambda z, a: torch.where(z > 0, z, 0*z)/a
        return torch.cat([z.reshape(-1) for z in ((q["B"]-LB)/.45, (L[:, :, 3:]-mid[:, :, 3:])/.05, 2.2*(mid[:, 0, 3]-np.log(3500))/.1, 2.2*(mid[:, 0, 4]-np.log(4050))/.1, soft(torch.tensor([180., 180, 250, 250])-(H[:, :, 1:]-H[:, :, :-1]), 40), soft(700-(torch.exp(q["up"][:, :1])-H[:, :, 4]), 40), still(q)/.08, .3*q["bend"], (q["upB"]-np.log(500))/.5, (q["up"]-LU)/.07, (q["Z"]-LZ)/torch.tensor([.07, .5, 1.5]), (s[:, 2:]-2*s[:, 1:-1]+s[:, :-2])/6, (s-s.mean(0))/12, q["tilt"]/3, q["low"]/4, (c[2:]-2*c[1:-1]+c[:-2])/4, c/8, .03*q["g"], .02*s)])
    def tract_(z, f): return sum(res(torch, f, torch.exp(z[:, i:i+1]), torch.exp(z[:, 5+i:6+i])) for i in range(R))+sum(res(torch, f, torch.exp(z[:, 10+i:11+i]), torch.exp(z[:, 13+i:14+i])) for i in range(3))+notch(torch, f, *[torch.exp(z[:, 16+i:17+i]) for i in range(3)])
    at = {}; i = 0
    for name, shape in SHAPES: m = int(np.prod(shape)); at[name] = np.arange(i, i+m).reshape(shape); i += m
    M = i; r_, c_ = np.nonzero(ok.numpy()); rr = torch.arange(len(r_)); flat = torch.zeros(len(r_), M)                       # what is a plain sum stays the same in every turn
    for a in range(len(KN)): flat[rr, at["S"][gi[r_], a]] += hat[r_, c_, a]
    flat[rr, at["tilt"][ki[r_], 0]] += x[r_, c_]; flat[rr, at["tilt"][ki[r_], 1]] += x[r_, c_]**2; flat[rr, at["g"][r_]] += 1; flat[rr, at["C"][pi[r_, c_]]] += (1-pu)[r_, c_]; flat[rr, at["C"][pi[r_, c_]+1]] += pu[r_, c_]
    for a in range(3): m = c_ == a; flat[rr[m], at["low"][ki[r_[m]], a]] += 1
    W_ = w[r_, c_]/2; keys_of = [np.arange(first[g], first[g+1]) for g in range(G)]
    def misses(p): q = unpack(p); _, tract, src, room = parts(q); return torch.cat([(Y-tract-src-room-q["g"][:, None])[r_, c_]*W_, held(p)])
    def slopes(p):
        q = unpack(p); z = torch.cat([box(q["F"])[gi, vi]+still(q)[ki], q["B"][gi, vi], q["up"][gi], q["upB"][gi], q["Z"][gi]], 1); J = flat.clone(); s = torch.sigmoid(q["F"]); dF = ((th-tl)*s*(1-s))[gi, vi]; t0 = tract_(z, f)
        for a in range(19):
            e = torch.zeros(19); e[a] = 1e-5; D = ((tract_(z+e, f)-t0)/1e-5)[r_, c_]
            if a < 5:
                J[rr, at["F"][gi[r_], vi[r_], a]] += D*dF[r_, a]; J[rr, at["bend"][ki[r_], a]] += D
                for g in range(G): m = np.flatnonzero(gi[r_] == g); J[torch.tensor(m)[:, None], torch.tensor(at["bend"][keys_of[g], a])[None]] -= (D[m]/len(keys_of[g]))[:, None]
            else: name, b = (("B", a-5) if a < 10 else ("up", a-10) if a < 13 else ("upB", a-13) if a < 16 else ("Z", a-16)); J[rr, at[name][gi[r_], vi[r_], b] if name == "B" else at[name][gi[r_], b]] += D
        return torch.cat([-J*W_[:, None], torch.func.jacfwd(held)(p)])
    def cost(r): m = len(r_); return float((4*(torch.sqrt(1+r[:m]**2)-1)).sum()+(r[m:]**2).sum())
    def settle(p, turns):
        """damped least squares; single partials that are far off count less"""
        r = misses(p); c = cost(r); damp = 1e-2; still_ = 0
        for _ in range(turns):
            J = slopes(p); u = torch.ones(len(r)); u[:len(r_)] = 2/torch.sqrt(1+r[:len(r_)]**2); A = (J*u[:, None]).T@J; g = J.T@(u*r); diag = torch.diagonal(A)
            for _ in range(8):
                step = torch.linalg.solve(A+torch.diag(damp*(diag+.01)), g); q = p-torch.clamp(step, -3, 3); r2 = misses(q); c2 = cost(r2)
                if c2 < c: break
                damp *= 6
            if c2 >= c: break
            still_ = still_+1 if c-c2 < .3 else 0; p, r, c, damp = q, r2, c2, max(damp*.25, 1e-7)
            if still_ > 3: break
        return p, c
    def begin(s, r3, r4, r5): Q = np.c_[START*[s, s, r3], np.full(V, r4), np.full(V, r5)]; Q[:, 2] = np.minimum(Q[:, 2], r4-250); return Q
    def whole(way): return np.r_[np.concatenate([unbox(begin(*way(name))).ravel() for name, *_ in J]), np.log(np.tile(WIDE, V*G)), np.tile(np.log([5600., 7000, 8300]), G), np.log([500.]*3*G), np.tile(np.log([4600., 250, 200]), G), np.zeros(K*R), np.tile(-12*KN/1.5-10, G), np.zeros(2*K), np.zeros(3*K), np.zeros(N), np.zeros(FINE)]
    best = None
    for p0 in ([quick] if quick is not None else [whole(s) for s in starts]):
        p, l = settle(torch.tensor(p0), 12 if quick is not None else 120)
        if best is None or l < best[0]: best = (l, p.numpy().copy())
    q = unpack(torch.tensor(best[1])); _, tract, src, room = parts(q); D = (Y-tract-src-room-q["g"][:, None]).numpy(); O = {}; st = still(q).numpy(); L = box(q["F"]).numpy()
    for g, (name, T, keys) in enumerate(J):                                                                                      # the source by itself at the exact notes, with what the room adds, which is the same for all
        ks = np.arange(first[g], first[g+1]); fk = torch.tensor(np.array([440*2**((k-69)/12) for k in keys])[:, None]*h); xk = torch.log2(fk/1000); a = torch.clamp(torch.log2(fk/90)*3.9, 0, FINE-1.001); b = torch.floor(a).long(); s = hats(torch, fk)@q["S"][g]+q["tilt"][ks][:, :1]*xk+q["tilt"][ks][:, 1:]*xk*xk+q["C"][b]*(1-a+b)+q["C"][b+1]*(a-b); s[:, :3] += q["low"][ks]; m = gi == g
        O[name] = dict(loss=best[0], keys=keys, F=np.exp(L[g]), FK=np.exp(L[g][:, None]+st[ks][None]), B=np.exp(q["B"][g].numpy()), up=np.exp(q["up"][g].numpy()), upB=np.exp(q["upB"][g].numpy()), Z=np.exp(q["Z"][g].numpy()), bend=st[ks], src=s.numpy(), miss=float(np.sqrt((D[m][(ok[m] & (f[m] < 5000)).numpy()]**2).mean())))
    O["p"] = best[1]; O["loss"] = best[0]; O["room"] = q["C"].numpy(); return O
def single(T, G, turns=25):
    """every vowel by itself, beginning at the answer for all of them, source as found there but free to be steeper or flatter: resonances and widths. Damped least squares on all of them at once"""
    torch = torch_(); T = [t for t in T if t["key"] in G["keys"]]; iv = [VS.index(t["v"]) for t in T]; ik = [G["keys"].index(t["key"]) for t in T]; H = np.array([level(t) for t in T]); f = torch.tensor(np.array([t["f0"] for t in T])[:, None]*np.arange(1, 91)); ok = torch.tensor(np.isfinite(H)); Y = torch.tensor(np.nan_to_num(H)); w = ok*torch.clamp(1.25-f/9000, .3, 1)
    F0 = torch.tensor(np.log(G["FK"][iv, ik])); B0 = torch.tensor(np.log(G["B"][iv])); fixed = torch.tensor(G["src"][ik])+sum(res(torch, f, G["up"][i], G["upB"][i]) for i in range(3)); n = len(T); x = torch.log2(f/1000); M = 2*R+3; sd = torch.tensor([.08]*R+[.35]*R+[.06, 1.5, 10.])
    def misses(p):
        z = p*sd; F, B = torch.exp(F0+z[:, :R]), torch.exp(B0+z[:, R:2*R]); m = fixed+sum(res(torch, f, F[:, i:i+1], B[:, i:i+1]) for i in range(R))+notch(torch, f, G["Z"][0]*torch.exp(z[:, 2*R:2*R+1]), G["Z"][1], G["Z"][2])+z[:, 2*R+1:2*R+2]*x+z[:, 2*R+2:]; return torch.cat([(Y-m)*w/2, p[:, :M-1], torch.clamp(150-(F[:, 1:]-F[:, :-1]), min=0)/40, .1*p[:, M-1:]], 1)
    p = torch.zeros(n, M); damp = torch.full((n,), .1); r = misses(p); cost = lambda r: (2*(torch.sqrt(1+r**2)-1)).sum(1); c = cost(r); eye = torch.eye(M)[None]
    for _ in range(turns):
        J = torch.stack([(misses(p+1e-4*torch.eye(M)[i])-r)/1e-4 for i in range(M)], 2); u = 1/torch.sqrt(1+r**2); A = (J*u[:, :, None]).transpose(1, 2)@J; g = (J*(u*r)[:, :, None]).sum(1); step = torch.linalg.solve(A+damp[:, None, None]*(eye+torch.diag_embed(torch.diagonal(A, dim1=1, dim2=2))), g[:, :, None])[:, :, 0]; q = p-torch.clamp(step, -.8, .8); r2 = misses(q); c2 = cost(r2); good = c2 < c; p = torch.where(good[:, None], q, p); r = torch.where(good[:, None], r2, r); c = torch.where(good, c2, c); damp = torch.where(good, damp*.3, damp*5).clamp(1e-6, 1e6)
    z = p*sd; F, B = torch.exp(F0+z[:, :R]).numpy(), torch.exp(B0+z[:, R:2*R]).numpy(); return [dict(who=t["who"], reg=t["reg"], key=t["key"], take=t["take"], j=t["j"], v=t["v"], f0=t["f0"], F=F[i], B=B[i], tilt=float(z[i, 2*R+1]), Z=float(G["Z"][0]*torch.exp(z[i, 2*R])), miss=float(torch.sqrt((((r[i, :90]*2)**2).sum())/ok[i].sum())), true=t.get("F")) for i, t in enumerate(T)]
SIZE = {"high": 1.08, "highlight": 1.08, "low": .92, "small": 1.12, "even": 1}
def STARTS():
    """the same places for everybody, and places that already know who is high"""
    for s in (1, 1.1): yield lambda who, s=s: (s, 1.12*s**.5, 3450*s**.5, 4000*s**.5)
    for s in (1.02, 1.1): yield lambda who, s=s: (s*SIZE.get(who[0], 1), 1.15*SIZE.get(who[0], 1), 3500*SIZE.get(who[0], 1), 4050*SIZE.get(who[0], 1))
def begun(a): J, i = a; return fit(J, [list(STARTS())[i]])
def alone(a): return a[0], single(a[1], a[2])
def groups(mine):
    V, _ = pickle.load(open(WORK/("ours.pkl" if mine else "read.pkl"), "rb")); J = []
    for w in sorted({t["who"] for t in V}):
        for reg, lo, hi in (("M1", 45, 57), ("M2", 61, 69)): L = [t for t in V if t["who"] == w and lo <= t["key"] <= hi]; J.append(((w, reg), [dict(t, reg=reg) for t in L], sorted({t["key"] for t in L})))
    return J
if __name__ == "__main__":
    mine = "ours" in sys.argv; J = groups(mine); sets = [("base", "high", "low"), ("base", "small", "wide"), ("base", "light", "highlight"), ("base", "even", "root")] if mine else [("neutral", "high", "low")]; O = {}
    with cf.ProcessPoolExecutor(5) as ex:
        L = [([j for j in J if j[0][0] in s], i) for s in sets for i in range(4)]; R_ = list(ex.map(begun, L)); per = {j[0]: j for j in J}; todo = []
        for q, s in enumerate(sets):
            fits = R_[4*q:4*q+4]; best = min(fits, key=lambda r: r["loss"]); print(s, "from four beginnings:", *[f"{r['loss']:.0f}" for r in fits]); O[s] = [best, {}]; todo += [(s, n) for n in best if isinstance(n, tuple)]
        for (s, n), (_, S) in zip(todo, ex.map(alone, [(n, per[n][1], O[s][0][n]) for s, n in todo])): O[s][1][n] = S
    for s in O:
        for n, S in O[s][1].items(): print(n, "follows the vowels within %.1f dB below 5 kHz," % O[s][0][n]["miss"], len(S), "single vowels")
    pickle.dump(O, open(WORK/("fit-ours.pkl" if mine else "fit.pkl"), "wb"))
