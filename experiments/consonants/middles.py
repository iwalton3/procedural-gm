"""python3 -I experiments/consonants/middles.py <folder of twincheck.py>[,<folder>]   a T or D between two vowels, inside a word (potting, guitar) or at its end before a vowel (left it, need it): a tap of the tongue, or a real stop with silence and breath? By the weight of the vowel behind it and by how much time there is (from vowel to vowel): share with a burst; how far the voice falls in it (dB); ms it is shut (treble gone), ms from the burst to the voice; hiss dB over 3 kHz against the vowel. cmudict says what is heavy"""
import sys, os, glob, re, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter; from courses import HUM, UP, sosfiltfilt
TOP = butter(3, (3000, 11000), "bandpass", fs=SR, output="sos"); S = {}
for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../refs/cmudict/cmudict.dict")): w, *ph = l.split("#")[0].split(); S.setdefault(re.sub(r"\(\d\)", "", w), ph)
S["potting"] = "P AA1 T IH0 NG".split(); SMALL = {"it", "in", "at", "up", "of", "a", "is", "and", "on"}
def look(f):
    try: c = Clip(f)
    except Exception: return []
    U, H, T = (np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (UP, HUM, TOP)); R = []; who = os.path.basename(f)[:-4].split("-")[1]
    for i in range(1, len(c.T)-1):
        (w, p, a, b, *_), pre, nx = c.T[i], c.T[i-1], c.T[i+1]
        if p not in ("T", "D") or pre[1] not in VOW or nx[1] not in VOW or pre[0] != w or b-a > .4: continue
        word = c.words[w] if w < len(c.words) else ""; follow = c.words[nx[0]] if nx[0] < len(c.words) else ""; inside = nx[0] == w; n = sum(1 for q in c.T[:i] if q[0] == w and q[1] in VOW); st = [q for q in S.get(word, []) if q[-1].isdigit()]; heavy = (st[n][-1] != "0" if inside and n < len(st) else follow not in SMALL)
        ref = max(c.lev(c.all, np.arange(q[2], q[3], .005), .02).max() for q in (pre, nx)); hv = min(c.lev(H, np.arange(q[2], q[3], .005), .02).max() for q in (pre, nx)); t = np.arange(pre[3]-.03, nx[2]+.04, .001); u = c.lev(U, t, .004); h = c.lev(H, t, .012)-hv; k = int(np.argmin(np.where((t > a-.02) & (t < b+.01), u, 99))); g = u[4:]-u[:-4]; g = np.where((t[4:] >= t[k]) & (t[4:] < b+.03), g, 0); j = int(np.argmax(g)); burst = bool(g[j] > 9 and h[min(len(h)-1, j)] < -9)
        low = u < max(u[:12].max(), u[-12:].max())-20; shut = 1000*.001*low[(t > a-.03) & (t < b+.02)].sum(); r = t[j]+.004; back = next((1000*(x-r) for x, y in zip(t, h) if x > r and y > -10), np.nan) if burst else np.nan
        R.append(dict(p=p, word=word, who=who, inside=inside, heavy=heavy, gap=1000*(nx[2]-pre[2]), dip=float(h[(t > a-.01) & (t < b+.01)].min()), burst=burst, shut=float(shut), back=float(back), hiss=float(c.lev(T, np.arange(r, r+.03, .003), .005).max()-ref) if burst else np.nan, long=1000*(b-a)))
    return R
if __name__ == "__main__":
    L = [f for D in sys.argv[1].split(",") for f in sorted(glob.glob(D+"/*.wav")) if os.path.exists(f[:-4]+".json")]
    with cf.ProcessPoolExecutor(5) as EX: R = [r for q in EX.map(look, L, chunksize=12) for r in q]
    print(len(R), "of them"); G = collections.defaultdict(list)
    for r in R: G[r["p"], "inside" if r["inside"] else "at the end", "heavy" if r["heavy"] else "light"].append(r)
    for k, Q in sorted(G.items()):
        q3 = np.percentile([r["gap"] for r in Q], (33, 67)); print(*k, len(Q), collections.Counter(r["word"] for r in Q).most_common(6))
        for n, a, b in (("quick", 0, q3[0]), ("middle", *q3), ("slow", q3[1], 1e9)):
            P = [r for r in Q if a <= r["gap"] < b]
            if len(P) > 3: B = [r for r in P if r["burst"]]; m = lambda x, z: np.nanmedian([r[x] for r in z]) if z else np.nan; print(f"   {n:6s} vowel to vowel {m('gap', P):3.0f} ms: {100*len(B)/len(P):3.0f} % with a burst; voice falls {m('dip', P):4.0f} dB, shut {m('shut', P):3.0f} ms; with a burst: shut {m('shut', B):3.0f}, voice back after {m('back', B):3.0f}, hiss {m('hiss', B):4.0f} dB")
