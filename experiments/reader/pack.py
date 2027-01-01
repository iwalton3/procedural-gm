"""python3 -I experiments/reader/pack.py <tune.pt> <mouth.pt> <words.npz> <src/reader-model.js> <test/reader.json>   the two small models as one text file for the browser: every row of a table in 8 bits with a scale of its own, and an example with all numbers in between, so that a test can say whether JavaScript does the same"""
import sys, os, json, base64; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np, torch, tune as TU, mouth as MO, prep
T_, M_, W_, JS, EX = sys.argv[1:6]; ct, cm = torch.load(T_, weights_only=False), torch.load(M_, weights_only=False); parts, spec = [], {}; at = 0
def add(name, x):
    """rows of 8 bits, scales as 32 bit in front"""
    global at
    x = np.asarray(x, np.float32); s = x.shape; x = x.reshape(s[0], -1) if x.ndim > 1 else x.reshape(1, -1); k = np.maximum(np.abs(x).max(1), 1e-9)/127; q = np.clip(np.round(x/k[:, None]), -127, 127).astype(np.int8); b = k.astype(np.float32).tobytes()+q.tobytes(); b += b"\0"*(-len(b) % 4); spec[name] = [at, *s]; parts.append(b); at += len(b); return torch.tensor((q*k[:, None].astype(np.float32)).reshape(s))
def model(prefix, sd):
    out = {}
    for k, v in sd.items(): w = v.cpu().numpy(); w = w[:, 0] if w.ndim == 3 and w.shape[1] == 1 else w; q = add(prefix+k, w); out[k] = q.reshape(v.shape)
    return out
st, sm = model("t.", ct["net"]), model("m.", cm["net"]); W = np.load(W_); add("words", W["vec"]); raw = b"".join(parts); head = dict(at=spec, words=" ".join(W["words"]), mu=[round(float(x), 6) for x in ct["mu"]], sd=[round(float(x), 6) for x in ct["sd"]], td=ct["d"], tl=ct["layers"], md=cm["d"], ml=cm["layers"])
open(JS, "w").write("// Made by experiments/reader/pack.py, do not edit. Two small networks that learned from made-up people how a text is read (docs/research/small-reader.md); word vectors out of GPT-2 (MIT licence)\nexport const READER = "+json.dumps(head, separators=(",", ":"))+";\nREADER.data = '"+base64.b64encode(raw).decode()+"';\n"); print(round(len(raw)/1024), "KB of numbers, file", round(os.path.getsize(JS)/1024), "KB")
# an example, in full, with the numbers as they are packed
torch.set_num_threads(1); text = json.loads(os.popen(f"node {HERE}/one.mjs").read()); X, wi = prep.tokens(text); N = TU.Tune(ct["d"], ct["layers"]); N.load_state_dict(st); N.eval(); G = MO.Mouth(cm["d"], cm["layers"]); G.load_state_dict(sm); G.eval(); V = np.r_[np.zeros((1, 12), np.float32), W["vec"]]; qv = np.abs(W["vec"]).max(1)/127; V[1:] = np.clip(np.round(W["vec"]/qv[:, None]), -127, 127)*qv[:, None]; ix = {w: i+1 for i, w in enumerate(W["words"])}; r = np.random.default_rng(4); z = r.standard_normal((len(X), 6)).astype(np.float32)
with torch.no_grad():
    m = torch.ones(1, len(X)); c = N.text(torch.tensor(X.astype(np.int64))[None], torch.tensor(V[[ix.get(text[k]["t"], 0) for k in wi]])[None], torch.tensor([1]), torch.tensor([[.3, .2, -.1, 0.]]), m); v = N(torch.tensor(z)[None], torch.tensor([.3]), c, m)[0]; y = torch.tensor(z)[None]
    for k in range(6): y = y+N(y, torch.tensor([k/6]), c, m)/6
    y = y[0].numpy()*ct["sd"]+ct["mu"]; d = np.clip(np.exp(y[:, 0]), .022, .45); a = np.cumsum(np.r_[.1, d[:-1]]); n = int((a[-1]+d[-1]+.2)*100); I, C = MO.rows(X, a, d, y[:, 1:4]*4, np.clip(y[:, 4]*8, -45, 10), n); q = r.standard_normal((n, 4)).astype(np.float32); D = G(torch.tensor(I)[None], torch.tensor(C)[None], torch.tensor([1]), torch.tensor(q)[None])[0]
f = lambda x, k=5: [round(float(v), k) for v in np.asarray(x).ravel()]
json.dump(dict(text=json.load(os.popen(f"node {HERE}/one.mjs text")), tokens=X.tolist(), noise=f(z), style=[.3, .2, -.1, 0], flow=f(v), y=f(y), n=n, I=I.tolist()[::7], C=[f(x) for x in C[::7]], noise2=f(q, 4), D=[f(x, 4) for x in D[::7]]), open(EX, "w"), separators=(",", ":")); print("example of", len(X), "sounds,", n, "moments")
