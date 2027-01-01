"""python3 -I experiments/shape/move.py <data.npz of prep.py> <fine.npz of finer.py> <out folder> [steps] [width] [blocks]   the second network of src/reader.js once more (experiments/reader/mouth.py), with two things more: it learns movement without the ripple that single turns of the folds leave in the measure (SMOOTH=35: nothing quicker than so many Hz; taken every 10 ms without that, the ripple turns into slow movement that nobody made), and beside the shape of the sound how much of it is breath, in 14 regions (AIR=0: not that), and how the pitch strays from the line through the three heights of every sound, half steps. Two numbers for the person: air, how breathy they are, and reach, how far their mouth goes (0 as most, 1 = one standard deviation)"""
import sys, os, time; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "../reader")); A = sys.argv[1:] if __name__ == "__main__" else ["", "", ""]; sys.argv = [""]; import numpy as np, torch, torch.nn as nn, torch.nn.functional as F; from scipy.ndimage import gaussian_filter1d; from prep import split; from mouth import rows, DIL
DATA, FINE, OUT = A[:3]; STEPS, D_, LAY = [int(A[i]) if len(A) > i else v for i, v in ((3, 25000), (4, 96), (5, 6))]; dev = "cuda"; torch.manual_seed(5); NC = 15; NZ = 4; NE = 40; NS = 14 if os.environ.get("AIR", "1") == "1" else 0; NO = NE+NS+1; WIN = 192; SMOOTH = float(os.environ.get("SMOOTH", 35))
class Move(nn.Module):
    def __init__(s, d=D_, layers=LAY, no=NO):
        super().__init__(); s.p, s.b, s.a = nn.Embedding(40, d), nn.Embedding(40, d), nn.Embedding(40, d); s.s = nn.Embedding(3, d); s.k = nn.Embedding(3, d); s.c = nn.Linear(NC, d); s.z = nn.Linear(NZ, d, bias=False); h = d*3//2; s.n = nn.ModuleList([nn.LayerNorm(d) for _ in range(layers)]); s.dw = nn.ModuleList([nn.Conv1d(d, d, 5, padding=2*DIL[i], dilation=DIL[i], groups=d) for i in range(layers)]); s.f1 = nn.ModuleList([nn.Linear(d, h) for _ in range(layers)]); s.f2 = nn.ModuleList([nn.Linear(h, d) for _ in range(layers)]); s.o1 = nn.LayerNorm(d); s.o2 = nn.Linear(d, no)
    def forward(s, I, C, k, z):
        x = s.p(I[..., 0])+s.b(I[..., 1])+s.a(I[..., 2])+s.s(I[..., 3])+s.k(k)[:, None]+s.c(C)+s.z(z)
        for n, w, a, b in zip(s.n, s.dw, s.f1, s.f2): x = x+b(F.silu(a(w(n(x).transpose(1, 2)).transpose(1, 2))))
        return s.o2(s.o1(x))                                                            # 40 of shape / 10 and 14 of noise share / 10
UP = torch.tensor([[max(0, 1-abs(b/3-j)) if b < 39 or j < 13 else 1. for b in range(40)] for j in range(14)], device=dev, dtype=torch.float32)
class Watch(nn.Module):
    """sees the shape and the pitch only: with the breath as well the shape got worse, and the breath moves enough without"""
    def __init__(s, ch=48):
        super().__init__(); w = nn.utils.parametrizations.weight_norm; s.e = w(nn.Conv1d(NC+40, NE, 5, 1, 2)); s.l = nn.ModuleList([w(nn.Conv2d(3, ch, (3, 5), (1, 2), (1, 2))), w(nn.Conv2d(ch, ch, (5, 3), (2, 2), (2, 1))), w(nn.Conv2d(ch, 2*ch, (5, 3), (2, 2), (2, 1))), w(nn.Conv2d(2*ch, 2*ch, (5, 3), (2, 1), (2, 1)))]); s.o = w(nn.Conv2d(2*ch, 1, 3, 1, 1)); s.d1 = nn.ModuleList([w(nn.Conv1d(NE+1+NC+40, 128, 5, 1, 2)), w(nn.Conv1d(128, 128, 5, 2, 2, groups=4)), w(nn.Conv1d(128, 192, 5, 2, 2, groups=4)), w(nn.Conv1d(192, 192, 5, 1, 2, groups=4))]); s.o1 = w(nn.Conv1d(192, 1, 3, 1, 1))
    def forward(s, Y, I, C):
        c = torch.cat([C, F.one_hot(I[..., 0], 40).float()], -1); E = Y[..., :NE]; x = torch.stack([E, torch.cat([torch.zeros_like(E[:, :1]), E[:, 1:]-E[:, :-1]], 1)*2, torch.tanh(s.e(c.transpose(1, 2))).transpose(1, 2)*3], 1); f = []
        for l in s.l: x = F.leaky_relu(l(x), .2); f.append(x)
        p = s.o(x); y = torch.cat([E, Y[..., -1:]*2, c], -1).transpose(1, 2)
        for l in s.d1: y = F.leaky_relu(l(y), .2); f.append(y)
        return [p, s.o1(y)], f
