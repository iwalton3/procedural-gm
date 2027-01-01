"""OMP_NUM_THREADS=1 python3 -I experiments/hisses/rule.py <out.pkl> <single.pkl of the readings> <single.pkl> ...   a rule for the moving picture of a hiss, out of the numbers of single.py: fitted three times: without either half of the readers (and without all else that these voices say), and with all, so that again.py can paint every reading by a rule that never heard its voice. Everything in dB against the middle of the hiss (mean power over .9 kHz of its middle 60 %), on an axis of frequency stretched by the size of the mouth:
  A + size x B      the picture in the middle; B: what a larger or smaller mouth has besides the stretching
  after, before     what is added 0 to 80 ms behind the beginning and before the end, by what stands there (CLS), and for all alike
  W                 the same by how far the whole is under its middle (LV) instead of by time
twonoises.py makes the same out of few numbers"""
import sys, os, pickle, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np; from filter import F, FV, SND, smooth, sizes
X = np.linspace(np.log(500), np.log(16000), 160); MS = np.array([0, 8, 16, 24, 34, 46, 60, 80.]); CLS = dict(front="IY IH EY EH AE Y", back="AA AH AO AY AW", round="UW OW UH OY W", liquid="R ER L", stop="P T K B D G CH JH", nasal="M N NG", hiss="S SH F TH Z V DH HH ZH", pause="-"); OF = {q: c for c, l in CLS.items() for q in l.split()}
LV = np.array([0, -4, -8, -12, -17, -23, -30, -38.])
def curve(P, size):
    """dB of a spectrum (or several) on the axis X"""
    d = 10*np.log10(smooth(np.atleast_2d(np.asarray(P, float)), 3)+1e-13); return np.array([np.interp(X+size, np.log(np.maximum(F, 1)), r, left=np.nan, right=np.nan) for r in d])
def fit(H, s):
    R = {}
    for p in SND:
        A = [h for h in H if h["p"] == p and h["secs"] > .055]; ref = np.array([h["mid"][10:].mean() for h in A]); sz = np.array([s[h["who"]] for h in A]); M = np.array([curve(h["mid"]/r, z)[0] for h, r, z in zip(A, ref, sz)]); wt = collections.Counter(h["who"] for h in A); w = np.array([1/wt[h["who"]]**.5 for h in A]); a, b = np.full(len(X), np.nan), np.zeros(len(X))
        for j in range(len(X)):
            ok = np.isfinite(M[:, j]) & (np.exp(X[j]+sz) < 11300)
            if ok.sum() > 40: b[j], a[j] = np.polyfit(sz[ok], M[ok, j], 1, w=w[ok])
        i = np.flatnonzero(np.isfinite(a)); a = np.interp(X, X[i], a[i]); b = np.interp(X, X[i], b[i]); E = {}
        for side, nb in (("after", "prev"), ("before", "next")):
            C = np.array([OF.get(h[nb], "pause") for h in A]); D = np.array([curve(h[side]/r, z)-a-b*z for h, r, z in zip(A, ref, sz)]); D[:, :, :][np.exp(X[None, None]+sz[:, None, None])*np.ones((1, len(MS), 1)) > 11300] = np.nan; short = np.array([h["secs"] for h in A])*1000; own = np.where(MS[None] < short[:, None]*.5, 1., np.nan)[:, :, None]; D = D*own
            for c in ["all", *CLS]:
                m = np.ones(len(A), bool) if c == "all" else C == c
                if m.sum() < 25 and c != "all": continue
                with np.errstate(all="ignore"): e = np.nanmean(D[m], 0)
                n = np.isfinite(D[m]).sum(0); e[n < 12] = np.nan
                for t in range(len(MS)): k = np.flatnonzero(np.isfinite(e[t])); e[t] = np.interp(X, X[k], e[t][k]) if len(k) > 40 else (e[t-1] if t else 0)
                e -= e[-1]*np.linspace(0, 1, len(MS))[:, None]**2; E[side, c] = e
        W = {}
        for side, nb in (("after", "prev"), ("before", "next")):
            C = np.array([OF.get(h[nb], "pause") for h in A]); half_ = np.array([h["secs"] for h in A])[:, None]*500; D = np.array([curve(h[side]/r, z)-a-b*z for h, r, z in zip(A, ref, sz)]); D[np.exp(X[None, None]+sz[:, None, None])*np.ones((1, len(MS), 1)) > 11300] = np.nan; L = np.array([10*np.log10(h[side][:, 10:].mean(1)/r+1e-9) for h, r in zip(A, ref)]); ok = np.isfinite(L) & (MS[None] < np.maximum(half_, 30)); D = D-L[..., None]
            for c in ["all", *CLS]:
                m = ok & ((C == c)[:, None] if c != "all" else True); d, l = D[m], np.minimum(L[m], 0); e = np.zeros((len(LV), len(X)))
                for k in range(1, len(LV)):
                    lo, hi = (LV[k]+LV[k+1])/2 if k+1 < len(LV) else -60, (LV[k]+LV[k-1])/2; q = d[(l > lo) & (l <= hi)]; n = np.isfinite(q).sum(0) if len(q) else np.zeros(len(X)); good = n >= 12
                    if good.sum() > 40: v = np.nanmean(np.where(good, q, np.nan), 0); i = np.flatnonzero(np.isfinite(v)); e[k] = np.interp(X, X[i], v[i])
                    else: e[k] = e[k-1] if c == "all" else W[side, "all"][k]
                W[side, c] = e
        R[p] = dict(A=a, B=b, E=E, W=W, n=len(A))
    return R
