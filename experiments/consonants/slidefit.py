"""python3 -I experiments/consonants/slidefit.py <JSON of slides.py> [people]   the breath of T, K and P before R L W as few numbers, for READY in src/hiss.js: a hump that slides (at x sinks), a second one that stands (stands: Hz for the three kinds, octaves below and above, dB), over a floor that falls by tilt an octave; dB for one Hz against the vowel at AT ms after the opening. Fitted to the middles of men, warm and bright women together, over 600 Hz (below lies the voice), loud regions count most. Prints what is left, dB"""
import sys, json, numpy as np; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from scipy.optimize import least_squares; from puffs import REG, WID
A = json.load(open(sys.argv[1]))[sys.argv[2] if len(sys.argv) > 2 else "people"]; KIND = ("man", "warm", "high"); R, W = np.array(REG, float), np.array(WID, float); USE = R > 600; AT = [6, 16, 31, 51, 76, 106]
SETS = {"TR": (["TR"], 70, 1), "TW": (["TW"], 60, 1), "KR": (["KR"], 60, 0), "KL": (["KL"], 60, 0), "KW": (["KW"], 60, 0), "PR": (["PR"], 45, 0)}; START = {"TR": [2600, 3300, 3900], "TW": [3400, 4200, 5000], "KR": [1250, 1350, 1450], "KL": [1250, 1350, 1450], "KW": [900, 1050, 1150], "PR": [1250, 1300, 1400]}; STAND = {"TR": 6500, "TW": 6000, "KR": 9000, "KL": 9000, "KW": 9500, "PR": 7000}
sub = np.linspace(-.5, .5, 7)
def bands(p, k):
    at, wide, tilt, hump, floor, more, sinks, a2, w2, h2 = p[:3], p[3:5], p[5], p[6:12], p[12:18], p[18:21], np.r_[1, p[21:26]], p[26:29], p[29:31], p[31:37]; F = R[:, None]+W[:, None]*sub[None]; o = []
    for m in range(6):
        x = np.log2(F/(at[k]*sinks[m])); y = np.log2(F/a2[k]); g = lambda z, w: 4.343*(z/np.where(z < 0, w[0], w[1]))**2; P = 10**((hump[m]-g(x, wide))/10)+10**((h2[m]-g(y, w2))/10)+10**((floor[m]+tilt*np.log2(np.maximum(F, 120)/1000))/10); o.append(10*np.log10(P.mean(1))+more[k])
    return np.array(o)
out = {}
for key, (C, least, two) in SETS.items():
    T = np.full((3, 6, 13), np.nan); N = []
    for k, kind in enumerate(KIND):
        Q = [r for r in A if r["c"] in C and r["who"].startswith(kind) and r["ms"] >= least]; N.append(len(Q))
        for j in range(6): q = [r["S"][j] for r in Q if r["ms"] > AT[j]+4]; T[k, j] = np.median(q, 0)-10*np.log10(W) if len(q) >= 3 else np.nan
    top = np.nanmax(T[:, :, USE]); w = np.clip((T-top+32)/20, .12, 1); a = START[key]; p0 = np.r_[a, .5, .5, -2, [top]*6, [top-14]*6, 0, 0, 0, ([.95, .8, .65, .55, .5] if key == "TR" else [.8, .6, .45, .35, .3] if key == "TW" else [1]*5), [STAND[key]]*3, .5, .5, [top-6]*6]
    if not two: p0[31:37] = -94
    lo = np.r_[[x*.7 for x in a], .12, .12, -8, [-95]*6, [-95]*6, -6, -6, -6, [.2]*5, [STAND[key]*.7]*3, .2, .2, [-95]*6]; hi = np.r_[[x*1.35 for x in a], 1.4, 1.4, 1, [-20]*6, [-30]*6, 6, 6, 6, [1.15]*5, [STAND[key]*1.35]*3, 1, 1, [-20 if two else -93]*6]
    def off(p):
        e = [((bands(p, k)-T[k])*w[k])[:, USE] for k in range(3)]; e = np.nan_to_num(np.array(e)).ravel(); s = np.r_[1, p[21:26]]; return np.r_[e, .25*np.diff(p[6:12]), .25*np.diff(p[12:18]), .25*np.diff(p[31:37]), 6*np.maximum(0, np.diff(s)), .6*p[18:21].sum()]
    f = least_squares(off, p0, bounds=(lo, hi), max_nfev=400); p = f.x; e = np.concatenate([(bands(p, k)-T[k])[:, USE][~np.isnan(T[k][:, USE])] for k in range(3)]); r = lambda x, n=0: [round(float(v), n) if n else int(round(float(v))) for v in x]
    out[key] = dict(at=r(p[:3]), wide=r(p[3:5], 2), tilt=round(p[5], 1), hump=r(p[6:12]), floor=r(p[12:18]), more=r(p[18:21], 1), sinks=[1]+r(p[21:26], 2), **(dict(stands=dict(at=r(p[26:29]), wide=r(p[29:31], 2), hump=r(p[31:37]))) if two else {})); print(key, N, f"off {np.sqrt((e**2).mean()):.1f} dB;", json.dumps(out[key]).replace('"', ""))