def persons(Z, E, S, ne, n):
    """air and reach of every clip"""
    out = np.zeros((len(ne)-1, 2), np.float32)
    for c in range(len(ne)-1):
        m = np.zeros(ne[c+1]-ne[c], bool)
        for a, d, p in zip(Z["a"][n[c]:n[c+1]], Z["d"][n[c]:n[c+1]], Z["X"][n[c]:n[c+1], 3]):
            if p == 1: m[int(a*200)+2:max(int(a*200)+4, int((a+d)*200))] = True
        out[c] = S[ne[c]:ne[c+1]][m][:, 4:11].astype(np.float32).mean(), E[ne[c]:ne[c+1]][m][:, 8:32].astype(np.float32).std(0).mean()
    for k in range(3): q = Z["kind"] == k; out[q] = (out[q]-out[q].mean(0))/out[q].std(0)
    return np.clip(out, -2.5, 2.5)
class Data:
    def __init__(s):
        Z = dict(np.load(DATA)); Q = np.load(FINE); E, S = Q["E"], Q["S"]; n, ne, ny = np.cumsum([0, *Z["n"]]), np.cumsum([0, *Q["n"]]), np.cumsum([0, *Z["ny"]]); who = persons(Z, E, S, ne, n); s.C = []
        for c in range(len(Z["i"])):
            a, b = n[c], n[c+1]; k = (ne[c+1]-ne[c])//2; Y = np.concatenate([np.maximum(E[ne[c]:ne[c]+2*k].astype(np.float32), -50), S[ne[c]:ne[c]+2*k, :NS].astype(np.float32)], 1)/10; Y = gaussian_filter1d(Y, 200/(2*np.pi*SMOOTH/1.177), axis=0, mode="nearest")[::2]; y, v = Z["y"][ny[c]:ny[c+1]].astype(np.float32), Z["v"][ny[c]:ny[c+1]]; tk = (Z["a"][a:b, None]+Z["d"][a:b, None]*np.array([.1, .5, .9])).ravel(); y = np.where(v, np.clip(y-np.interp(np.arange(len(y))*.01, tk, Z["tone"][a:b].ravel()), -3, 3), 0); y = np.resize(np.convolve(y, [.2, .6, .2], "same"), k); Y = np.c_[Y, y].astype(np.float32); on = np.resize(v, k).astype(np.float32); I, C = rows(Z["X"][a:b], Z["a"][a:b], Z["d"][a:b], Z["tone"][a:b], Z["loud"][a:b], k); s.C.append((I, np.concatenate([C, np.tile(who[c], (k, 1))], 1).astype(np.float32), Y, int(Z["kind"][c]), on))
        s.tr, s.te = split(Z); s.len = np.array([len(c[0]) for c in s.C]); s.tr = s.tr[s.len[s.tr] > 60]; s.te = s.te[s.len[s.te] > 60]; print(len(s.tr), "clips to learn from,", len(s.te), "held back", flush=True)
    def batch(s, r, S, B=48):
        q = r.choice(S, B, p=s.len[S]/s.len[S].sum()); I, C, Y, k = np.full((B, WIN, 4), 39), np.zeros((B, WIN, NC), np.float32), np.zeros((B, WIN, NO), np.float32), np.zeros(B, int); m, on = np.zeros((B, WIN), np.float32), np.zeros((B, WIN), np.float32); I[..., 3] = 0; Y[..., :NE] = -5
        for j, c in enumerate(q): i_, c_, y_, k[j], v_ = s.C[c]; o = r.integers(0, max(1, len(i_)-WIN+1)); g = min(WIN, len(i_)-o); I[j, :g], C[j, :g], Y[j, :g], m[j, :g] = i_[o:o+g], c_[o:o+g], y_[o:o+g], 1; on[j, :g] = v_[o:o+g]
        return [torch.tensor(x, device=dev) for x in (I, C, Y, k, m, on)]
