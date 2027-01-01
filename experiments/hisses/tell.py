"""python3 experiments/hisses/tell.py <out of again.py> [step ...]   can a small network tell a hiss from the same one made again? It sees only the inside of a hiss (8 ms off both ends, 93 Hz fine, every 2.7 ms), its mean level taken off, and learns on four fifths of the people; asked about the rest. Prints how often it is right about a pair (50 % = cannot tell; the made one against the true one of the same hiss, error over people), for all, by sound and by kind of voice. LOOK=picture: only the coarse picture, 5 parts of its length in 24 bands from .9 to 11.4 kHz, dB, their mean taken off; LOOK=grain: only how rough the noise is, nothing about its colour (grain() below); both small and quick. LOOK=all sees everything, and finds noise made of random numbers in every case, `mags` too: the noise of the speech model has a grain of its own. BASE=<step>: against that instead of theirs; TAIL=-again: folders that have gone through the codec of the speech model once more"""
import sys, os, json, glob, collections; import numpy as np, soundfile as sf, torch, torch.nn as nn
BASE, TAIL = os.environ.get("BASE", "theirs"), os.environ.get("TAIL", ""); D0, *S = sys.argv[1:]; SP = json.load(open(D0+"/spots.json")); S = S or [s for s in "ours plain r13 r13m b40 b40m fine finem finest block oursblock pulse".split() if os.path.isdir(f"{D0}/{s}")]; LOOK = os.environ.get("LOOK", "picture"); dev = "cuda" if LOOK == "all" else "cpu"; N, HOP, T = 256, 64, 48; WIN = np.hanning(N+1)[:N]; torch.manual_seed(0); np.random.seed(0); names = sorted(SP); fold = {n: k % 5 for k, n in enumerate(np.random.default_rng(3).permutation(names))}
B24 = [(int(a), max(int(a)+2, int(b))) for a, b in zip(np.geomspace(10, 122, 25)[:-1], np.geomspace(10, 122, 25)[1:])]
def grain(X):
    """X: power, moments x bins. How far every number lies from its surroundings (dB, spread, lean), how alike neighbours in time and frequency are, how four regions go up and down and whether together, at which rates"""
    from numpy.lib.stride_tricks import sliding_window_view as sw
    Y = X[:, 10:122]; k = np.outer(np.hanning(9), np.hanning(13)); k /= k.sum(); f = np.fft.irfft2(np.fft.rfft2(np.pad(Y, ((4, 4), (6, 6)), "reflect"))*np.fft.rfft2(k, (len(Y)+8, 124)), (len(Y)+8, 124))[8:, 12:]; z = np.log(Y/np.maximum(f[:len(Y), :112], 1e-12)+1e-3); o = []
    for a, b in ((0, 28), (28, 56), (56, 84), (84, 112)): q = z[:, a:b]; q0 = q-q.mean(); o += [q.std(), (q0**3).mean()/q.std()**3, (q0[1:]*q0[:-1]).mean()/q.var(), (q0[2:]*q0[:-2]).mean()/q.var(), (q0[4:]*q0[:-4]).mean()/q.var() if len(q) > 8 else 0, (q0[:, 1:]*q0[:, :-1]).mean()/q.var(), (q0[:, 2:]*q0[:, :-2]).mean()/q.var()]
    e = np.log(np.stack([Y[:, a:b].sum(1) for a, b in ((0, 14), (14, 36), (36, 68), (68, 112))], 1)+1e-12); t = np.arange(len(e)); e = e-np.stack([np.polyval(np.polyfit(t, c, 3), t) for c in e.T], 1); C = np.corrcoef(e.T+1e-9*np.random.randn(*e.T.shape)); o += [C[0, 1], C[1, 2], C[2, 3], C[0, 3], *e.std(0)]; m = np.abs(np.fft.rfft(e*np.hanning(len(e))[:, None], 64, axis=0))**2; m = m[2:]/m[2:].sum(0)
    return np.array(o+[m[a:b].sum(0).mean() for a, b in ((0, 6), (6, 14), (14, 31))], np.float32)
