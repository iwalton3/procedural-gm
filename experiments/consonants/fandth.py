"""python3 -I experiments/consonants/fandth.py name=<folder of clips with .json>[,<folder>] ...   what tells F from TH in one and the same person? level: over 1 kHz in the middle of the hiss, dB against the vowel; slope: 4.5 to 11 against 1 to 3.5 kHz; from the hiss to the vowel: how far the second and third resonance lie from where they are 60 ms later when the voice begins, half steps, and the treble of the vowel there; into the hiss the same, and how many ms the voice goes on after the hiss has begun. Middle of the people of every kind, their difference F - TH within a person, and in how many it goes the same way"""
import os; [os.environ.setdefault(k, "1") for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS")]
import sys, glob, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt
BANDS = dict(l=(80, 500), h=(1000, 11000), a=(4500, 11000), b=(1000, 3500)); SOS = {k: butter(4, v, "bandpass", fs=SR, output="sos") for k, v in BANDS.items()}
def look(f):
    try: c = Clip(f)
    except Exception: return []
    o = []; C = {k: np.cumsum(np.r_[0, sosfiltfilt(s, c.x)**2]) for k, s in SOS.items()}
    for i in range(1, len(c.T)-1):
        w, p, a, b = c.T[i][:4]
        if p not in ("F", "TH") or b-a < .05: continue
        m = (a+b)/2; ref = c.ref(i); r = dict(level=c.lev(C["h"], m, .03)-ref, slope=c.lev(C["a"], m, .03)-c.lev(C["b"], m, .03)); nx, pv = c.T[i+1], c.T[i-1]; step = lambda F, G, j: 12*np.log2(F[j]/G[j])
        if nx[1] in VOW:
            g = c.lev(C["l"], np.arange(nx[2], nx[3], .005), .02).max()-15; t = np.arange(m, b+.05, .001); on = next((x for x, y in zip(t, c.lev(C["l"], t, .008)) if y > g), b); F, G = c.formants(on+.02), c.formants(min(on+.08, nx[3]-.01)); r["treble of the vowel at its beginning"] = c.lev(C["h"], on+.01, .012)-ref
            if len(F) == 3 and len(G) == 3: r["second resonance, out"] = step(F, G, 1); r["third resonance, out"] = step(F, G, 2)
        if pv[1] in VOW:
            g = c.lev(C["l"], np.arange(pv[2], pv[3], .005), .02).max()-15; t = np.arange(pv[2]+.5*(pv[3]-pv[2]), b, .001); off = next((x for x, y in zip(t, c.lev(C["l"], t, .008)) if y < g), a); hh = c.lev(C["a"], np.arange(m-.01, m+.01, .004), .01).mean(); t2 = np.arange(m, pv[2], -.001); st = next((x for x, y in zip(t2, c.lev(C["a"], t2, .008)) if y < hh-6), a); r["voice goes on into the hiss, ms"] = 1000*(off-st); F, G = c.formants(off-.02), c.formants(max(off-.08, pv[2]+.01))
            if len(F) == 3 and len(G) == 3: r["second resonance, in"] = step(F, G, 1)
        o.append((os.path.basename(f).split("-")[1], p, r))
    return o
if __name__ == "__main__":
    for a in sys.argv[1:]:
        n, ds = a.split("=", 1); R = collections.defaultdict(lambda: collections.defaultdict(list)); print(n)
        for no, d in enumerate(ds.split(",")):
            with cf.ProcessPoolExecutor(5) as EX:
                for q in EX.map(look, sorted(glob.glob(d+"/*.wav")), chunksize=8):
                    for w, p, r in q: [R[k][f"{w}.{no}", p].append(v) for k, v in r.items()]
        for k in R:
            for kd in ("man", "warm", "high"):
                W = [w for w, p in R[k] if p == "F" and w.startswith(kd) and (w, "TH") in R[k]]
                if len(W) < 3: continue
                F, T = (np.array([np.median(R[k][w, p]) for w in W]) for p in ("F", "TH")); d = F-T; print(f"   {k:38s}{kd:5s} F {np.median(F):6.1f} TH {np.median(T):6.1f} | F-TH {np.median(d):+5.1f}, same way in {100*max((d > 0).mean(), (d < 0).mean()):.0f}% of {len(W)}")
