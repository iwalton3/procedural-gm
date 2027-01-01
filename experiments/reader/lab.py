"""python3 -I experiments/reader/lab.py [text] [readings]   the first small network (src/reader-model.js, the 8 bits that the page has) with many readings of many texts at once, for probe.py, fit.py and dice.py; by itself: is it the same as in JavaScript (test/reader.json), and the mean reading of one text. Processor only, one thread: OMP_NUM_THREADS=1"""
import sys, os, json, re, base64, subprocess, zlib; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np, torch, tune as TU, prep
torch.set_num_threads(1); VOW = prep.VOW; P39 = prep.P39; ISV = np.array([p in VOW for p in P39]); SON = np.array([p in prep.SON for p in P39]); KIND = ("man", "warm", "high")
def load(js=HERE+"/../../src/reader-model.js"):
    s = open(js).read(); H = json.loads(re.search(r"READER = (\{.*?\});\n", s, re.S)[1]); raw = base64.b64decode(re.search(r"data = '([^']+)'", s)[1]); T = {}
    for name, (at, *shape) in H["at"].items(): rows = shape[0] if len(shape) > 1 else 1; n = int(np.prod(shape)); k = np.frombuffer(raw, np.float32, rows, at); T[name] = (np.frombuffer(raw, np.int8, n, at+4*rows).reshape(rows, -1)*k[:, None]).reshape(shape)
    N = TU.Tune(H["td"], H["tl"]); N.load_state_dict({k: torch.tensor(T["t."+k]).reshape(v.shape) for k, v in N.state_dict().items()}); N.eval(); return N, {w: i+1 for i, w in enumerate(H["words"].split(" "))}, np.r_[np.zeros((1, 12), np.float32), T["words"].astype(np.float32)], np.array(H["mu"]), np.array(H["sd"])
NET = None
def net(): global NET; NET = NET or load(); return NET
def phones(texts):
    """what src/read.js makes of texts"""
    import tempfile; d = tempfile.mkdtemp(); json.dump(list(texts), open(d+"/t.json", "w")); subprocess.run(["node", HERE+"/phones.mjs", d+"/t.json", d+"/p.json"], check=True); R = json.load(open(d+"/p.json")); os.remove(d+"/t.json"); os.remove(d+"/p.json"); os.rmdir(d); return R
class Text:
    """a text as the network sees it: X one row for every sound (prep.tokens), w the number of its word, W the words"""
    def __init__(s, text, W): s.text, s.W = text, W; s.X, s.w = prep.tokens(W); s.X = s.X.astype(np.int64); s.n = len(s.X); s.ph = [P39[p] for p in s.X[:, 0]]; s.vow = ISV[s.X[:, 0]]; s.v = np.flatnonzero(s.vow); s.words = [w["t"] for w in W]
    def heavy(s, k):
        """the vowel that carries word k (its stressed one, or else its last)"""
        v = [i for i in s.v if s.w[i] == k]; h = [i for i in v if s.X[i, 1]]; return (h or v)[0 if h else -1]
    def find(s, word, nth=0): return [k for k, w in enumerate(s.words) if w == word.lower()][nth]
def texts(L): return [Text(t, W) for t, W in zip(L, phones(L))]
def portions(T):
    """as portions() of src/reader.js cuts a long text"""
    out, a = [], 0
    for i in range(T.n):
        n = i-a+1; mark = T.X[i, 8]
        if i < T.n-1 and T.X[i, 7] and (mark > 1 and n >= 70 or mark and n >= 150 or n >= 220): out.append((a, i+1)); a = i+1
    return out+[(a, T.n)]
