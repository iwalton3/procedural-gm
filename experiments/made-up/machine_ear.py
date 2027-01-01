"""python3 -I experiments/made-up/machine_ear.py <TODO.md> <scratch> person=<folder> ours=<folder> [ours=<folder> ...]   could a machine listen instead of Izzie? The layers of the speech recogniser on this disk (tools/hear.py) as features, one mean over all sounding frames of a clip. For every layer: a direction from "our engine speaks" to "a made-up person speaks", learned from those folders, and how often it puts the clip that Izzie picked, blind, before the others of the same group (chance 50%). Then a direction learned from the picks themselves, always tried on a page it has not seen. And how sure the recogniser is of its letters."""
import sys, os, re, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "../../tools")); TODO, OUT, *D = sys.argv[1:]; sys.argv = [""]; import numpy as np, torch, subprocess, hear as H, concurrent.futures as cf
L = os.path.join(HERE, "../../listening"); dev = "cuda"; net = H.net.to(dev); os.makedirs(OUT, exist_ok=True); C = f"{OUT}/ear.npz"
def load(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-t", "20", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
def picks():
    page = None
    for line in open(TODO):
        m = re.findall(r"`listening/([\w-]+)/`", line); page = m[-1] if m else page; m = re.search(r"\[([\w-]+)\]: ([A-F])(?:, [^|(]*)? \|", line)
        if m and page and m[1] not in ("old", "fixed") and "looked" not in line[:line.find("|", m.start())]:
            J = f"{L}/{page}/clips.json"; g = next((g for g in json.load(open(J)) if str(g["id"]) == m[1]), None) if os.path.exists(J) else None
            if not g: continue
            F = [f"{L}/{page}/{c['file']}" if c.get("file") else None for c in g["clips"]]; i = "ABCDEF".index(m[2])
            if i < len(F) and F[i] and os.path.exists(F[i]): yield page, m[1], F[i], [f for k, f in enumerate(F) if k != i and f and os.path.exists(f)]
P = list(picks()); G = [(k, sorted(glob.glob(d+"/*.wav"))[:60]) for k, d in (a.split("=", 1) for a in D)]; A = sorted({f for _, _, a, o in P for f in [a, *o]} | {f for _, F in G for f in F}); X = dict(np.load(C)) if os.path.exists(C) else {}; todo = [f for f in A if f not in X]
with cf.ThreadPoolExecutor(12) as ex, torch.no_grad():
    for f, x in zip(todo, ex.map(load, todo)):
        if len(x) < 8000: continue
        x = x/(np.sqrt((x**2).mean())+1e-9); e = np.array([np.sqrt((x[i:i+320]**2).mean()) for i in range(0, len(x)-400, 320)]); o = net(torch.tensor((x-x.mean())/x.std())[None].float().to(dev), output_hidden_states=True); p = o.logits[0].softmax(-1); n = min(len(e), len(p)); on = torch.tensor(e[:n] > .25).to(dev); h = torch.stack(o.hidden_states)[:, 0, :n][:, on]; sure = p[:n][on].max(-1)[0].mean().item(); X[f] = np.concatenate([[sure]*8, h.mean(1).cpu().numpy().ravel()]).astype(np.float32)
np.savez(C, **X); D0 = 1024; NL = (len(next(iter(X.values())))-8)//D0; print(len(P), "groups with a pick on", len({p[0] for p in P}), "pages;", len(todo), "clips read;", NL, "layers"); pair = [(pg, X[a], X[o]) for pg, _, a, O in P for o in O if a in X and o in X]; w = np.array([1/sum(1 for q in pair if q[1] is a) for _, a, _ in pair]); say = lambda s: f"{100*(w*(s > 0)).sum()/w.sum():.0f}%"
print(len(pair), "pairs; how sure of its letters:", say(np.array([a[0]-b[0] for _, a, b in pair]))); per, our = [np.array([X[f] for k, F in G if k == q for f in F if f in X]) for q in ("person", "ours")]; pages = np.array([q[0] for q in pair])
for l in range(0, NL, 2):
    s = slice(8+l*D0, 8+(l+1)*D0); a, b = per[:, s], our[:, s]; m, sd = np.concatenate([a, b]).mean(0), np.concatenate([a, b]).std(0)+1e-6; Q = np.concatenate([a-a.mean(0), b-b.mean(0)])/sd; W = np.linalg.solve(Q.T@Q/len(Q)+1.0*np.eye(D0), (a.mean(0)-b.mean(0))/sd); d = np.array([(p[1][s]-p[2][s])/sd for p in pair]); toward = d@W
    U = np.linalg.svd(np.concatenate([d, -d]), full_matrices=False)[2][:20]; z = d@U.T; z = z/(z.std(0)+1e-9); got = np.zeros(len(z))
    for pg in set(pages):
        t = pages != pg; v = np.zeros(z.shape[1])
        for _ in range(300): g = (w[t, None]*z[t]/(1+np.exp(z[t]@v))[:, None]).sum(0)-3*v; v += .05*g/w[t].sum()*5
        got[~t] = z[~t]@v
    print(f"layer {l:2d}: toward the person {say(toward)}; learned from the picks, on pages left out {say(got)}")
