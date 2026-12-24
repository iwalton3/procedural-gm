"""python3 tools/pic.py out.png title=file ...: spectrograms side by side, 0-10 kHz, first 3 s, plus a close look at 2-4 kHz"""
import sys; from common import *; import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
A = [a.split("=", 1) for a in sys.argv[2:]]; fig, ax = plt.subplots(2, len(A), figsize=(5.2*len(A), 9), squeeze=False)
for i, (t, p) in enumerate(A):
    x = load(p); x = x[onset(x):][:3*SR].mean(axis=1)
    for j, (W, lo, hi) in enumerate(((2048, 0, 10000), (3072, 2000, 4500))):
        f, tt, S = stft(x, SR, window="hann", nperseg=W, noverlap=W-220, nfft=8192); D = 20*np.log10(np.abs(S)+1e-9); D -= D.max(); m = (f >= lo) & (f <= hi); top = D[m].max(); ax[j][i].pcolormesh(tt, f[m]/1000, D[m], vmin=(-75 if j == 0 else top-50), vmax=(0 if j == 0 else top), cmap="magma", rasterized=True, shading="auto"); ax[j][i].set_title(t); ax[j][i].set_ylabel("kHz")
plt.tight_layout(); plt.savefig(sys.argv[1], dpi=62)
