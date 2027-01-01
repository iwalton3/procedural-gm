"""python3 -I experiments/consonants/moved-harm.py <people, comma> name=<folder of sing.mjs> ...   does the moved mouth (listening/moved.mjs) do harm? held: vowels over .4 s, without their first and last 70 ms: how much the level wanders between 3 and 12 times a second, dB rms, after a slow bend is taken off: all of it, and in three regions, middle and nine tenths; the same of people. thirds: mean level of all vowels and M N L R W Y in thirds of an octave against the first folder, dB. peaks, clicks: the loudest sample, and jumps in the treble over 9 kHz that stand 20 dB over what is around them, a minute"""
import sys, os, json, glob, warnings, numpy as np, soundfile as sf; warnings.filterwarnings("ignore"); from scipy.signal import butter, sosfiltfilt, resample_poly; VOW = set("AA AE AH AO AY EH ER EY IH IY OW UH UW AW".split()); SON = VOW | set("M N NG L R W Y".split()); REG = ((80, 10000), (200, 900), (900, 2500), (2500, 5000))
def load(f): x, sr = sf.read(f); x = x if x.ndim == 1 else x[:, 0]; return (resample_poly(x, 80, 147), 24000) if sr == 44100 else (x, sr)
def merged(L):
    o = []
    for w, s, a, b, *_ in L:
        if o and o[-1][1] == s and a-o[-1][3] < .005: o[-1][3] = b
        else: o.append([w, s, a, b])
    return o
def wander(x, sr, L):
    R = []; T = np.arange(len(x)); H = sr//100
    F = [sosfiltfilt(butter(3, r, "bandpass", fs=sr, output="sos"), x) for r in REG]; E = [10*np.log10(np.convolve(f**2, np.hanning(int(.03*sr))/np.hanning(int(.03*sr)).sum(), "same")[::H]+1e-10) for f in F]
    for w, s, a, b in L:
        if s not in VOW or b-a < .4: continue
        i, j = int((a+.07)*100), int((b-.07)*100); r = []
        for e in E:
            y = e[i:j]
            if len(y) < 20: r = None; break
            t = np.linspace(-1, 1, len(y)); y = y-np.polyval(np.polyfit(t, y, 2), t); S = np.fft.rfft(y*np.hanning(len(y))); f = np.fft.rfftfreq(len(y), .01); k = (f >= 3) & (f <= 12); r.append(np.sqrt(2*(abs(S[k])**2).sum()/(np.hanning(len(y))**2).sum()/len(y)))
        if r: R.append(r)
    return R
def say(n, R): R = np.array(R); print(f"{n:10s} {len(R):4d} held vowels: "+", ".join(f"{a} {np.median(R[:, i]):.1f} ({np.percentile(R[:, i], 90):.1f})" for i, a in enumerate(("all", ".2-.9 kHz", ".9-2.5", "2.5-5"))))
P = []
for d in sys.argv[1].split(","):
    for f in glob.glob(d+"/*slow*.wav"): x, sr = load(f); P += wander(x, sr, merged(json.load(open(f[:-4]+".json"))))
say("people", P); third = [100*2**(i/3) for i in range(21)]; ref = None
for a in sys.argv[2:]:
    n, d = a.split("=", 1); R = []; S = np.zeros(len(third)); m = 0; pk = []; cl = 0; mins = 0
    for f in sorted(glob.glob(d+"/*.wav")):
        x, sr = load(f); L = merged(json.load(open(f[:-4]+".json"))); R += wander(x, sr, L); pk.append(20*np.log10(abs(x).max())); mins += len(x)/sr/60; h = sosfiltfilt(butter(4, 9000, "highpass", fs=sr, output="sos"), x); e = 10*np.log10(np.convolve(h**2, np.ones(24)/24, "same")[::12]+1e-12); w = np.array([np.median(e[max(0, i-20):i+21]) for i in range(0, len(e), 4)]); cl += int(((e[::4][:len(w)]-w > 20) & (e[::4][:len(w)] > e.max()-30)).sum())
        X = np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(np.pad(x, 512), 1024)[::512]*np.hanning(1024), axis=1))**2; t = (np.arange(len(X))*512)/sr; v = np.zeros(len(X), bool)
        for w_, s, a_, b_ in L: v[(t >= a_) & (t < b_)] |= s in SON
        fr = np.fft.rfftfreq(1024, 1/sr); S += [X[v][:, (fr >= c/2**(1/6)-12) & (fr < c*2**(1/6)+12)].sum() for c in third]; m += v.sum()
    D = 10*np.log10(S/m); ref = D if ref is None else ref; say(n, R); print(f"           thirds against the first, dB: "+" ".join(f"{int(c)}:{x:+.1f}" for c, x in zip(third, D-ref))); print(f"           peak {np.median(pk):.1f} dB (loudest {max(pk):.1f}), clicks {cl/mins:.1f} a minute")
