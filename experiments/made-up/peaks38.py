"""KIND=high|warm|man python3 -I experiments/made-up/peaks38.py <folder with <clip>.wav.json> <folder of the made-up people> <folder of the same clips of ours>   how many resonances one sees in a vowel from 3 to 8 kHz, how far apart they lie and how deep the valleys between them are, people and ours: a mean of short spectra (two turns, so that no single harmonic shows) over the middle of every vowel; a peak stands out of both sides by 3 dB. A throat has four to five there (docs/research/anatomy.md). For the pool only."""
import sys; ARGS = sys.argv[1:]; sys.argv = ["", "x", "y", "z"]
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from airs import *
from scipy.signal import find_peaks
def look38(x, spans, f0):
    W = int(2*SR/f0); f = np.fft.rfftfreq(2048, 1/SR); m = (f > 300) & (f < 11000); out = []
    for a, b in spans:
        P = np.array([abs(np.fft.rfft(x[i:i+W]*np.hanning(W), 2048))**2 for i in range(a, b-W, 48)])
        if len(P) < 5: continue
        L = 10*np.log10(P.mean(0)+1e-14); k = np.exp(-((np.arange(-12, 13)*f[1]/90)**2)); L = np.convolve(L, k/k.sum(), "same"); pk, pr = find_peaks(L, prominence=3); pk = [p for p in pk if 3000 <= f[p] <= 8000]; z = L[(f >= 3000) & (f <= 8000)]; n = int(500/f[1]); con = np.median([z[max(0, i-n):i+n].max()-z[max(0, i-n):i+n].min() for i in range(0, len(z), 4)]); out.append((len(pk), con, [f[p] for p in pk]))
    return out
def one38(n):
    T = json.load(open(f"{ARGS[0]}/{n}.json")); S_ = [(q.replace("AX", "AH"), a, b) for m in T["notes"] for q, a, b in m["phones"]]; L = int((max(b for *_, b in S_)+.1)*SR); sp = [(int((a+.25*(b-a))*SR), int((b-.25*(b-a))*SR)) for q, a, b in S_ if q in A.VOW and b-a > .07]; out = []
    for D in ARGS[1:]:
        x = B.load(f"{D}/{n}"); x = np.pad(x, (0, max(0, L-len(x))))[:L]; hz = A.follow(x, *A.RANGE[A.KIND]); out.append(look38(x, sp, float(np.median(hz[hz > 0]))))
    return out
if __name__ == "__main__":
    F = sorted(n for n in os.listdir(ARGS[2]) if n.endswith(".wav") and os.path.exists(f"{ARGS[1]}/{n}"))[:int(os.environ.get("MANY", 24))]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: R = list(ex.map(one38, F))
    for j, n in ((0, "people"), (1, "ours")): X = [v for r in R for v in r[j]]; c = [v[0] for v in X]; h = np.histogram(np.concatenate([v[2] for v in X]), np.arange(3000, 8001, 500))[0]/len(X); print(f"{A.KIND:5s}{n:7s}{len(X):4d} vowels: {np.mean(c):.1f} peaks from 3 to 8 kHz, highest less lowest within 1 kHz {np.median([v[1] for v in X]):.1f} dB | peaks in every 500 Hz from 3 kHz:", " ".join(f"{v:.2f}" for v in h))
