"""python3 -I tools/typical/courses.py [groups]: courses through time, a hundred points a second: pitch, loudness, the partials (four cycles of the folds at a time), the noise between them, and resonances 1 to 4 followed through every voiced stretch.
Kept in work/ear/courses.pkl. `check`: how wrong the resonances are on our own voices, where the engine knows them."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import throat; from throat import model, fit, lengths, PATTERN, B0, KC, KB, LN, slide, envelope; from hear import *
W4, HT, F100 = 4, 48, 100; TOPF = 5200; LONGS = {}
def shorter(p):
    """how much shorter the throat is than the middle of all, from the averaged treble, as lengths() has it"""
    k = str(p); base = json.loads((HERE/"lengths.json").read_text())
    EVERY.update({str(q): f"{c}/{w}" for c, w, q in everybody()} if not EVERY else {}); return base.get(EVERY[k], [1.])[0] if k in EVERY else None
EVERY = {}
def follow(F, L, A, T0, mu, rounds=6, still=(.05, .045, .03, .02, .02, .02, .02), loose=(.35, .3, .08, .05, .07, .07, .07), sig=3.):
    """resonances of a voiced stretch, all frames together: partials F (Hz), L (dB), weights A, frames x partials. A frame may differ from the one before by about `still` (shares of itself), and from the pattern of the throat by `loose`"""
    n, K = len(F), KC; T = T0.copy(); Q = np.diag(1/np.array(still)**2)*sig**2; R = np.linalg.inv(np.diag(np.array(loose)**2)+.02**2)*sig**2; flat = lambda Y: Y-(Y*A**2).sum(1, keepdims=True)/((A**2).sum(1, keepdims=True)+1e-9); Y0 = flat(L); fixed = T[:, K:].copy(); lam = 1.
    def cost(U): e = Y0-flat(model(np.c_[U, fixed], F)); a = np.abs(e); h = np.where(a < 6, e*e, 12*a-36); d = np.diff(U, axis=0); return (A*A*h).sum()+np.einsum("ik,kl,il->", d, Q, d)+np.einsum("ik,kl,il->", U-mu, R, U-mu)
    U = T[:, :K]; c0 = cost(U)
    for _ in range(rounds):
        Y, J = model(np.c_[U, fixed], F, True); J = J[:, :K]; e = Y0-flat(Y); w = A*np.minimum(1, 6/np.maximum(np.abs(e), 1e-9))**.5; J = (J-(J*(A**2)[:, None]).sum(2, keepdims=True)/((A**2).sum(1)[:, None, None]+1e-9))*w[:, None]; H = J@J.transpose(0, 2, 1)+R; g = np.einsum("ikm,im->ik", J, e*w)-(U-mu)@R; d = np.diff(U, axis=0)@Q
        if n > 1: H[:-1] += Q; H[1:] += Q; g[:-1] += d; g[1:] -= d
        for _ in range(4):
            D = H+lam*np.einsum("ikk->ik", H)[:, None]*np.eye(K)*.1; B = np.empty_like(D); z = np.empty_like(g); B[0] = D[0]; z[0] = g[0]       # neighbours only: from the first frame to the last and back
            for i in range(1, n): B[i] = D[i]-Q@np.linalg.solve(B[i-1], Q); z[i] = g[i]+Q@np.linalg.solve(B[i-1], z[i-1])
            x = np.empty_like(g); x[-1] = np.linalg.solve(B[-1], z[-1])
            for i in range(n-2, -1, -1): x[i] = np.linalg.solve(B[i], z[i]+Q@x[i+1])
            V = U+np.clip(x, -.3, .3); c1 = cost(V)
            if c1 < c0: U, c0, lam = V, c1, lam/4; break
            lam = lam*6+.1
        else: break
    return U
def job(p, resonances=True):
    try: T = Take(p)
    except Exception: return None
    if not T.v.any() or not T.J: return None
    x4 = spline_filter1d(resample_poly(T.x, 2, 1), order=3); n = int(T.n/2); g100 = np.arange(n)*2; out = dict(E=T.E[::2][:n].astype(np.float32), c=np.where(T.v, T.c, np.nan)[::2][:n].astype(np.float32), ref=T.ref, J=T.J, N=T.N, kind="")
    for nm, lo, hi in (("low", 80, 1000), ("mid", 1000, 2000), ("hi", 2000, 4000), ("up", 4000, 7000), ("pres", 1000, 4500)): out[nm] = level(T.x, lo, hi, 353)[:T.n][::2][:n].astype(np.float32)
    P = np.full((n, HT), np.nan, np.float32); Z_ = np.full((n, 5), np.nan, np.float32); FR_ = np.full((n, KC), np.nan, np.float32); f0t = np.full(n, np.nan, np.float32); S0 = []
    for a, b in runs(T.f > 0):
        if b-a < .09*FR or a < 12 or b+30 > T.n or T.E[a:b].max() < T.ref-26: continue
        f = T.f.copy(); g = steadied(f, a, b-1, x4); g = f if g is None else g; Z, at = cut(x4, g, a, b-1); m = len(Z)
        if m < W4+4: continue
        i = np.arange(0, m-W4+1); w = np.hanning(W4*C+1)[:-1]; S = rfft(np.stack([Z[k:k+W4].ravel() for k in i])*w, axis=1)[:, :HT*W4+W4]*2/(W4*C); H = np.arange(1, HT+1); q = np.abs(S)**2; p1 = q[:, H*W4]; no = (q[:, H*W4+2]+q[:, H*W4-2])/2*W4/1.5; c = at[np.minimum(i+W4//2, len(at)-1)]; t = np.arange(int(np.ceil(c[0]/2)), int(c[-1]/2)+1); t = t[t < n]
        if len(t) < 6: continue
        f0 = np.interp(t*2, np.arange(T.n), g); sm = lambda y: np.stack([np.interp(t*2, c, np.convolve(np.pad(y[:, k], 1, "edge"), np.ones(3)/3, "valid")) for k in range(y.shape[1])], 1); p1, no = sm(p1), sm(no); P[t] = db(p1); f0t[t] = f0; Fz = f0[:, None]*H
        for k, (lo, hi) in enumerate(((0, 1000), (1000, 2000), (2000, 4000), (4000, 7000))): u = (Fz >= lo) & (Fz < hi); Z_[t, k] = db((p1*u).sum(1)+1e-13)-db((no*u).sum(1)+1e-13)
        Z_[t, 4] = db((no*((Fz >= 2000) & (Fz < 4000))).sum(1)+1e-13); S0.append((t, f0, p1, no))
    if resonances and S0:
        long = shorter(p) or OURS_LONG.get(pathlib.Path(p.split("#")[0]).parent.name, 1.); own = (PATTERN+np.log(long), np.array([.35, .3, .08, .05, .07, .07, .07])); K, at_ = [], []
        for r, (t, f0, p1, no) in enumerate(S0):
            for a in range(0, len(t), 12):
                b = min(len(t), a+12)
                if b-a >= 5: K.append((f0[a:b], db(p1[a:b]), db(no[a:b]))); at_.append((r, (a+b)/2))
        if K:
            c, wd, _, tilt, _, hole = fit(K, 14, own=own); full = np.log(np.c_[c, np.full(len(c), np.nan), hole]); full[:, 5] = PATTERN[5]+np.log(long)
            for r, (t, f0, p1, no) in enumerate(S0):
                k = [j for j, a in enumerate(at_) if a[0] == r]
                if not k: continue
                F = f0[:, None]*np.arange(1, HT+1); u = (F > 100) & (F < TOPF); m = int(u.sum(1).max()); L, N = db(p1)[:, :m], db(no)[:, :m]; A = np.where(L-N > 5, 1., .3)*np.where(np.arange(m) == 0, .35, 1)*u[:, :m]; x = [at_[j][1] for j in k]; idx = np.arange(len(t)); base = np.stack([np.interp(idx, x, full[k, q]) for q in range(KC)], 1); ti = np.median(tilt[k]); T0 = np.c_[base, np.tile(np.r_[np.log(np.median(wd[k], 0)), B0[5:], ti], (len(t), 1))]
                FR_[t] = follow(F[:, :m], L, A, T0, own[0])
    out.update(P=P.astype(np.float16), noise=Z_, R=np.exp(FR_[:, :4]).astype(np.float32), f0=f0t, name=tag(p)); return out
OURS_LONG = {}
def ours_long():
    """throats of our voices, read as people's are"""
    z = np.load(HERE/"everybody.npy"); out = {}
    for g in OUR:
        E = []
        for p in sorted((EAR/g).glob("bright-*.wav"))[:16]: r = notes_of(str(p)); E.append(envelope(r)) if r else None
        E = [e for e in E if e]; m = np.average([e[0] for e in E], axis=0, weights=[e[1] for e in E]); out[g] = 2**slide(z[1], m)[1]
    return out