def paint(R, p, prev, nxt, size, ta, tb, how="rule", L=None, own=None):
    """dB at F for moments ta ms behind the beginning and tb before the end"""
    if own is not None: R = {p: dict(R[p], A=R[p]["A"]+own), **({"few": R["few"]} if "few" in R else {})}
    q = R[p]; D = np.tile(q["A"]+q["B"]*size, (len(ta), 1))
    if how == "rulemix": how = "rule" if p in ("F", "TH", "V", "DH") else "rulelevel"
    if how.startswith("rulefew"):
        from twonoises import shape, soft, SOFT, OTHER; f = R["few"]
        if p in SOFT: a = [soft(D[0], f["O"][OTHER(OF.get(nb, "pause"))], *f["soft"][side, p], t)-D[0] for side, nb, t in (("after", prev, ta), ("before", nxt, tb))]; D = D+a[0]+a[1]; return np.array([np.interp(np.log(np.maximum(F, 100))-size, X, d) for d in D])
        u = np.clip((ta-tb)/(ta+tb+1e-9)*1.5+.5, 0, 1)[:, None]; l = np.minimum(L, 0); one = [shape(D[0], f["fall"][p], f["O"][OTHER(OF.get(nb, "pause"))], f["level"][side, p], l) for side, nb in (("after", prev), ("before", nxt))]; D = one[0]*(1-u)+one[1]*u
    elif how.startswith("rulelevel"):
        u = np.clip((ta-tb)/(ta+tb+1e-9)*1.5+.5, 0, 1)[:, None]; l = np.clip(-L, 0, -LV[-1]); i = np.minimum(np.searchsorted(-LV, l, "right")-1, len(LV)-2); v = ((l+LV[i])/(LV[i]-LV[i+1]))[:, None]; G = [q["W"][side, "all" if how == "rulelevelsame" else OF.get(nb, "pause")] for side, nb in (("after", prev), ("before", nxt))]; one = [g[i]*(1-v)+g[i+1]*v for g in G]; D = D+one[0]*(1-u)+one[1]*u
    elif how != "rulestill":
        for side, nb, t in (("after", prev, ta), ("before", nxt, tb)):
            e = q["E"].get((side, "all" if how == "rulesame" else OF.get(nb, "pause"))); e = q["E"][side, "all"] if e is None else e; t = np.clip(t, 0, 80); i = np.minimum(np.searchsorted(MS, t, "right")-1, len(MS)-2); u = ((t-MS[i])/(MS[i+1]-MS[i]))[:, None]; D = D+e[i]*(1-u)+e[i+1]*u
    return np.array([np.interp(np.log(np.maximum(F, 100))-size, X, d) for d in D])
if __name__ == "__main__":
    OUT, *f = sys.argv[1:]; Z = [pickle.load(open(g, "rb")) for g in f]; readers = sorted({h["who"] for h in Z[0]["H"]}); half = {w: int(w.split("-")[0][1:-1]) % 2 for w in readers}; V = {}; H = []
    for k, z in enumerate(Z): V.update({((f"r:{w}" if k == 0 else w), v): x for (w, v), x in z["V"].items()}); H += [dict(h, who=("r:" if k == 0 else "")+h["who"], voice=h["who"]) for h in z["H"]]
    s = sizes(V); both = [(s["r:"+w], s[w]) for w in readers if w in s and "r:"+w in s]; print(len(s), "sizes; of one reading against 18 lines of the same voice: r", np.corrcoef(np.array(both).T)[0, 1].round(2), "difference", np.std([a-b for a, b in both]).round(3)); H = [h for h in H if h["who"] in s]
    rules = [fit([h for h in H if half[h["voice"]] != k], s) for k in (0, 1, 2)]; own = collections.defaultdict(list)
    for h in H:
        if h["who"][:2] != "r:" and h["secs"] > .055: q = rules[half.get(h["voice"], 2)][h["p"]]; z = s[h["who"]]; own[h["voice"], h["p"]].append(curve(h["mid"]/h["mid"][10:].mean(), z)[0]-q["A"]-q["B"]*z)
    own = {k: np.nan_to_num(np.nanmean(v, 0)) for k, v in own.items() if len(v) >= 4}
    pickle.dump(dict(own=own, size={w: s.get("r:"+w, 0) for w in readers}, half=half, rules=rules), open(OUT, "wb")); print("ok")
