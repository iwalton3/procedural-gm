"""python3 experiments/breath/joints.py [file...]   how one note follows another in whole pieces for one player: refs/solo-lines (violin and cello by Bach, bugle calls, a clarinet improvising), or any wav with a single line.
Only where the pitch changes. dip: how far the loudness falls between two notes, below the softer of them, dB. treble: the same above 2 kHz. attack: treble in the 60 ms after the joint against the 60-150 ms after that, dB.
silent for: ms spent more than 6 dB under the softer note. The last columns: how many joints dip less than 3 dB (slurred, more or less), 3 to 8, over 8 (a clear new start)."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../../tools")); from realsing import *; from scipy.signal import butter, sosfiltfilt
RANGE = dict(violin=(185, 1700), cello=(62, 520), bugle=(170, 1100), clarinet=(110, 1300), trumpet=(170, 1100), flute=(240, 2200)); FR = SR/HOP
def lev(x, W=661): w = np.hanning(W); return 10*np.log10(np.convolve(x**2, w/w.sum(), "same")[::HOP]+1e-12)
def job(p):
    p = str(p); kind = next((k for k in RANGE if k in os.path.basename(p)), "violin"); x = load(p).mean(axis=1)[:SR*150]; lo, hi = RANGE[kind]; f = f0track(x, lo, hi, 1764 if lo > 100 else 2646); L = lev(x)[:len(f)]; T = lev(sosfiltfilt(butter(4, 2000, "high", fs=SR, output="sos"), x))[:len(f)]; c = np.where(f > 0, 12*np.log2(np.maximum(f, 1)/440), np.nan); N = []; i = 0
    while i < len(c):
        if np.isnan(c[i]): i += 1; continue
        j = i; m = c[i]
        while j < len(c) and not np.isnan(c[j]) and abs(c[j]-m) < .6: m += (c[j]-m)*.1; j += 1
        if j-i > .06*FR: N.append((i, j, float(np.median(c[i+2:j-1]))))
        i = max(j, i+1)
    out = []
    for (a, b, u), (a2, b2, v) in zip(N, N[1:]):
        if a2-b > .12*FR or not .7 < abs(u-v) < 13: continue
        lv = min(np.median(L[max(a, b-int(.12*FR)):b]), np.median(L[a2:min(b2, a2+int(.12*FR))])); tv = min(np.median(T[max(a, b-int(.12*FR)):b]), np.median(T[a2:min(b2, a2+int(.12*FR))])); s = slice(max(0, b-10), a2+10); k = b-10+int(np.argmin(L[s])); at = T[a2:a2+12]; af = T[a2+12:a2+30]
        out.append((lv-L[s].min(), tv-T[s].min(), float(np.median(at)-np.median(af)), float((L[max(0, b-20):a2+20] < lv-6).sum()/FR*1000), (b-a)/FR, abs(u-v)))
    return os.path.basename(p), np.array(out)
if __name__ == "__main__":
    J = sys.argv[1:] or sorted((ROOT/"refs/solo-lines").glob("*.ogg")); print(f"{'':32s} joints  dip (quarter, half, three quarters)   treble   attack  silent for |  <3  3-8   >8 dB | notes last, s")
    with cf.ProcessPoolExecutor(4) as ex:
        for n, o in ex.map(job, J):
            if len(o) < 4: print(f"{n:32s} {len(o)}"); continue
            q = lambda i, p=50: np.percentile(o[:, i], p); d = o[:, 0]; print(f"{n[:32]:32s} {len(o):5d}  {q(0, 25):6.1f} {q(0):6.1f} {q(0, 75):6.1f}             {q(1, 25):5.1f} {q(1):5.1f} {q(1, 75):5.1f}  {q(2):5.1f} {q(3):6.0f}      | {100*(d < 3).mean():3.0f}% {100*((d >= 3) & (d < 8)).mean():3.0f}% {100*(d >= 8).mean():3.0f}%   | {q(4):.2f}")
