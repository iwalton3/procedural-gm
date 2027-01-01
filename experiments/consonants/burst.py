"""python3 -I experiments/consonants/burst.py <courses.json of courses.py> [seconds of looking] [seed]   one pressure behind the mouth: does ONE set of constants give the course of the noise of P T K at the beginning and at the end of a word, the return of the voice, and the voice that dies while B D G are shut? docs/research/how-consonants-work.md, 5
The mouth is shut, air runs through the folds until the pressure there is that of the lungs; it opens at the speed of lips, tongue tip or tongue back; noise = pressure ** 1.5 * opening ** .5 at that place, and at the folds from what is left of the pressure there; the voice is as strong as the difference of pressure over the folds beyond a threshold lets it, and only with the folds together. At the beginning the folds come together after the release, at the end they stay as they are and the lungs let go. Colours are not asked about: every sound has one level of its own.
Fitted to the middles of 15 people and most lines; the others (3 people, every fourth line) are only looked at. Against it: the same middles themselves (a table), and one course for all sounds"""
import sys, json, time, zlib, numpy as np
R = json.load(open(sys.argv[1])); AT = [2, 5, 10, 15, 20, 30, 40, 50, 60, 80]; HUM = [5, 10, 20, 30, 40, 50]; ASIDE = {"man2", "warm3", "high1"}
kept = lambda r: r["who"] in ASIDE or zlib.crc32(r["line"].encode()) % 4 == 0
def middles(L):
    """what is asked about: { (what, sound): numbers }, NaN where the voice is already back"""
    O, N = {}, {}
    for p in "PTK":
        F = [r for r in L if r["p"] == p and r["place"] == "first"]; E = [r for r in L if r["p"] == p and r["place"] == "last"]
        B = [r["back"] for r in F if r["back"]]; O["back", p] = np.array([np.median(B)]); y = np.median([r["noise"] for r in F], 0); y[np.array(AT) > np.median(B)-8] = np.nan; O["first", p] = y; O["last", p] = np.median([r["noise"] for r in E], 0); N["first", p] = len(F); N["last", p] = len(E); N["back", p] = len(B)
    for k, g in (("man", "man"), ("woman", "")):
        H = [[np.nan if x is None else x for x in r["hum"]] for r in L if r["p"] in "BDG" and r["place"] == "first" and "hum" in r and (r["who"].startswith("man") == (k == "man"))]; O["hum", k] = np.nanmedian(np.array(H, float), 0); N["hum", k] = len(H)
    return O, N
DT = .5; T = np.arange(-140, 130, DT); I0 = int(140/DT)
FIRST = dict(tip=.045, lips=.06, back=.03, most=1.2, fill=9., voiced=.12, together=22., after=5., swing=.3, soft=.9, breath=-9., lungs=30., full=.45, man=1.6)
def course(p, sound, last, c, voiced=False):
    """noise and voice, dB, every DT ms, from 140 ms before the release. Pressures as shares of the lungs', areas as shares of the open folds"""
    v = c[dict(P="lips", T="tip", K="back", B="lips", D="tip", G="back")[sound]]; n = len(T); Am = np.clip(T, 0, None)*v; Am = c["most"]*(1-np.exp(-Am/c["most"])); shut = T < 0; Am[T < -100] = c["most"]
    Ag = np.full(n, c["voiced"]*(c["man"] if voiced == "man" else 1)) if voiced else np.ones(n)
    if not voiced and not last: Ag = np.where(T < c["after"], 1, c["voiced"]+(1-c["voiced"])*np.exp(-np.clip(T-c["after"], 0, None)/c["together"]))
    L = np.where(T > 0, np.exp(-np.clip(T, 0, None)/c["lungs"]), 1) if last else np.ones(n); q = 0.
    a, m = Ag/c["fill"]*DT, Am/c["fill"]*DT
    steady = (L*Ag**2/(Ag**2+Am**2)).tolist(); out = []
    for ai, mi, li, st in zip(a.tolist(), m.tolist(), L.tolist(), steady):      # flows as the root of the pressure; where the mouth is wide open the pressure follows at once
        q = st if mi > .5 else min(li, max(0., q+ai*max(0., li-q)**.5-mi*q**.5)); out.append(q)
    P = np.array(out)
    dP = np.clip(L-P, 0, None); front = P**1.5*np.sqrt(Am)/(1+(Am/c["full"])**2); folds = 10**(c["breath"]/20)*dP**1.5*np.sqrt(np.clip(Ag-c["voiced"], 0, None))*(Am > .02); N = 20*np.log10(np.hypot(front, folds)+1e-5)
    V = 20*np.log10(np.clip((dP-c["swing"])/(1-c["swing"]), 1e-4, None))*c["soft"]-60*np.clip((Ag-3*c["voiced"])/(1-c["voiced"]), 0, 1); return N, V, P
