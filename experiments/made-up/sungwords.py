"""python3 -I experiments/made-up/sungwords.py <scratch> <name='{settings}' ...>   does a recogniser that does not know the text understand what our singers sing? Six verses of two singers (SINGERS="artist:record:song:kind ..." for others), 128 beats each without effects, for every group of settings; KIND in them stands for the kind of the mouth. "beta" = as in the radio."""
import sys, os, re, subprocess, json; import concurrent.futures as cf; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "../../tools")); O = sys.argv[1]; WANT = [a.split("=", 1) for a in sys.argv[2:]]; sys.argv = [""]; import numpy as np, torch, hear as H, collections
dev = "cuda"; net = H.net.to(dev); ed = H.ed; SING = [re.sub(r"^(_[a-z]+)_", r"\1 ", x).split(":") for x in os.environ.get("SINGERS", "_quiet_674:1:1:warm _quiet_674:1:2:warm _quiet_674:1:3:warm _quiet_873:1:1:man _quiet_873:1:2:man _quiet_873:1:3:man").split()]; os.makedirs(O, exist_ok=True)
def go(a): (n, as_), (w, r, s, k) = a; f = f"{O}/{n}-{w.split()[-1]}-{r}-{s}.wav"; subprocess.run(["node", os.path.join(HERE, "sung.mjs"), w, r, s, "128", f, as_.replace("KIND", k)], check=True, stderr=subprocess.PIPE); return f
def text(f):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32); e = np.array([abs(x[i:i+160]).max() for i in range(0, len(x)-159, 160)]) > .004; out, s, last = [], None, 0
    for i, on in enumerate(np.r_[e, np.zeros(40, bool)]):
        if on: s = i if s is None else s; last = i
        elif s is not None and i-last > 18:
            if last-s > 25: z = np.pad(x[s*160:last*160], 3200); z = (z-z.mean())/(z.std()+1e-7); out.append(H.decode(net(torch.tensor(z.copy())[None].float().to(dev)).logits[0].argmax(-1).tolist()))
            s = None
    return re.sub("[^A-Z' ]", " ", " ".join(out)).split()
with cf.ThreadPoolExecutor(10) as ex, torch.no_grad():
    F = list(ex.map(go, [(a, s) for a in WANT for s in SING])); R = {}
    for f in F: want = re.sub("[^A-Z' ]", " ", open(f.replace(".wav", ".txt")).read().upper()).split(); got = text(f); n = os.path.basename(f).split("-"); json.dump([want, got], open(f.replace('.wav', '.heard'), 'w')); R.setdefault((n[0], n[1]), []).append((ed(got, want), len(want), ed(" ".join(got), " ".join(want)), len(" ".join(want))))
    for n, _ in WANT: print(f"{n:8s}", "   ".join(f"{w.split()[-1]}: words wrong {100*sum(r[0] for r in R[n, w.split()[-1]])/sum(r[1] for r in R[n, w.split()[-1]]):.0f}%, letters {100*sum(r[2] for r in R[n, w.split()[-1]])/sum(r[3] for r in R[n, w.split()[-1]]):.0f}%" for w in dict.fromkeys(s[0] for s in SING)), f"  all: words wrong {100*sum(r[0] for k in R if k[0] == n for r in R[k])/sum(r[1] for k in R if k[0] == n for r in R[k]):.1f}%, letters {100*sum(r[2] for k in R if k[0] == n for r in R[k])/sum(r[3] for k in R if k[0] == n for r in R[k]):.1f}%", flush=True)
