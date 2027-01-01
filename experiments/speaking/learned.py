"""<python with torch> -I experiments/speaking/learned.py <context.npz> <out folder of clips, or -> <our clips of the readings to try> [size] [sets]   how much of what a reading does to a sound can be told from the text around it: a small network learns the differences of context.py from the readings of some texts and foretells those of others, with more and more to go by. TRY: numbers of texts that are held back. Writes <out>/<set>/<clip> with the foretold shape laid on ours, for judge.py."""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); F, OUT, US = sys.argv[1:4]; SIZE = int(sys.argv[4]) if len(sys.argv) > 4 else 96; SETS = sys.argv[5].split(",") if len(sys.argv) > 5 else None; sys.argv = ["", "", "", ""]; import numpy as np, torch; TRY = [int(x) for x in os.environ.get("TRY", "2 8 24 28 7 23 21 16 12 19 26 29").split()]; torch.manual_seed(1); dev = "cuda" if torch.cuda.is_available() else "cpu"
Z = dict(np.load(F, allow_pickle=True)); N = len(Z["p"]); tex = np.array([int(c.split("-t")[1]) for c in Z["clip"]]); hold = np.isin(tex, TRY); D = torch.tensor(Z["D"], device=dev); B = D.shape[2]; names = sorted(set(Z["p"]) | {"SIL"}); ix = {p: i for i, p in enumerate(names)}; words, cnt = np.unique(Z["word"][~hold], return_counts=True); com = {w: i+1 for i, w in enumerate(words[np.argsort(-cnt)][:70])}
C = dict(p=[ix[p] for p in Z["p"]], b=[ix.get(p, 0) for p in Z["before"]], a=[ix.get(p, 0) for p in Z["after"]], b2=[ix.get(p, 0) for p in Z["before2"]], a2=[ix.get(p, 0) for p in Z["after2"]], w=[com.get(w, 0) for w in Z["word"]], k=[c.startswith("man") for c in Z["clip"]]); C = {q: torch.tensor(np.array(v, int), device=dev) for q, v in C.items()}
f = lambda c: Z[c].astype(float); X = dict(stress=[f("heavy"), f("syl") > 0, f("place") == 0, f("place") == 2, f("first"), f("last")], time=[np.log2(np.maximum(f("secs"), .02)/.08), np.exp(-np.maximum(f("left"), 0)/.25), np.exp(-np.maximum(f("gone"), 0)/.25)], voice=[f("key")/4, np.clip(f("loud"), -30, 10)/8])
ORDER = [("sound", ["p", "k"], []), ("near", ["p", "k", "b", "a"], []), ("stress", ["p", "k", "b", "a"], ["stress", "time"]), ("far", ["p", "k", "b", "a", "b2", "a2"], ["stress", "time"]), ("word", ["p", "k", "b", "a", "b2", "a2", "w"], ["stress", "time"]), ("voice", ["p", "k", "b", "a", "b2", "a2", "w"], ["stress", "time", "voice"])]
class Net(torch.nn.Module):
    def __init__(s, cats, nums):
        super().__init__(); E = dict(p=24, k=2, b=12, a=12, b2=6, a2=6, w=12); s.cats, s.nums = cats, nums; s.e = torch.nn.ModuleDict({c: torch.nn.Embedding(len(names) if c in ("p", "b", "a", "b2", "a2") else 71 if c == "w" else 2, E[c]) for c in cats}); d = sum(E[c] for c in cats)+sum(len(X[q]) for q in nums); s.l = torch.nn.Sequential(torch.nn.Linear(d, SIZE), torch.nn.SiLU(), torch.nn.Dropout(.15), torch.nn.Linear(SIZE, SIZE), torch.nn.SiLU(), torch.nn.Dropout(.15), torch.nn.Linear(SIZE, 24), torch.nn.Linear(24, 6*B)); s.m = torch.nn.Embedding(len(names), 6*B); s.m.weight.data.zero_()
    def forward(s, i): x = torch.cat([s.e[c](C[c][i]) for c in s.cats]+[NUM[q][i] for q in s.nums], 1); return (s.m(C["p"][i])+s.l(x)).view(-1, 6, B)