def said(c, O):
    """the same numbers out of the constants; every sound at every place has one level, set so that it fits best"""
    o = {}; at = [I0+int(x/DT) for x in AT]
    for p in "PTK":
        N, V, _ = course(p, p, False, c); y = np.array([N[k-4:k+4].max() for k in at]); f = O["first", p]; ok = ~np.isnan(f); lv = np.mean((f-y)[ok]); o["first", p] = y+lv; b = np.where((V > -10) & (T > 2))[0]; o["back", p] = np.array([T[b[0]] if len(b) else 130.])
        N, V, _ = course(p, p, True, c); y = np.array([N[k-4:k+4].max() for k in at]); f = O["last", p]; o["last", p] = np.maximum(y+np.mean(f-y), -62)
    for k in ("man", "woman"): V = course("D", "D", False, c, k)[1]; s = int(np.argmax(T >= -100)); h0 = V[s-4]; o["hum", k] = np.array([V[s+int(x/DT)]-h0 for x in HUM])
    return o
def miss(o, O, each=False):
    E = {}
    for k in O: d = (o[k]-O[k])*(.25 if k[0] == "back" else 1); E[k] = float(np.sqrt(np.nanmean(np.clip(d, -25, 25)**2)))      # 4 ms count as one dB
    return E if each else np.mean(list(E.values()))
if __name__ == "__main__":
    A, NA = middles([r for r in R if not kept(r)]); B, NB = middles([r for r in R if kept(r)]); print("fitted to", NA, "\nkept aside", NB); g = np.random.default_rng(int(sys.argv[3]) if len(sys.argv) > 3 else 0); best = (miss(said(FIRST, A), A), FIRST); end = time.time()+float(sys.argv[2] if len(sys.argv) > 2 else 20); n = 0; step = .5
    from scipy.optimize import minimize; K = list(FIRST); to = lambda x: {k: float(np.clip(v, -40, 10)) if k == "breath" else float(np.exp(np.clip(v, -9, 7))) for k, v in zip(K, x)}; x0 = np.array([FIRST[k] if k == "breath" else np.log(FIRST[k]) for k in K]); ends = []
    def f(x):
        global tried; tried = tried+1; c = to(x)
        if time.time() > end: raise TimeoutError
        return miss(said(c, A), A)+10*max(0, c["swing"]-.8)
    tried = 0
    try:
        while True:
            s = x0+g.normal(size=len(K))*(.7 if n else 0)*np.where(np.array(K) == "breath", 6, 1); n += 1; z = minimize(f, s, method="Nelder-Mead", options=dict(maxfev=900, adaptive=True)); ends.append(z.fun)
            if z.fun < best[0]: best = (z.fun, to(z.x))
    except TimeoutError: pass
    print("starts", n, "where they ended, dB off:", np.round(sorted(ends), 1)); n = tried
    c = best[1]; print(n, "sets tried;", len(c), "constants", {k: round(float(v), 3) for k, v in c.items()}); o, ob = said(c, A), said(c, B); flat = {k: v for k, v in A.items()}
    one = {}; F = np.nanmean([A["first", p]-np.nanmean(A["first", p]) for p in "PTK"], 0); L = np.mean([A["last", p]-A["last", p].mean() for p in "PTK"], 0)
    for k in B: one[k] = {"first": lambda: F+np.nanmean(B[k]-F), "last": lambda: L+np.mean(B[k]-L), "back": lambda: np.mean([A["back", p] for p in "PTK"], 0), "hum": lambda: (A["hum", "man"]+A["hum", "woman"])/2}[k[0]]()
    tab = {k: (A[k]+np.nanmean(B[k]-A[k]) if k[0] in ("first", "last") else A[k]) for k in B}; e = [miss(x, y, True) for x, y in ((o, A), (ob, B), (tab, B), (one, B))]
    print("how far off, dB (4 ms of `back` = 1):   fitted   kept aside | a table of the fitted ones | one course for all\n"+"\n".join(f"{' '.join(k):14s} {e[0][k]:22.1f} {e[1][k]:10.1f} {e[2][k]:16.1f} {e[3][k]:22.1f}" for k in A)); print(f"{'mean':14s} {np.mean(list(e[0].values())):22.1f} {np.mean(list(e[1].values())):10.1f} {np.mean(list(e[2].values())):16.1f} {np.mean(list(e[3].values())):22.1f}")
    r = lambda x: " ".join("   ." if np.isnan(v) else f"{v:4.0f}" for v in x); print("people kept aside, then the constants:"); [print(f"{' '.join(k):12s} {r(B[k])}\n{'':12s} {r(ob[k])}") for k in B]
