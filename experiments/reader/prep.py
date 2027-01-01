"""python3 -I experiments/reader/prep.py <phones.json> <folder of hear.py> <out.npz> [words]   everything the two small models learn from: for every sound of every clip what the text says about it, and what the reader did with it. Clips that the acoustic model finds unlikely, with strange pitch or many lost turns, stay out. Word vectors: 12 numbers for a word, out of the word table of GPT-2 (MIT licence, in the local cache), so that words it has never read are near those it has"""
import sys, os, json, glob, re, collections; import numpy as np
P39 = "AA AE AH AO B CH D DH EH ER EY AY F G HH IH IY JH K L M N NG OW P R S SH T TH UH UW V W Y Z ZH".split(); PID = {p: i for i, p in enumerate(P39)}; VOW = set("AA AE AH AO AY EH ER EY IH IY OW UH UW".split()); SON = {*VOW, *"M N NG L R W Y".split()}; MARK = {"": 0, ",": 1, ";": 1, ":": 1, "-": 1, "…": 2, ".": 3, "!": 4, "?": 5, "wh": 6, "\n": 3}
def tokens(W):
    """one row for every sound: sound, heavy, small, part of the syllable (0 before the vowel, 1 vowel, 2 after), first / last syllable of the word, first / last sound of the word, sign after the word, sign the clause ends with, the same for the clause before; and the number of the word"""
    rows, wi = [], []; end = [MARK["wh"] if w["e"] == "?" and w.get("w") else MARK.get(w["e"], 0) for w in W]; clause = [next((e for e in end[k:] if e), 3) for k in range(len(W))]; last = [next((e for e in end[:k][::-1] if e), 3) for k in range(len(W))]; n = 0
    for k, w in enumerate(W):
        S = w["y"]; flat = sum(len(s)-1 for s in S); q = 0
        for si, s in enumerate(S):
            ph = s[1:]; v = next((j for j, p in enumerate(ph) if p in VOW), 0)
            for j, p in enumerate(ph): rows.append([PID[p], int(s[0] > 0), w["s"], 0 if j < v else 1 if j == v else 2, int(si == 0), int(si == len(S)-1), int(q == 0), int(q == flat-1), end[k], clause[k], last[k]]); wi.append(k); q += 1
    return np.array(rows, np.int16), np.array(wi, np.int16)
def split(Z):
    """clips to learn from, and those to judge by: neither their text nor their speaker is among the first"""
    import zlib; t = Z["i"] % 10 == 3; s = np.array([zlib.crc32(str(w).encode()) % 7 == 3 for w in Z["who"]]); return np.flatnonzero(~t & ~s), np.flatnonzero(t & s)
if __name__ == "__main__":
    PH, IN, OUT = sys.argv[1:4]; T = json.load(open(PH))
    C = []; far = collections.Counter()
    for f in sorted(glob.glob(IN+"/s*.npz")):
        Z = dict(np.load(f)); n = np.cumsum([0, *Z["n"]]); nf = np.cumsum([0, *Z["nf"]]); ne = np.cumsum([0, *Z["ne"]])
        for c in range(len(Z["i"])): C.append((f, int(Z["i"][c]), int(Z["kind"][c]), float(Z["score"][c])/1, Z["a"][n[c]:n[c+1]], Z["b"][n[c]:n[c+1]], Z["f0"][nf[c]:nf[c+1]], Z["E"][ne[c]:ne[c+1]], str(Z["who"][c])))
    print(len(C), "clips"); low = {k: np.percentile([c[3] for c in C if c[2] == k], 6) for k in range(3)}; R = collections.defaultdict(list)
    for f, i, k, sc, a, b, f0, E, who in C:
        X, wi = tokens(T[i]); d = b-a; v = f0 > 0
        if sc < low[k]: far["unlikely"] += 1; continue
        if len(X) != len(a) or v.sum() < 30: far["odd"] += 1; continue
        key = np.where(v, 12*np.log2(np.maximum(f0, 1)/440)+69, np.nan); med = np.nanmedian(key); hz = 440*2**((med-69)/12); lo, hi = ((75, 200), (130, 290), (165, 340))[k]
        if not lo < hz < hi: far["pitch"] += 1; continue
        t = np.arange(len(f0))*.005; y = np.interp(t, t[v], key[v])-med
        if (np.abs(y) > 16).mean() > .02 or np.nanstd(key) > 7: far["wild"] += 1; continue
        if d.max() > .9 or (d < .025).mean() > .25: far["squeezed"] += 1; continue
        gap = np.r_[np.maximum(0, a[1:]-b[:-1]), 0]; at = lambda q: np.interp(a+q*d, t, y); tone = np.stack([at(.1), at(.5), at(.9)], 1); ten = np.arange(len(E))*.01; mean = np.log10((10**(E/10)).mean(1)+1e-12)*10; loud = np.array([10*np.log10((10**(mean[int(x*100):max(int(x*100)+1, int(z*100))]/10)).mean()+1e-12) if int(x*100) < len(E) else -90 for x, z in zip(a, b)])
        son = np.array([P39[p] in SON for p in X[:, 0]]); vow = np.array([P39[p] in VOW for p in X[:, 0]]); fr = np.zeros(len(E), bool)
        for x, z in zip(a[vow], b[vow]): fr[int(x*100)+1:max(int(x*100)+2, int(z*100))] = True
        if fr.sum() < 5: continue
        colour = E[fr].mean(0); loud = np.clip(loud-loud[vow].mean(), -45, 15); R["X"].append(X); R["w"].append(wi); R["d"].append(d); R["a"].append(a); R["gap"].append(gap); R["tone"].append(tone); R["loud"].append(loud); R["E"].append(np.clip(E-colour, -55, 30).astype(np.float16)); R["y"].append(y[::2].astype(np.float16)); R["v"].append(v[::2]); R["n"].append(len(X)); R["ne"].append(len(E)); R["ny"].append(len(y[::2])); R["i"].append(i); R["kind"].append(k); R["med"].append(med); R["col"].append(colour); R["who"].append(who)
    print("left out:", dict(far), "kept", len(R["i"])); np.savez(OUT, **{q: np.concatenate(v) if q in ("X", "w", "d", "a", "gap", "tone", "loud", "E", "y", "v") else np.array(v) for q, v in R.items()}, sounds=np.array(P39)); d = np.concatenate(R["d"]); print(len(d), "sounds,", round(sum(R["ne"])/360000, 2), "hours")
