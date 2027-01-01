"""python3 -I experiments/consonants/slides.py name=<folder>[,<folder>] ... [ONLY='TR DR' BY=word|kind JSON=file]   the breath of a stop before R L W, one voice at a time, then the middle: from the opening until the voice is there, ms; the loudest spot between .7 and 5 kHz in four steps on that way (20 ms each) and 10, 40, 70 ms into the voice, kHz; the loudest breath over 1 kHz against the loudest 20 ms of the vowel, dB; and against that the 13 regions of src/hiss.js 0, 10, 25, 45, 70 and 100 ms after the opening (REGIONS=1). Any folder with .wav, .txt and .json: all stops before R L W that begin a syllable"""
import sys, os, glob, json, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt; from puffs import REG, WID
TOP, LOW, HI = (butter(3, b, "bandpass", fs=SR, output="sos") for b in ((1500, 8000), (90, 400), (1000, 10000))); AT = (0, 10, 25, 45, 70, 100)
def spot(x, a, secs=.02, lo=700, hi=5000):
    s = x[max(0, int(a*SR)):int((a+secs)*SR)]
    if len(s) < 200: return np.nan
    S = np.abs(np.fft.rfft(s*np.hanning(len(s)), 4096))**2; f = np.fft.rfftfreq(4096, 1/SR); k = np.exp(-.5*(np.arange(-40, 41)/13)**2); S = np.convolve(S, k/k.sum(), "same"); m = (f > lo) & (f < hi); return float(f[m][np.argmax(S[m])])
def regions(x, t, ref):
    s = x[max(0, int(t*SR)):int((t+.012)*SR)]; s = s*np.hanning(len(s)); S = np.abs(np.fft.rfft(s, 2048))**2; f = np.fft.rfftfreq(2048, 1/SR); return [round(10*np.log10(S[(f >= r-w/2) & (f < r+w/2)].sum()/2048*2/(np.hanning(len(s))**2).sum()+1e-12)-ref, 1) for r, w in zip(REG, WID)]
def look(f):
    try: c = Clip(f)
    except Exception: return []
    T, L, H = (np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (TOP, LOW, HI)); R = []; who = (os.path.basename(f)[:-4].split("-")+["?"])[1]
    for i, (w, p, a, b, *_) in enumerate(c.T[:-2]):
        n, v = c.T[i+1], c.T[i+2]
        if p not in ("P", "T", "K", "B", "D", "G") or n[1] not in ("R", "L", "W") or v[1] not in VOW or w != n[0] or i and c.T[i-1][0] == w or w < 0: continue
        t = np.arange(a+.012, n[3], .001); h = c.lev(T, t+.003, .005)-c.lev(T, t-.004, .005); m = t < max(b+.01, a+.17); m &= t < n[3]
        if m.sum() < 5: continue
        op = float(t[m][int(np.argmax(h[m] > .75*h[m].max()))]); u = np.arange(op, v[2]+.12, .001); l = c.lev(L, u, .012); on = np.flatnonzero(l > l.max()-10)
        if not len(on): continue
        vo = float(u[on[0]]); d = max(vo-op, .03); ref = c.lev(c.all, np.arange(v[2], max(v[2]+.03, v[3]), .005), .02).max(); z = np.arange(op, max(op+.012, vo-.005), .002)
        R.append(dict(c=p+n[1], who=who, word=c.words[w], ms=1000*(vo-op), way=[spot(c.x, op+.002+q*(d-.022)) for q in (0, .33, .67, 1)], voice=[spot(c.x, vo+q) for q in (.01, .04, .07)], loud=float(c.lev(H, z, .008).max()-ref), S=[regions(c.x, op+q/1000, ref) for q in AT], shut=1000*(op-a), rest=1000*(v[2]-vo)))
    return R
if __name__ == "__main__":
    only = os.environ.get("ONLY", "TR DR KR GR PR BR PL BL KL GL TW KW").split(); by = os.environ.get("BY"); A = {}
    for a in sys.argv[1:]:
        n, D = a.split("=", 1); F = [f for d in D.split(",") for f in sorted(glob.glob(d+"/*.wav")) if "slow" not in f and os.path.exists(f[:-4]+".json") and os.path.exists(f[:-4]+".txt")]
        with cf.ProcessPoolExecutor(4) as EX: A[n] = [r for q in EX.map(look, F, chunksize=12) for r in q]
    kd = lambda r: next((k for k in ("man", "warm", "high") if r["who"].startswith(k)), "?"); g = lambda x: f"{np.nanmedian(x)/1000:3.1f}"
    for k in only:
        for s in sorted({(kd(r) if by == "kind" else r["word"] if by == "word" else "") for R in A.values() for r in R if r["c"] == k}):
            for n, R in A.items():
                Q = [r for r in R if r["c"] == k and (not s or s == (kd(r) if by == "kind" else r["word"]))]
                if len(Q) < 3: continue
                q = lambda x: np.nanpercentile([r[x] for r in Q], (50, 25, 75)); print(f"{k} {s:6s} {n:8s}{len(Q):4d}  breath {q('ms')[0]:4.0f} ms ({q('ms')[1]:.0f} {q('ms')[2]:.0f}) | "+" ".join(g([r["way"][j] for r in Q]) for j in range(4))+" | voice "+" ".join(g([r["voice"][j] for r in Q]) for j in range(3))+f" | loudest {q('loud')[0]:+4.0f} dB | R L W after the voice {q('rest')[0]:4.0f} ms, shut {q('shut')[0]:3.0f}")
                if os.environ.get("REGIONS"): [print(f"      {t:3d} ms "+" ".join(f"{x:4.0f}" for x in np.nanmedian([r["S"][j] for r in Q], 0))) for j, t in enumerate(AT)]
    if os.environ.get("JSON"): json.dump(A, open(os.environ["JSON"], "w"))
