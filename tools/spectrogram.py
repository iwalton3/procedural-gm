# python3 tools/spectrogram.py <folder with wavs of radio/wav.mjs> <out.png>   songs as pictures with their sections, and for each: clicks, DC, width. Shows what tests miss, such as a bass that never gets softer.
import json, glob, sys, numpy as np, scipy.io.wavfile as w, scipy.signal as sg
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
F = sorted(glob.glob(sys.argv[1] + '/*.wav')); fig, ax = plt.subplots(len(F), 1, figsize=(20, 3.2 * len(F)))
for a, f in zip(np.atleast_1d(ax), F):
    r, x = w.read(f); x = x / 32768; m = x.mean(1); s = (x[:, 0] - x[:, 1]) / 2; j = json.load(open(f[:-3] + 'json')); d = np.abs(np.diff(x, axis=0)).max(1); e = np.sqrt(sg.fftconvolve(m ** 2, np.ones(441) / 441, 'same')[1:] + 1e-9); k = d / (e + .01); top = np.argsort(k)[-3:]
    print(f.split('/')[-1], f"{len(m)/r:.0f}s limiter {j['limiter']:.2f} dc {m.mean():.4f} side/mid {10*np.log10((s**2).mean()/(m**2).mean()):.1f} dB biggest jump {d.max():.2f} at {d.argmax()/r:.2f}s, against its surroundings {k.max():.1f} at {k.argmax()/r:.2f}s, corr {np.corrcoef(x[:,0],x[:,1])[0,1]:.2f}")
    fr, t, S = sg.spectrogram(m, r, nperseg=4096, noverlap=2048); P = 10 * np.log10(S + 1e-12); fr2 = np.geomspace(30, 16000, 200); I = np.array([np.interp(fr2, fr, P[:, i]) for i in range(P.shape[1])]).T; a.imshow(I, origin='lower', aspect='auto', extent=[0, t[-1], 0, 200], vmin=-95, vmax=-30, cmap='magma'); a.set_yticks([np.searchsorted(fr2, q) for q in [50, 100, 200, 500, 1000, 2000, 5000, 10000]], ['50', '100', '200', '500', '1k', '2k', '5k', '10k'])
    for n, b in j['sections']: a.axvline(b, color='w', lw=.8); a.text(b + .5, 188, n, color='w', fontsize=9)
    a.set_title(f"{f.split('/')[-1]}  {j['title']}  {j['bpm']}", fontsize=10, loc='left')
plt.tight_layout(); plt.savefig(sys.argv[2], dpi=60)
