"""the tables of height_speech.py show: singing against speaking in the same actors, vowels with vowels at comparable pitch and loudness"""
import sys, os, json, pickle; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from height import *; from height_speech import TOK, HZ, BAND
CL = ["kIds", "dOgs", "Are", "tAlk", "sIt", "-Ing", "bY, begin", "thE", "dOOr"]; RF = [((420, 1950, 2550), (490, 2350, 3050)), ((600, 950, 2500), (720, 1100, 2800)), ((680, 1150, 2450), (800, 1350, 2750)), ((600, 950, 2500), (720, 1100, 2800)), ((420, 1950, 2550), (490, 2350, 3050)), ((400, 2050, 2600), (450, 2450, 3050)), ((680, 1200, 2500), (820, 1450, 2850)), ((480, 1450, 2500), (550, 1700, 2850)), ((470, 800, 2450), (530, 900, 2750))]
def klass(d): q, w = d["sound"], d["word"]; return {("IH", 0): 0, ("AO", 0): 1, ("AA", 1): 2, ("AO", 2): 3, ("AY", 3): 6, ("AH", 4): 7, ("AO", 5): 8}.get((q, w), (4 if d["before"] == "S" else 5) if q == "IH" and w == 2 else None)
def data():
    R = [d for d in pickle.load(open(TOK, "rb")) if "P" in d and klass(d) is not None and d["dur"] > .05 and d["voiced"] > .6]; who = sorted({d["actor"] for d in R}); who = [a for a in who if len({d["mode"] for d in R if d["actor"] == a}) == 2]; R = [d for d in R if d["actor"] in who]; a = lambda f: np.array([f(d) for d in R]); s, v, m, f, l = a(lambda d: who.index(d["actor"])), a(klass), a(lambda d: d["mode"]), a(lambda d: d["f0"]), a(lambda d: d["l"])
    L, N = np.stack([d["P"] for d in R]).astype(float), np.stack([d["N"] for d in R]).astype(float); F = f[:, None]*H; w = (F < TOP)*np.clip((L-N-3)/6, 0, 1)*np.minimum(1, 8/H); low = np.array([np.median(f[(s == q) & (m == 0)]) for q in range(len(who))]); o = np.log2(f/low[s]); l = l-np.array([np.median(l[(s == q) & (m == 0)]) for q in range(len(who))])[s]
    for k in range(len(CL)): l[v == k] -= np.median(l[(v == k) & (m == 0)])
    return dict(R=R, who=who, man=np.array([q % 2 == 1 for q in who]), s=s, v=v, m=m, f=f, o=o, l=np.clip(l/10, -2, 2.5), L=np.where(w > 0, L, -60), w=w, low=low, t=np.ones(len(R), int), dur=a(lambda d: d["dur"]), ref=RF)
def pairs(D, y, step=2., loud=3., ok=None):
    """song less speech: for every actor and vowel the notes that are near each other in pitch (half steps) and loudness (dB); one vote an actor"""
    out = np.full((len(D["who"]),)+y.shape[1:], np.nan); f, l, n = 12*np.log2(D["f"]), D["l"]*10, 0
    for q in range(len(out)):
        E = []
        for v in range(len(CL)):
            a, b = (np.flatnonzero((D["s"] == q) & (D["v"] == v) & (D["m"] == m) & (True if ok is None else ok)) for m in (0, 1))
            for i in a:
                j = b[(abs(f[b]-f[i]) < step) & (abs(l[b]-l[i]) < loud)]
                if len(j): E.append(np.nanmedian(y[j], 0)-y[i])
        if len(E) >= 5: out[q] = np.nanmedian(E, 0)
        n += len(E)
    return out, n
sh = lambda r: "-" if r is None else f"{r[0]:.2f} [{r[1]:.2f}, {r[2]:.2f}] {r[3]}"
def fitted(D, long=False, use=None):
    """what goes with singing by itself, beside pitch, loudness (and length)"""
    c = [D["m"], np.clip(D["o"], -.6, 1.3)]+([np.clip(np.log2(D["dur"]/.13), -1.2, 1.5)] if long else []); E = dict(D, O=np.stack(c, 1).astype(float)); M = Fit(E); M.go(np.ones(len(D["s"])) if use is None else use, 2000); return M