NUM = {q: torch.tensor(np.stack(v, 1).astype(np.float32), device=dev) for q, v in X.items()}; tr, te = torch.tensor(np.flatnonzero(~hold), device=dev), torch.tensor(np.flatnonzero(hold), device=dev)
print(len(set(Z["clip"][~hold])), "readings of", len(set(tex[~hold])), "texts to learn from,", len(set(Z["clip"][hold])), "of", len(set(tex[hold])), "to try; apart without anything", round(float((D[te]**2).mean().sqrt()), 2), "dB", flush=True); keep = {}
def train(cats, nums, steps=1500):
    n = Net(cats, nums).to(dev); o = torch.optim.AdamW(n.parameters(), lr=3e-3, weight_decay=.05); S = torch.optim.lr_scheduler.OneCycleLR(o, 6e-3, total_steps=steps)
    for _ in range(steps): i = tr[torch.randint(len(tr), (512,), device=dev)]; l = torch.nn.functional.smooth_l1_loss(n(i), D[i], beta=6.); o.zero_grad(); l.backward(); o.step(); S.step()
    n.eval(); return n
for name, cats, nums in ORDER:
    if SETS and name not in SETS: continue
    three = [train(cats, nums) for _ in range(3)]
    with torch.no_grad(): P = sum(torch.cat([n(i) for i in torch.arange(N, device=dev).split(4096)]) for n in three)/3
    e = lambda s: float(((D[s]-P[s])**2).mean().sqrt()); mid = lambda s: float(((D[s]-P[s])[:, :, 19:31]**2).mean().sqrt()); print(f"{name:7} left {e(te):.2f} dB (learned texts {e(tr):.2f}), .9-3 kHz {mid(te):.2f}", flush=True); keep[name] = P.cpu().numpy()
g = {}                                                                                # as good as it gets: the others at this very place
for i in np.flatnonzero(hold): g.setdefault((Z["clip"][i].split("-")[0], tex[i], int(Z["num"][i]), Z["p"][i]), []).append(i)
r = [(Z["D"][i]-np.mean([Z["D"][j] for j in L if j != i], 0)) for L in g.values() if len(L) > 3 for i in L]; print(f"the others at the same place of the same text: left {np.sqrt(np.mean(np.square(r))):.2f} dB, .9-3 kHz {np.sqrt(np.mean(np.square(np.array(r)[:, :, 19:31]))):.2f}")
if OUT != "-":
    import soundfile as sf, halves as V; from beside_one import load, SR
    w5 = np.array([1, 3, 5, 3, 1.])/13
    for u in sorted(glob.glob(US+"/*.wav")):
        b = os.path.basename(u)[:-4]; k, v, t, _ = b.split("-"); s = np.flatnonzero(Z["clip"] == f"{k}-{v}-{t}")
        if not len(s): continue
        R = json.load(open(os.environ["READINGS"]+f"/{b}.json"))["phones"]; y = load(u); Y = V.stft(y)
        for name, P in keep.items():
            E = np.zeros((len(Y), B))
            for i in s: a, z = R[int(Z["num"][i])][1:]; a_, b_ = int(a*SR/V.H), max(int(a*SR/V.H)+1, int(z*SR/V.H)); q = np.linspace(0, 5, b_-a_); i0 = np.minimum(q.astype(int), 4); h = (q-i0)[:, None]; e = E[a_:b_]; e[:] = (P[i][i0]*(1-h)+P[i][i0+1]*h)[:len(e)]
            E = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 2, "edge"), w5, "valid"), 0, E); z = V.back(V.shape(Y, E), len(y)); z *= .08/np.sqrt((z**2).mean()); d = f"{OUT}/n-{name}"; os.makedirs(d, exist_ok=True); sf.write(f"{d}/{v}{k[0]}-{t}-60.wav", np.clip(z, -1, 1), SR)
