"""python3 -I experiments/reader/mouth.py <data.npz> <out folder> [steps] [width] [blocks]   the second small model: how the shape of the sound moves (40 bands, every 10 ms, against the mean of one's own vowels), out of the sounds with their times, tune and loudness. A mean of all readers is smooth where every one of them does something; so a second network watches whole stretches and says whether a reader could have done this (an adversary, as in GAN speech). ADV=0: without it, the mean, for comparison. No network looks at the voice itself: its colour is taken out before"""
import sys, os, json, time; import numpy as np, torch, torch.nn as nn, torch.nn.functional as F; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from prep import split
A = sys.argv[1:] if __name__ == "__main__" else ["", ""]; DATA, OUT = A[:2]; STEPS, D_, LAY = [int(A[i]) if len(A) > i else v for i, v in ((2, 30000), (3, 96), (4, 6))]; ADV = float(os.environ.get("ADV", 1)); dev = "cuda"; torch.manual_seed(5); B40 = 40; NZ = 4; NC = 13; DIL = [1, 2, 4, 1, 2, 4, 1, 2]; WIN = 192
class Mouth(nn.Module):
    """ids: this sound, the one before and after, part of the syllable, sign; C: numbers of the moment"""
    def __init__(s, d=D_, layers=LAY):
        super().__init__(); s.p, s.b, s.a = nn.Embedding(40, d), nn.Embedding(40, d), nn.Embedding(40, d); s.s = nn.Embedding(3, d); s.k = nn.Embedding(3, d); s.c = nn.Linear(NC, d); s.z = nn.Linear(NZ, d, bias=False); h = d*3//2; s.n = nn.ModuleList([nn.LayerNorm(d) for _ in range(layers)]); s.dw = nn.ModuleList([nn.Conv1d(d, d, 5, padding=2*DIL[i], dilation=DIL[i], groups=d) for i in range(layers)]); s.f1 = nn.ModuleList([nn.Linear(d, h) for _ in range(layers)]); s.f2 = nn.ModuleList([nn.Linear(h, d) for _ in range(layers)]); s.o1 = nn.LayerNorm(d); s.o2 = nn.Linear(d, B40)
    def forward(s, I, C, k, z):
        x = s.p(I[..., 0])+s.b(I[..., 1])+s.a(I[..., 2])+s.s(I[..., 3])+s.k(k)[:, None]+s.c(C)+s.z(z)
        for n, w, a, b in zip(s.n, s.dw, s.f1, s.f2): x = x+b(F.silu(a(w(n(x).transpose(1, 2)).transpose(1, 2))))
        return s.o2(s.o1(x))
def rows(X, a, d, tone, loud, n, gap=None):
    """what the network sees at every 10 ms: X tokens(), a and d when a sound begins and how long it lasts, tone (3 places, half steps over the middle), loud (dB)"""
    t = (np.arange(n)+.5)*.01; b = a+d; i = np.clip(np.searchsorted(a, t, "right")-1, 0, len(a)-1); inside = (t >= a[i]) & (t < b[i]+.004); cur = np.where(inside, X[i, 0], 39); pre = np.where(inside, np.r_[39, X[:-1, 0]][i], np.where(t < a[0], 39, X[i, 0])); nxt = np.where(inside, np.r_[X[1:, 0], 39][i], np.where(t < a[0], X[0, 0], np.r_[X[1:, 0], 39][i])); far = np.r_[a[1:], b[-1]+.5]; st = np.where(inside, a[i], np.where(t < a[0], a[0]-.5, b[i])); en = np.where(inside, b[i], np.where(t < a[0], a[0], far[i])); u = np.clip((t-st)/np.maximum(en-st, .01), 0, 1)
    pau = np.r_[a[1:]-b[:-1], .5] > .02; before = np.r_[True, pau[:-1]][i]; after = pau[i]; I = np.stack([cur, np.where(inside & before, 39, pre), np.where(inside & after, 39, nxt), np.where(inside, X[i, 3], 0)], 1); tk = (a[:, None]+d[:, None]*np.array([.1, .5, .9])[None]).ravel(); y = np.interp(t, tk, tone.ravel()); lo = np.interp(t, a+d/2, loud); C = np.stack([u, np.sin(np.pi*u), np.exp(-np.maximum(t-st, 0)/.03), np.exp(-np.maximum(en-t, 0)/.03), np.log(np.maximum(en-st, .02)/.08), y/4, np.gradient(y)/1., lo/8, np.where(inside, loud[i], -40)/8, inside*1., X[i, 1]*inside, X[i, 2]*inside, (X[i, 7]*inside)], 1); C[:, 6] = np.clip(C[:, 6], -2, 2); return I.astype(np.int64), C.astype(np.float32)