def folds7(a): y = a@np.c_[np.eye(7), KN/3].T; return y-y[:, :1]
def main():
    import warnings; warnings.filterwarnings("ignore"); D = data(); out = {}; R = D["R"]; print(len(R), "vowels,", D["man"].sum(), "men", (~D["man"]).sum(), "women")
    sv = lambda nm, a: out.update({f"{sex}: {nm}": pooled(a[D["man"] == g]) for g, sex in two}) or [print(f"{sex:6s} {nm:60s}", sh(out[f"{sex}: {nm}"])) for g, sex in two]
    for long in (False, True):
        M = fitted(D, long); F = num(M.mouth()[0]); mv = num(M.M); t = " (length taken out)" if long else ""
        for k in range(4):
            for c, nm in enumerate(("singing", "an octave up", "twice as long")[:2+long]):
                sv(f"R{k+1}, half steps, {nm}, all vowels{t}", np.median(mv[:, :, c, k], 1))
                if c == 0 and k < 3: [sv(f"R{k+1}, half steps, {nm}, {CL[v]}{t}", mv[:, v, c, k]) for v in range(9)]
        for c, nm in enumerate(("singing", "an octave up", "twice as long")[:2+long]):
            fo = folds7(num(M.fO)[:, c]); [sv(f"folds, partial {n} against 1, dB, {nm}{t}", fo[:, k]) for k, n in enumerate((1, 2, 3, 4, 6, 9, 14)) if k]
        fo = folds7(num(M.fT)); [sv(f"folds, partial {n} against 1, dB, 10 dB louder{t}", fo[:, k]) for k, n in enumerate((1, 2, 3, 4, 6, 9, 14)) if k]; [sv(f"R{k+1}, half steps, 10 dB louder{t}", num(M.MT)[:, k]) for k in range(3)]
        # how far the vowels lie apart: the mean distance from their middle, singing against speaking
        c = F[..., :2]; far = lambda c: np.sqrt(((c-c.mean(1, keepdims=True))**2).sum(-1)).mean(1); sv(f"vowels apart, singing / speaking{t}", far(c+mv[:, :, 0, :2])/far(c))
    # the same fit where nothing can differ: every other vowel called singing. And loudness and height in speech alone and song alone
    for m, nm in ((0, "speech alone"), (1, "song alone")):
        k = D["m"] == m; E = {a: b[k] if isinstance(b, np.ndarray) and len(b) == len(k) else b for a, b in D.items()}; E["m"] = np.arange(k.sum()) % 2; M = fitted(E); [sv(f"nothing differs, R{j+1}, half steps, {nm}", np.median(num(M.M)[:, :, 0, j], 1)) for j in range(3)]; [sv(f"R{j+1}, half steps, an octave up, {nm}", np.median(num(M.M)[:, :, 1, j], 1)) for j in range(3)]; sv(f"R1, half steps, 10 dB louder, {nm}", num(M.MT)[:, 0])
        for a, b in (("nothing differs", num(M.fO)[:, 0]), ("an octave up", num(M.fO)[:, 1]), ("10 dB louder", num(M.fT))): fo = folds7(b); [sv(f"folds, partial {n} against 1, dB, {a}, {nm}", fo[:, j]) for j, n in enumerate((1, 2, 3, 4, 6, 9, 14)) if j]
    # without a fit, pairs near in pitch and loudness
    S = np.stack([np.median(d["S"][1:4], 0) for d in R]); T_ = 10*np.log10((10**(S/10)*HZ).sum(1, keepdims=True)*np.log(HZ[1]/HZ[0])); Y = S-T_; reg = np.stack([10*np.log10((10**(Y/10)*HZ)[:, (HZ >= a) & (HZ < b)].mean(1)) for a, b in zip(REG, REG[1:])], 1); p, n = pairs(D, reg); print(n, "pairs")
    for k, (a, b) in enumerate(zip(REG, REG[1:])): sv(f"level at {a}-{b} Hz against the whole, dB, singing", p[:, k])
    x = np.arange(150, 8000, 50.); Z = np.stack([np.interp(x, HZ, y) for y in Y]); near = np.exp(-((x[:, None]-x[None])/500)**2); near /= near.sum(1, keepdims=True); st = Z-Z@near.T; pk = np.stack([st[:, (x >= a) & (x < b)].std(1) for a, b in ((200, 1000), (1000, 2400), (2400, 4000), (4000, 7500))], 1); p, _ = pairs(D, pk); q = {m: np.array([np.median(pk[(D["s"] == i) & (D["m"] == m)], 0) for i in range(len(D["who"]))]) for m in (0, 1)}
    for k, nm in enumerate(("200-1000", "1000-2400", "2400-4000", "4000-7500")): sv(f"how far peaks stand out at {nm} Hz, dB, singing less speaking", p[:, k]); sv(f"how far peaks stand out at {nm} Hz, dB, speaking", q[0][:, k])
    al = np.stack([d["alike"] for d in R]); slope = np.array([12*np.log2(d["f"].max()/d["f"].min())/max(.03, d["dur"]) for d in R]); calm = slope < np.percentile(slope[D["m"] == 0], 40)
    for ok, nm in ((None, ""), (calm, ", only vowels whose pitch hardly moves")):
        p, n = pairs(D, al, ok=ok); q = {m: np.array([np.median(al[(D["s"] == i) & (D["m"] == m)], 0) for i in range(len(D["who"]))]) for m in (0, 1)}; print(n, "pairs")
        for k, (a, b) in enumerate(BAND): sv(f"one turn like the next at {a}-{b} Hz, singing less speaking{nm}", p[:, k]); ok is None and (sv(f"one turn like the next at {a}-{b} Hz, speaking", q[0][:, k]), sv(f"one turn like the next at {a}-{b} Hz, singing", q[1][:, k]))
    # marks of a nose: the shape near 250-300 Hz and near 1 kHz against the first resonance
    pick = lambda a, b: Y[:, (HZ >= a) & (HZ <= b)].max(1); a1 = pick(350, 900); no = np.stack([Y[:, (HZ > 230) & (HZ < 310)].mean(1)-a1, Y[:, (HZ > 900) & (HZ < 1100)].mean(1)-a1], 1); o2 = D["f"] < 230; p, _ = pairs(D, no, ok=None)
    for k, nm in enumerate(("230-310 Hz", "900-1100 Hz")): sv(f"level at {nm} against the first resonance, dB, singing less speaking", p[:, k])
    # NG against the vowel before it
    allR = pickle.load(open(TOK, "rb")); W = {0: {}, 1: {}}
    for a, b in zip(allR, allR[1:]):
        if b["sound"] == "NG" and a["sound"] == "IH" and a["actor"] == b["actor"] and b["j"] == a["j"]+1: SA, SB = np.median(a["S"][1:4], 0), np.median(b["S"][1:4], 0); W[a["mode"]].setdefault(a["actor"], []).append([b["l"]-a["l"]]+[(SB-SA)[(HZ >= u) & (HZ < v)].mean() for u, v in ((200, 500), (500, 1000), (1000, 2500), (2500, 5000))])
    for m, nm in ((0, "speaking"), (1, "singing")):
        z = np.array([np.median(W[m][q], 0) if len(W[m].get(q, [])) > 3 else [np.nan]*5 for q in D["who"]]); [sv(f"NG less its vowel, {b}, dB, {nm}", z[:, k]) for k, b in enumerate(("loudness", "200-500", "500-1000", "1000-2500", "2500-5000 Hz"))]
    time_(D, allR, sv); json.dump(out, open(HERE/"height-speech.json", "w"))