@torch.no_grad()
def read(L, kinds=(0, 1, 2), seeds=20, warm=.85, steps=8, person=True, seed=1, cut=True, style=None):
    """for every text an array [kind, seed, sound, 6]: seconds, three heights in half steps, dB, seconds of silence after it; the units and limits of drawn(). person: another one for every seed, as made() does it; False: the middle one. Also the three numbers of the persons"""
    N, ix, V, mu, sd = net(); r = np.random.default_rng(seed); out = [np.zeros((len(kinds), seeds, T.n, 6), np.float32) for T in L]; who = np.zeros((len(L), len(kinds), seeds, 4), np.float32); J = []
    if person: who[..., :3] = np.clip(r.standard_normal(who[..., :3].shape)*.7, -1.5, 1.5)
    if style is not None: who[...] = style
    for t, T in enumerate(L): J += [(b-a, t, a, b) for a, b in (portions(T) if cut else [(0, T.n)])]
    J.sort(); K = len(kinds)*seeds; size = max(1, 120//K)
    for g in range(0, len(J), size):
        G = J[g:g+size]; n = G[-1][0]; B = len(G)*K; X = np.zeros((len(G), n, 11), np.int64); W = np.zeros((len(G), n, 12), np.float32); m = np.zeros((len(G), n), np.float32)
        for q, (k, t, a, b) in enumerate(G): T = L[t]; X[q, :k] = T.X[a:b]; W[q, :k] = V[[ix.get(T.words[w], 0) for w in T.w[a:b]]]; m[q, :k] = 1
        rep = lambda x: torch.tensor(np.repeat(x, K, 0)); m = rep(m); kd = torch.tensor(np.tile(np.repeat(np.array(kinds), seeds), len(G))); st = torch.tensor(np.concatenate([who[t].reshape(K, 4) for _, t, _, _ in G])); c = N.text(rep(X), rep(W), kd, st, m)
        y = torch.tensor(np.clip(r.standard_normal((B, n, 6)), -3, 3).astype(np.float32)*warm)
        for k in range(steps): y = y+N(y, torch.full((B,), k/steps), c, m)/steps
        y = y.numpy()*sd+mu
        for q, (k, t, a, b) in enumerate(G): out[t][:, :, a:b] = y[q*K:q*K+K, :k].reshape(len(kinds), seeds, k, 6)
    for o in out: o[..., 0] = np.clip(np.exp(o[..., 0]), .022, .45); o[..., 1:4] *= 4; o[..., 4] = np.clip(o[..., 4]*8, -45, 10); o[..., 5] = np.maximum(0, np.exp(np.clip(o[..., 5]*1.6, -3, 3.2))-1)*.04
    return out, who
ARCHIVE = os.environ.get("ARCHIVE", HERE+"/../../refs/archive-2026-12/networks")
class People:
    """the readings that the network learned from (made-up readers, refs/archive-2026-12/networks): .of(i): what is known of text i, a list of (kind, array [sound, 6])"""
    def __init__(s):
        Z = np.load(ARCHIVE+"/data.npz"); n = np.cumsum([0, *Z["n"]]); s.Y = np.c_[Z["d"], Z["tone"], Z["loud"], Z["gap"]].astype(np.float32); s.at = n; s.i, s.kind, s.who = Z["i"], Z["kind"], Z["who"]; s.X = Z["X"]; s.T = json.load(open(ARCHIVE+"/texts.json")); s.PH = json.load(open(ARCHIVE+"/phones.json")); s.by = {}
        for c, i in enumerate(s.i): s.by.setdefault(int(i), []).append(c)
        s.held = {i for i in s.by if i % 10 == 3}
    def text(s, i): return Text(s.T[i], s.PH[i])
    def of(s, i): return [(int(s.kind[c]), s.Y[s.at[c]:s.at[c+1]]) for c in s.by.get(i, [])]
def se(x): x = np.asarray(x, float); x = x[np.isfinite(x)]; return x.mean(), x.std(ddof=1)/len(x)**.5 if len(x) > 1 else np.nan
if __name__ == "__main__":
    E = json.load(open(HERE+"/../../test/reader.json")); N, ix, V, mu, sd = net(); T = texts([E["text"]])[0]; assert T.X.tolist() == E["tokens"]
    with torch.no_grad():
        m = torch.ones(1, T.n); c = N.text(torch.tensor(T.X)[None], torch.tensor(V[[ix.get(T.words[k], 0) for k in T.w]])[None], torch.tensor([1]), torch.tensor([E["style"]], dtype=torch.float32), m); y = torch.tensor(E["noise"], dtype=torch.float32).reshape(1, -1, 6)
        for k in range(6): y = y+N(y, torch.tensor([k/6]), c, m)/6
    print("furthest from the numbers of the page:", np.abs(y[0].numpy()*sd+mu-np.array(E["y"]).reshape(-1, 6)).max())
    if len(sys.argv) > 1:
        import time; t0 = time.time(); T = texts([sys.argv[1]]); R = read(T, seeds=int((sys.argv+["40"])[2]))[0][0]; M = R.mean((0, 1)); S = R.std((0, 1)); print(round(time.time()-t0, 1), "s; mean and spread")
        for i in range(T[0].n): print(f"{T[0].words[T[0].w[i]]:12} {T[0].ph[i]:3} {1000*M[i, 0]:4.0f} ms {M[i, 1]:5.1f} {M[i, 2]:5.1f} {M[i, 3]:5.1f} st ({S[i, 2]:3.1f}) {M[i, 4]:6.1f} dB {1000*M[i, 5]:4.0f} ms after")