class Watch(nn.Module):
    """looks at a stretch of the shape together with the sounds that are said"""
    def __init__(s, ch=48):
        super().__init__(); sn = nn.utils.parametrizations.weight_norm; s.l = nn.ModuleList([sn(nn.Conv2d(3, ch, (3, 5), (1, 2), (1, 2))), sn(nn.Conv2d(ch, ch, (5, 3), (2, 2), (2, 1))), sn(nn.Conv2d(ch, 2*ch, (5, 3), (2, 2), (2, 1))), sn(nn.Conv2d(2*ch, 2*ch, (5, 3), (2, 1), (2, 1)))]); s.o = sn(nn.Conv2d(2*ch, 1, 3, 1, 1)); s.e = sn(nn.Conv1d(NC+40, B40, 5, 1, 2)); s.d1 = nn.ModuleList([sn(nn.Conv1d(B40+NC+40, 128, 5, 1, 2)), sn(nn.Conv1d(128, 128, 5, 2, 2, groups=4)), sn(nn.Conv1d(128, 192, 5, 2, 2, groups=4)), sn(nn.Conv1d(192, 192, 5, 1, 2, groups=4))]); s.o1 = sn(nn.Conv1d(192, 1, 3, 1, 1))
    def forward(s, E, I, C):
        c = torch.cat([C, F.one_hot(I[..., 0], 40).float()], -1); x = torch.stack([E, torch.cat([torch.zeros_like(E[:, :1]), E[:, 1:]-E[:, :-1]], 1)*2, torch.tanh(s.e(c.transpose(1, 2))).transpose(1, 2)*3], 1); f = []
        for l in s.l: x = F.leaky_relu(l(x), .2); f.append(x)
        p = s.o(x); y = torch.cat([E, c], -1).transpose(1, 2)
        for l in s.d1: y = F.leaky_relu(l(y), .2); f.append(y)
        return [p, s.o1(y)], f
class Data:
    def __init__(s):
        Z = dict(np.load(DATA)); n = np.cumsum([0, *Z["n"]]); ne = np.cumsum([0, *Z["ne"]]); s.C = []; txt = Z["i"]
        for c in range(len(txt)): a, b = n[c], n[c+1]; E = Z["E"][ne[c]:ne[c+1]].astype(np.float32); I, C = rows(Z["X"][a:b], Z["a"][a:b], Z["d"][a:b], Z["tone"][a:b], Z["loud"][a:b], len(E)); s.C.append((I, C, np.maximum(E, -50)/10, int(Z["kind"][c])))
        s.tr, s.te = split(Z); s.len = np.array([len(c[2]) for c in s.C]); s.tr = s.tr[s.len[s.tr] > 60]; s.te = s.te[s.len[s.te] > 60]; print(len(s.tr), "clips to learn from,", len(s.te), "held back", flush=True)
    def batch(s, r, S, B=48):
        q = r.choice(S, B, p=(w := s.len[S]/s.len[S].sum())); I, C, E, k = np.full((B, WIN, 4), 39), np.zeros((B, WIN, NC), np.float32), np.full((B, WIN, B40), -5., np.float32), np.zeros(B, int); m = np.zeros((B, WIN), np.float32); I[..., 3] = 0
        for j, c in enumerate(q): i_, c_, e_, k[j] = s.C[c]; o = r.integers(0, max(1, len(e_)-WIN+1)); g = min(WIN, len(e_)-o); I[j, :g], C[j, :g], E[j, :g], m[j, :g] = i_[o:o+g], c_[o:o+g], e_[o:o+g], 1
        return [torch.tensor(x, device=dev) for x in (I, C, E, k, m)]
