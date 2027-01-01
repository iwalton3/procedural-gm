# python3 tools/ear/noises.py [files or folders]   crackle, hiss and rain in numbers: spectrum, single impacts (how many, how strong, how long, how high), how even the whole is.
# Impacts are peaks of a half-millisecond envelope over what lies around them. rate +6 .. +24: impacts a second that stand so many dB over the bed (the median of the envelope). mid: Hz below which half of the energy of an
# impact lies, from 150 Hz up. t10: ms until it has fallen by 10 dB. again: how much the envelope is like itself 1.8 s later (a record turns once in that time), against other distances.
import sys, pathlib, subprocess, numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 44100; BANDS = [(31, 62), (62, 125), (125, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 16000)]
def load(f, secs=60, skip=0): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(skip), '-t', str(secs), '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
def measure(x):
    x = x - x.mean(); out = {}; n = 8192; win = np.hanning(n); P = np.mean([np.abs(np.fft.rfft(x[i:i + n] * win)) ** 2 for i in range(0, len(x) - n, n // 2)], 0); f = np.fft.rfftfreq(n, 1 / SR); hi = P[f > 150].sum()
    out['bands'] = [10 * np.log10(P[(f >= a) & (f < b)].sum() / hi + 1e-12) for a, b in BANDS]; c = np.cumsum(P * (f > 150)); out['mid'] = f[np.searchsorted(c, c[-1] / 2)]
    y = sosfiltfilt(butter(4, 300, 'hp', fs=SR, output='sos'), x); h = 11; e = np.sqrt(np.convolve(y ** 2, np.ones(2 * h + 1) / (2 * h + 1), 'same'))
    w = int(.25 * SR); bed = np.array([np.median(e[max(0, i - w):i + w:16]) for i in range(0, len(e), w // 4)]); bed = np.interp(np.arange(len(e)), np.arange(0, len(e), w // 4), bed) + 1e-9; d = 20 * np.log10(e / bed + 1e-9)
    gap = int(.004 * SR); peaks = []; order = np.flatnonzero((d[1:-1] > 6) & (d[1:-1] >= d[:-2]) & (d[1:-1] > d[2:])) + 1; last = -gap
    for i in order:
        if i - last < gap: 
            if peaks and d[i] > d[peaks[-1]]: peaks[-1] = i; last = i
            continue
        peaks.append(i); last = i
    peaks = np.array(peaks, int); D = d[peaks] if len(peaks) else np.array([]); T = len(x) / SR; out['rate'] = {k: float((D > k).sum() / T) for k in (6, 12, 18, 24, 30)}; out['bed'] = 20 * np.log10(np.median(bed) / np.sqrt(np.mean(y ** 2)))
    mids, falls, wide = [], [], []
    for i in peaks[D > 14]:
        a, z = i - 60, i + 450
        if a < 0 or z + 900 > len(y): continue
        s = np.abs(np.fft.rfft(y[a:z] * np.hanning(z - a), 4096)) ** 2; ff = np.fft.rfftfreq(4096, 1 / SR); q = np.cumsum(s); mids.append(ff[np.searchsorted(q, q[-1] / 2)]); wide.append(np.log2(ff[np.searchsorted(q, q[-1] * .84)] / ff[max(1, np.searchsorted(q, q[-1] * .16))]))
        t = e[i:i + 1300]; under = np.flatnonzero(t < e[i] * 10 ** -.5); falls.append((under[0] if len(under) else 1300) / SR * 1000)
    pc = lambda L: [float(v) for v in np.percentile(L, [10, 50, 90])] if len(L) > 5 else None
    out['hz'], out['t10'], out['wide'], out['n'] = pc(mids), pc(falls), pc(wide), len(mids)
    b = int(.1 * SR); L = np.array([10 * np.log10(np.mean(y[i:i + b] ** 2) + 1e-14) for i in range(0, len(y) - b, b)]); out['uneven'] = float(L.std()); m = len(y) // 441; E = np.log10(np.array([y[i * 441:(i + 1) * 441] @ y[i * 441:(i + 1) * 441] for i in range(m)]) + 1e-14); E -= E.mean()
    ac = lambda k: float((E[:-k] * E[k:]).mean() / (E ** 2).mean()); out['again'] = max(ac(k) for k in range(178, 183)) - np.mean([ac(k) for k in (140, 150, 160, 200, 210, 220)]) if m > 500 else 0; out['crest'] = 20 * np.log10(np.abs(y).max() / np.sqrt(np.mean(y ** 2))); return out
def show(name, o):
    p = lambda L, k=0: '/'.join(f'{v:.{k}f}' for v in L) if L else '-'
    print(f"{name[:26]:26} bands {' '.join(f'{b:5.0f}' for b in o['bands'])} | mid {o['mid']:5.0f} | rate {' '.join(f'{v:6.1f}' for v in o['rate'].values())} | bed {o['bed']:5.1f} | Hz {p(o['hz']):>16} | wide {p(o['wide'], 1):>11} | t10 {p(o['t10'], 1):>12} ms | uneven {o['uneven']:4.1f} | again {o['again']:5.2f} | crest {o['crest']:4.1f} | {o['n']}")
if __name__ == '__main__':
    files = [f for a in sys.argv[1:] or ['refs/noises'] for f in (sorted(pathlib.Path(a).iterdir()) if pathlib.Path(a).is_dir() else [pathlib.Path(a)]) if f.suffix in ('.wav', '.flac', '.ogg', '.oga', '.mp3')]
    print(' ' * 32 + ' '.join(f'{b:>5}' for _, b in BANDS))
    for f in files: show(f.stem, measure(load(f, 60, 5 if f.stat().st_size > 1.5e6 else 0)))