def time_(D, R, sv):
    """how long the way from a consonant into the vowel takes, and how still the shape stands in the middle"""
    A = {m: {} for m in (0, 1)}; B = {m: {} for m in (0, 1)}
    for d in R:
        if "track" not in d or d["dur"] < .06 or d["sound"] in ("R", "NG"): continue
        t = d["track"].astype(float); lv = lambda y: y-10*np.log10((10**(y/10)*HZ).sum(-1, keepdims=True)); t = lv(t)
        if d["dur"] > .1 and len(t) > 4: x = np.arange(len(t))*.01; k = (HZ > 200) & (HZ < 4000); z = t[:, k]-t[:, k].mean(0); B[d["mode"]].setdefault(d["actor"], []).append([np.sqrt((z**2).mean()), np.sqrt((np.diff(t[:, k], axis=0)**2).mean())/.01/10])
        s = lv(d["S"].astype(float)); k = (HZ > 200) & (HZ < 4000); e = np.sqrt(((s[:, k]-s[2, k])**2).mean(1)); A[d["mode"]].setdefault((d["actor"], klass(d)), []).append([d["dur"], e[0], e[1], e[3], e[4]])
    for m, nm in ((0, "speaking"), (1, "singing")):
        for lo, hi in ((.05, .12), (.12, .2), (.2, .32)):
            z = [np.array([r for (a, c), v in A[m].items() if a == q and c != 6 for r in v if lo <= r[0] < hi]) for q in D["who"]]; z = np.array([np.median(x, 0) if len(x) > 5 else [np.nan]*5 for x in z]); [sv(f"shape at {b}% against the middle, dB, vowels of {lo} to {hi} s, {nm}", z[:, k+1]) for k, b in enumerate((10, 30, 70, 90))]
        z = np.array([np.median(np.concatenate([np.array(v) for (a, c), v in A[m].items() if a == q]), 0) for q in D["who"]]); [sv(f"{b}, {nm}", z[:, k]) for k, b in enumerate(("length of a vowel, s", "shape at 10% against the middle, dB", "at 30%", "at 70%", "at 90%"))]
        z = np.array([np.median(B[m][q], 0) for q in D["who"]]); [sv(f"{b}, {nm}", z[:, k]) for k, b in enumerate(("shape wanders in the middle half of a vowel, dB", "how fast the shape moves there, dB in 10 ms"))]