def small(step):
    o = {}
    for n in names:
        if not os.path.exists(f"{D0}/{step}{TAIL}/{n}.wav"): continue
        x, _ = sf.read(f"{D0}/{step}{TAIL}/{n}.wav")
        for i, p, a, b in SP[n]:
            y = x[int((a+.008)*24000):int((b-.008)*24000)]
            if len(y) < N+12*HOP: continue
            X = np.abs(np.fft.rfft(y[np.arange(1+(len(y)-N)//HOP)[:, None]*HOP+np.arange(N)]*WIN, axis=1))**2; u = np.linspace(0, 1, len(X))
            if LOOK == "picture": f = np.array([[10*np.log10(X[(u >= c-1e-9) & (u <= c+.2001)][:, j:k].mean()+1e-10) for j, k in B24] for c in (0, .2, .4, .6, .8)]); f = (f-f.mean()).ravel()/8
            else: f = grain(X)
            o[n, i] = (p, np.nan_to_num(f.astype(np.float32)))
    return o
def patches(step):
    if LOOK != "all": return small(step)
    o = {}
    for n in names:
        if not os.path.exists(f"{D0}/{step}{TAIL}/{n}.wav"): continue
        x, _ = sf.read(f"{D0}/{step}{TAIL}/{n}.wav")
        for i, p, a, b in SP[n]:
            lo, hi = int((a+.008)*24000), int((b-.008)*24000)
            if hi-lo < N+4*HOP: continue
            y = x[lo:hi]; X = np.abs(np.fft.rfft(y[np.arange(1+(len(y)-N)//HOP)[:, None]*HOP+np.arange(N)]*WIN, axis=1))**2; L = 10*np.log10(X[:T, 8:128]+1e-9)
            M = np.zeros((T, 120), np.float32); L = L-L.mean(); M[:len(L)] = L/10; K = np.zeros((T, 120), np.float32); K[:len(L)] = 1; o[n, i] = (p, np.stack([M, K]))
    return o
class Net(nn.Module):
    def __init__(s): super().__init__(); c = [2, 24, 48, 64]; s.c = nn.Sequential(*[q for a, b in zip(c, c[1:]) for q in (nn.Conv2d(a, b, (5, 5), padding=2), nn.BatchNorm2d(b), nn.SiLU(), nn.Conv2d(b, b, (3, 3), padding=1), nn.SiLU(), nn.MaxPool2d((2, 2)))]); s.o = nn.Sequential(nn.Dropout(.3), nn.Linear(128, 32), nn.SiLU(), nn.Linear(32, 1))
    def forward(s, x): h = s.c(x); return s.o(torch.cat([h.mean((2, 3)), h.amax((2, 3))], 1))[:, 0]
class Little(nn.Module):
    def __init__(s, n): super().__init__(); s.b = nn.BatchNorm1d(n); s.a = nn.Linear(n, 1); s.o = nn.Sequential(nn.Dropout(.2), nn.Linear(n, 64), nn.SiLU(), nn.Dropout(.4), nn.Linear(64, 1))
    def forward(s, x): x = s.b(x); return (s.a(x)+s.o(x))[:, 0]
true = patches(BASE); out = {}
for s in S:
    made = patches(s); keys = sorted(set(true) & set(made)); X1 = torch.tensor(np.stack([true[k][1] for k in keys])); X0 = torch.tensor(np.stack([made[k][1] for k in keys])); F = np.array([fold[k[0]] for k in keys]); score = np.zeros(len(keys))
    for f in range(5):
        tr, te = np.flatnonzero(F != f), np.flatnonzero(F == f); G = (Net() if LOOK == "all" else Little(X1.shape[1])).to(dev); opt = torch.optim.AdamW(G.parameters(), 2e-3, weight_decay=.02); steps = 700; sched = torch.optim.lr_scheduler.OneCycleLR(opt, 4e-3, total_steps=steps)
        for q in range(steps): j = np.random.randint(0, len(tr), 96); x = torch.cat([X1[tr[j]], X0[tr[j]]]).to(dev); x[:, 0] += .05*torch.randn_like(x[:, 0]) if LOOK != "all" else .05*torch.randn(len(x), 1, 1, device=dev)*x[:, 1]; y = torch.cat([torch.ones(96), torch.zeros(96)]).to(dev); l = nn.functional.binary_cross_entropy_with_logits(G(x), y); opt.zero_grad(); l.backward(); opt.step(); sched.step()
        G.eval()
        with torch.no_grad(): score[te] = np.concatenate([(G(X1[te[a:a+256]].to(dev))-G(X0[te[a:a+256]].to(dev))).cpu().numpy() for a in range(0, len(te), 256)])
    ok = score > 0; out[s] = {f"{k[0]}|{k[1]}": float(v) for k, v in zip(keys, score)}; line = []; P = np.array([true[k][0] for k in keys]); KD = np.array([k[0].split("-")[0][-1] for k in keys]); W = np.array([k[0] for k in keys])
    def rate(m): per = [ok[m & (W == w)].mean() for w in np.unique(W[m])]; return f"{100*ok[m].mean():3.0f} ({100*np.std(per)/len(per)**.5:.0f})"
    for nm, m in [("all", P != "")]+[(g, np.isin(P, g.split())) for g in ("S", "SH", "F TH", "Z", "V DH", "CH JH")]+[(g, KD == k) for g, k in (("men", "m"), ("warm", "w"), ("high", "h"))]+[(f"S {g}", (KD == k) & (P == "S")) for g, k in (("men", "m"), ("warm", "w"), ("high", "h"))]:
        if m.sum() > 12: line.append(f"{nm} {rate(m)}")
    print(f"{s:10s}", " | ".join(line), flush=True)
json.dump(out, open(f"{D0}/tell-{LOOK}{TAIL}.json", "w"))
