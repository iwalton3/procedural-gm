"""python3 experiments/speaking/sungbeside.py <people> <singers> <out.pkl>   the measure of residual.py for singers: made-up people and ours with the same words (twins.py and humsay.mjs with LIST=map.json, .json of [word, sound, from, to]), sound laid on sound, every one of ours against every person of its kind (six at most), and people against each other as the floor, in the form that consonants.py reads. EVEN=1 as there. Our singers best at LOW=7, where people talk. A note is not a reading: lengths and tune differ, so only the shape of every sound in its own time is asked"""
import sys, os, json, glob, collections, pickle; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, HERE+"/../shape", HERE+"/../reader"]; import numpy as np, soundfile as sf, residual as Q; from scipy.signal import resample_poly
KINDS = ["man", "warm", "high"]
def number(f):
    """pitch and bands of a clip, kept beside a copy of its times in the form of residual.py"""
    import torch; torch.set_num_threads(1); import hear; o, src = f; n = os.path.basename(src)[:-4]; k = next(i for i, k in enumerate(KINDS) if n.split("-")[1].startswith(k))
    if os.path.exists(o+".npy"): return
    x, sr = sf.read(src); x = x if x.ndim == 1 else x[:, 0]; x = resample_poly(x, 80, 147) if sr == 44100 else x; J = [q for q in json.load(open(src[:-4]+".json")) if q[1] != "SIL"]; f0 = hear.pitch(x, k); v = f0 > 0
    if v.mean() < .2: return
    f0 = np.where(v, f0, 0); np.save(o+".npy", hear.shape(x, np.repeat(f0, 2), H=120).astype(np.float32)); json.dump(dict(phones=[q[1:] for q in J], words=[q[0] for q in J]), open(o+".json", "w"))
def rows(R):
    """place of every sound in its word: before, at, behind its vowel; first and last of the word"""
    ph, w = R["phones"], R["words"]; o = []
    for i, p in enumerate(ph): same = [k for k in range(len(ph)) if w[k] == w[i]]; v = [k for k in same if ph[k][0] in Q.VOW]; at = 1 if p[0] in Q.VOW else 0 if any(k > i for k in v) else 2; o.append([*p, at, 0, 0, int(i == same[0]), int(i == same[-1]), 0])
    return o
if __name__ == "__main__":
    PP, OO, OUT = sys.argv[1:4]; T = OUT[:-4]+"-numbers"; os.makedirs(T, exist_ok=True); jobs = [(f"{T}/{s}-{os.path.basename(f)[:-4]}", f) for s, d in (("p", PP), ("o", OO)) for f in sorted(glob.glob(d+"/*.wav"))]; Q.pool(number, jobs, 6); C = collections.defaultdict(list)
    for f in sorted(glob.glob(T+"/*.json")): s, word, who, side = os.path.basename(f)[:-5].split("-"); C[s, word, side, next(k for k in KINDS if who.startswith(k))].append((f, who, json.load(open(f))))
    J, tag = [], []; ok = lambda a, b: [p[0] for p in a["phones"]] == [p[0] for p in b["phones"]]
    for (s, word, side, kind), L in C.items():
        if s != "p": continue
        letter = "mwh"[KINDS.index(kind)]
        for f, who, R in L:
            for g, other, Z in L:
                if g != f and ok(R, Z): J.append((f[:-5]+".npy", f, rows(R), g[:-5]+".npy", g, False)); tag.append(("people", f"{word}{side}{who}{letter}-t0"))
            for g, other, Z in C.get(("o", word, side, kind), []):
                if ok(R, Z): J.append((f[:-5]+".npy", f, rows(R), g[:-5]+".npy", g, False)); tag.append(("singers", f"{word}{side}{who}{letter}-t0"))
    print(collections.Counter(t[0] for t in tag)); R = collections.defaultdict(lambda: collections.defaultdict(lambda: collections.defaultdict(lambda: np.zeros((Q.ROWS, 6)))))
    for (n, r), c in zip(tag, Q.pool(Q.job, J, 6)):
        for k, v in c.items(): R[n][r][k] += v
    pickle.dump({n: {r: dict(c) for r, c in v.items()} for n, v in R.items()}, open(OUT, "wb")); Q.summary(R, ["people", "singers", "singers"])
