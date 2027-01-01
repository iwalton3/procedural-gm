"""TTS=<scratch folder> python3 -I experiments/speaking/naturalness.py <name of ours> ...   what gives our reading away: a small network that hears only lengths, tune and loudness of one sentence, sound by sound known, has to say whether a made-up person or one of ours read it. Learned on two thirds of the texts and three quarters of the voices, asked about the others. AUC .5 = cannot tell. Then the same with ours that borrow their lengths, their tune or their loudness (of somebody who read the same text): what is left tells what matters. Names: ours() of read_aloud.py, or =<name> for written(). SHORT=1: without borrowing."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from read_aloud import *; import torch, torch.nn as nn
dev = "cuda" if torch.cuda.is_available() else "cpu"; A = theirs(); VN = sorted(VOW); rng = np.random.default_rng(5)
mean = lambda L: {k: np.mean(v) for k, v in L.items()}
def norms(A):
    d, g = collections.defaultdict(list), collections.defaultdict(list)
    for c in A:
        for x, s in zip(c["pl"], c["d"]): d[x["p"], x["vow"]].append(np.log(max(s, .02)))
        for i, y in zip(c["vow"], c["g"]): g[c["pl"][i]["p"]].append(y)
    return mean(d), {k: np.mean(v, 0) for k, v in g.items()}
DN, GN = norms([c for c in A if not HELD_T(c)])
def measured(d):
    """borders as the recogniser finds them: steps of 10 ms, 8 ms off"""
    b = np.r_[0, np.cumsum(d)]; b = np.round((b+rng.normal(0, .008, len(b)))/.01)*.01; return np.maximum(np.diff(b), .01)
def written(f):
    """readings as score() wrote them down (tables.mjs), without a voice: <f>-q.json and <f>-l.json"""
    out = []
    for w in "ql":
        for k, r in json.load(open(f"{S}/{f}-{w}.json")).items():
            kind, t, v = k.split("-"); pl = PLANS[w, int(t)]; vow = np.array([i for i, x in enumerate(pl) if x["vow"]]); g = np.array(r["g"])[vow]
            if len(r["p"]) == len(pl): out.append(dict(text=(w, int(t)), voice=int(v), kind=kind, pl=pl, d=measured(np.array(r["d"])), vow=vow, y=np.array(r["y"])[vow], g=g+np.array([GN[pl[i]["p"]] for i in vow]), starts=np.array(r["start"])))
    return out
def parts(c):
    """context, lengths, tune, loudness of every syllable"""
    pl, vow = c["pl"], c["vow"]; r = np.array([np.log(max(s, .02))-DN[x["p"], x["vow"]] for x, s in zip(pl, c["d"])]); r = r-r.mean(); at = np.array([x["at"] for x in pl]); j = np.array([x["j"] for x in pl]); X, L = [], []
    for n, i in enumerate(vow):
        x = pl[i]; on, co = r[(at == n) & (j < 0)], r[(at == n) & (j > 0)]; X.append([x["heavy"] and not x["small"], x["small"], x["k"] == 0, x["k"] == x["n"]-1, x["k"]/max(1, x["n"]-1), x["i"] == x["many"]-1, x["i"] == 0, len(on), len(co), x["stop"] == "?", x["stop"] == ",", x["stop"] == "!", *(x["p"] == v for v in VN)]); L.append([r[i], on.mean() if len(on) else 0, co.mean() if len(co) else 0, 3*(c["starts"][at == n].any() and n > 0)])
    y = np.clip(c["y"], -14, 16)/4; g = np.clip(c["g"]-np.array([GN[pl[i]["p"]] for i in vow]), -20, 14)/4; g = g-np.median(g[:, 2]); return np.array(X, float), np.array(L)*2, y, g, np.array([pl[i]["q"] for i in vow])
KEPT = {}
def parts_(c): return KEPT.setdefault(id(c), parts(c))
def crowd(C, borrow=()):
    """sentences as [context | lengths | tune | loudness], some of it from somebody who read the same text"""
    by = collections.defaultdict(list); [by[c["text"], c["kind"]].append(c) for c in A]; out = []
    for c in C:
        if (c["text"], c["kind"]) not in by: continue   # nobody made up read this with such a voice
        P = list(parts_(c)); q = P.pop()
        for k in borrow: L = [x for x in by[c["text"], c["kind"]] if HELD_V(x) == HELD_V(c)] or by[c["text"], c["kind"]]; P[k] = parts_(L[rng.integers(len(L))])[k]
        for s in np.unique(q): out.append((np.concatenate([p[q == s] for p in P], 1), HELD_T(c), HELD_V(c))) if (q == s).sum() > 2 else None
    return out
NX = 12+len(VN); COLS = {"lengths": [NX, NX+1, NX+2, NX+3], "tune": [NX+4, NX+6, NX+8], "loudness": [NX+11]}
class Net(nn.Module):
    def __init__(s, n): super().__init__(); s.a = nn.Sequential(nn.Linear(n, 48), nn.GELU()); s.g = nn.GRU(48, 48, bidirectional=True, batch_first=True); s.o = nn.Sequential(nn.Dropout(.3), nn.Linear(192, 32), nn.GELU(), nn.Linear(32, 1))
    def forward(s, x, m): h, _ = s.g(s.a(x)); h = h*m[..., None]; return s.o(torch.cat([h.sum(1)/m.sum(1, keepdim=True), (h-9*(1-m[..., None])).amax(1)], 1))[:, 0]
def auc(s, y): r = np.argsort(np.argsort(s)); p = y.sum(); return (r[y].sum()-p*(p-1)/2)/(p*(~y).sum())
def judge(a, b, keep=("lengths", "tune", "loudness"), rounds=3, model=False):
    """how well ours (b) are told from theirs (a) by these kinds of numbers: AUC on held back texts, and bits"""
    cols = list(range(NX))+[k for g in keep for k in COLS[g]]; J = [(x[:, cols], 0, t, v) for x, t, v in a]+[(x[:, cols], 1, t, v) for x, t, v in b]; tr = [j for j in J if not j[2] and not j[3]]; te = [j for j in J if j[2]]
    def pack(L): n = max(len(j[0]) for j in L); X = np.zeros((len(L), n, len(cols)), np.float32); M = np.zeros((len(L), n), np.float32); [(X[i].__setitem__(slice(0, len(j[0])), j[0]), M[i].__setitem__(slice(0, len(j[0])), 1)) for i, j in enumerate(L)]; return torch.tensor(X, device=dev), torch.tensor(M, device=dev), torch.tensor([float(j[1]) for j in L], device=dev)
    X, M, Y = pack(tr); XT, MT, YT = pack(te); w = lambda Y: torch.where(Y > 0, (Y == 0).sum()/Y.sum(), torch.tensor(1., device=dev)); S, B, nets = 0, [], []
    for r in range(rounds):
        torch.manual_seed(r); net = Net(len(cols)).to(dev); o = torch.optim.AdamW(net.parameters(), 3e-3, weight_decay=.02); n = len(Y); steps = int(os.environ.get('STEPS', 500)); sch = torch.optim.lr_scheduler.OneCycleLR(o, 6e-3, total_steps=steps); W = w(Y)
        for _ in range(steps): k = torch.randint(0, n, (256,), device=dev); l = (nn.functional.binary_cross_entropy_with_logits(net(X[k]+.05*torch.randn_like(X[k]), M[k]), Y[k], reduction="none")*W[k]).sum()/W[k].sum(); o.zero_grad(); l.backward(); o.step(); sch.step()
        net.eval(); nets.append(net)
        with torch.no_grad(): s = net(XT, MT); S = S+s; WT = w(YT); B.append(1-float((nn.functional.binary_cross_entropy_with_logits(s, YT, reduction="none")*WT).sum()/WT.sum())/np.log(2))
    a_ = auc(S.cpu().numpy(), YT.cpu().numpy() > 0); return (a_, np.mean(B), nets, cols) if model else (a_, np.mean(B))
if __name__ == "__main__":
    PA = crowd(A)
    for name in sys.argv[1:]:
        C = written(name[1:]) if name[0] == '=' else ours(name); PO = crowd(C); show = lambda what, r: print(f"{name:8} {what:34} AUC {r[0]:.3f}  bits {r[1]:+.2f}", flush=True)
        show("everything", judge(PA, PO)); [show("only "+k, judge(PA, PO, (k,))) for k in COLS]
        if os.environ.get("SHORT"): continue
        for what, k in (("their lengths", (1,)), ("their tune", (2,)), ("their loudness", (3,)), ("their lengths and tune", (1, 2)), ("their lengths and loudness", (1, 3)), ("their tune and loudness", (2, 3))): show("ours with "+what, judge(PA, crowd(C, k)))
