"""python3 tools/tune.py [seconds] [tract|pop]: evolve TUNE or TUNE_POP in src/plan.js so the local recognizer finds the right words likely.
Trains on the chorus; the verse is held out and only reported. Hiss may only get quieter, so the score cannot be bought with harshness. Prints the result, changes nothing."""
import sys, json, subprocess, time, tempfile, pathlib, threading, numpy as np, torch, torchaudio.functional as AF; sys.argv, A = [sys.argv[0]], sys.argv[1:]
import hear as H; from scipy.signal import resample_poly
dev = "cuda" if torch.cuda.is_available() else "cpu"; net = H.net.to(dev).half() if dev == "cuda" else H.net
TXT = {"chorus": ["daisy daisy give me your answer do", "i'm half crazy all for the love of you", "it won't be a stylish marriage", "i can't afford a carriage", "but you'll look sweet upon the seat of a bicycle built for two"],
       "verse": ["there is a flower within my heart", "daisy daisy", "planted one day by a glancing dart", "planted by daisy bell"]}
KN = "closure puff puffLen burst hissLen softLen hiss sh f buzz soft nasal glide upper tilt even".split(); LIM = np.log(1.7)
ENG = A[1] if len(A) > 1 else 'tract'; import re; src = (H.pathlib.Path(__file__).parent.parent/'src/plan.js').read_text(); TX = re.search(r'TUNE_POP = \{(.*?)\}' if ENG == 'pop' else r'TUNE = \{(.*?)\}', src)[1]
B0 = {k: float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', re.search(r'TUNE = \{(.*?)\}', src)[1])}; B0.update({k: float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', TX)}); BASE = np.log([B0[k] for k in KN]); TOP = np.array([0 if k in ('hiss', 'sh', 'f', 'burst', 'puff', 'buzz') else LIM for k in KN])
tmp = tempfile.mkdtemp(dir="/dev/shm"); W = [subprocess.Popen(["node", str(H.pathlib.Path(__file__).with_name("tune-worker.mjs")), tmp], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True) for _ in range(12)]
def render(cands, jobs):
    R = [None]*len(cands)
    def go(w, ids):
        for i in ids: w.stdin.write(json.dumps(dict(id=i, tune=dict(zip(KN, np.exp(cands[i]+BASE).round(4).tolist())), jobs=jobs))+"\n"); w.stdin.flush(); R[i] = json.loads(w.stdout.readline())["out"]
    T = [threading.Thread(target=go, args=(w, range(k, len(cands), 12))) for k, w in enumerate(W)]; [t.start() for t in T]; [t.join() for t in T]; return R
@torch.no_grad()
def score(outs):
    """average CTC loss per letter: how surprised the recognizer is by the true words"""
    S = []; items = []
    for c, out in enumerate(outs):
        for o in out:
            x = np.fromfile(o["f"], np.float32); T = TXT["verse" if o["job"].startswith("verse") else "chorus"]
            for (a, b), t in zip(o["cut"], T): z = resample_poly(x[max(0, int(a*44100)):int(b*44100)], 160, 441); items.append((c, np.pad((z-z.mean())/(z.std()+1e-7), 1600), [H.SYM.index(q) for q in t]))
    items.sort(key=lambda q: len(q[1])); res = [[] for _ in outs]
    for k in range(0, len(items), 24):
        B = items[k:k+24]; L = max(len(b[1]) for b in B); X = torch.tensor(np.array([np.pad(b[1], (0, L-len(b[1]))) for b in B])).to(dev, net.dtype); lp = net(X).logits.float().log_softmax(-1).transpose(0, 1)
        n = [min(lp.shape[0], len(b[1])//320) for b in B]; l = torch.nn.functional.ctc_loss(lp.cpu(), torch.tensor(sum((b[2] for b in B), [])), n, [len(b[2]) for b in B], blank=H.C.pad_token_id, reduction="none")
        for b, v in zip(B, l.tolist()): res[b[0]].append(v/len(b[2]))
    return np.array([np.mean(r) for r in res])
VS = ["pop"] if ENG == "pop" else ["low", "high"]; train, held = [f"{k}:{v}" for k in ("sung", "spoken") for v in VS], [f"verse:{v}" for v in VS]; rng = np.random.default_rng(1); D = len(KN); m = np.zeros(D); sg = .16; z0 = np.zeros((1, D))
print("start  chorus %.3f   verse (held out) %.3f" % (score(render(z0, train))[0], score(render(z0, held))[0])); t0 = time.time(); g = 0; C = np.ones(D)
while time.time()-t0 < float(A[0] if A else 60):
    Z = np.clip(m+rng.normal(size=(24, D))*sg*C, -LIM, TOP); Z[0] = m; s = score(render(Z, train))+.06*(Z**2).mean(axis=1); o = np.argsort(s)[:7]; w = np.log(7.5)-np.log(np.arange(1, 8)); w /= w.sum()
    new = w@Z[o]; C = np.clip(.7*C+.3*np.sqrt(w@(Z[o]-m)**2)/sg, .4, 1.6); m = .3*m+.7*new; sg *= .95; g += 1
    if g % 4 == 0: print(f"gen {g} best {s.min():.3f} mean {s.mean():.3f}", flush=True)
print("end    chorus %.3f   verse (held out) %.3f" % (score(render(m[None], train))[0], score(render(m[None], held))[0])); print("{ "+", ".join(f"{k}: {v:.2f}" for k, v in zip(KN, np.exp(m+BASE)))+" }")
for w in W: w.stdin.close()
import shutil; shutil.rmtree(tmp)
