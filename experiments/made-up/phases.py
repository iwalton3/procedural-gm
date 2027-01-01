"""KIND=warm python3 -I experiments/made-up/phases.py <out folder> <clip of voices.py> ...   are the phases of our partials to blame for a raspy voice, apart from how loud each partial is? Turn by turn a made-up person's sound is taken apart into partials up to 9 kHz and the rest (breath, hiss, jumps), and put together again with the person's own pitch, times and loudness of every partial, but with other phases:
own: untouched. turned: the pattern of our phases (tube of the shape, swing, smear, late(), as in src/pulse-voice.js), and on top of it the person's own flutter. tube: our phases alone, nothing flutters, the same rest. stir: tube with the drift of stirred(). chest: tube through the chest of the warm singers. flat: every partial at its top at the same moment, the hardest click there is. bare: own without the rest. norest: tube without the rest, stacked partials and nothing else. engine: ENGINE=<folder with the same clips as our engine says them, wav>: loudness of the person, phases as they are found in our engine's own sound, drift, chest and all; enginebare: the same without the rest; itself: that sound of the engine, nothing exchanged. ours: tube with our breath (aired(), half) instead of the rest where that is soft.
Then for every rung, at two pitches: between (as rasp.py), alike (how alike a turn is to the last one), pulse (how deeply a region as wide as one filter of the ear pulses once a turn; 0 = phases make no difference there, about 1 a buzz), rough (how much the same region flutters 30 to 150 times a second, share of its strength), crest (top of a turn against its mean), and when (ms by which a region sounds later than 400 to 900 Hz)."""
import sys, os, json, subprocess; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; TO, CLIPS = sys.argv[1], sys.argv[2:]; sys.argv = ["", "x"]
import numpy as np, alike as A, beside as B, rasp; from scipy.io import wavfile; from scipy.signal import butter, sosfiltfilt, hilbert, fftconvolve, resample_poly; import concurrent.futures as cf
SR = B.SR; N, HALF, M, L = 1024, 512, 256, 4; F = np.maximum(20, np.arange(HALF+1)*SR/N); RUNGS = ["own", "turned", "tube", "stir", "chest", "flat", "bare", "norest", "ours"]+(["engine", "enginebare", "itself"] if os.environ.get("ENGINE") else []); PITCH = [(180, 240), (250, 330)]
OURS = """import { late, aired } from '%s/src/mouths.js'; import { body, resound } from '%s/src/dsp.js'; const kind = process.argv[1], by = process.argv[2] / 1024, F = Array.from({ length: 513 }, (_, k) => Math.max(20, k * by)), chest = [[2500, .022, .37], [6000, .019, .85], [16000, .016, 1]], x = new Float32Array(9600); x[0] = 1; resound(body(217, chest, 1200, 1), [x]);
const spots = [[1200, 0], ...chest.map(([to, , m], i) => [Math.sqrt((i ? chest[i - 1][0] : 1200) * Math.min(to, 24000)), m])], thin = F.map(f => { let i = 1; while (i < spots.length - 1 && spots[i][0] < f) i++; const [a, p] = spots[i - 1], [b, q] = spots[i], u = Math.max(0, Math.min(1, Math.log(f / a) / Math.log(b / a))); return 1 / Math.hypot(1, p + (q - p) * u); });
let p = 0; const smear = F.map(f => { p -= 2 * Math.PI * .0004 * Math.max(0, Math.min(1, (f - 1200) / 5000)) * by; return p; }), l = late(kind, F, by, 1); console.log(JSON.stringify({ smear: smear.map((s, k) => s + l[k]), aired: F.map(f => aired(kind, f)), thin, chest: Array.from(x) }));""" % ((os.path.join(HERE, "../.."),)*2)
def track(x):
    """turns of the folds at every sample, and where there is a voice"""
    hz = A.follow(x, *A.RANGE[A.KIND]); t = np.arange(len(hz))*.005; ok = hz > 0; g = np.interp(np.arange(len(x))/SR, t[ok], hz[ok]); ph = np.cumsum(g)/SR
    for _ in range(2): n = int(ph[-1]*32); u = np.interp(np.arange(n)/32, ph, np.arange(len(x))); z = np.interp(u, np.arange(len(x)), x)*np.exp(-2j*np.pi*np.arange(n)/32); w = np.hanning(97); z = np.convolve(z, w/w.sum(), "same"); a = np.unwrap(np.angle(z))/2/np.pi; ph = np.maximum.accumulate(ph+np.interp(ph, np.arange(n)/32, a-np.round(a[0])))+np.arange(len(ph))*1e-9
    return ph, np.interp(np.arange(len(x))/SR, t, ok.astype(float)) > .99, hz
