"""TTS=<scratch folder> python3 -I experiments/speaking/borrow.py <out.json>   how every made-up reader of q.json said every sound, for borrow.mjs: seconds, whether a pause comes before it, half steps over their own middle and dB over what this sound usually has, at five moments."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from read_aloud import *
OUT = {}; tts = os.path.join(S, "../tts")
for kind in ("warm", "man"):
    D = np.load(f"{tts}/{kind}.npz", allow_pickle=True); W, N, M = D["what"], D["num"], D["more"]; b = np.flatnonzero(np.r_[True, W[1:, 0] != W[:-1, 0], True]); by = collections.defaultdict(list)
    for w, m in zip(W, M): by[w[1]].append(m[5:10])
    usual = {p: np.mean(v, 0) for p, v in by.items()}
    for a, z in zip(b, b[1:]):
        v, t = W[a, 0].split("-")[:2]; pl = PLANS["q", int(t[1:])]
        if [x.replace("NG", "N") for x in W[a:z, 1]] != [x["p"].replace("NG", "N") for x in pl]: continue
        m = M[a:z].astype(float); y = 12*np.log2(np.maximum(m[:, :5], 40)); vow = [i for i, x in enumerate(pl) if x["vow"]]; y -= np.median(y[vow, 2]); g = m[:, 5:10]-np.array([usual[p] for p in W[a:z, 1]]); g -= np.median(g[vow, 2])
        OUT[f"{kind}-{t[1:]}-{v[1:]}"] = dict(p=[x["p"] for x in pl], d=N[a:z, 0].round(3).tolist(), start=(m[:, 10] < .015).tolist(), y=np.clip(y, -14, 16).round(2).tolist(), g=np.clip(g, -20, 9).round(1).tolist())
json.dump(OUT, open(sys.argv[1], "w")); print(len(OUT))
