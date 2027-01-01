"""python3 -I experiments/reader/hear.py <phones.json> <clips folder> <out folder> <part> <of>   the clips of speakers.py as numbers: when every sound begins and ends (the acoustic model of tools/typical/phones.py laid along the sounds of read.js), pitch every 5 ms, and every 10 ms the shape of the sound in 40 bands without the partials (window of three turns, smoothed over two thirds of the pitch, as in the CheapTrick of Morise 2015). One npz for every shard"""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+"/../../tools/typical"); _a = sys.argv; sys.argv = [""]; import numpy as np, torch; from scipy.signal import resample_poly; from phones import Model, lay; sys.argv = _a
SR = 24000; dev = "cuda"; ED = np.array([90*(11500/90)**(i/41) for i in range(42)]); MID = ED[1:-1]; RANGE = [(55, 330), (90, 420), (110, 560)]
def pitch(x, kind):
    """Hz every 5 ms, 0 where there is no voice: the best path through the likeliest turns of every moment"""
    q = resample_poly(x, 1, 2).astype(np.float32); R = SR//2; lo, hi = RANGE[kind]; L0, L1 = int(R/hi), int(R/lo)+2; H = R*5//1000; W = int(.026*R); n = len(q)//H; pad = L1+W; y = torch.tensor(np.pad(q, (pad, pad)), device=dev); lag = torch.arange(L0-1, L1+1, device=dev); out = []
    for a in range(0, n, 150):
        c = pad+H*torch.arange(a, min(n, a+150), device=dev); s = c[:, None]-(W+lag[None])//2; i = s[..., None]+torch.arange(W, device=dev); u = y[i]; v = y[i+lag[None, :, None]]; u = u-u.mean(-1, keepdim=True); v = v-v.mean(-1, keepdim=True); e = float((y**2).mean())*W; out.append(((u*v).sum(-1)/torch.sqrt((u*u).sum(-1)*(v*v).sum(-1)+(2e-3*e)**2)).cpu().numpy())
    r = np.concatenate(out); lag = lag.cpu().numpy(); loud = np.array([np.sqrt((q[max(0, k*H-W//2):k*H+W//2]**2).mean()+1e-12) for k in range(n)]); loud = loud > .015*np.percentile(loud, 95); peak = (r[:, 1:-1] > r[:, :-2]) & (r[:, 1:-1] >= r[:, 2:]) & (r[:, 1:-1] > .35); s = np.where(peak, r[:, 1:-1]-.07*np.log2(lag[1:-1]/L0), -9); K = 6; top = np.argsort(-s, 1)[:, :K]; val = np.take_along_axis(s, top, 1); j = top+1; a, b, c = (np.take_along_axis(r, j+d, 1) for d in (-1, 0, 1)); per = lag[j]+.5*(a-c)/(a-2*b+c-1e-9); f = np.where((val > -8) & loud[:, None], R/per, 0)
    lf = np.log2(np.maximum(f, 1)); cost = np.where(f > 0, 1-val, 9); cost = np.c_[cost, np.full(n, .52)]; lf = np.c_[lf, np.zeros(n)]; v = np.c_[f > 0, np.zeros(n, bool)]; T = cost[0]; B = np.zeros((n, K+1), int)
    for t in range(1, n): d = np.where(v[t][:, None] & v[t-1][None], np.minimum(2.5*np.abs(lf[t][:, None]-lf[t-1][None]), 1.2), np.where(v[t][:, None] != v[t-1][None], .14, 0)); d = d+T[None]; B[t] = d.argmin(1); T = d.min(1)+cost[t]
    k = int(T.argmin()); o = np.zeros(n)
    for t in range(n-1, -1, -1): o[t] = f[t, k] if k < K else 0; k = B[t][k]
    for _ in range(2):                                                                                 # octaves of the program, not of the person
        v = np.flatnonzero(o > 0); l = np.log2(o[v]) if len(v) else v
        for a, i in enumerate(v): d = l[a]-np.median(l[max(0, a-60):a+61]); o[i] *= .5 if abs(d-1) < .17 else 2 if abs(d+1) < .17 else 1
    return o
def shape(x, f0, sr=SR, N=1024, H=None):
    """dB in 40 bands every 10 ms. f0: Hz every 5 ms, 0 = no voice"""
    H = H or sr//100; n = len(x)//H; f = np.array([f0[min(len(f0)-1, 2*i)] for i in range(n)]); f = np.where(f > 0, np.maximum(f, 3.2*sr/N), 260.); y = np.pad(x, (N, N)); c = N+H*np.arange(n); k = np.arange(N)-N//2; w = np.where(np.abs(k)[None] < 1.5*sr/f[:, None], .5+.5*np.cos(np.pi*k[None]/(1.5*sr/f[:, None])), 0); s = y[c[:, None]+k]*w; s = s-w*(s.sum(1)/w.sum(1))[:, None]; P = np.abs(np.fft.rfft(s, N))**2/(w**2).sum(1)[:, None]; fr = np.arange(N//2+1)*sr/N
    low = fr[None] < f[:, None]; mir = np.array([np.interp(fi-fr, fr, p) for fi, p in zip(f, P)]); P = np.where(low, P+mir, P)                          # what the window takes from under the first partial
    full = np.c_[P[:, :0:-1], P, P[:, -2::-1]]; cs = np.c_[np.zeros(n), np.cumsum(full, 1)]; z = N//2; hw = f/3/(sr/N); pos = z+np.arange(N//2+1)[None]+.5; at = lambda q: np.array([np.interp(qi, np.arange(cs.shape[1]), ci) for qi, ci in zip(q, cs)]); S = (at(pos+hw[:, None])-at(pos-hw[:, None]))/(2*hw[:, None])
    C = np.fft.irfft(np.log(S+1e-10), N); q = np.minimum(np.arange(N), N-np.arange(N))/sr; u = np.pi*f[:, None]*q[None]; lift = np.where(q[None] > 0, np.sin(u)/np.maximum(u, 1e-9), 1)*(1.18-.18*np.cos(2*np.pi*q[None]*f[:, None])); D = np.fft.rfft(C*lift, N).real*10/np.log(10); return np.array([np.interp(MID, fr, d) for d in D])
def words(T): return [[p for s in w["y"] for p in s[1:]] for w in T]
if __name__ == "__main__":
    PH, IN, OUT, PART, OF = sys.argv[1:6]
    M = Model(); P = json.load(open(PH)); os.makedirs(OUT, exist_ok=True)
    import time; F = sorted(glob.glob(IN+"/s*.npz")); done = 0; t0 = time.time()
    for si, f in enumerate(F):
        o = f"{OUT}/{os.path.basename(f)}"
        if si % int(OF) != int(PART) or os.path.exists(o): continue
        Z = dict(np.load(f)); X, at = Z["x"], Z["at"]; R = dict(i=[], kind=[], score=[], who=[], n=[], ph=[], a=[], b=[], word=[], np=[], f0=[], nf=[], E=[], ne=[], secs=[])
        for c in range(len(at)-1):
            x = X[at[c]:at[c+1]].astype(np.float64)/32768; T = P[int(Z["i"][c])]; W = words(T); kind = int(Z["kind"][c])
            if len(x) < 6000 or sum(map(len, W)) < 2: continue
            try:
                best = None
                for slow in ((1,), (1, 1.12), (1.12, 1.25))[kind]:
                    up, dn = {1: (2, 3), 1.12: (112, 150), 1.25: (125, 150)}[slow]; x16 = resample_poly(x, up, dn); n = len(x16)//160; e = np.sqrt((x16[:n*160].reshape(n, 160)**2).mean(1)); s = M.scores(x16*.5/abs(x16).max(), e > .03*e.max()).copy(); m = min(len(s), len(e)); sil = list(set(M.seq[M.ph["ss"][M.sil]])); s[np.ix_(np.where(e[:m] > .12*np.percentile(e, 95))[0], sil)] -= 12; sc, path = lay(M, s, W)
                    if best is None or sc > best[0]: best = (sc, [(w, p, a/100/slow, b/100/slow) for w, p, a, b in path])
                L = [q for q in best[1] if q[0] >= 0]; assert len(L) == sum(map(len, W)); p = pitch(x, kind); E = shape(x, p)
            except Exception as err: print("lost", f, c, repr(err)[:120], flush=True); continue
            R["i"].append(int(Z["i"][c])); R["kind"].append(kind); R["who"].append(str(Z["who"][c])); R["score"].append(best[0]); R["n"].append(len(L)); R["word"] += [q[0] for q in L]; R["ph"] += [q[1] for q in L]; R["a"] += [q[2] for q in L]; R["b"] += [q[3] for q in L]; R["f0"].append(p.astype(np.float32)); R["nf"].append(len(p)); R["E"].append(E.astype(np.float32)); R["ne"].append(len(E)); R["secs"].append(len(x)/SR); done += 1
        np.savez(o, **{k: np.concatenate(v) if k in ("f0", "E") else np.array(v) for k, v in R.items()}); print(os.path.basename(f), done, "clips", round(time.time()-t0), "s", flush=True)
