"""KIND=high|warm|man python3 -I experiments/made-up/turns.py <folder that mouths.py ours= left> name=<folder of clips with the same names> ...   what a voice does from one turn of the folds to the next, in vowels, in six regions: alike (how alike a turn is to the one before, 1 = a machine), pulse (how deeply the sound of the region pulses once a turn: a clean buzz is near 1.2), rough (how much its strength jumps from turn to turn, dB), jag (how much of that comes at single moments: the hardest 5% against the middle). For "buzzy", "scratchy", "raspy"."""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; OURS, SETS = sys.argv[1], [a.split("=", 1) for a in sys.argv[2:]]; sys.argv = ["", "", ""]
import numpy as np, alike as A, beside as B; import concurrent.futures as cf; from scipy.signal import butter, sosfiltfilt, hilbert
SR = B.SR; BANDS = [(300, 900), (900, 2000), (2000, 3500), (3500, 5000), (5000, 7000), (7000, 10000)]
def one(a):
    f, t = a; T = json.load(open(t)); x = B.load(f); out = []; f0 = lambda s: 440*2**((np.interp(s, np.arange(len(T["pitch"]))*T["step"], T["pitch"])-69)/12); Y = [sosfiltfilt(butter(4, b, "band", fs=SR, output="sos"), x) for b in BANDS]; E = [abs(hilbert(y)) for y in Y]
    for w, p, i, j in T.get("path") or [(0, p, x/A.STEP, y/A.STEP) for q in T["notes"] for p, x, y in q["phones"]]:
        if p not in A.VOW or (j-i)*A.STEP < .08: continue
        s, z = (i*A.STEP+.02), (j*A.STEP-.02); marks = [s]
        while marks[-1] < z: marks.append(marks[-1]+1/f0(marks[-1]))
        m = (np.array(marks)*SR).astype(int); m = m[m < len(x)-600]
        if len(m) < 6: continue
        row = []
        for y, e in zip(Y, E):
            c, l = [], []
            for a_, b_ in zip(m, m[1:]):
                n = b_-a_; u = y[a_:a_+n]; best = max(float(u@y[a_+n+d:a_+2*n+d]/np.sqrt((u@u)*(y[a_+n+d:a_+2*n+d]@y[a_+n+d:a_+2*n+d])+1e-20)) for d in range(-3, 4)); c.append(best); l.append(10*np.log10((u@u)/n+1e-12))
            g = e[m[0]:m[-1]]; ph = 2*np.pi*np.cumsum(f0(np.arange(m[0], m[-1])/SR))/SR; d = abs(np.diff(l)); row.append([np.median(c), 2*abs((g*np.exp(-1j*ph)).mean())/g.mean(), np.median(d), np.percentile(d, 95)-np.median(d)])
        out.append(row)
    return out
if __name__ == "__main__":
    N = [os.path.basename(t)[:-5] for t in sorted(glob.glob(OURS+"/*.wav.json"))]; print(A.KIND, "regions, kHz:", " ".join(f"{a/1000:g}-{b/1000:g}" for a, b in BANDS))
    with cf.ProcessPoolExecutor(9) as ex:
        for k, d in SETS:
            J = [(f"{d}/{n}", f"{OURS}/{n}.json") for n in N if os.path.exists(f"{d}/{n}")]; R = np.array([r for q in ex.map(one, J) for r in q]); M = np.nanmedian(R, 0); print(f"  {k:12s} {len(J)} clips  "+"   ".join(f"{q} "+" ".join(f"{v:5.2f}" for v in M[:, i]) for i, q in enumerate(("alike", "pulse", "rough", "jag"))))
