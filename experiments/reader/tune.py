"""python3 -I experiments/reader/tune.py <data.npz> <words.npz> <out folder> [steps] [width] [layers]   the first small model: how long every sound lasts, how high it is in three places, how loud, and how long the pause after it. It learns to turn noise into ONE reading of a whole text (flow matching), so that every seed gives another plausible one and never the mean of all. Texts of q.json are not among those it learns from; every tenth text is held back as well. With MEAN=1 the same network learns the mean instead, for comparison"""
import sys, os, json, math, time; import numpy as np, torch, torch.nn as nn, torch.nn.functional as F; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from prep import split
A = sys.argv[1:] if __name__ == "__main__" else ["", "", ""]; DATA, WORDS, OUT = A[:3]; STEPS, D_, LAY = [int(A[i]) if len(A) > i else v for i, v in ((3, 20000), (4, 96), (5, 4))]; MEAN = bool(os.environ.get("MEAN")); dev = "cuda"; torch.manual_seed(3)
CARD = [39, 2, 2, 3, 2, 2, 2, 2, 7, 7, 7]; WIDE = 12; NY = 6; HEADS = 4; DROP = float(os.environ.get("DROP", .15))
class Block(nn.Module):
    """what stands around a sound (five neighbours), what stands anywhere in the text (attention, nearer things count more), and what follows from it"""
    def __init__(s, d, near=5):
        super().__init__(); s.n1, s.n2, s.n3 = nn.LayerNorm(d), nn.LayerNorm(d), nn.LayerNorm(d); s.c = nn.Conv1d(d, d, near, padding=near//2, groups=d); s.q = nn.Linear(d, 3*d); s.o = nn.Linear(d, d); s.f1 = nn.Linear(d, 2*d); s.f2 = nn.Linear(2*d, d); s.slope = nn.Parameter(torch.tensor([.5, .1, .02, .0])); s.side = nn.Parameter(torch.zeros(HEADS))
    def forward(s, x, m, dist):
        off = lambda q: F.dropout(q, DROP, s.training); x = x+off(s.c((s.n1(x)*m[..., None]).transpose(1, 2)).transpose(1, 2)); B, N, D = x.shape; q, k, v = s.q(s.n2(x)).view(B, N, 3, HEADS, D//HEADS).permute(2, 0, 3, 1, 4); a = q@k.transpose(-1, -2)/math.sqrt(D//HEADS)-dist.abs()[None, None]*F.softplus(s.slope)[None, :, None, None]*.3+torch.sign(dist)[None, None]*s.side[None, :, None, None]
        a = a.masked_fill(~m[:, None, None].bool(), -1e4).softmax(-1); x = x+off(s.o((a@v).transpose(1, 2).reshape(B, N, D))); return x+off(s.f2(F.silu(s.f1(s.n3(x)))))
class Tune(nn.Module):
    def __init__(s, d=D_, layers=LAY):
        super().__init__(); s.d = d; s.e = nn.ModuleList([nn.Embedding(c, d) for c in CARD]); s.w = nn.Linear(WIDE, d); s.k = nn.Embedding(3, d); s.style = nn.Linear(4, d); s.y = nn.Linear(NY, d); s.t1, s.t2 = nn.Linear(16, d), nn.Linear(d, d); s.b = nn.ModuleList([Block(d) for _ in range(layers)]); s.n = nn.LayerNorm(d); s.out = nn.Linear(d, NY); s.out.weight.data.zero_()
    def text(s, X, W, kind, style, m): return sum(e(X[..., j]) for j, e in enumerate(s.e))+s.w(W)+(s.k(kind)+s.style(style))[:, None]
    def forward(s, y, t, cond, m):
        f = t[:, None]*torch.pi*2**torch.arange(8, device=t.device)[None]/4; e = s.t2(F.silu(s.t1(torch.cat([f.sin(), f.cos()], 1)))); x = cond+s.y(y)+e[:, None]; N = x.shape[1]; i = torch.arange(N, device=x.device).float(); dist = i[None]-i[:, None]
        for b in s.b: x = b(x, m, dist)
        return s.out(s.n(x))
def norm(d, tone, loud, gap): return np.concatenate([np.log(np.maximum(d, .018))[:, None], tone/4, loud[:, None]/8, np.log(1+gap/.04)[:, None]/1.6], 1)
class Data:
    def __init__(s):
        Z = dict(np.load(DATA)); W = np.load(WORDS); s.ix = {w: i+1 for i, w in enumerate(W["words"])}; s.vec = np.r_[np.zeros((1, WIDE), np.float32), W["vec"]]; n = np.cumsum([0, *Z["n"]]); Y = norm(Z["d"], Z["tone"], Z["loud"], Z["gap"]); s.mu, s.sd = Y.mean(0), Y.std(0); s.sd[5] = 1; s.mu[5] = 0; Y = (Y-s.mu)/s.sd; X, w = Z["X"], Z["w"]; T = json.load(open(os.environ["PHONES"])); s.C = []
        ph = X[:, 0]; by = np.array([Y[ph == p, 0].mean() for p in range(int(ph.max())+1)]); more = Y[:, 0]-by[ph]                                                                    # how slowly somebody speaks, whatever they say
        for c in range(len(Z["i"])): a, b = n[c], n[c+1]; ids = np.array([s.ix.get(T[Z["i"][c]][k]["t"], 0) for k in w[a:b]]); st = np.array([more[a:b].mean()/.4, Y[a:b, 2].std()-1, Y[a:b, 4].std()-1, 0], np.float32); s.C.append((X[a:b].astype(np.int64), s.vec[ids], Y[a:b].astype(np.float32), int(Z["kind"][c]), np.clip(st, -2.5, 2.5), int(Z["i"][c])))
        k = np.array([c[4] for c in s.C]); u, v = k.mean(0), k.std(0)+1e-6; v[3] = 1; s.C = [(*c[:4], np.clip((c[4]-u)/v, -2.5, 2.5).astype(np.float32), c[5]) for c in s.C]; s.tr, s.te = split(Z); print(len(s.tr), "clips to learn from,", len(s.te), "held back;", "style spread", np.std([c[4] for c in s.C], 0).round(2), flush=True)
    def batch(s, I, r=None):
        L = [s.C[i] for i in I]; N = max(len(c[0]) for c in L); X = np.zeros((len(L), N, len(CARD)), np.int64); W = np.zeros((len(L), N, WIDE), np.float32); Y = np.zeros((len(L), N, NY), np.float32); m = np.zeros((len(L), N), np.float32)
        for b, c in enumerate(L): k = len(c[0]); X[b, :k], W[b, :k], Y[b, :k], m[b, :k] = c[0], c[1], c[2], 1
        st = np.stack([c[4] for c in L]); return [torch.tensor(q, device=dev) for q in (X, W, Y, m, np.array([c[3] for c in L]), st)]
def go(net, cond, m, seed, steps=10, warm=.85, y=None):
    """noise -> a reading, in so many steps"""
    g = torch.Generator(device=dev).manual_seed(seed); x = warm*torch.randn(*cond.shape[:2], NY, device=dev, generator=g) if y is None else y
    for k in range(steps): t0, t1 = k/steps, (k+1)/steps; t = torch.full((len(x),), t0, device=dev); x = x+(t1-t0)*net(x, t, cond, m)
    return x
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    S = Data(); net = Tune().to(dev); ema = Tune().to(dev); ema.load_state_dict(net.state_dict()); print(sum(p.numel() for p in net.parameters()), "numbers", flush=True); opt = torch.optim.AdamW(net.parameters(), lr=2e-3, weight_decay=.02); sch = torch.optim.lr_scheduler.OneCycleLR(opt, 2.5e-3, total_steps=STEPS, pct_start=.08); size = np.array([len(c[0]) for c in S.C]); r = np.random.default_rng(1); t0 = time.time(); order = []; UT = torch.tensor([1.4, 1, 1, 1, .7, 1.2], device=dev); log = []; best = 9; ema.eval()
    for step in range(STEPS):
        if not order: p = r.permutation(S.tr); p = p[np.argsort(size[p]+r.normal(0, 6, len(p)))]; order = [p[a:a+64] for a in range(0, len(p)-63, 64)]; r.shuffle(order)
        X, W, Y, m, k, st = S.batch(order.pop()); drop = torch.rand(len(X), 1, device=dev) < .15; st = torch.where(drop, 0., st); st[:, 3:] = drop.float(); W = W*(torch.rand(len(X), 1, 1, device=dev) > .1); t = torch.rand(len(X), device=dev) if not MEAN else torch.zeros(len(X), device=dev); z = torch.randn_like(Y) if not MEAN else torch.zeros_like(Y); y = (1-t[:, None, None])*z+t[:, None, None]*Y
        v = net(y, t, net.text(X, W, k, st, m), m); l = (((v-(Y-z))**2*UT).mean(-1)*m).sum()/m.sum(); opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(net.parameters(), 1.); opt.step(); sch.step(); log.append(l.item())
        with torch.no_grad(): [a.lerp_(b, .001 if step > 2000 else .01) for a, b in zip(ema.parameters(), net.parameters())]
        if step % 2000 == 1999:
            with torch.no_grad():
                e = []; g = torch.Generator(device=dev).manual_seed(1)
                for a in range(0, len(S.te), 64):
                    X, W, Y, m, k, st = S.batch(S.te[a:a+64]); t = torch.rand(len(X), device=dev, generator=g)*(not MEAN); z = torch.randn(Y.shape, device=dev, generator=g)*(not MEAN); v = ema((1-t[:, None, None])*z+t[:, None, None]*Y, t, ema.text(X, W, k, st, m), m); e.append(((((v-(Y-z))**2*UT).mean(-1)*m).sum()/m.sum()).item())
            print(step+1, "learned", round(float(np.mean(log[-2000:])), 4), "held back", round(float(np.mean(e)), 4), round(time.time()-t0), "s", "<- kept" if np.mean(e) < best else "", flush=True)
            if np.mean(e) < best: best = np.mean(e); torch.save(dict(net=ema.state_dict(), mu=S.mu, sd=S.sd, d=D_, layers=LAY, mean=MEAN), OUT+"/tune.pt")
    
