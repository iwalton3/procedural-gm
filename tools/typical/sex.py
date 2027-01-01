"""python3 tools/typical/sex.py: women and men have to be kept apart, and most collections do not say. A line through pitch and spacing of the resonances, learnt where it is known (RAVDESS, CoVox, LM-SSD, VocalSet), tested on people left out; whoever is close to the line counts as unknown. Writes work/sex.json."""
from voice import *; from colour import resonances
def job(p):
    T = Take(p, 40); F = resonances(T)
    if len(F) < 25: return None
    return [float(np.log2(np.median(T.f[T.v]))), float(np.median(F[:, 2]/2.5+F[:, 3]/3.5)/2/100), float(np.log2(np.percentile(T.f[T.v], 10)))]
def known():
    F = [("ravdess", p.stem[-2:], p, int(p.stem[-2:]) % 2 == 0) for _, _, p in spoken_lines() if "-01-01-0" in p.stem[5:]]; F += [("covox", p.stem[:3], p, True) for p in sorted((REFS/"covox").glob("*_pop_L.wav"))+sorted((REFS/"covox").glob("*_lul_L.wav"))]
    F += [("lm-ssd", p.stem.split("_")[-2], p, "F" in p.stem.split("_")[-2]) for p in sorted((REFS/"lm-ssd").glob("*_CM_*.wav"))]; F += [("vocalset", p.stem.split("_")[0], p, p.stem[0] == "f") for p in sorted((REFS/"vocalset").glob("*_*.wav")) if "straight" in p.stem or "dona" in p.stem][:160]; return F
def train(X, y):
    m, s = X.mean(0), X.std(0); Z = np.c_[(X-m)/s, np.ones(len(X))]; w = np.zeros(Z.shape[1]); k = np.where(y, .5/y.sum(), .5/(~y).sum())*len(y)
    for _ in range(3000): q = 1/(1+np.exp(-Z@w)); w -= .05*(Z.T@((q-y)*k)/len(y)+.01*np.r_[w[:-1], 0])
    return lambda X: 1/(1+np.exp(-(np.c_[(X-m)/s, np.ones(len(X))]@w)))
if __name__ == "__main__":
    K = known(); U = [f for f in files() if f[0] not in OURS]
    with cf.ProcessPoolExecutor(5) as ex: A = list(ex.map(job, [str(k[2]) for k in K], chunksize=4)); B = list(ex.map(job, [str(u[2]) for u in U], chunksize=2))
    def people(rows): G = {}; [G.setdefault(k, []).append(v) for k, v in rows if v]; return {k: np.median(v, axis=0) for k, v in G.items()}
    P = people([((k[0], k[1], k[3]), a) for k, a in zip(K, A)]); who = list(P); X = np.array([P[w] for w in who]); y = np.array([w[2] for w in who]); G = np.array([w[0] for w in who]); out = np.zeros(len(y))
    for i in range(len(y)): t = np.arange(len(y)) != i; out[i] = train(X[t], y[t])(X[i:i+1])[0]
    sure = np.abs(out-.5) > .2; print(f"{y.sum()} women and {(~y).sum()} men who are known: {np.mean((out > .5) == y):.0%} right, {np.mean((out > .5)[sure] == y[sure]):.0%} of the {sure.mean():.0%} who are not close to the line")
    f = train(X, y); Q = people([((u[0], u[1]), b) for u, b in zip(U, B)]); R = {"/".join(k): float(f(v[None])[0]) for k, v in Q.items()}; S = {k: "women" if v > .7 else "men" if v < .3 else "?" for k, v in R.items()}
    if (WORK/"sex.json").exists() and len(sys.argv) > 1: pass
    (WORK/"sex.json").write_text(json.dumps(S)); import collections; [print(c, dict(collections.Counter(v for k, v in S.items() if k.startswith(c+"/")))) for c in ("n20em", "ursing", "musdb-cc", "vocadito", "lm-ssd")]
