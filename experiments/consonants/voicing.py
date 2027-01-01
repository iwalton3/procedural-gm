"""python3 -I experiments/consonants/voicing.py <folder of twincheck.py>[,<folder>]   B D G against P T K in single people, by how much time the syllables have (q: against the reading rules, as in grows.py): how long the mouth is shut (from the voice 15 dB down until the release), the noise after it until the voice is back, and the vowel before a stop that closes its syllable, against what the rules give that vowel, per person: with a voiced stop behind it against a voiceless one. Beginnings (a vowel follows in the same word), ends inside the line, ends before a pause."""
import sys, os, re, glob, json, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); from moment import Clip, VOW, SR, butter, sosfiltfilt
src = open(os.path.join(HERE, "../../src/plan.js")).read(); T = {k: float(v) for k, v in re.findall(r"(\w+): (\.\d+)", re.search(r"SECS = \{([^}]*)\}", src)[1])}; T.update(AX=T["AH"], AW=.14, OY=.14); UP = butter(4, (1000, 11000), "bandpass", fs=SR, output="sos"); LOW = butter(4, (80, 900), "bandpass", fs=SR, output="sos")
LIGHT = {"to", "can", "could", "be", "but", "do", "come", "between", "behind", "beyond", "together"}
def run(f):
    try: c = Clip(f)
    except Exception: return []
    who = os.path.basename(f)[:-4].split("-")[1]; L = c.T; R = []; u = np.cumsum(np.r_[0, sosfiltfilt(UP, c.x)**2]); l = np.cumsum(np.r_[0, sosfiltfilt(LOW, c.x)**2]); v = [i for i, q in enumerate(L) if q[1] in VOW]
    for i, q in enumerate(L):
        if q[1] not in list("PTKBDG") or not i: continue
        pv = [k for k in v if k < i]; nx = [k for k in v if k > i]; n = L[i+1] if i+1 < len(L) else None; pause = n is None or n[1] in ("SIL", ".") or n[2]-q[3] > .05
        if not pv or L[i-1][1] in ("SIL", ".", "S"): continue
        a = pv[-1]; onset = n is not None and n[0] == q[0] and n[1] in VOW and not pause and L[i-1][0] != q[0]; coda = L[a][0] == q[0] and L[i-1][1] in VOW
        if not (onset or coda): continue
        if pause: time = None; w = None
        else:
            if not nx or any(L[k][1] in ("SIL", ".") for k in range(a, nx[0])): continue
            w = (L[nx[0]][2]-L[a][2])/(1.09*sum(T.get(L[k][1], .08) for k in range(a, nx[0])))
        ref = c.ref(i); t = np.arange(q[2]-.05, min(q[3]+.08, L[i+1][3] if n is not None and not pause else 9e9), .001); U = c.lev(u, t, .004)-ref; V = c.lev(l, t, .008)-ref; dn = next((k for k in range(5, len(t)) if V[k] < -13 and V[k:k+6].max() < -11), None); shut = noise = np.nan
        if dn is not None:
            g = np.array([U[k+1:k+7].max()-U[max(0, k-6):k].mean() if k > dn+4 and k < len(U)-8 else 0 for k in range(len(U))]); k = int(np.argmax(g)) if len(g) else 0
            if len(g) and g[k] > 9 and U[k:k+8].max() > -42: shut = k+3-dn; back = next((j for j in range(k+4, len(t)) if V[j] > -10), None); noise = back-k-3 if back else np.nan
        R.append((who, q[1], "begin" if onset else "end" if not pause else "last", w, shut, noise, (L[a][3]-L[a][2])/(1.09*T.get(L[a][1], .08)) if coda else np.nan, c.words[q[0]].strip(",.").lower() in LIGHT))
    return R
if __name__ == "__main__":
    F = [f for d in sys.argv[1].split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".json")]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 7))) as ex: R = [r for L in ex.map(run, F, chunksize=10) for r in L]
    m = lambda x: f"{np.nanmedian(x):4.0f}" if len(x) > 4 and np.isfinite(x).sum() > 4 else "   ."
    for place in ("begin", "end"):
        for p in "PTKBDG": print(place, p, "  ".join(f"q {lo}-{hi}: shut {m(np.array([r[4] for r in X]))} noise {m(np.array([r[5] for r in X]))} ({len(X)})" for lo, hi in ((.5, .9), (.9, 1.2), (1.2, 1.7), (1.7, 3.5)) for X in [[r for r in R if r[1] == p and r[2] == place and r[3] and lo <= r[3] < hi]]))
    for light in (False, True):
        for lo, hi in ((.5, 1), (1, 1.5), (1.5, 3.5)): X = [r for r in R if r[1] in "PTK" and r[2] == "begin" and r[3] and lo <= r[3] < hi and r[7] == light]; print("P T K at the beginning of a word", "without weight" if light else "with weight   ", f"q {lo}-{hi}: shut {m(np.array([r[4] for r in X]))} noise {m(np.array([r[5] for r in X]))} ({len(X)})")
    for p in "PTKBDG": X = [r for r in R if r[1] == p and r[2] == "last"]; print("last", p, "shut", m(np.array([r[4] for r in X])), len(X))
    for place in ("end", "last"):
        o = [];
        for w in sorted({r[0] for r in R}):
            a = [r[6]/(r[3] or 1) for r in R if r[0] == w and r[2] == place and r[1] in "BDG"]; b = [r[6]/(r[3] or 1) for r in R if r[0] == w and r[2] == place and r[1] in "PTK"]
            if min(len(a), len(b)) > 4: o.append(np.median(a)/np.median(b))
        print(f"vowel before B D G against before P T K, {place}: {np.median(o):.2f} times as long ({min(o):.2f} to {max(o):.2f}, longer in {sum(x > 1 for x in o)} of {len(o)} people)")
