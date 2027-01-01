"""python3 -I experiments/made-up/beside.py <folder of made-up voices> <folder of ours> [more folders of ours] [all=1]   grades our singers against many made-up natural voices (voices.py; ours.mjs has ours sing the same sentences at the same heights): each trait in three heights, middle and [5, 95]% of the made-up people, and for ours the middle and in how many spreads (half of the way from 16 to 84%) it lies off. Sorted by the farthest. Every made-up clip is another person. BINS='105-145 145-195 195-260' in front for men, '150-195 195-250 250-320' for warm women."""
import os, sys, glob, subprocess, collections, concurrent.futures as cf; import numpy as np
SR, N, H, NF = 24000, 1200, 240, 8192; WIN = np.hanning(N); WA = np.fft.irfft(abs(np.fft.rfft(WIN, 2*N))**2)[:N]; WA /= WA[0]
BINS = tuple(tuple(map(int, b.split("-"))) for b in os.environ.get("BINS", "255-330 330-415 415-540").split()); LOWEST, HIGHEST = (150, 720) if BINS[0][0] > 200 else (75, 420); THIRDS = 1000*2**(np.arange(-7, 10)/3)
def load(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(float)
def pitch(x):
    top = np.sqrt((x**2).mean()); out = []
    for i in range(0, len(x)-N, H):
        s = x[i:i+N]; e = np.sqrt((s**2).mean())
        if e < .3*top: out.append((0, 0)); continue
        r = np.fft.irfft(abs(np.fft.rfft(s*WIN, 2*N))**2)[:N]; r = r/(r[0]+1e-12)/np.maximum(WA, .05); lo, hi = SR//HIGHEST, SR//LOWEST; k = lo+int(np.argmax(r[lo:hi])); best = r[k]
        for m in (3, 2):
            j = round(k/m)
            if j >= lo and r[max(lo, j-2):j+3].max() > .9*best: k = max(lo, j-2)+int(np.argmax(r[max(lo, j-2):j+3])); break
        a, b, c = r[k-1], r[k], r[k+1]; d = .5*(a-c)/(a-2*b+c+1e-12); out.append((SR/(k+np.clip(d, -1, 1)), best))
    return np.array(out)
dB = lambda v: 10*np.log10(np.maximum(v, 1e-14))
def clip(f):
    x = load(f); P = pitch(x); got = collections.defaultdict(list); f0 = P[:, 0]; fr = np.arange(NF//2+1)*SR/NF
    for i in range(2, len(f0)-2):
        q = f0[i-2:i+3]
        if (q <= 0).any() or q.max()/q.min() > 1.06 or P[i, 1] < .8: continue
        b = next((k for k, (lo, hi) in enumerate(BINS) if lo <= f0[i] < hi), None)
        if b is None: continue
        s = x[i*H:i*H+N]*WIN; S = abs(np.fft.rfft(s, NF))**2; g = f0[i]
        # the pitch from partials 1 to 4, so that high partials are met
        c = [(g*(1+d), sum(S[int(round(h*g*(1+d)*NF/SR))] for h in range(1, 7))) for d in np.linspace(-.03, .03, 25)]; g = max(c, key=lambda z: z[1])[0]
        K = int(10000/g); at = np.arange(1, K+1)*g; hw = .22*g; lv = np.array([S[(fr > a-hw) & (fr < a+hw)].sum() for a in at]); no = np.array([S[(fr > a+.5*g-hw*.5) & (fr < a+.5*g+hw*.5)].sum()*2 for a in at]); tot = lv.sum()
        L = dB(lv/tot); row = {f"partial {h}": L[h-1] for h in range(1, min(13, len(L)+1))}; row["1st over 2nd"] = L[0]-L[1]; row["1st over 3rd"] = L[0]-L[2]
        for lo, hi, n in ((0, 1000, "0-1"), (1000, 2000, "1-2"), (2000, 3500, "2-3.5"), (3500, 5500, "3.5-5.5"), (5500, 9000, "5.5-9")): m = (at > lo) & (at <= hi); row[f"level {n} kHz"] = dB(lv[m].sum()/tot); row[f"voice over noise {n} kHz"] = dB(lv[m].sum()/(no[m].sum()+1e-14))
        for t in THIRDS:
            m = (at > t/2**(1/6)) & (at <= t*2**(1/6))
            if m.any(): row[f"tone {t:5.0f} Hz"] = dB(lv[m].mean()/tot)
        z = (at > 900) & (at < 5500); y = L[z]; l = np.log2(at[z]); y = y-np.polyval(np.polyfit(l, y, 1), l); row["ups and downs of partials, 0.9-5.5 kHz"] = y.std(); row["step from partial to partial, 0.9-5.5 kHz"] = abs(np.diff(L[z])).mean(); row["_L"] = L[:14]
        got[b].append((i, row))
    out = {}
    for b, R in got.items():
        if len(R) < 12: continue
        for k in R[0][1]:
            if k == "_L": continue
            v = [r[k] for _, r in R if k in r]
            if len(v) > 8: out[(k, b)] = np.median(v); 
            if len(v) > 8 and (k.startswith("level") or k in ("partial 1", "partial 2", "partial 4")): out[(k+", how much it varies", b)] = np.percentile(v, 84)-np.percentile(v, 16)
        # do neighbours move together? from frame to frame
        D = np.array([b_["_L"]-a_["_L"] for (i, a_), (j, b_) in zip(R, R[1:]) if j == i+1 and len(a_["_L"]) == len(b_["_L"]) == 14])
        if len(D) > 20: out[("quick changes of partials 5-14, dB", b)] = np.median(abs(D[:, 4:])); C = np.corrcoef(D.T); out[("neighbours 5-14 change together", b)] = np.mean([C[k, k+1] for k in range(4, 13)])
    return f, out
if __name__ == "__main__":
    A = [a for a in sys.argv[1:] if "=" not in a]; everything = "all=1" in sys.argv
    with cf.ProcessPoolExecutor(8) as E: R = [dict(E.map(clip, sorted(glob.glob(d+"/*.wav")), chunksize=2)) for d in A]
    keys = sorted({k for r in R[0].values() for k in r}, key=lambda k: (k[0], k[1])); rows = []
    for k in keys:
        v = np.array([r[k] for r in R[0].values() if k in r])
        if len(v) < 12: continue
        lo, a, m, z, hi = np.percentile(v, [5, 16, 50, 84, 95]); sp = max((z-a)/2, 1e-3); o = [np.median([r[k] for r in q.values() if k in r] or [np.nan]) for q in R[1:]]; rows.append((k, len(v), m, lo, hi, o, [(q-m)/sp for q in o]))
    names = [d.rstrip("/").split("/")[-1] for d in A[1:]]; print("made-up:", len(R[0]), "people; ours:", names)
    rows.sort(key=lambda r: -abs(np.nanmean(r[6])) if not everything else 0)
    for k, n, m, lo, hi, o, z in rows[:None if everything else 46]: print(f"{k[0]:44} {BINS[k[1]][0]}-{BINS[k[1]][1]} Hz  n {n:3}  {m:6.1f} [{lo:6.1f}, {hi:6.1f}]   "+"  ".join(f"{q:6.1f} ({y:+.1f})" for q, y in zip(o, z)))
