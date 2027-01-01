"""python3 -I experiments/consonants/ends.py <folder of twincheck.py> <clips: band-a,ban-a,..> <word>[:n] <sound>[:-1] [name=<folder of misheard.mjs>:<id>:<word>[:n] ...]   the last stop of a word before a pause, one person per line and then the middle: [EACH=1]
fall: ms in which the voice goes from -6 to -24 dB before the mouth is shut (a mouth that shuts cuts it off, folds that fade let it sink); gap: ms from the moment the voice is 12 dB down until the stop is let go; let go: dB of the loudest 5 ms of it against the loudest 20 ms of the vowel ("-" = never heard, under -45); after 10, 20, 35, 50 ms: dB against that loudest moment, how it dies; low mid top high: .3-1.2, 1.2-2.6, 2.6-4.5 and 4.5-11 kHz of its first 12 ms, dB against the vowel; peak: kHz where its first 12 ms are strongest (third of an octave, 6 dB an octave brighter); hum: dB of the voice while the mouth is shut (80-400 Hz); F1 F2 F3: half steps that the resonances have gone 40, 20 and 8 ms before the voice is 12 dB down, against 90 to 130 ms before it."""
import sys, os, glob, json, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt
BD = {k: butter(4, b, "bandpass", fs=SR, output="sos") for k, b in {"voice": (80, 900), "hum": (80, 400), "up": (1200, 11000), "low": (300, 1200), "mid": (1200, 2600), "top": (2600, 4500), "high": (4500, 11000)}.items()}
def end(c, i):
    a, b = c.T[i][2:4]; ref = c.ref(i); Z = {k: np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for k, o in BD.items()}; o = {}
    if i+1 < len(c.T) and c.T[i+1][1] not in ("SIL", ".") and c.T[i+1][2]-b < .06: return None
    j = i-1
    while c.T[j][1] not in VOW: j -= 1
    t = np.arange(max(c.T[j][2], a-.25), b+.16, .001); V = c.lev(Z["voice"], t, .010)-ref; U = c.lev(Z["up"], t, .005)-ref; A = c.lev(c.all, t, .005)-ref; nas = c.T[i-1][1] in ("N", "NG", "M"); top = V[t < a+.03].max() if not nas else np.median(V[(t > a-.05) & (t < a-.01)])
    near = np.where((V > top-(6 if not nas else 6)) & (t < b+.03))[0]
    if not len(near): return None
    k6 = near[-1]; k12 = next((k for k in range(k6, len(t)) if V[k] < top-12), None); k24 = next((k for k in range(k6, len(t)) if V[k] < top-24), None)
    if k12 is None: return None
    o["fall"] = float(k24-k6) if k24 else np.nan; s = c.T[i-1][1] in ("S",); k0 = k12 if not s else int(np.argmin(abs(t-a)))
    g = np.array([U[k+3:k+9].max()-U[max(0, k-8):k-2].mean() if k > 8 and k+9 < len(U) else 0 for k in range(len(U))]); W = (np.arange(len(t)) > k0+8) & (t < b+.12) & (U > -45); g = np.where(W, g, 0); kb = int(np.argmax(g))
    if g[kb] < 9: o["let go"] = -60.; o["gap"] = np.nan
    else:
        tb = t[kb]+.003; P = c.lev(c.all, np.arange(tb-.003, tb+.012, .001), .005)-ref; m = int(np.argmax(P)); tp = tb-.003+m*.001; o["let go"] = float(P[m]); o["gap"] = 1000*(tb-t[k0])
        for d in (10, 20, 35, 50): o[f"+{d}"] = float(c.lev(c.all, np.array([tp+d/1000]), .008)[0]-ref-P[m])
        for q in ("low", "mid", "top", "high"): o[q] = float(c.lev(Z[q], np.array([tb+.005]), .012)[0]-ref)
        x = c.x[int((tb-.002)*SR):int((tb+.012)*SR)]*np.hanning(int((tb+.012)*SR)-int((tb-.002)*SR)); S = np.abs(np.fft.rfft(x, 2048))**2; f = np.fft.rfftfreq(2048, 1/SR); C = 400*2**(np.arange(0, 28)/6); L = [10*np.log10(S[(f > q/2**(1/6)) & (f < q*2**(1/6))].mean()+1e-12)+20*np.log10(q/1000)*.5 for q in C]; o["peak"] = float(C[int(np.argmax(L))]/1000)
        shut = (t > t[k0]+.012) & (t < tb-.006); o["hum"] = float(np.median(c.lev(Z["hum"], t[shut], .012)-ref)) if shut.sum() > 3 else np.nan
    if not s and not nas:
        te = t[k12]; F0 = np.nanmedian([(c.formants(te-x)+[np.nan]*3)[:3] for x in np.arange(.09, .131, .008)], 0)
        for d in (40, 20, 8):
            F = np.nanmedian([(c.formants(te-d/1000+x)+[np.nan]*3)[:3] for x in (-.004, 0, .004)], 0)
            for q in range(3): o[f"F{q+1} {d}"] = float(12*np.log2(F[q]/F0[q]))
    return o
def one(a):
    f, w, s = a
    try: c = Clip(f); return f, end(c, c.find(w, s))
    except Exception as e: return f, repr(e)
KEYS = ["fall", "gap", "let go", "+10", "+20", "+35", "+50", "low", "mid", "top", "high", "peak", "hum"]+[f"F{q} {d}" for q in (1, 2, 3) for d in (40, 20, 8)]
if __name__ == "__main__":
    D, clips, word, snd = sys.argv[1:5]; J = [(f, word, snd) for n in clips.split(",") for f in sorted(glob.glob(f"{D}/{n[:-2]}-*-{n[-1]}.wav"))]; O = []
    for a in sys.argv[5:]: n, r = a.split("=", 1); d, i, w = r.split(":", 2); O.append((n, (f"{d}/{i}.wav", w, snd)))
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: R = list(ex.map(one, J)); Q = list(ex.map(one, [o[1] for o in O]))
    print(f"{word} {snd}: {len(R)} people\n{'':16s}"+"".join(f"{k:>7s}" for k in KEYS)); fmt = lambda n, v: print(f"{n:16.16s}"+"".join(f"{v.get(k, np.nan):7.1f}".replace("    nan", "      .") for k in KEYS)); ok = [(f, r) for f, r in R if isinstance(r, dict)]
    if os.environ.get("EACH"):
        for f, r in ok: fmt(os.path.basename(f)[:-4], r)
    for kind in ("man", "warm", "high"):
        L = [r for f, r in ok if f"-{kind}" in os.path.basename(f)]
        if L: go = [r for r in L if r["let go"] > -45]; fmt(f"{kind} {len(go)}/{len(L)} let go", {k: float(np.nanmedian([r.get(k, np.nan) for r in (go if k not in ("fall",) and k[0] != "F" else L)] or [np.nan])) for k in KEYS})
    for (n, _), (f, r) in zip(O, Q): fmt("> "+n, r) if isinstance(r, dict) else print(n, f, r)
    [print(f, r) for f, r in R if isinstance(r, str)][:3]
