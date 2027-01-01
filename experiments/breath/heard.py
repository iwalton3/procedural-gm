"""python3 experiments/breath/heard.py   can the marks be heard in the finished music? For everything mix.mjs wrote: today, with marks, and as today but another take, which nobody would call different.
At every place where the marks start a note anew that used to be slurred: how sharply the whole music, band and room included, starts there. dip: how far the loudness of the soloist's treble bands falls just before, start: how far
the bands of hearing rise from 15 ms before to 30 ms after, dB, averages over 24 bands. sure: the change against how much two takes differ, 1 or more is a clear one. (Counting moments that differ said nothing: two takes differ all the time.)
python3 experiments/breath/heard.py <today.wav> <marks.wav> <picture.png>   the two as spectrograms, their difference, and clicks: the sharpest corner of the waveform against its surroundings."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../../tools")); from common import *; from scipy.signal import stft, fftconvolve
E = [0, 100, 200, 300, 400, 510, 630, 770, 920, 1080, 1270, 1480, 1720, 2000, 2320, 2700, 3150, 3700, 4400, 5300, 6400, 7700, 9500, 12000, 15500]
def bands(x): f, t, S = stft(x, SR, nperseg=2048, noverlap=2048-441); P = np.abs(S)**2; return 10*np.log10(np.array([P[(f >= a) & (f < b)].sum(axis=0) for a, b in zip(E, E[1:])])+1e-12)
def clicks(x): d = np.abs(np.diff(x, 2)); e = np.sqrt(np.maximum(0, fftconvolve(d**2, np.ones(441)/441, "same")))+1e-4; k = d/e; i = int(np.argmax(k)); return k[i], i/SR
def compare(p, q):
    a, b = [load(x).mean(axis=1) for x in (p, q)]; n = min(len(a), len(b)); a, b = a[:n], b[:n]; A, B = bands(a), bands(b); top = np.maximum(A, B); use = top > top.max(axis=0)-30; use &= top > top.max()-60; D = np.abs(A-B)*use; many = (D > 3).sum(axis=0) >= 4; return a, b, D, many
def starts(x, T):
    f, t, S = stft(x, SR, nperseg=1024, noverlap=1024-220); P = np.abs(S)**2; L = 10*np.log10(np.array([P[(f >= a) & (f < b)].sum(axis=0) for a, b in zip(E, E[1:])])+1e-12); L = np.maximum(L, L.max()-55); at = lambda q: int(round(q*SR/220)); rise, dip = [], []
    for q in T: c = at(q); k = L[:, max(0, c-6):c+10]; before, after = L[:, c-14:c-6].mean(axis=1), L[:, c+4:c+14].mean(axis=1); low = k.min(axis=1); rise.append(np.maximum(0, k[:, 5:].max(axis=1)-low).mean()); dip.append(np.maximum(0, np.minimum(before, after)-low)[8:20].mean())
    return np.array(rise), np.array(dip)
if len(sys.argv) < 3:
    import json; print(" "*22+"places   start: today marks take   sure |  dip: today marks take   sure")
    for f in sorted((ROOT/"out/breath-mix").glob("*_today.wav")):
        g = str(f).replace("_today", "_%s"); T = json.load(open(str(f).replace("_today.wav", ".json"))); 
        if not T: continue
        R = [starts(load(p).mean(axis=1), T) for p in (f, g % "marks", g % "take")]; s = lambda i: ((R[1][i]-R[0][i]).mean()/max(.05, (R[2][i]-R[0][i]).std())); m = lambda i: " ".join(f"{r[i].mean():5.1f}" for r in R); print(f"{f.stem[:-6]:22s}{len(T):5d}          {m(0)}  {s(0):5.1f} |      {m(1)}  {s(1):5.1f}")
    sys.exit()
a, b, D, many = compare(*sys.argv[1:3]); n = len(a); print(f"{os.path.basename(sys.argv[1])} and {os.path.basename(sys.argv[2])}: clear {100*many.mean():.0f}% of the time; corners {clicks(a)[0]:.1f} at {clicks(a)[1]:.2f} s and {clicks(b)[0]:.1f} at {clicks(b)[1]:.2f} s")
if len(sys.argv) > 3:
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt; F, ax = plt.subplots(3, 1, figsize=(20, 13))
    for q, x, t in ((ax[0], a, "today"), (ax[1], b, "marks")): f, tt, S = stft(x, SR, nperseg=1536, noverlap=1536-220); P = 20*np.log10(np.abs(S)+1e-7); fr = np.geomspace(100, 14000, 260); q.imshow(np.array([np.interp(fr, f, P[:, i]) for i in range(P.shape[1])]).T, origin="lower", aspect="auto", extent=[0, tt[-1], 0, 260], vmin=-95, vmax=-30, cmap="magma"); q.set_yticks([np.searchsorted(fr, v) for v in (200, 500, 1000, 2000, 5000, 10000)], ["200", "500", "1k", "2k", "5k", "10k"]); q.set_title(t, loc="left")
    ax[2].imshow(D, origin="lower", aspect="auto", extent=[0, n/SR, 0, 24], vmin=0, vmax=12, cmap="viridis"); ax[2].set_title("difference, dB, where it is not hidden", loc="left"); plt.tight_layout(); plt.savefig(sys.argv[3], dpi=55)
