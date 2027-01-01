"""python3 -I experiments/consonants/runs.py <folder of twincheck.py> <clips: trolley-a,..> <word>[:n] <T> <R> [name=<folder>:<id>:<word> ...]   a stop that runs into R L W: from the moment it is let go, every 12 ms the middle of the hiss (kHz, over 1.2 kHz, where half of its power lies), its level over 1.2 kHz (dB against the vowel), and how much of a voice there is (80 to 900 Hz, dB); then when the voice is back (ms). F3 while the voice begins: Hz at 5, 25, 50, 80, 120 ms after that. One line per person."""
import sys, os, glob, warnings, numpy as np; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, SR, butter, sosfiltfilt
UP = butter(4, (1000, 11000), "bandpass", fs=SR, output="sos"); LOW = butter(4, (80, 900), "bandpass", fs=SR, output="sos")
def run(f, w, a, b):
    c = Clip(f); i = c.find(w, a); ref = c.ref(i); U = np.cumsum(np.r_[0, sosfiltfilt(UP, c.x)**2]); V = np.cumsum(np.r_[0, sosfiltfilt(LOW, c.x)**2]); t = np.arange(c.T[i][2]+.01, c.T[i][3]+.06, .001); u = c.lev(U, t, .004)-ref; g = np.array([u[k+2:k+8].max()-u[max(0, k-7):k-1].mean() if k > 7 and k+8 < len(u) else 0 for k in range(len(u))]); tb = t[int(np.argmax(g))]; at = np.arange(tb+.006, tb+.13, .012); f_ = np.fft.rfftfreq(2048, 1/SR); m = f_ > 1200; mid = []
    for x in at: z = c.x[int((x-.006)*SR):int((x+.006)*SR)]; p = np.abs(np.fft.rfft(z*np.hanning(len(z)), 2048))**2*m; k = np.cumsum(p); mid.append(f_[int(np.searchsorted(k, k[-1]/2))]/1000)
    v = c.lev(V, np.arange(tb, tb+.25, .001), .010)-ref; back = next((k for k in range(len(v)) if v[k] > -10), 250); F = [next(iter((c.formants(tb+back/1000+x)+[np.nan]*3)[2:3])) for x in (.005, .025, .05, .08, .12)]; return mid, c.lev(U, at, .012)-ref, c.lev(V, at, .012)-ref, back, F
A = sys.argv[1:]; w, a, b = A[2:5]; R = []; fmt = lambda n, r: print(f"{n:18.18s} kHz "+" ".join(f"{x:4.1f}" for x in r[0])+"  dB "+" ".join(f"{x:4.0f}" for x in r[1])+f"  voice after {r[3]:3.0f}  F3 "+" ".join(f"{x:5.0f}" for x in r[4]))
for n in A[1].split(","):
    for f in sorted(glob.glob(f"{A[0]}/{n[:-2]}-*-{n[-1]}.wav")):
        try: r = run(f, w, a, b); R.append((os.path.basename(f), r))
        except Exception as e: print(f, e)
for kind in ("man", "warm", "high"):
    L = [r for n, r in R if f"-{kind}" in n]; [fmt(n, r) for n, r in R if f"-{kind}" in n and os.environ.get("EACH")]; fmt(f"{kind} ({len(L)})", [np.nanmedian([r[j] for r in L], 0) for j in range(5)])
for x in A[5:]: n, r = x.split("=", 1); d, q, w_ = r.split(":", 2); fmt("> "+n, run(f"{d}/{q}.wav", w_, a, b))