def moves(E, m):
    """how much there is of slow and quick movement: spread of the steps over 1, 3 and 8 moments, for bands together"""
    return [((E[:, d:]-E[:, :-d])**2).mean(-1)[m[:, d:] > 0].mean().sqrt().item() for d in (1, 3, 8)]
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    S = Data(); G, EMA, W = Mouth().to(dev), Mouth().to(dev), Watch().to(dev); EMA.load_state_dict(G.state_dict()); print(sum(p.numel() for p in G.parameters()), "numbers,", sum(p.numel() for p in W.parameters()), "in the one that watches", flush=True); og = torch.optim.AdamW(G.parameters(), 8e-4, (.8, .99), weight_decay=.01); ow = torch.optim.AdamW(W.parameters(), 4e-4, (.8, .99), weight_decay=.01); r = np.random.default_rng(2); t0 = time.time(); L = []; WARM = min(4000, STEPS//4)
    for step in range(STEPS):
        lr = min(1, step/500)*(.5+.5*np.cos(np.pi*step/STEPS))*.95+.05; [g.update(lr=8e-4*lr) for g in og.param_groups]; [g.update(lr=4e-4*lr) for g in ow.param_groups]; I, C, E, k, m = S.batch(r, S.tr); z = torch.randn(*C.shape[:2], NZ, device=dev); e = G(I, C, k, z); adv = ADV > 0 and step >= WARM
        E = E*m[..., None]-5*(1-m[..., None]); e = e*m[..., None]-5*(1-m[..., None])
        if adv: a, b = W(E, I, C)[0], W(e.detach(), I, C)[0]; lw = sum(((x-1)**2).mean()+(y**2).mean() for x, y in zip(a, b)); ow.zero_grad(); lw.backward(); nn.utils.clip_grad_norm_(W.parameters(), 5.); ow.step()
        rec = ((e-E).abs().mean(-1)*m).sum()/m.sum(); l = rec
        if adv: p, f = W(e, I, C); fr = W(E, I, C)[1]; ladv = sum(((x-1)**2).mean() for x in p); lf = sum((x-y.detach()).abs().mean()/(y.detach().abs().mean()+.05) for x, y in zip(f, fr))/len(f); l = rec*.6+ADV*(.1*ladv+.5*lf); L.append((rec.item(), ladv.item(), lf.item(), lw.item()))
        else: L.append((rec.item(), 0, 0, 0))
        og.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(G.parameters(), 2.); og.step()
        with torch.no_grad(): [x.lerp_(y, .001 if step > 3000 else .01) for x, y in zip(EMA.parameters(), G.parameters())]
        if step % 2500 == 2499:
            with torch.no_grad(): rr = np.random.default_rng(9); q = [S.batch(rr, S.te) for _ in range(6)]; o = [EMA(I, C, k, .7*torch.randn(*C.shape[:2], NZ, device=dev)) for I, C, E, k, m in q]; err = np.mean([(((x-E).abs().mean(-1)*m).sum()/m.sum()).item() for x, (I, C, E, k, m) in zip(o, q)]); mv = np.mean([moves(x, m) for x, (*_, m) in zip(o, q)], 0); mt = np.mean([moves(E, m) for I, C, E, k, m in q], 0)
            print(step+1, "learned", np.round(np.median(L[-1000:], 0), 3), "held back", round(err*10, 2), "dB; movement against theirs over 10, 30, 80 ms", np.round(mv/mt, 2), round(time.time()-t0), "s", flush=True); torch.save(dict(net=EMA.state_dict(), d=D_, layers=LAY, adv=ADV), OUT+"/mouth.pt")