def init(o): OURS_LONG.update(o)
def check(R):
    """the resonances as followed against those that the engine used, on vowels: the middle, and how a movement comes out"""
    for g in OUR+("radio room", "radio men"):
        E = {k: [] for k in range(3)}; slow = {k: [] for k in range(3)}
        for gr, w, how, r in R:
            if gr != g: continue
            q = EAR/g.split()[0]/w; J = json.loads(q.with_suffix(".json").read_text()); tr = np.array(json.loads((q.parent/f"{w}.tracks.json").read_text()), float)
            for s in J["sounds"]:
                if not s[2] or s[1]-s[0] < .15: continue
                a, b = int((s[0]+.03)*FR/2), int((s[1]-.03)*FR/2); X = np.log(r["R"][a:b, :3]); Y = np.log(tr[1:4, np.minimum(np.rint(np.arange(a, b)*2/FR*200).astype(int), tr.shape[1]-1)].T)
                if len(X) != len(Y) or not np.isfinite(X).all() or len(X) < 9: continue
                for k in range(3): E[k].append(np.median(X[:, k]-Y[:, k])*100); slow[k].append((X[:, k].std()*100, Y[:, k].std()*100, np.corrcoef(X[:, k], Y[:, k])[0, 1], np.median(np.abs(np.diff(X[:, k])))*1e4, np.median(np.abs(np.diff(Y[:, k])))*1e4))
        for k in range(3): s = np.array(slow[k]); print(f"{g:11s} R{k+1}: off by {np.median(E[k]):+5.1f}% (half within {np.median(np.abs(E[k]-np.median(E[k]))):.1f}), {len(E[k])} vowels; moves within a vowel, % (as read / as it is): {np.median(s[:, 0]):.1f} / {np.median(s[:, 1]):.1f}; upper quarter {np.percentile(s[:, 0], 75):.1f} / {np.percentile(s[:, 1], 75):.1f}; goes with the truth where it moves over 4%: r = {np.nanmedian(s[s[:, 1] > 4, 2]):.2f}; speed, % a second {np.median(s[:, 3]):.0f} / {np.median(s[:, 4]):.0f}")
if __name__ == "__main__":
    import time; t0 = time.time(); w = sys.argv[1] if len(sys.argv) > 1 else "."
    if w == "check": check(pickle.load(open(EAR/"courses.pkl", "rb"))); sys.exit()
    q = EAR/"longs.json"; q.exists() or q.write_text(json.dumps(ours_long())); OURS_LONG.update(json.loads(q.read_text())); print(OURS_LONG)
    run(job, takes(w), "courses", some=w != "."); print(round(time.time()-t0), "s")
