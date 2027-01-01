# python3 experiments/phonk/voice.py <wav> <png>   spectrogram, pitch (autocorrelation) and loudness of half-second pieces, and how alike the pieces are
import sys, numpy as np, scipy.io.wavfile as w, scipy.signal as sg
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
r, x = w.read(sys.argv[1]); x = x / 32768; P = x.reshape(-1, r // 2); fig, ax = plt.subplots(2, 1, figsize=(18, 8), gridspec_kw={'height_ratios': [3, 1]}); f, t, S = sg.spectrogram(x, r, nperseg=1024, noverlap=896); ax[0].imshow(10 * np.log10(S[:200] + 1e-12), origin='lower', aspect='auto', extent=[0, len(x) / r, 0, f[200]], vmin=-90, vmax=-35, cmap='magma')
T, F0 = [], []
for a in range(0, len(x) - 2048, 441):
    y = x[a:a+2048] * np.hanning(2048)
    if (y ** 2).mean() < 1e-6: continue
    c = np.fft.irfft(np.abs(np.fft.rfft(y, 8192)) ** 2); lo, hi = r // 400, r // 50; k = lo + c[lo:hi].argmax()
    if c[k] > .4 * c[0]: T.append(a / r + .02); F0.append(r / k)
ax[1].semilogy(T, F0, '.'); ax[1].set_xlim(0, len(x) / r); ax[1].set_yticks([60, 80, 100, 150, 200, 300], [60, 80, 100, 150, 200, 300]); ax[1].grid(); plt.tight_layout(); plt.savefig(sys.argv[2], dpi=60)
M = [np.log(sg.spectrogram(p, r, nperseg=1024, noverlap=768)[2][8:150] + 1e-9).ravel() for p in P]; print('how alike (1 = the same):'); print(np.round(np.corrcoef(M), 2))
