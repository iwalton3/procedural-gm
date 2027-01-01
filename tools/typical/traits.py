"""python3 -I tools/typical/traits.py: some eighty numbers about every sung note (partials, resonances, noise, movement), from what same.py and throat.py kept, for women.py. Prints only how many notes there were; keeps them in work/women-men/traits.pkl (ignored by git)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from throat import *; import pickle, warnings; warnings.filterwarnings("ignore")
gain = lambda f, c, b: -10*np.log10((1-(f/c)**2)**2+(f*b/c**2)**2)
BANDS = [(250, 500), (500, 1000), (1000, 2000), (2000, 3000), (3000, 4500), (4500, 7000), (7000, 10000)]; NOISE = [(0, 1000), (1000, 2000), (2000, 4000), (4000, 7500), (7500, 10000)]
def slope(x, y): x = np.asarray(x, float); x = x-x.mean(); return float((x*(y-np.mean(y))).sum()/(x*x).sum()) if (x*x).sum() > 1e-9 else np.nan
def swing(c, lo=3.5, hi=9):
    """rate, depth in cents and how much of the movement one swing explains"""
    n = len(c); t = np.arange(n)/FR; q = np.linspace(-1, 1, n); y = c-np.polyval(np.polyfit(q, c, 2), q); w = np.hanning(n); best = (0, 0, 0)
    for r in np.arange(lo, hi+.01, .15): X = np.c_[np.cos(2*np.pi*r*t), np.sin(2*np.pi*r*t)]*np.sqrt(w)[:, None]; b, *_ = np.linalg.lstsq(X, y*np.sqrt(w), rcond=None); e = 1-((y*np.sqrt(w)-X@b)**2).sum()/((y*y*w).sum()+1e-9); best = max(best, (e, r, float(np.hypot(*b))))
    return best[1], best[2], best[0]
def note(f, P, N, c, e, h, i, x, top):
    """f, P, N: pitch, partials and noise of every frame; c, e, h: cents, loudness and loudness at 1 to 4.5 kHz every 5 ms; x: what throat.py found; top: Hz up to which the recording can be trusted"""
    f0 = float(np.median(f)); H = np.arange(1, P.shape[1]+1); p = 10**(P.astype(float)/10); q = 10**(N.astype(float)/10); use = H*f0 < min(top, 10300); A, B = p.mean(0), q.mean(0); L = np.median(P.astype(float), 0); all_ = A[use].sum(); d = {}; F = H*f0
    for k in range(2, 13): d[f"partial {k} - 1"] = L[k-1]-L[0]
    tot = db(all_); med_ = db(A); 
    for k in range(1, 13): d[f"partial {k} of all"] = med_[k-1]-tot
    lx = np.log2(H[1:6]); b, a = np.polyfit(lx, L[1:6], 1); d["1 over line"] = L[0]-a; d["2 - 4"] = L[1]-L[3]
    if x is not None:
        R, W_, first, tilt = np.array(x[2:7]), np.array(x[7:12]), x[12], x[13]; g = lambda k: sum(gain(k*f0, R[j], W_[j]) for j in (0, 1)); d["1 over fit"] = first; d["1 - 2 without R1 R2"] = (L[0]-g(1))-(L[1]-g(2)); d["2 - 4 without R1 R2"] = (L[1]-g(2))-(L[3]-g(4)); d["tilt of the fit"] = tilt
        for j in range(4): d[f"R{j+1}"] = R[j]
        d["R4 / R3"] = R[3]/R[2]; d["R4 - R3"] = R[3]-R[2]; d["R3 / R2"] = R[2]/R[1]; d["R2 / R1"] = R[1]/R[0]; d["R1 / R4"] = R[0]/R[3]; d["R2 / R4"] = R[1]/R[3]; d["note / R1"] = f0/R[0]
        for j in range(3): d[f"width {j+1}"] = W_[j]
        near = lambda lo, hi: (lambda k: float(np.mean(med_[k])) if k.any() else np.nan)((F >= lo) & (F < hi)); r4 = R[3]
        if r4*1.45 < top: d["cliff over R4"] = near(.85*r4, 1.02*r4)-near(1.2*r4, 1.42*r4)
        d["R3 to R4 of all"] = db(A[(F > .68*r4) & (F < 1.1*r4)].sum())-tot; d["1 over treble"] = med_[0]-near(.7*r4, 1.05*r4); d["peak R3 - R4"] = near(.92*R[2], 1.08*R[2])-near(.94*r4, 1.06*r4)
    for lo, hi in BANDS:
        if hi <= top: k = (F >= lo) & (F < hi); d[f"{lo/1000:g}-{hi/1000:g} kHz of all"] = db(A[k].sum()+B[k].sum()*.6)-tot if k.any() else np.nan
    for lo, hi in ((500, 5000), (5000, 10000)):
        k = (F >= lo) & (F < hi) & (H <= P.shape[1])
        if hi <= top and k.sum() > 4: d[f"slope {lo/1000:g}-{hi/1000:g} kHz"] = slope(np.log2(F[k]), med_[k])
    for lo, hi in NOISE:
        k = (F >= lo) & (F < hi)
        if hi <= top and k.any(): d[f"voice over noise {lo/1000:g}-{hi/1000:g} kHz"] = db(A[k].sum())-db(B[k].sum()); d[f"noise {lo/1000:g}-{hi/1000:g} kHz of all"] = db(B[k].sum())-tot
    d["noise pulses 1.5-4 kHz"], d["noise pulses 4-8 kHz"], d["jitter"], d["shimmer"] = i[6], i[7] if top > 8000 else np.nan, i[8], i[9]
    # steadiness of single partials
    n = len(f)
    if n >= 12:
        t = np.linspace(-1, 1, n); X = np.c_[np.ones(n), t]; Y = P.astype(float); Y = Y-X@np.linalg.lstsq(X, Y, rcond=None)[0]; s = Y.std(0); own = Y-Y[:, :6].mean(1, keepdims=True); so = [np.corrcoef(own[:, k], own[:, k+1])[0, 1] for k in range(4, 9)]
        for nm, lo, hi in (("1", 1, 1), ("2-4", 2, 4), ("5-10", 5, 10), ("11-20", 11, 20)):
            if hi*f0 < top: d[f"partials {nm} wander"] = float(np.median(s[lo-1:hi]))
        d["neighbours in step"] = float(np.median(so))
    # movement
    c = c.astype(float); c = np.where(np.isfinite(c), c, np.nanmedian(c)); m = float(np.median(c)); D = len(c)/FR; d["loud against own middle"] = i[5]; d["length"] = D; first_, last = i[10] < .02, i[11] < .02
    if first_: d["begins, cents (first of a phrase)"] = float(np.median(c[1:7])-m)
    else: d["begins, cents (inside)"] = float(np.median(c[1:7])-m)
    d["there within 30 cents, ms"] = float(np.argmax(np.abs(c-m) < 30)/FR*1000)
    if last: d["ends, cents (last of a phrase)"] = float(np.median(c[-8:-1])-m)
    if D > .45: z = c[int(.12*FR):-int(.06*FR)]; r, dep, ex = swing(z); d["vibrato depth"] = dep; d["vibrato share"] = float(ex > .45 and dep > 12); d["vibrato rate"] = r if ex > .45 and dep > 12 else np.nan; q_ = np.linspace(-1, 1, len(z)); d["pitch moves"] = float((z-np.polyval(np.polyfit(q_, z, 2), q_)).std())
    z = e.astype(float); hh = h.astype(float)-z; k = slice(6, -6)
    if len(z) > 40 and z[k].std() > .7: d["brighter when louder, inside a note"] = slope(z[k], hh[k])
    if first_: a0 = np.argmax(z > np.median(z)-3); d["swells in, ms"] = float(a0/FR*1000)
    d["loudness falls over the note"] = float(np.median(z[-len(z)//3:])-np.median(z[len(z)//5:len(z)//2])); return d
def take(a):
    c, w, p, R = a; q = NOTES/f"{key(p)}.npz"
    if not q.exists(): return None
    z = np.load(q); X = {x[0]: x for x in R or []}; top = 7400 if c == "n20em" else 10300; out = []
    for k in range(int(z["n"])): i = z[f"i{k}"]; out.append(dict(key=69+float(i[4])/100, lev=float(i[5]), k=k, **note(z[f"f{k}"], z[f"P{k}"], z[f"N{k}"], z[f"c{k}"], z[f"e{k}"], z[f"h{k}"], i, X.get(k), top)))
    return out
if __name__ == "__main__":
    T = json.loads((HERE/"throat.json").read_text()); F = everybody()
    with cf.ProcessPoolExecutor(10) as ex: R = list(ex.map(take, [(c, w, p, T.get(key(p))) for c, w, p in F], chunksize=4))
    G = {}; [G.setdefault((c, w), []).extend(dict(n, take=key(p)) for n in r) for (c, w, p), r in zip(F, R) if r]; pickle.dump(G, open(HERE/"traits.pkl", "wb")); print(sum(map(len, G.values())), "notes of", len(G), "singers,", len({k for g in G.values() for n in g for k in n}), "numbers")
