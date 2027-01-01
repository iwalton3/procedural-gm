"""python3 -I experiments/consonants/pops.py name=<folder>[,<folder>] ...   the pop of a stop before R L W: how loud the first 3 ms after the opening are, in three regions, against the loudest 20 ms of the vowel, and how much of that is left 8 to 20 ms later (how far the pop stands out of its own breath), dB, the middle and the quarters of the voices"""
import sys, os, glob, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt
BANDS = [(1000, 2500), (2500, 5000), (5000, 10500)]; SOS = [butter(3, b, "bandpass", fs=SR, output="sos") for b in BANDS]; HI = butter(3, 1000, "highpass", fs=SR, output="sos")
def look(f):
    try: c = Clip(f)
    except Exception: return []
    who = os.path.basename(f)[:-4].split("-")[1] if "-" in os.path.basename(f) else f; Y = [np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in SOS]; T = np.cumsum(np.r_[0, sosfiltfilt(HI, c.x)**2]); R = []
    for i, (w, p, a, b, *_) in enumerate(c.T[:-2]):
        n, v = c.T[i+1], c.T[i+2]
        if p not in ("P", "T", "K", "B", "D", "G") or n[1] not in ("R", "L", "W") or v[1] not in VOW or w != n[0] or i and c.T[i-1][0] == w or w < 0: continue
        t = np.arange(a+.012, min(n[3], max(b+.01, a+.17)), .0005)
        if len(t) < 10: continue
        h = c.lev(T, t+.0015, .003)-c.lev(T, t-.005, .008); op = float(t[int(np.argmax(h > .75*h.max()))]); op = max(np.arange(op-.002, op+.004, .0005), key=lambda q: c.lev(T, q+.0015, .003)); ref = c.lev(c.all, np.arange(v[2], max(v[2]+.03, v[3]), .005), .02).max()
        pop = [c.lev(y, op+.0015, .003)-ref for y in (*Y, T)]; air = [c.lev(y, op+.014, .012)-ref for y in (*Y, T)]; R.append((p+n[1], who, np.r_[pop, air]))
    return R
if __name__ == "__main__":
    A = {}
    for a in sys.argv[1:]:
        n, D = a.split("=", 1); F = [f for d in D.split(",") for f in sorted(glob.glob(d+"/*.wav")) if "slow" not in f and os.path.exists(f[:-4]+".json") and os.path.exists(f[:-4]+".txt")]
        with cf.ProcessPoolExecutor(6) as EX: A[n] = [r for q in EX.map(look, F, chunksize=12) for r in q]
    print(" "*18+"pop 1-2.5  2.5-5  5-10 kHz | out of its breath: 1-2.5  2.5-5  5-10  all over 1 kHz (quarters)")
    for k in "TR TW KR KL KW PR PL DR GR GL BR BL".split():
        for n, R in A.items():
            Q = np.array([r[2] for r in R if r[0] == k])
            if len(Q) < 5: continue
            d = Q[:, :4]-Q[:, 4:]; m = np.median(Q, 0); lo, hi = np.percentile(d[:, 3], (25, 75)); print(f"{k} {n:8s}{len(Q):4d} "+" ".join(f"{x:6.0f}" for x in m[:3])+"      |            "+" ".join(f"{x:+6.1f}" for x in np.median(d, 0)[:3])+f"   {np.median(d[:, 3]):+5.1f} ({lo:+.1f} {hi:+.1f})")
