"""KIND=.. python3 -I experiments/made-up/when.py <scratch of colour.py> name=<folder> ...   when within one turn of the folds each region of the voice sounds, in ms against 400 to 900 Hz (+ = later), in vowels; and how far the wave leans to one side. A filter alone makes the treble come first, as it dies away sooner."""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; TMP, SETS = (sys.argv+[""])[1], [a.split("=", 1) for a in sys.argv[2:]]; sys.argv = ["", "", ""]; import numpy as np, alike as A, beside as B; import concurrent.futures as cf; from scipy.signal import butter, sosfiltfilt, hilbert
SR = B.SR; BD = [(100, 400), (400, 900), (900, 1500), (1500, 2500), (2500, 3500), (3500, 5000), (5000, 7000), (7000, 10000)]
def one(a):
    f, t = a; T = json.load(open(t)); x = B.load(f); Y = [abs(hilbert(sosfiltfilt(butter(4, b, "band", fs=SR, output="sos"), x))) for b in BD]; out = []; f0 = lambda s: 440*2**((np.interp(s, np.arange(len(T["pitch"]))*T["step"], T["pitch"])-69)/12)
    for q in T["notes"]:
        for p, a_, b in q["phones"]:
            if p not in A.VOW or b-a_ < .07: continue
            k = np.arange(int((a_+.015)*SR), min(len(x), int((b-.015)*SR))); g = f0(k/SR); ph = 2*np.pi*np.cumsum(g)/SR; z = np.array([(y[k]*np.exp(-1j*ph)).mean()/y[k].mean() for y in Y]); d = np.angle(z*np.conj(z[1]))/2/np.pi*1000/g.mean(); d[abs(z) < .12] = np.nan; out.append([*d, 1000/g.mean()])      # the later, the more negative its phase
    return out
if __name__ == "__main__":
    N = [os.path.basename(t)[:-5] for t in sorted(glob.glob(TMP+"/v*.wav.json"))]; print(A.KIND, "kHz:", " ".join(f"{a/1000:g}-{b/1000:g}" for a, b in BD))
    with cf.ProcessPoolExecutor(9) as ex:
        for n, d in SETS: R = np.array([r for o in ex.map(one, [(f"{d}/{c}", f"{TMP}/{c}.json") for c in N]) for r in o]); print(f"  {n:8s} ms later  "+" ".join(f"{-v:5.2f}" for v in np.nanmedian(R[:, :-1], 0)), "  quartiles of 1.5-2.5 kHz", *(-np.nanquantile(R[:, 3], [.75, .25])).round(2), f"  a turn {np.median(R[:, -1]):.1f} ms")
