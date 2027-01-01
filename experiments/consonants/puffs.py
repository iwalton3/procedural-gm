"""python3 -I experiments/consonants/puffs.py <folder of clips with .json>[,<folder>] <out.json>   the puff of P T K B D G at the beginning of a word, before a vowel, from the very moment the mouth opens to the voice: strength in the 13 regions of src/hiss.js, dB against the loudest 20 ms of the vowels beside it, at 1.5 4 8 12 18 25 35 50 65 ms (windows of 4 to 8 ms), as long as there is no voice; and stripes: how far the breath from 15 ms on stands higher at the second and third resonance of the coming vowel than between and above them, dB. For puffit.py. Prints middles"""
import sys, os, glob, json, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR; from courses import UP, HUM, LOW, sosfiltfilt
REG = np.array([173, 424, 775, 1225, 1775, 2425, 3175, 4025, 5020, 6261, 7714, 9220, 10863]); WID = np.array([200, 300, 400, 500, 600, 700, 800, 900, 1100, 1400, 1500, 1500, 1800]); AT = [1.5, 4, 8, 12, 18, 25, 35, 50, 65]; FRONT = ("IY", "IH", "EY", "EH", "AE", "Y")
def power(x, t, w):
    n = int(w*SR/1000); i = int(t*SR)-n//2; y = x[i:i+n]*np.hanning(n); F = np.abs(np.fft.rfft(y, 960))**2/(np.hanning(n)**2).sum()/SR*2; f = np.arange(481)*SR/960; return np.array([10*np.log10(F[(f >= a-b/2) & (f < a+b/2)].mean()*b+1e-14) for a, b in zip(REG, WID)])      # power in a region
def look(f):
    try: c = Clip(f)
    except Exception: return []
    U, H, V = (np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (UP, HUM, LOW)); R = []; name = os.path.basename(f)[:-4].split("-"); who = name[1] if len(name) > 1 else "?"
    for i, (w, p, a, b, *_) in enumerate(c.T):
        if p not in ("P", "T", "K", "B", "D", "G"): continue
        pre = c.T[i-1] if i else None; nx = c.T[i+1] if i+1 < len(c.T) else None
        glide = nx and nx[1] in ('R', 'L') and nx[0] == w and i+2 < len(c.T) and c.T[i+2][1] in VOW
        if not nx or nx[1] not in VOW and not glide or pre and not (pre[1] in VOW or pre[1] in ("SIL", "N", "M", "L", "R")) or pre and pre[0] == w and c.T[-1][0] > 0: continue
        ref = c.ref(i); t = np.arange(a-.02, b+.03, .001); u = c.lev(U, t, .004); g = np.where(u[4:] > ref-42, u[4:]-u[:-4], 0); j = int(np.argmax(g))
        if g[j] < 8: continue
        r = t[j]+.004; fine = np.arange(r-.006, r+.004, .00025); e = c.lev(U, fine, .001); r = fine[np.argmax(e > c.lev(U, np.arange(r, r+.012, .0005), .002).max()-12)]
        tt = np.arange(0, .16, .001); vv = c.lev(V, r+tt, .008); hv = max(c.lev(V, np.arange(q[2], q[3], .005), .02).max() for q in (pre, c.T[i+2] if glide else nx) if q and q[1] in VOW); back = next((1000*x for x, y in zip(tt, vv) if y > hv-14 and x > .002), None)
        if back is None: continue
        S = [(power(c.x, r+q/1000, 3 if q < 3 else 4 if q < 10 else 8)-ref).tolist() if q < back-3 else None for q in AT]; o = dict(p=p+(' '+nx[1] if glide else ''), who=who, front=nx[1] in FRONT, vowel=nx[1], back=back, S=S)
        if back > 38 and not glide:
            F = c.formants(r+back/1000+.02)
            if len(F) == 3 and F[2]-F[1] > 700:
                x = c.x[int((r+.015)*SR):int((r+back/1000-.004)*SR)]; n = 480; P = np.mean([np.abs(np.fft.rfft(x[k:k+n]*np.hanning(n)))**2 for k in range(0, max(1, len(x)-n+1), 120)], 0) if len(x) >= n else None
                if P is not None: hz = np.arange(len(P))*SR/n; at = lambda q, w=130: 10*np.log10(P[(hz > q-w) & (hz < q+w)].mean()); mid = (F[1]+F[2])/2; o["stripes"] = float((at(F[1])+at(F[2]))/2-(at(mid)+at(F[2]+(F[2]-F[1])/2))/2); o["F"] = F
        R.append(o)
    return R
if __name__ == "__main__":
    L = [f for D in sys.argv[1].split(",") for f in sorted(glob.glob(D+"/*.wav")) if os.path.exists(f[:-4]+".json")]
    with cf.ProcessPoolExecutor(4) as EX: R = [r for q in EX.map(look, L, chunksize=20) for r in q]
    json.dump(R, open(sys.argv[2], "w")); print(len(L), "clips,", len(R), "stops"); show = lambda Q, k: " ".join("%4.0f" % v for v in np.median([r["S"][k] for r in Q if r["S"][k]], 0)) if sum(bool(r["S"][k]) for r in Q) > 4 else "-"
    for p in ["P", "T", "K", "B", "D", "G", "T R", "D R", "P L", "P R", "K L", "K R", "B R", "B L", "G R", "G L"]:
        Q = [r for r in R if r["p"] == p]
        if not Q: continue
        s = [r["stripes"] for r in Q if "stripes" in r]; print(f"{p} {len(Q)} voice back {np.median([r['back'] for r in Q]):.0f} ms, stripes {np.median(s) if s else float('nan'):.1f} dB ({len(s)})"); [print(f"   {AT[k]:4} ms {show(Q, k)}") for k in range(len(AT)) if show(Q, k) != "-"]
