"""python3 -I experiments/consonants/hissends.py <folder>[,<folder>] ...   between a hiss and its vowel, inside a word: when is the voice there (80 to 900 Hz within 10 dB of the vowel), ms after the hiss has gone 8 dB down (4 to 11 kHz, SH CH JH ZH 2 to 8); what fills the time: dB of the breath at 700 to 2,000 Hz 10 ms after that, against the vowel; and before the hiss, behind a vowel: ms from the voice being 10 dB down until the hiss is up (minus: they overlap); shut: for CH JH, ms of silence"""
import sys, os, glob, warnings, collections, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter; from courses import LOW, sosfiltfilt
A, B, M = (butter(3, b, "bandpass", fs=SR, output="sos") for b in ((4000, 11000), (2000, 8000), (700, 2000)))
def look(f):
    try: c = Clip(f)
    except Exception: return []
    CA, CB, CM, CL = (np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (A, B, M, LOW)); R = []; who = (os.path.basename(f)[:-4].split("-")+["?"])[1]
    for i, (w, p, a, b, *_) in enumerate(c.T[:-1]):
        nx, pre = c.T[i+1], c.T[i-1] if i else None
        if p not in ("S", "SH", "F", "TH", "Z", "V", "CH", "JH") or nx[1] not in VOW or nx[0] != w: continue
        C = CB if p in ("SH", "CH", "JH") else CA; t = np.arange(max(0, a-.06), nx[2]+.09, .001); u = c.lev(C, t, .006); core = (t > a+.15*(b-a)) & (t < b); top = np.percentile(u[core], 85) if core.any() else u.max(); k = int(np.argmin(abs(t-(a+b)/2))); j = k
        while j < len(t)-1 and u[j] > top-8: j += 1
        i0 = k
        while i0 > 0 and u[i0] > top-8: i0 -= 1
        v = c.lev(CL, t, .010); hv = c.lev(CL, np.arange(nx[2], nx[3], .005), .02).max(); on = next((q for q in range(k, len(t)) if v[q] > hv-10), None); ref = c.lev(c.all, np.arange(nx[2], nx[3], .005), .02).max(); o = dict(p=p, who=who, late=float(1000*(t[on]-t[j])) if on else np.nan, breath=float(c.lev(CM, [t[j]+.010], .010)[0]-ref), long=1000*(t[j]-t[i0]))
        if pre and pre[1] in VOW: hp = c.lev(CL, np.arange(pre[2], pre[3], .005), .02).max(); off = next((q for q in range(k, -1, -1) if v[q] > hp-10), None); o["gap"] = float(1000*(t[i0]-t[off])) if off is not None else np.nan
        R.append(o)
    return R
if __name__ == "__main__":
    for D in sys.argv[1:]:
        L = [f for d in D.split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".json")]
        with cf.ProcessPoolExecutor(5) as EX: R = [r for q in EX.map(look, L, chunksize=10) for r in q]
        print(D.split("/")[-2]+"/"+D.split("/")[-1])
        for p in ("S", "SH", "F", "TH", "Z", "V", "CH", "JH"):
            Q = [r for r in R if r["p"] == p]
            if len(Q) > 3: q = lambda k: np.nanpercentile([r.get(k, np.nan) for r in Q], (25, 50, 75)); print(f"  {p:2s} {len(Q):4d} hiss {q('long')[1]:4.0f} ms; voice after it {q('late')[1]:4.0f} ms ({q('late')[0]:.0f} to {q('late')[2]:.0f}), breath there {q('breath')[1]:4.0f} dB; before it {q('gap')[1]:4.0f} ms ({q('gap')[0]:.0f} to {q('gap')[2]:.0f})")