def apart(x, ph, voiced, top=9000):
    """partials as complex numbers, two moments a turn, under a window of four turns; frames, partials"""
    n = int(ph[-1]*M); u = np.interp(np.arange(n)/M, ph, np.arange(len(x))); m = len(x)//2*2; y = np.fft.irfft(np.r_[np.fft.rfft(x[:m]), np.zeros(m*3//2)], m*4)*4; y = np.interp(u*4, np.arange(m*4), y); J = (n-M*L)//(M//2); w = np.hanning(M*L+1)[:-1]; f = np.array([y[j*M//2:j*M//2+M*L]*w for j in range(J)]); C = np.fft.fft(f, axis=1)[:, ::L][:, :80]/w.sum(); at = np.arange(J)/2+L/2; C = C*np.exp(-2j*np.pi*np.arange(80)*(np.arange(J)/2)[:, None])
    v = np.interp(np.arange(n)/M, ph, voiced.astype(float)); on = np.array([v[j*M//2+M//2:j*M//2+M*L-M//2].min() > .99 for j in range(J)]).astype(float); on = np.convolve(on, [.25, .5, .25], "same"); f0 = np.interp(at, ph[:-1], np.diff(ph)*SR); f0 = np.convolve(np.pad(f0, 4, "edge"), np.ones(9)/9, "valid"); k = np.arange(80); C[:, 0] = 0; C[f0[:, None]*k > top] = 0; return at, C*on[:, None], on, f0
def sound(C, at, ph):
    """partials as a sound"""
    out = np.zeros(len(ph)); j = np.clip((ph-at[0])*2, 0, len(at)-1.001); i = j.astype(int); u = j-i; e = np.exp(2j*np.pi*ph); r = np.ones(len(ph), complex)
    for k in range(1, C.shape[1]): r = r*e; out += 2*((C[i, k]*(1-u)+C[i+1, k]*u)*r).real
    return out
def shape(C, f0):
    """amplitude of the partials as a smooth curve over F, over some turns: what our engine would be told"""
    w = np.hanning(11)[1:-1]; w /= w.sum(); P = np.array([np.convolve(q, w, "same") for q in (abs(C)**2).T]).T+1e-14; E = np.zeros((len(C), HALF+1))
    for j in range(len(C)): k = np.arange(1, max(3, int(min(9000, 79*f0[j])/f0[j]))); l = .5*np.log(P[j, k]); E[j] = np.interp(F, k*f0[j], l)-np.maximum(0, np.log2(F/9000))*30/8.686
    return E
def ours(E, f0, O, swing=.6):
    """our phases at every partial: tube of the shape by way of its cepstrum, swing, smear and late()"""
    c = np.fft.irfft(E, N, axis=1); c[:, 1:HALF] *= 2; c[:, HALF+1:] = 0; p = np.fft.rfft(c, axis=1).imag+np.array(O["smear"]); fg, bg = f0[:, None]*1.25, f0[:, None]*1.1; p += swing*2*np.arctan2(F*bg, fg*fg-F*F); k = np.arange(80); return np.array([np.interp(k*g, np.arange(HALF+1)*SR/N, q) for g, q in zip(f0, p)])
STIR = [[250, .36, .24, .08, .019, .014, .006], [600, .6, .42, .14, .063, .05, .019], [1400, 1.08, .6, .24, .139, .108, .037], [2900, 1.92, 1.2, .6, .284, .245, .081], [6000, 3.12, 2.28, 1.32, .554, .446, .167], [14000, 3.6, 2.76, 1.68, .756, .648, .248]]
def stirred(t, f, r):
    """as stirred() in src/pulse-voice.js, other dice: complex, moments, partials"""
    Q = np.arange(30)*420.; Z = []; lg = np.log([s[0] for s in STIR])
    for col in (1, 4):
        z = np.zeros((len(t), len(Q)))
        for q, h in enumerate(Q):
            for p, (lo, hi) in enumerate(((1.5, 5), (5, 12), (12, 30))): g = np.interp(np.log(max(250, h)), lg, [s[col+p] for s in STIR])*np.sqrt(.5); z[:, q] += sum(g*(.7+.6*r.random())*np.sin(2*np.pi*(lo+(hi-lo)*(k+r.random())/4)*t+r.random()*2*np.pi) for k in range(4))
        Z.append(np.array([np.interp(h, Q, a) for h, a in zip(f, z)]))
    return 10**(Z[0]/20)*np.exp(1j*Z[1])
def rungs(f, O):
    x = B.load(f); ph, voiced, hz = track(x); at, C, on, f0 = apart(x, ph, voiced); T = ph.searchsorted(at)/SR; r = np.random.default_rng(4); k = np.arange(80); mine = sound(C, at, ph); rest = x-mine; E = shape(C, f0); amp = abs(C); p = ours(E, f0, O)
    best = lambda p: max(np.arange(0, 1, .01), key=lambda s: (amp**2*np.cos(np.angle(C)-p-2*np.pi*k*s)).sum()); q = p+2*np.pi*k*best(p); w = np.hanning(27)[1:-1]; unit = C/(amp+1e-12); slow = np.angle(np.array([np.convolve(a, w, "same") for a in unit.T]).T); tube = amp*np.exp(1j*q); X = {"own": x, "bare": mine, "turned": sound(C*np.exp(1j*(q-slow)), at, ph)+rest}
    t_ = sound(tube, at, ph); X["tube"], X["norest"] = t_+rest, t_; X["stir"] = sound(tube*stirred(T, f0[:, None]*k, r), at, ph)+rest; z = np.zeros_like(p); X["flat"] = sound(amp*np.exp(1j*2*np.pi*k*best(z)), at, ph)+rest
    curve = lambda name: np.array([np.interp(k*g, F, O[name]) for g in f0]); X["chest"] = fftconvolve(sound(tube*curve("thin"), at, ph), O["chest"])[:len(x)]+rest
    H = int(.005*SR); m = len(x)//H; air = np.zeros(len(x)+2*N); noise = r.standard_normal(len(x)+2*N); win = np.hanning(2*H+1)[:-1]; j = np.clip(np.interp(np.arange(m)*H, at_ := ph.searchsorted(at), np.arange(len(at))), 0, len(at)-1).astype(int); lv = lambda s: np.convolve(s**2, np.ones(8*H)/8/H, "same")[::H][:m]; part = lv(rest)/(lv(x)+1e-9); soft = np.convolve(((part < .1) & (on[j] > .9)).astype(float), np.hanning(9)[1:-1]/np.hanning(9).sum(), "same")
    for i in range(m): a = i*H; s = noise[a:a+2*H]*win; g = 2*np.exp(E[j[i]])*np.sqrt(.5*np.array(O["aired"]))*np.sqrt(SR/4/f0[j[i]]); y = np.fft.irfft(np.fft.rfft(s, N)*g, N); air[a:a+N] += y*soft[i]*(1 if on[j[i]] else 0)
    air = air[H:H+len(x)]*(1+.7*np.cos(2*np.pi*(ph-best(p)))); s = np.interp(np.arange(len(x)), np.arange(m)*H, soft); X["ours"] = sound(tube*np.sqrt(1-.5*curve("aired")*np.interp(T*SR, np.arange(m)*H, soft)[:, None]), at, ph)+rest*(1-s)+air
    if os.environ.get("ENGINE"):
        e = B.load(os.environ["ENGINE"]+"/"+os.path.basename(f)); e = np.pad(e, (0, max(0, len(x)-len(e))))[:len(x)]; pe, ve, _ = track(e); ae, Ce, one, _ = apart(e, pe, ve); j = np.clip(np.searchsorted(pe.searchsorted(ae)/SR, T), 0, len(ae)-1); a = np.angle(Ce[j]); ok = one[j] > .9; a[~ok] = q[~ok]
        a[ok] += 2*np.pi*k*max(np.arange(0, 1, .01), key=lambda s: (amp[ok]**2*np.cos(np.angle(C[ok])-a[ok]-2*np.pi*k*s)).sum()); X["enginebare"] = sound(amp*np.exp(1j*a), at, ph); X["engine"] = X["enginebare"]+rest; X["itself"] = e
    band = lambda s, a, b: 10*np.log10((sosfiltfilt(butter(4, (a, b), "band", fs=SR, output="sos"), s)[voiced]**2).mean()+1e-12); return X, ph, voiced, [band(rest, a, b)-band(x, a, b) for a, b in rasp.BD], [band(air, a, b)-band(x, a, b) for a, b in rasp.BD]
ERB = lambda f: 24.7*(4.37*f/1000+1); CF = [600, 1200, 2000, 3000, 4500, 6500, 8000]; WIDE = [(100, 400), (400, 900), (900, 1500), (1500, 2500), (2500, 3500), (3500, 5000), (5000, 7000), (7000, 9000)]
def seen(job):
    f, ph, voiced = job; x = B.load(f)[:len(ph)]; x = np.pad(x, (0, len(ph)-len(x)))
    if f.endswith("-itself.wav"): ph, voiced, _ = track(x)
    mk = np.searchsorted(ph, np.arange(0, int(ph[-1]))); top = np.percentile(np.sqrt(np.convolve(x**2, np.ones(480)/480, "same"))[::48], 95); bp = lambda a, b, s: sosfiltfilt(butter(2, (a, b), "band", fs=SR, output="sos"), s); Y = [bp(c-ERB(c)/2, c+ERB(c)/2, x) for c in CF]; H = [abs(hilbert(y)) for y in Y]; G = [bp(30, 150, h) for h in H]; W = [abs(hilbert(sosfiltfilt(butter(4, b, "band", fs=SR, output="sos"), x))) for b in WIDE]; out = []
    for i in range(0, len(mk)-9, 4):
        a, b = mk[i], mk[i+8]
        if not voiced[a:b].all() or np.sqrt((x[a:b]**2).mean()) < .25*top: continue
        l = [np.sqrt((x[p:q]**2).mean()) for p, q in zip(mk[i:i+8], mk[i+1:i+9])]
        if max(l) > 1.8*min(l): continue
        rot = np.exp(-2j*np.pi*ph[a:b]); al = []
        for y in Y:
            c = [];
            for p, q in zip(mk[i:i+7], mk[i+1:i+8]): n = q-p; u = y[p:q]; c.append(max(float(u@y[q+d:q+d+n]/np.sqrt((u@u)*(y[q+d:q+d+n]@y[q+d:q+d+n])+1e-20)) for d in range(-3, 4) if q+d+n <= len(y)))
            al.append(np.median(c))
        z = np.array([(h[a:b]*rot).mean()/h[a:b].mean() for h in W]); d = -np.angle(z*np.conj(z[1]))/2/np.pi*(b-a)/8/SR*1000; d[abs(z) < .12] = np.nan
        out.append([8*SR/(b-a), *al, *[2*abs((h[a:b]*rot).mean())/h[a:b].mean() for h in H], *[g[a:b].std()/h[a:b].mean() for g, h in zip(G, H)], np.median([abs(x[p:q]).max()/np.sqrt((x[p:q]**2).mean()) for p, q in zip(mk[i:i+8], mk[i+1:i+9])]), *d])
    return np.array(out), np.array(rasp.one(f)[1])
def save(name, y):
    wavfile.write(name+"_.wav", SR, (y/abs(y).max()*.9*32767).astype(np.int16)); I = [l for l in subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", name+"_.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr.splitlines() if "I:" in l][-1].split()[1]; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", name+"_.wav", "-af", f"volume={-20-float(I)}dB", "-ar", "44100", "-ac", "2", name+".wav"], check=True); os.remove(name+"_.wav")
if __name__ == "__main__":
    os.makedirs(TO, exist_ok=True); O = json.loads(subprocess.run(["node", "--input-type=module", "-e", OURS, A.KIND, str(SR)], capture_output=True, text=True, check=True).stdout); O["chest"] = resample_poly(O["chest"], SR, 48000)*48000/SR; f_ = lambda v, n=2: " ".join(f"{q:5.{n}f}" for q in v); J = []
    with cf.ProcessPoolExecutor(12) as ex:
        R = list(ex.map(rungs, CLIPS, [O]*len(CLIPS)))
        for f, (X, ph, voiced, lv, la) in zip(CLIPS, R): c = os.path.basename(f)[:-4]; print(c, "rest against all while voiced, dB:", f_(lv, 0), "  our breath:", f_(la, 0)); J += [(c, n, ph, voiced, X[n]) for n in RUNGS]
        list(ex.map(save, [f"{TO}/{c}-{n}" for c, n, *_ in J], [j[4] for j in J])); Z = list(ex.map(seen, [(f"{TO}/{c}-{n}.wav", ph, voiced) for c, n, ph, voiced, _ in J])); S = {n: [z for z, j in zip(Z, J) if j[1] == n] for n in RUNGS}
    for lo, hi in PITCH:
        sel = lambda a: a[(a[:, 0] >= lo) & (a[:, 0] < hi)] if len(a) else a.reshape(0, 1); print(f"\n{lo} to {hi} Hz, {sum(len(sel(z[0])) for z in S['own'])} windows of 8 turns; ear filters at {CF} Hz; between in kHz {[b[0]/1000 for b in rasp.BD]}; when in kHz {[b[0]/1000 for b in WIDE]}")
        for n in RUNGS:
            a = np.concatenate([sel(z[0]) for z in S[n] if len(z[0])]); b = np.concatenate([sel(z[1]) for z in S[n] if len(z[1])])
            if len(a) < 5 or len(b) < 3: print("  too little"); break
            m = np.nanmedian(a, 0)[1:]; print(f"  {n:7s} between {f_(np.median(b, 0)[2::3], 0)} | alike {f_(m[:7])} | pulse {f_(m[7:14])} | rough {f_(m[14:21])} | crest {m[21]:.2f} | when {f_(m[22:])}")
