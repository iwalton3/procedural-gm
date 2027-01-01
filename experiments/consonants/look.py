"""python3 -I experiments/consonants/look.py <list.json> <out folder> [per picture, 4] [key]   pictures of single consonants that a person can read, several beside each other. list.json: [{ "wav", "from", "to", "at" (the moment in question, optional), "name" (printed with `key` only, otherwise the number), "marks": [[second, text], ..] (with `key` only) }]. Every one from above: the wave and its level (black: all of it, red: over 4 kHz; a line = 10 dB); wide band (5 ms) to 11 kHz; the mouth alone to 5 kHz (mouth()); narrow band (30 ms) to 5 kHz. All of it 6 dB an octave brighter over 1 kHz, 45 dB under the loudest moment. For what to look for: docs/research/consonants-read.md
mouth(): a window of three periods, smoothed over one harmonic and liftered (after CheapTrick, Morise 2015), so that neither pulses nor harmonics are left. Resonances of a voice at 300 to 500 Hz are only known every 300 to 500 Hz: read movement in it, not Hz (`python3 -I look.py check`: how far it is off)."""
import sys, os, json, numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
SR = 24000; HOP = 24; NF = 1024; FR = np.arange(NF//2+1)*SR/NF; LIFT = np.where(FR > 1000, 20*np.log10(np.maximum(FR, 1)/1000), 0)
def load(f, a, b):
    if f.endswith((".mp3", ".flac")):
        import subprocess; x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", str(max(0, a-.1)), "-t", str(b-a+.2), "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(float); s = int((a-max(0, a-.1))*SR); return np.pad(x, (max(0, -s), SR))[max(0, s):][:int((b-a)*SR)]
    sr, x = wavfile.read(f, mmap=True); i, j = int((a-.05)*sr), int((b+.05)*sr); y = np.asarray(x[max(0, i):max(0, j)], float); y = y/(32768 if x.dtype == np.int16 else 1); y = y.mean(1) if y.ndim > 1 else y; y = np.pad(y, (max(0, -i), max(0, j-i-len(y)-max(0, -i)))); g = np.gcd(sr, SR); y = resample_poly(y, SR//g, sr//g) if sr != SR else y; k = int(.05*SR); return y[k:k+int((b-a)*SR)]
def frames(x, n, hop=HOP): y = np.pad(x, (n//2, n)); return np.lib.stride_tricks.sliding_window_view(y, n)[::hop][:len(x)//hop]
def spec(x, ms, nf=NF): n = int(ms*SR/1000); w = np.hanning(n+2)[1:-1]; return np.abs(np.fft.rfft(frames(x, n)*w, nf))**2/(w**2).sum()+1e-12
def pitch(x, lo=75, hi=800):
    """Hz and how periodic (0 to 1) every ms, from the normalised autocorrelation of 25 ms under 1.5 kHz"""
    from scipy.signal import butter, sosfiltfilt; y = sosfiltfilt(butter(3, 1500, fs=SR, output="sos"), np.pad(x, 2000))[2000:-2000]; n = 1200; L = int(SR/lo); F = frames(np.r_[y, np.zeros(L)], n)[:len(x)//HOP]; S = np.fft.rfft(F, 4096); r = np.fft.irfft(np.abs(S)**2)[:, :L]; e = np.cumsum(F**2, 1); tot = e[:, -1:]; lag = np.arange(L); norm = np.sqrt((e[:, n-1-lag]+1e-12)*(tot-np.where(lag > 0, e[:, np.maximum(lag-1, 0)], 0)+1e-12)); c = r/norm; a = int(SR/hi); d = c[:, a:]; best = d.max(1); f = np.zeros(len(d))
    for k in range(len(d)): p = np.where((d[k] > .88*best[k]) & (d[k] >= np.r_[d[k][1:], 0]) & (d[k] >= np.r_[0, d[k][:-1]]))[0]; f[k] = SR/((p[0] if len(p) else int(d[k].argmax()))+a)
    best = np.where(tot[:, 0]/n < 1e-7, 0, best); m = np.array([np.median(f[max(0, k-9):k+10][best[max(0, k-9):k+10] > .6]) if (best[max(0, k-9):k+10] > .6).any() else 0 for k in range(len(f))]); return m, best
def mouth(x, f0=None):
    f, p = pitch(x); f = np.full(len(f), float(f0)) if f0 else f; out = np.zeros((len(f), NF//2+1)); y = np.pad(x, 2000); q = np.arange(NF)/SR; q = np.minimum(q, NF/SR-q)
    for k in range(len(f)):
        h = f[k] if f[k] > 0 and p[k] > .55 else 0; n = int(1.5*SR/h) if h else 60; c = 2000+k*HOP; w = np.hanning(2*n+3)[1:-1]; s = y[c-n:c+n+1]*w; P = np.abs(np.fft.rfft(s, NF))**2/(w**2).sum()+1e-12
        if h: d = max(1, h*2/3/(SR/NF)); C = np.cumsum(np.r_[0, np.pad(P, int(d)+2, "reflect")]); i = np.arange(len(P))+int(d)+2; at = lambda z: np.interp(z, np.arange(len(C)), C); P = (at(i+.5+d/2)-at(i+.5-d/2))/d; l = np.fft.irfft(np.log(P)); l *= np.sinc(h*q)*(1.18-.18*np.cos(2*np.pi*q*h)); P = np.exp(np.fft.rfft(l).real)
        else: C = np.cumsum(np.r_[0, np.pad(P, 9, "reflect")]); P = (C[17:17+len(P)]-C[:len(P)])/17   # noise: 5 ms, 400 Hz wide
        out[k] = P
    return out, f, p
dB = lambda P: 10*np.log10(P+1e-12)
def draw(items, out, key=False, narrow=True, span=45, wide=11000, low=5000):
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt; plt.rcParams.update({"font.size": 8}); n = len(items); rows = 4 if narrow else 3; fig, ax = plt.subplots(rows, n, figsize=(max(5.2, 15/max(3, n)*n*.98) if n < 3 else 15, 10 if narrow else 7.6), dpi=100, squeeze=False, gridspec_kw={"height_ratios": [1, 2.6, 2.4, 1.6][:rows], "hspace": .06, "wspace": .1})
    for c, it in enumerate(items):
        a, b = it["from"], it["to"]; pad = .06; x = load(it["wav"], a-pad, b+pad); k = int(pad*1000); cut = lambda P: P[k:k+int((b-a)*1000)]; W = cut(dB(spec(x, 5))+LIFT); E, f, p = mouth(x); E = cut(dB(E)+LIFT); N = cut(dB(spec(x, 30, 2048))); t = (np.arange(len(W)))/1000*1000; T0 = it.get("zero", a)
        full = dB(np.convolve(x**2, np.hanning(121)/60, "same")[::HOP])[k:k+len(W)]; hi = dB((spec(x, 5)[:, FR > 4000]).mean(1))[k:k+len(W)]; y = x[int(pad*SR):][:len(W)*HOP]; ext = [0, len(W), 0, SR/2]
        A = ax[0][c]; A.plot(np.arange(len(y))/HOP, y/max(1e-6, np.abs(y).max())*20-30, lw=.4, color="#7a9cc6"); A.plot(full-full.max(), color="k", lw=.9); A.plot(hi-dB(spec(x, 5).mean(1)).max(), color="r", lw=.8); A.set_ylim(-60, 3); A.set_yticks(range(-60, 1, 10)); A.grid(alpha=.35, lw=.4); A.set_xlim(0, len(W)); A.set_title(it.get("name", str(c)) if key else str(it.get("no", c)), fontsize=9, pad=3)
        for r, (P, top, L) in enumerate([(W, wide, LIFT), (E, low, LIFT), (N, low, None)][:rows-1]):
            B = ax[r+1][c]; m = np.percentile(P.max(1), 99); B.imshow(P.T, origin="lower", aspect="auto", extent=ext, cmap="gray_r", vmin=m-(span if r < 2 else 40), vmax=m, interpolation="bilinear" if r else "nearest"); B.set_ylim(0, top); B.set_yticks(range(0, top+1, 1000)); B.set_yticklabels([str(v//1000) if c == 0 else "" for v in range(0, top+1, 1000)]); B.grid(alpha=.3, lw=.4, color="#2a6fd6")
        for r in range(rows): B = ax[r][c]; B.set_xticks(range(0, len(W)+1, 50)); B.set_xticklabels([str(v) if r == rows-1 and v % 100 == 0 else "" for v in range(0, len(W)+1, 50)]); [B.axvline((m-a)*1000, color="#d62728", lw=.6, alpha=.8) for m, _ in it.get("marks", []) if key and a <= m <= b]
        if c: ax[0][c].set_yticklabels([])
        if key: [ax[1][c].text((m-a)*1000+2, wide*.96, s, color="#d62728", fontsize=8, va="top") for m, s in it.get("marks", []) if a <= m <= b]
        if it.get("at") is not None: [ax[r][c].plot([(it["at"]-a)*1000]*2, [ax[r][c].get_ylim()[0]]*2, marker="^", color="#0a7d28", ms=7, clip_on=False) for r in range(rows)]
    fig.subplots_adjust(left=.03, right=.995, top=.97, bottom=.03); fig.savefig(out); plt.close(fig)
def check():
    """Vowels with known resonances, F2 on its way from 1300 to 2000 Hz in 60 ms: where does mouth() see the top between 1000 and 2600 Hz?"""
    from scipy.signal import lfilter
    for f0 in (120, 200, 300, 400, 500):
        n = int(.4*SR); t = np.arange(n)/SR; ph = np.cumsum(np.full(n, f0)*(1+.01*np.sin(2*np.pi*5.5*t)))/SR; x = np.diff(np.floor(ph), prepend=0); F2 = np.interp(t, [.17, .23], [1300, 2000]); y = lfilter([1, -.9], 1, x)
        for f, bw in ((500, 80), (F2, 110), (2900, 160), (4000, 250)):
            f = np.broadcast_to(f, n); r = np.exp(-np.pi*bw/SR); a1, a2 = -2*r*np.cos(2*np.pi*f/SR), r*r; o = np.zeros(n+2)
            for i in range(n): o[i+2] = y[i]*(1+a1[i]+a2)-a1[i]*o[i+1]-a2*o[i]
            y = o[2:]
        E, *_ = mouth(y); B = (FR > 1000) & (FR < 2600); seen = FR[B][dB(E)[:, B].argmax(1)]; e = seen-F2[::HOP][:len(seen)]; print(f0, "Hz: off by (steady)", round(float(np.abs(e[60:160]).mean())), round(float(np.abs(e[240:350]).mean())), " under way", round(float(np.abs(e[172:228]).mean())), " half way at", 200, "seen at", int(np.argmax(seen[150:] > 1650)+150), "ms")
if __name__ == "__main__":
    if sys.argv[1] == "check": check(); sys.exit()
    import concurrent.futures as cf; L = json.load(open(sys.argv[1])); out = sys.argv[2]; per = int(sys.argv[3]) if len(sys.argv) > 3 else 4; key = "key" in sys.argv; os.makedirs(out, exist_ok=True)
    for i, x in enumerate(L): x.setdefault("no", i+1)
    with cf.ProcessPoolExecutor(8) as ex: [f.result() for f in [ex.submit(draw, L[i:i+per], f"{out}/{i//per+1:03d}.png", key, "short" not in sys.argv) for i in range(0, len(L), per)]]
    print(-(-len(L)//per), "pictures")
