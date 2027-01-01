"""python3 tools/voicecheck.py <low|high>: are the vowels, pitches and consonants where the score says? Plus a labelled spectrogram."""
import sys, json; from common import *; import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
v = sys.argv[1]; x = load(ROOT/f"out/voice_{v}.wav").mean(axis=1); J = json.load(open(ROOT/f"out/voice_{v}.json"))["segs"]; size = {"low": 1, "high": 1.17, "pop": 1.2, "natural": 1.2, "idol": 1.42}[v]
def env(seg, f0):   # smooth spectral envelope: peak level at each harmonic
    n = 1 << 15; s = np.abs(np.fft.rfft(seg*np.hanning(len(seg)), n)); k = np.arange(1, int(4500/f0)); c = (k*f0*n/SR); w = max(2, int(.35*f0*n/SR)); return k*f0, np.array([20*np.log10(s[int(a)-w:int(a)+w+1].max()+1e-9) for a in c])
err = []; lv = []; print("syllable  cents  level | wanted F1 F2 -> strongest harmonics near them")
for g in J:
    if not g["v"]: continue
    a, b = g["t0"], g["t1"]; m = a+min(.55*(b-a), .5); w = min(.16, (b-a)*.5); seg = x[int((m-w/2)*SR):int((m+w/2)*SR)]; f = 440*2**((g["key"]-69)/12)
    p = f0_near(np.tile(seg, 1), f*2, 90)/2; c = 1200*np.log2(p/f); r = 20*np.log10(np.sqrt((seg**2).mean())+1e-9); lv.append(r); err.append(c)
    h, e = env(seg, f); F1, F2 = g["F"][0]*size, g["F"][1]*size; i2 = (h > max(F2-450, F1+f*.6)) & (h < F2+450); print(f"{g['text']:9s}{c:+5.0f} {r:6.1f} | {F1:4.0f} {F2:5.0f} -> {h[h < F1+350][np.argmax(e[h < F1+350])]:5.0f} {h[i2][np.argmax(e[i2])] if i2.any() else 0:5.0f}")
print(f"pitch: mean {np.mean(err):+.0f} cents, worst {max(err, key=abs):+.0f}; vowel levels spread {np.std(lv):.1f} dB ({min(lv):.0f}..{max(lv):.0f})")
def rows(ax, t0, t1):
    s = x[int(t0*SR):int(t1*SR)]; ax.specgram(s, NFFT=700, noverlap=560, Fs=SR, pad_to=2048, cmap="magma", vmin=-125, vmax=-45, xextent=(t0, t1)); ax.set_ylim(0, 9000)
    for g in J:
        if g["v"] and t0 <= g["t0"] < t1: ax.axvline(g["t0"], color="w", lw=.5); ax.text(g["t0"]+.02, 8300, g["text"], color="w", fontsize=9)
A = min(g["t0"] for g in J)-.2; fig, ax = plt.subplots(4, 1, figsize=(17, 14)); T = [A, A+6, A+13, A+21, A+28.5]
for q in range(4): rows(ax[q], T[q], T[q+1] if q < 3 else T[3]+9)
fig.tight_layout(); fig.savefig(ROOT/f"out/voice_{v}.png", dpi=62)
