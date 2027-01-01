"""python3 -I experiments/reader/likeness.py <data.npz> <words.npz> <phones.json> <tune.pt> [tune.pt ...]   what the first model makes up against what the made-up people did, on texts it has not seen: spreads (a mean has too little of everything), the end of statements and questions, and how unlike two readings of one text are"""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np, torch; DATA, WORDS, PH = sys.argv[1:4]; import tune as TU; from prep import split
dev = "cuda"; Z = dict(np.load(DATA)); W = np.load(WORDS); ix = {w: i+1 for i, w in enumerate(W["words"])}; V = np.r_[np.zeros((1, 12), np.float32), W["vec"]]; T = json.load(open(PH)); n = np.cumsum([0, *Z["n"]]); S = split(Z)[1]
def facts(rows):
    """rows: clips of (X, d, tone, loud, gap)"""
    X = np.concatenate([r[0] for r in rows]); d = np.concatenate([r[1] for r in rows]); t = np.concatenate([r[2] for r in rows]); lo = np.concatenate([r[3] for r in rows]); vow = X[:, 3] == 1; ld = np.log(d); out = {}
    out["log length sd"] = ld[vow].std(); out["tune sd"] = t[vow].std(); out["sd within a clip"] = np.mean([r[2][r[0][:, 3] == 1].std() for r in rows]); out["tune, vowel to vowel"] = np.sqrt(np.mean([np.mean(np.diff(r[2][r[0][:, 3] == 1][:, 1])**2) for r in rows if (r[0][:, 3] == 1).sum() > 2])); out["glide in a vowel"] = np.sqrt(np.mean((t[vow][:, 2]-t[vow][:, 0])**2)); out["loudness sd"] = lo[vow].std(); out["clip speed sd"] = np.std([np.log(r[1]).mean() for r in rows]); out["pauses a clip"] = np.mean([(r[4][:-1] > .07).sum() for r in rows])
    for name, marks in (("end of .", (3,)), ("end of ?", (5,)), ("end of wh?", (6,))): e = [r[2][np.flatnonzero(r[0][:, 3] == 1)[-1], 2] for r in rows if r[0][-1, 8] in marks]; out[name] = np.mean(e) if e else np.nan; out[name+" sd"] = np.std(e) if e else np.nan
    return out
real = [(Z["X"][n[c]:n[c+1]], Z["d"][n[c]:n[c+1]], Z["tone"][n[c]:n[c+1]], Z["loud"][n[c]:n[c+1]], Z["gap"][n[c]:n[c+1]]) for c in S]; cols = [("people", facts(real))]
for f in sys.argv[4:]:
    ck = torch.load(f, weights_only=False); N = TU.Tune(ck["d"], ck["layers"]).to(dev); N.load_state_dict(ck["net"]); N.eval(); out = []; twice = []
    for q, c in enumerate(S):
        X = Z["X"][n[c]:n[c+1]]; w = Z["w"][n[c]:n[c+1]]; text = T[Z["i"][c]]; v = V[[ix.get(text[k]["t"], 0) for k in w]]; m = torch.ones(1, len(X), device=dev)
        with torch.no_grad():
            cond = N.text(torch.tensor(X.astype(np.int64))[None].to(dev), torch.tensor(v)[None].to(dev), torch.tensor([int(Z["kind"][c])]).to(dev), torch.zeros(1, 4, device=dev), m); mean = ck.get("mean")
            for s in range(2 if q < 200 else 1):
                y = TU.go(N, cond, m, 1000+q*7+s, 1 if mean else 8, 0 if mean else .85)[0].cpu().numpy()*ck["sd"]+ck["mu"]; d = np.clip(np.exp(y[:, 0]), .022, .45); g = np.maximum(0, np.exp(np.clip(y[:, 5]*1.6, -3, 3.2))-1)*.04; r = (X, d, y[:, 1:4]*4, np.clip(y[:, 4]*8, -45, 10), np.where(X[:, 7] == 1, g, 0))
                if s: twice.append(np.sqrt(np.mean((r[2]-out[-1][2])[X[:, 3] == 1]**2)))
                else: out.append(r)
    F = facts(out); F["two readings apart"] = np.mean(twice); cols.append((os.path.basename(os.path.dirname(f)), F))
print(f"{'':22}"+"".join(f"{c[0]:>10}" for c in cols)); [print(f"{k:22}"+"".join(f"{c[1].get(k, np.nan):10.2f}" for c in cols)) for k in cols[-1][1]]
