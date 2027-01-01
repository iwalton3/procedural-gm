"""python3 -I experiments/shape/readers.py <shards of speakers.py> <the same through hear.py> <texts.json> <out folder> [how many of each kind]   single made-up readers to compare with, moment by moment: their clip as wav, and what experiments/speaking/reader.mjs needs so that our voice says exactly the same (sounds, pitch every 5 ms, loudness every 10). Those where words or pitch are in doubt are left out; as many different texts as there are"""
import sys, os, json, glob; import numpy as np, soundfile as sf
Q, HD, TX, OUT = sys.argv[1:5]; N = int(sys.argv[5]) if len(sys.argv) > 5 else 24; T = json.load(open(TX)); os.makedirs(OUT, exist_ok=True); SR = 24000; WHO = ["deep", "warm", "bright"]; L = "mwh"; RANGE = [(75, 200), (130, 290), (165, 340)]; all_ = []
for f in sorted(glob.glob(HD+"/s*.npz")):
    Z = dict(np.load(f)); S = dict(np.load(f"{Q}/{os.path.basename(f)}")); key = {(int(i), str(w), k): j for j, (i, w, k) in enumerate(zip(S["i"], S["who"], S["kind"]))}; n, nf = np.cumsum([0, *Z["n"]]), np.cumsum([0, *Z["nf"]])
    for c in range(len(Z["i"])):
        k = int(Z["kind"][c]); i = int(Z["i"][c]); j = key[(i, str(Z["who"][c]), k)]; f0 = Z["f0"][nf[c]:nf[c+1]]; v = f0 > 0
        if v.mean() < .3 or not RANGE[k][0] < np.median(f0[v]) < RANGE[k][1]: continue
        x = S["x"][S["at"][j]:S["at"][j+1]].astype(np.float64)/32768
        if len(x) < SR: continue
        all_.append((float(Z["score"][c])/max(1, Z["n"][c]), k, i, x, f0, [(str(p), round(float(a), 4), round(float(b), 4)) for p, a, b in zip(Z["ph"][n[c]:n[c+1]], Z["a"][n[c]:n[c+1]], Z["b"][n[c]:n[c+1]])]))
jobs = []
for k in range(3):
    mine = sorted([q for q in all_ if q[1] == k], key=lambda q: -q[0]); mine = mine[:int(len(mine)*.8)]; seen, take = {}, []
    for turn in range(4):
        for q in mine:
            if len(take) < N and seen.get(q[2], 0) == turn and not any(q is o for o in take): take.append(q); seen[q[2]] = turn+1
    for m, (sc, _, i, x, f0, ph) in enumerate(take):
        name = f"v{m}{L[k]}-t{i}-9"; x = x*.08/np.sqrt((x[np.abs(x) > 1e-3]**2).mean()); sf.write(f"{OUT}/{name}.wav", np.clip(x, -1, 1), SR); t = np.arange(len(f0)); v = f0 > 0; key5 = np.interp(t, t[v], 69+12*np.log2(f0[v]/440)); W = int(.03*SR); p = np.convolve(x**2, np.ones(W)/W, "same")[::SR//100]
        json.dump(dict(kind=["man", "warm", "high"][k], text=T[i], secs=len(x)/SR, phones=ph, key5=key5.round(3).tolist(), voiced=v.astype(int).tolist(), loud10=(10*np.log10(p+1e-12)).round(2).tolist()), open(f"{OUT}/{name}.json", "w")); jobs.append(name)
    print(WHO[k], len(take), "of", len(mine), "clips,", len({q[2] for q in take}), "texts")
json.dump([dict(reading=f"{OUT}/{n}.json", who=WHO[L.index(n.split("-")[0][-1])], out=f"{OUT}/../ours/{n}.wav", take="LTG", joins=True, seed=5, parts=True) for n in jobs], open(OUT+"/../jobs.json", "w"))