def moves(Y, m): return [((Y[:, d:]-Y[:, :-d])**2).mean(-1)[m[:, d:] > 0].mean().sqrt().item() for d in (1, 3, 8)]
REST = torch.tensor([-5.]*NE+[0.]*NS+[0.], device=dev)
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); S = Data(); G, EMA, W = Move().to(dev), Move().to(dev), Watch().to(dev); EMA.load_state_dict(G.state_dict()); print(sum(p.numel() for p in G.parameters()), "numbers", flush=True); og = torch.optim.AdamW(G.parameters(), 8e-4, (.8, .99), weight_decay=.01); ow = torch.optim.AdamW(W.parameters(), 4e-4, (.8, .99), weight_decay=.01); r = np.random.default_rng(2); t0 = time.time(); L = []; WARM = min(3000, STEPS//4)
    for step in range(STEPS):
        lr = min(1, step/500)*(.5+.5*np.cos(np.pi*step/STEPS))*.95+.05; [g.update(lr=8e-4*lr) for g in og.param_groups]; [g.update(lr=4e-4*lr) for g in ow.param_groups]; I, C, Y, k, m, on = S.batch(r, S.tr); y = G(I, C, k, torch.randn(*C.shape[:2], NZ, device=dev)); adv = step >= WARM; Y, y = [q*m[..., None]+REST*(1-m[..., None]) for q in (Y, y)]; y = torch.cat([y[..., :-1], y[..., -1:]*on[..., None]], -1)
        if adv: a, b = W(Y, I, C)[0], W(y.detach(), I, C)[0]; lw = sum(((p-1)**2).mean()+(q**2).mean() for p, q in zip(a, b)); ow.zero_grad(); lw.backward(); nn.utils.clip_grad_norm_(W.parameters(), 5.); ow.step()
        e = (y-Y).abs(); rec = ((e[..., :NE].mean(-1)+(.6*e[..., NE:NE+NS].mean(-1) if NS else 0)+.5*e[..., -1])*m).sum()/m.sum(); l = rec
        if adv: p, f = W(y, I, C); fr = W(Y, I, C)[1]; ladv = sum(((x-1)**2).mean() for x in p); lf = sum((x-q.detach()).abs().mean()/(q.detach().abs().mean()+.05) for x, q in zip(f, fr))/len(f); l = rec*.6+.1*ladv+.5*lf; L.append((rec.item(), ladv.item(), lf.item(), lw.item()))
        else: L.append((rec.item(), 0, 0, 0))
        og.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(G.parameters(), 2.); og.step()
        with torch.no_grad(): [x.lerp_(q, .001 if step > 3000 else .01) for x, q in zip(EMA.parameters(), G.parameters())]
        if step % 2500 == 2499:
            with torch.no_grad(): rr = np.random.default_rng(9); q = [S.batch(rr, S.te) for _ in range(6)]; o = [EMA(I, C, k, .7*torch.randn(*C.shape[:2], NZ, device=dev)) for I, C, Y, k, m, on in q]; err = np.mean([[(((x-Y)[..., s_].abs().mean(-1)*m).sum()/m.sum()).item()*10 for s_ in (slice(0, NE), slice(NE, NE+NS), slice(NO-1, NO))[::1 if NS else 2]] for x, (I, C, Y, k, m, on) in zip(o, q)], 0); mv = [np.round(np.mean([moves(x[..., s_], m) for x, (*_, m, on) in zip(o, q)], 0)/np.mean([moves(Y[..., s_], m) for I, C, Y, k, m, on in q], 0), 2) for s_ in (slice(0, NE), slice(NE, NE+NS), slice(NO-1, NO))[::1 if NS else 2]]
            print(step+1, "learned", np.round(np.median(L[-1000:], 0), 3), "held back, dB", np.round(err, 2), "; movement against theirs over 10, 30, 80 ms", *mv, round(time.time()-t0), "s", flush=True); torch.save(dict(net=EMA.state_dict(), d=D_, layers=LAY, no=NO), OUT+"/move.pt")
