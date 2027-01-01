"""python3 -I tools/typical/top.py reach | read <set> <part> <parts> | letter <part> <parts> | check | show     the top of the voice (3 to 16 kHz) and the breath behind it, on people; docs/research/top.md. Pooled over people, one vote each, nothing for fewer than five.
read: sets are vocalset, vocalset-spoken, ravdess-song, ravdess-speech, covox, covox-spoken; keeps numbers of single notes in TOP_WORK (default refs/typical-singing/work/top, ignored by git; they are about single people and stay there), at most CPUS processes. Parts used: 8 of each ravdess set, 3 of covox, 2 of covox-spoken, 1 of vocalset-spoken, 0 to 11 of 24 of vocalset; letter 4. reach: does everybody reach 16 kHz, or did a codec cut it off? letter <part> <parts>: up to eight recordings of everybody through split() and pulse of experiments/made-up/airs.py as they are. check: made-up voices whose breath is known go through the same code. show: the pooled tables, writes docs/research/top.json.
How the rest is found: every region is laid out turn by turn on the phase of the folds, first followed by its 1st partial and then, turn by turn, by the shape of the wave from 300 to 5000 Hz (jitter). A: as apart() and sound() in experiments/made-up/phases.py, a mean over four turns under a Hann window is taken off, and then what the pulses themselves change in strength (shared()). C, a second opinion: as A from the two neighbours only, and every turn may have its own strength and delay in every region."""
import sys, os, glob, re, json, pickle, zipfile, collections, subprocess
for v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS"): os.environ[v] = "1"
ARG = sys.argv[1:]; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../.."); sys.path[:0] = [HERE, ROOT+"/experiments/made-up"]; os.environ["KIND"] = "warm"; sys.argv = ["", "/tmp", ""]
import numpy as np, alike as A; from scipy.signal import butter, sosfiltfilt, sosfreqz, resample_poly, lfilter; from scipy.fft import next_fast_len; import concurrent.futures as cf
REFS = os.environ.get("REFS") or ROOT+"/refs"; WORK = os.environ.get("TOP_WORK") or REFS+"/typical-singing/work/top"; ZIP = REFS+"/vocalset/VocalSet11.zip"; CPUS = int(os.environ.get("CPUS", 10))
SR = 48000; ED = [1000, 1500, 2100, 2800, 3600, 4500, 5600, 7000, 8500, 10000, 11800, 16000]; REG = list(zip(ED, ED[1:]))+[(2000, 4000)]; NR = len(ED)-1; P = 64; KF = 5; NB = 34; ROUNDS = 5          # the last region is only the clock of (c); 34 bands of 500 Hz
COMB = np.array([.005, .25, .49, .25, .005]); LOST = (1-COMB[2])**2+2*(COMB[1]**2+COMB[0]**2)          # what a mean over four turns under a Hann window takes from every turn, and what it leaves of noise
RANGE = {("w", 1): (130, 900), ("w", 0): (110, 520), ("m", 1): (65, 620), ("m", 0): (55, 420)}
def load(f):
    raw = zipfile.ZipFile(ZIP).read(f[4:]) if f.startswith("zip:") else None
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0" if raw else f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], input=raw, capture_output=True).stdout, np.float32).astype(float)
def sets(n):
    """[(person, w or m, sung?, how, file)]"""
    T = REFS+"/typical-singing"; out = []
    if n.startswith("vocalset"):
        for p in sorted(zipfile.ZipFile(ZIP).namelist()):
            m = re.match(r"FULL/(female|male)(\d+)/(long_tones|scales|excerpts|arpeggios)/(forte|pp|straight|vibrato|spoken|slow_forte|slow_piano)/[^/]+\.wav$", p)
            if m and (m[4] == "spoken") == (n != "vocalset") and (m[3], m[4]) != ("arpeggios", "vibrato"): out.append(("v"+m[1][0]+m[2], "w" if m[1] == "female" else "m", int(m[4] != "spoken"), m[3]+"/"+m[4], "zip:"+p))
    elif n.startswith("ravdess"):
        for p in sorted(glob.glob(f"{T}/{n}/*.flac")):
            q = os.path.basename(p)[:-5].split("-")
            if q[2] in ("01", "02", "03", "04", "05"): out.append(("r"+q[6], "m" if int(q[6]) % 2 else "w", int(n == "ravdess-song"), "-".join(q[2:4]), p))
    elif n.startswith("covox"):
        for p in sorted(glob.glob(REFS+"/covox/*.wav")):
            q = os.path.basename(p).split("_")
            if (q[2] in ("AD", "ID")) == (n != "covox"): out.append(("c"+q[0], "w", int(n == "covox"), q[2], p))
    return out
def track(x, lo, hi):
    """turns of the folds at every sample, as in phases.py but at the full rate; pitch every 5 ms, 0 where there is no voice"""
    hz = A.follow(resample_poly(x, 1, 2), lo, hi); t = np.arange(len(hz))*.005; ok = hz > 0
    if ok.sum() < 20: return None, hz
    ph = np.cumsum(np.interp(np.arange(len(x))/SR, t[ok], hz[ok]))/SR
    for _ in range(2): n = int(ph[-1]*32); u = np.interp(np.arange(n)/32, ph, np.arange(len(x))); z = np.interp(u, np.arange(len(x)), x)*np.exp(-2j*np.pi*np.arange(n)/32); w = np.hanning(97); z = np.convolve(z, w/w.sum(), "same"); a = np.unwrap(np.angle(z))/2/np.pi; ph = np.maximum.accumulate(ph+np.interp(ph, np.arange(n)/32, a-np.round(a[0])))+np.arange(len(ph))*1e-9
    return ph, hz
def loudest(f):
    """bands of 500 Hz up to 24 kHz in the loud moments of a recording, dB"""
    x = load(f); n = len(x)//1920; return dB_(np.percentile(np.add.reduceat(abs(np.fft.rfft(x[:n*1920].reshape(n, 1920)*np.hanning(1920), axis=1))[:, :960]**2, np.arange(0, 960, 20), axis=1), 95, axis=0)) if n > 10 else np.full(48, np.nan)
dB_ = lambda v: 10*np.log10(v+1e-12)
if __name__ == "__main__" and ARG[0] == "reach":
    J = {}
    for n in ("vocalset", "vocalset-spoken", "ravdess-song", "ravdess-speech", "covox", "covox-spoken"): [J.setdefault(j[0], []).append(j[4]) for j in sets(n)]
    J = {w: v[::max(1, len(v)//12)][:12] for w, v in J.items()}
    with cf.ProcessPoolExecutor(CPUS) as ex: X = iter(list(ex.map(loudest, [f for v in J.values() for f in v], chunksize=4)))
    L = np.array([np.nanmedian([next(X) for _ in v], 0) for v in J.values()]); fall = (L[:, 18:42]-L[:, 20:44]).max(1); print(len(L), "people; steepest fall within 1 kHz between 9 and 22 kHz, dB: median %.0f, over 12 dB in %d of them" % (np.median(fall), (fall > 12).sum()))
FILT = {b: butter(4, b, "band", fs=SR, output="sos") for b in REG}; SH = butter(3, (300, 5000), "band", fs=SR, output="sos"); MID = butter(3, (800, 4000), "band", fs=SR, output="sos"); ALL = butter(3, (100, 9000), "band", fs=SR, output="sos")
def analytic(y):
    n = next_fast_len(len(y)); Y = np.fft.fft(y, n); Y[n//2+1:] = 0; Y[1:n//2] *= 2; return np.fft.ifft(Y)[:len(y)]
G_ = {b: abs(sosfreqz(FILT[b], 4096, fs=SR)[1])**2 for b in REG}
def narrow(b, d):
    """how much of a gate that opens d times a second is left in the power of a region: both partners of a pair have to lie in it"""
    g = G_[b]; k = np.arange(len(g)); s = np.interp(k+d/(SR/2/len(g)), k, g, right=0); return float((g*s).sum()/(g*g).sum())
def jitter(s, g, a, rounds=8):
    """s: the wave from 300 to 5000 Hz, g: smooth phase from sample a on. Where a turn is cut (just before its strongest moment) and one delay for every turn, from its shape against the two turns on both sides. The delay moves a whole turn and does not stretch it: a throat rings in seconds and not in turns"""
    M = 256; at = np.arange(a, a+len(g)); n0 = int(np.ceil(g[0]))+1; n = int(g[-1])-n0-1
    if n < 4: return None
    look = lambda d: np.interp(np.interp((n0+c+d[:, None]+np.arange(n)[:, None]+np.arange(M)/M), g, at), np.arange(a, a+len(g)), s[a:a+len(g)]); c = 0; Y = look(np.zeros(n)); e = np.convolve(np.tile((Y**2).mean(0), 3), np.hanning(33), "same")[M:2*M]; c = (e.argmax()/M-.2) % 1; n0 = int(np.ceil(g[0]+.12-c)); n = int(np.floor(g[-1]-.12-n0-c))
    if n < 7: return None
    d = np.zeros(n)
    for _ in range(rounds):
        Y = look(d); T = np.zeros_like(Y); W = np.zeros(n)
        for l, w in ((1, 1.), (2, .5)): T[l:] += w*Y[:-l]; W[l:] += w; T[:-l] += w*Y[l:]; W[:-l] += w
        T /= W[:, None]; D = np.gradient(T, axis=1)*M; q = (Y*T).sum(1)/((T*T).sum(1)+1e-20); d -= np.clip(((Y-q[:, None]*T)*D).sum(1)/(q*(D*D).sum(1)+1e-20), -.03, .03); d = np.clip(d, -.12, .12)
    m = abs(np.fft.rfft(look(d).mean(0)))**2; return n0+c, n, d, float(10*np.log10((m[1:40:2].sum()+1e-20)/(m[2:40:2].sum()+1e-20)))          # last: odd partials over even ones; far below 0 when the pitch was read an octave too low
def steady(x, hz, sung):
    """stretches (samples) in the middle of vowels and held notes: voice, pitch without jumps, 800 to 4000 Hz near its strongest within 300 ms, 25 to 40 ms away from any edge of the voice"""
    H = SR//200; m = min(len(hz), len(x)//H); hz = hz[:m]; e = 10*np.log10(np.convolve(sosfiltfilt(MID, x)**2, np.hanning(4*H)/(2*H), "same")[::H][:m]+1e-14); n = 40; top = np.array([e[max(0, i-n):i+n+1].max() for i in range(m)]); v = hz > 0; pad = 8 if sung else 4; v = np.convolve(~v, np.ones(2*pad+1), "same") == 0; g = np.log2(np.maximum(hz, 1)); g = np.gradient(np.convolve(np.pad(g, 2, "edge"), np.ones(5)/5, "valid"))*200; ok = v & (e > top-(6 if sung else 8)) & (e > e.max()-(40 if sung else 30)) & (abs(g)/np.maximum(hz, 1) < (.012 if sung else .02)); out = []; a = None          # g in octaves a second: how far the pitch goes from one turn to the next
    for i, o in enumerate(np.r_[ok, False]):
        if o and a is None: a = i
        if not o and a is not None:
            d = (i-a)*.005; q = max(1, round(d/.5))
            if d >= (.12 if sung else .06): out += [(int((a+(i-a)*k/q)*H), int((a+(i-a)*(k+1)/q)*H)) for k in range(q)]
            a = None
    return out
WIN = np.hanning(1920); E_ = (np.arange(NB+1)*20)
def bands(x, at):
    S = (abs(np.fft.rfft(np.array([x[i:i+1920] for i in at])*WIN, axis=1))**2)/(WIN**2).sum()/960; c = np.cumsum(np.c_[np.zeros(len(S)), S], 1); return (c[:, E_[1:]]-c[:, E_[:-1]])
def four(p):
    return (p@np.exp(2j*np.pi*np.arange(P)[:, None]*np.arange(KF)/P)/P).astype(np.complex64)          # e^{+i}: the angle is where the power is
def notes(x, sex, sung, tracked=None):
    """numbers of every steady stretch"""
    x = x-x.mean(); ph, hz = tracked or track(x, *RANGE[sex, sung])
    if ph is None: return []
    runs = steady(x, hz, sung)
    if not runs: return []
    edge = sosfiltfilt(SH, np.diff(x, prepend=0)); edge /= np.sqrt((edge**2).mean())
    Z = [analytic(sosfiltfilt(FILT[b], x)) for b in REG]; whole = sosfiltfilt(ALL, x); H = 960; fr = np.arange(0, len(x)-1920, H); B = bands(x, fr); lv = B.sum(1); live = lv > 1e-12
    q = np.flatnonzero(live)[np.argsort(lv[live])[:max(3, int(.05*live.sum()))]]; floorB = B[q].mean(0); floorR = np.array([np.mean([(abs(z[fr[i]:fr[i]+1920])**2).mean() for i in q]) for z in Z]); out = []
    for a, b in runs:
        g = ph[a:b]; J = jitter(edge, g, a)
        if not J: continue
        n0, n, dl, odd = J; f0 = float((g[-1]-g[0])/(b-a-1)*SR); tn = n0+np.arange(n)[:, None]+np.arange(P)/P; at = np.arange(a, max(a+1, b-1920), 480); at = at[at+1920 < len(x)]; own = np.interp(np.arange(b-a+1), np.arange(b-a), g); own[-1] = own[-2]+f0/SR
        if not len(at): continue
        K = [round((lo+hi)/2/f0) for lo, hi in REG]; low = [z[a:b+1]*np.exp(-2j*np.pi*k*(own[:len(z)-a])) for z, k in zip(Z, K)]
        def laid(dl):
            """every region, turn by turn, each turn moved by its delay"""
            u = np.interp(tn+dl[:, None], g, np.arange(b-a)).ravel(); i = np.minimum(u.astype(int), len(low[0])-2); f = u-i; return [((l[i]*(1-f)+l[i+1]*f).reshape(n, P))*np.exp(2j*np.pi*k*dl)[:, None] for l, k in zip(low, K)]
        for _ in range(ROUNDS):          # the delays once more, from all regions, each counted by how much of it is alike from turn to turn
            up = down = 0
            for w, k in zip(laid(dl)[:NR], K):
                T = np.zeros_like(w); W = np.zeros(n)
                for l, c in ((1, 1.), (2, .5)): T[l:] += c*w[:-l]; W[l:] += c; T[:-l] += c*w[l:]; W[:-l] += c
                T /= W[:, None]; q = (np.conj(T)*w).sum(1)/((abs(T)**2).sum(1)+1e-20); no = (abs(w[1:]-w[:-1])**2).mean()/2; c = max((abs(w)**2).mean()/no-1, 0); up = up+c*k*np.angle(q); down += c*k*k
            dl = dl+np.clip(-up/(2*np.pi*down+1e-9), -.02, .02)
        d = dict(f0=f0, n=n, odd=odd, sec=(b-a)/SR, lev=float(10*np.log10((whole[a:b]**2).mean()+1e-14)), spec=bands(x, at).mean(0).astype(np.float32), fspec=floorB.astype(np.float32), floor=floorR.astype(np.float32), jit=float(np.std(np.diff(dl))/2**.5)); R = []
        turns = laid(dl); own = []
        for w in turns[:NR]:          # strength and delay of every turn in every region against its neighbours. Breath is another one in every region, a pulse that is stronger is stronger in all of them: what two regions share is no breath
            s = (w[:-2]+w[2:])/2; e = np.r_[abs(s)**2].mean(); own.append((np.conj(s)*w[1:-1]).mean(1)/((abs(s)**2).mean(1)+.05*e)); own[-1] = own[-1]-own[-1].mean()
        own = np.array(own); d["both"] = (own.real@own.real.T/own.shape[1]).astype(np.float32)
        for w in turns:
            p = (abs(w)**2).mean(0); D = [(abs(w[l:]-w[:-l])**2).mean(0)/2 for l in (1, 2, 3)]
            r = w[2:-2]-sum(c*w[l:n-4+l] for l, c in enumerate(COMB)); s = (w[:-2]+w[2:])/2; e = w[1:-1]-((np.conj(s)*w[1:-1]).sum(1)/((abs(s)**2).sum(1)+1e-20))[:, None]*s; pr = abs(r)**2; t = np.arange(pr.size)/P
            R.append(dict(p=four(p), d1=four(D[0]), d2=four(D[1]), d3=four(D[2]), a=four(pr.mean(0)), c=four((abs(e)**2).mean(0)), no=np.array([(pr.ravel()*np.exp(2j*np.pi*q*t)).mean() for q in (.73, 1.27, 1.73, 2.27)], np.complex64)))
        d["R"] = {q: np.array([r[q] for r in R]) for q in R[0]}; out.append(d)
    return out
def one(j):
    try: x = load(j[4]); N = notes(x, j[1], j[2]) if len(x) > SR//2 else []
    except Exception as e: return j, repr(e)
    return j, N
if __name__ == "__main__" and ARG[0] == "read":
    n, a, b = ARG[1], int(ARG[2]), int(ARG[3]); J = sets(n)[a::b]; os.makedirs(WORK, exist_ok=True)
    with cf.ProcessPoolExecutor(CPUS) as ex: X = list(ex.map(one, J, chunksize=2))
    pickle.dump([(*j[:4], N) for j, N in X if isinstance(N, list)], open(f"{WORK}/{n}-{a}.pkl", "wb")); print(n, a, len(J), "recordings", sum(len(N) for _, N in X if isinstance(N, list)), "stretches", {N for _, N in X if isinstance(N, str)})
def folds(f0, secs, rng, jit=.004, shim=.03, vib=.3, wander=.03, resonances=((650, 80), (1200, 100), (2900, 150), (3900, 200), (5000, 300), (6500, 500), (8300, 700), (10500, 900), (13000, 1200)), slope=9, noise=-25, gate=(0, 0), late=.0, gate2=0, floor=-90, tilt=0):
    """a made-up voice: pulses with a slope in dB an octave, every turn a little longer or shorter (jit) and stronger or weaker (shim), vibrato (half steps), resonances that wander (share), and breath of a known gate through the same resonances. gate: depth and place (turns after the pulse) of the power of the breath, 1+depth*cos; gate2: twice a turn. tilt: how much stronger or weaker every turn is in the treble alone. noise: breath before the resonances against the partials there, dB at 2 to 4 kHz"""
    n = int(secs*SR); t = np.arange(n)/SR; f = f0*2**(vib/12*np.sin(2*np.pi*5.5*t+rng.random()*6)); base = np.cumsum(f)/SR; N = int(base[-1])+3; own = np.interp(base, np.arange(N), jit*rng.standard_normal(N)); ph = base+own-own.min()+.2; g = np.interp(base, np.arange(N), 1+shim*rng.standard_normal(N)); top = np.interp(base, np.arange(N), tilt*rng.standard_normal(N)); s = np.zeros(n); e = np.exp(2j*np.pi*ph); r = np.ones(n, complex)
    for k in range(1, int(20000/f0)): r = r*e; s += k**(-slope/6.02)*np.where(k*f < 20000, 1, 0)*(1/(1+(k*f/16000)**4))*(1+top*max(0, min(1, np.log2(k*f0/1500)/1.5)))*r.real
    s *= g; c = lambda k: np.cos(2*np.pi*k*(ph-late)); w = rng.standard_normal(n); w = lfilter([1, -.6], 1, w)*np.sqrt(np.maximum(1+gate[0]*np.cos(2*np.pi*(ph-gate[1]))+gate2*np.cos(4*np.pi*(ph-gate[1])), 0)); b = FILT[(2000, 4000)]; rms = lambda y: np.sqrt((sosfiltfilt(b, y)**2).mean()); w *= rms(s)/rms(w)*10**(noise/20); out = []
    for y in (s, w):
        q = np.zeros(n)
        L = 240; mv = [np.convolve(rng.standard_normal(n//L+60), np.hanning(30), "same") for _ in resonances]
        for i, (F, B) in enumerate(resonances):          # side by side, signs in turn; the coefficients change every 5 ms
            m = 1+wander*mv[i]/3.4; z = np.zeros(2); o = np.empty(n)
            for a in range(0, n, L): h = F*m[a//L]; R = np.exp(-np.pi*B/SR); o[a:a+L], z = lfilter([(1-R)*(-1)**i], [1, -2*R*np.cos(2*np.pi*h/SR), R*R], y[a:a+L], zi=z)
            q += o
        out.append(q); rng = np.random.default_rng(int(rng.integers(1e9)))
    return out[0], out[1], ph

# ---------------------------------------------------------------- one person, then all
FC = 250+500*np.arange(NB); dB = lambda v: 10*np.log10(np.maximum(v, 1e-14))
def quiet(files):
    """notes of all recordings of one person, each with the noise of his recordings: from pauses 30 dB under the notes at least, the lower quartile over recordings, because a tail of the room is no noise; without any such pause: none"""
    ok = [N[0] for N in files if N and dB(N[0]["fspec"].sum()) < np.median([dB(n["spec"].sum()) for n in N])-30]; a, b = (np.percentile([n[q] for n in ok], 25, axis=0) if ok else np.zeros_like(files[0][0][q]) for q in ("floor", "fspec")); return [dict(n, floor=a, fspec=b, rec=j) for j, N in enumerate(files) for n in N]
def good(N):
    """without notes whose pitch was read an octave off"""
    return [n for n in N if n["odd"] > -12 and np.median(n["R"]["d2"][:4, 0].real/n["R"]["d1"][:4, 0].real) > .6]
def spectrum(N):
    """dB in bands of 500 Hz against 100 Hz to 9 kHz, noise of the recording taken off; the second: how far the sound with it lies over that noise"""
    S = np.array([n["spec"] for n in N], float); F = np.array([n["fspec"] for n in N], float); w = S[:, :18].sum(1); return np.median(dB(np.maximum(S-F, .1*F)/w[:, None]), 0), np.median(dB(S/np.maximum(F, 1e-14)), 0)
def hole(L):
    """depth under the line from 4-5 to 9-10 kHz, where, height of the highest band over the same line, 9-11.5 over 6-8 kHz, slope 10 to 16, corner and slopes before and behind. valley: without any line, how far the spectrum comes back up (to 12 kHz) behind its deepest dip between 4 and 9 kHz. edge: up to where it stays within 3 dB of its strongest band over 6.5 kHz. to12, to14, to16: 11-13, 13-15 and 15-17 kHz against 9-11"""
    x = np.log2(FC/1000); a, b = L[8:10].mean(), L[18:20].mean(); xa, xb = x[8:10].mean(), x[18:20].mean(); k = np.arange(11, 17); d = a+(b-a)*(x[k]-xa)/(xb-xa)-L[k]; mean = lambda i, j: dB((10**(L[i:j]/10)).mean()); s = np.polyfit(x[20:32], L[20:32], 1)[0]; best = None
    for c in np.arange(8, 14.6, .25):
        X = np.c_[np.ones(22), x[10:32]-np.log2(c), np.maximum(x[10:32]-np.log2(c), 0)]; q, *_ = np.linalg.lstsq(X, L[10:32], rcond=None); e = ((X@q-L[10:32])**2).sum()
        if best is None or e < best[0]: best = (e, c, q[1], q[1]+q[2])
    v = [(min(L[6:i].max(), L[i+1:24].max())-L[i], i) for i in range(8, 18)]; up, i = max(v); top_ = 13+int(L[13:24].argmax()); near = np.flatnonzero(L[13:33] > L[top_]-3).max()+13; steps = [float(mean(i_, i_+4)-mean(18, 22)) for i_ in (22, 26, 30)]; e1 = np.polyfit(x[10:32], L[10:32], 1, full=True)[1][0]
    return dict(depth=float(d.max()), at=float(FC[k[d.argmax()]]/1000), bump=float((-d).max()), over=float(mean(18, 23)-mean(12, 16)), over85=float(mean(18, 23)-mean(12, 17)), edge=float(FC[near]/1000+.25), to12=steps[0], to14=steps[1], to16=steps[2], valley=float(up), valley_at=float(FC[i]/1000), back_at=float(FC[i+1+L[i+1:24].argmax()]/1000), slope=float(s), corner=float(best[1]), before=float(best[2]), behind=float(best[3]), left=float(best[0]/e1))
def turn(f0, k): return np.array([narrow(b, k*f0) for b in REG[:NR]])
def shared(N):
    """in every region: how much the pulses themselves change in strength from one turn to the next (variance, as a share), from what regions have in common: one factor"""
    w = np.array([n["n"] for n in N], float); C = sum(k*n["both"] for k, n in zip(w, N))/w.sum()/1.5; q = np.sqrt(np.maximum(np.diag(C), 1e-9)); R = C/q/q[:, None]; np.fill_diagonal(R, 0); l = np.full(NR, .3)
    for _ in range(60): l = .5*l+.5*np.clip(R@l/np.maximum((l**2).sum()-l**2, 1e-3), 0, 1)
    weak = np.array([np.median([1/(1.05+.5*max(0, n["R"]["a"][i, 0].real/LOST)/max(1e-12, n["R"]["p"][i, 0].real-n["R"]["a"][i, 0].real/LOST)) for n in N]) for i in range(NR)]); return l*l*q*q/weak**2          # weak: breath in the pattern of the neighbours makes every change look smaller
def breath(N, way="a", need=6):
    """of one person, for every region: level of the rest against the partials (dB), depth once and twice a turn with the width of the region taken into account, when it is strongest, the same of the partials, depth as airs.py says it, what noise alone gives"""
    out = {}; clock = []; V = shared(N) if way == "a" else np.zeros(NR); way = "a" if way == "plain" else way; lost = LOST if way == "a" else 1
    for n in N:
        R = n["R"]; h = R["p"][NR]-R["a"][NR]/LOST; q = np.arange(256)/256; pr = h[0].real+2*sum((h[k]*np.exp(-2j*np.pi*k*q)).real for k in range(1, KF)); clock.append((q[pr.argmax()], np.angle(h[1])/2/np.pi))
    for i in range(NR):
        rows = []
        for n, (pk, ce) in zip(N, clock):
            R = n["R"]; fl = float(n["floor"][i]); H = R["p"][i]-R["a"][i]/LOST; ha = H[0].real; r_ = R[way][i]-V[i]*lost*H; rest = R[way][i, 0].real/lost
            if rest < 2*fl or ha <= 0: continue
            rest = max(r_[0].real/lost, .1*rest); rows.append((n["n"]/R[way][i, 0].real, r_, fl*lost, pk, [narrow(REG[i], k*n["f0"]) for k in (1, 2)], dB(max(rest-fl, .1*rest)/ha), H, ha, n["R"]["no"][i], n["n"], ce))
        if len(rows) < need or len(rows) < .4*len(N): out[i] = None; continue
        lev = float(np.median([r[5] for r in rows])); e, E = [], []
        for k in (1, 2):
            use = [r for r in rows if r[4][k-1] > .3]
            if len(use) < need: e.append(np.nan); E.append(np.nan); continue
            z = lambda j, w0: 2*sum(w0(r)*r[j][k]*np.exp(-2j*np.pi*k*r[3])*r[4][k-1] for r in use)
            e.append(z(1, lambda r: r[0])/sum(r[0]*(r[1][0].real-r[2])*r[4][k-1]**2 for r in use)); E.append(z(6, lambda r: r[9]/r[7])/sum(r[9]*r[4][k-1]**2 for r in use))
        raw = [abs(2*sum(r[0]*r[1][k]*np.exp(-2j*np.pi*k*r[3]) for r in rows)/sum(r[0]*r[1][0].real for r in rows)) for k in (1, 2)]; no = [float(abs(2*sum(r[0]*r[8][j] for r in rows)/sum(r[0]*r[1][0].real for r in rows))) for j in range(4)]; out[i] = dict(level=lev, e=e, E=E, raw=raw, no=no, rows=len(rows), pulses=float(V[i]), clock=float(np.median([((r[10]-r[3]+.5) % 1)-.5 for r in rows])))
    return out
def line(y, X, fix=None):
    """Huber's line, as in effort.py; fix: a middle of its own for every recording"""
    if fix is not None:
        X = X.copy(); y = y.copy()
        for f in set(fix): k = fix == f; X[k] -= X[k].mean(0); y[k] -= y[k].mean()
    X = np.c_[np.ones(len(y)), X-X.mean(0)]; w = np.ones(len(y)); R = np.diag([1e-6, .15, .15])
    for _ in range(8): b = np.linalg.solve((X*w[:, None]).T@X+R, (X*w[:, None]).T@y); e = abs(y-X@b); w = 1/np.maximum(1, e/(1.5*np.median(e)+1e-9))
    return b[1:]
def moves(N, B, rec, own, least=20):
    """per 10 dB louder and per octave: level of the rest and depth of the gate in every region"""
    out = np.full((NR, 2, 2), np.nan); V = shared(N); lev = np.array([n["lev"] for n in N])/10; o = np.log2([n["f0"] for n in N])
    for i in range(NR):
        if B[i] is None: continue
        y, g, k_, gk = [], [], [], []; dirn = B[i]["e"][0]
        for j, n in enumerate(N):
            R = n["R"]; fl = float(n["floor"][i]); rest = R["a"][i, 0].real/LOST; H = R["p"][i]-R["a"][i]/LOST; ha = H[0].real; c = narrow(REG[i], n["f0"]); z = R["a"][i]-V[i]*LOST*H
            if rest < 2*fl or ha <= 0 or z[0].real/LOST < 1.2*fl: continue
            y.append(dB((z[0].real/LOST-fl)/ha)); k_.append(j)
            if c > .3 and dirn == dirn: h = R["p"][NR]-R["a"][NR]/LOST; q = np.arange(256)/256; pr = h[0].real+2*sum((h[k]*np.exp(-2j*np.pi*k*q)).real for k in range(1, KF)); pk = q[pr.argmax()]; g.append(float((2*z[1]*np.exp(-2j*np.pi*pk)/c/(z[0].real-fl*LOST)*np.conj(dirn/abs(dirn))).real)); gk.append(j)
        for m, (v, k) in enumerate(((y, k_), (g, gk))):
            k = np.array(k, int)
            if len(k) < least: continue
            X = np.c_[lev[k], o[k]]; f = rec[k] if own else None; Z = X-X.mean(0) if f is None else X-np.array([X[f == q].mean(0) for q in f]); s = Z.std(0); r = line(np.array(v), X, f)
            for t_, need in ((0, .2), (1, .12)):
                if s[t_] > need: out[i, m, t_] = r[t_]
    return out
def made(a):
    """a made-up person: twelve notes of 2.5 s over an octave, soft and loud, breath of a known gate, 5 dB less of it against the partials for 10 dB louder; the truth is read from the breath and the partials alone"""
    sex, i, kind = a; still, talk = kind % 2, kind > 1; rng = np.random.default_rng(1000*i+(sex == "m")+7*still); g = (0 if still else rng.uniform(.3, 1.2), rng.uniform(0, .6)); jit = rng.uniform(.002, .008); shim = rng.uniform(.02, .06); jit, shim = (jit*2+.004, shim+.04) if talk else (jit, shim); base = rng.uniform(-24, -14)+6*talk; tilt = rng.uniform(0, .35); N, tr = [], []
    for j in range(12):
        f0 = (190 if sex == "w" else 100)*2**rng.random(); lev = rng.uniform(-12, 0); s, w, ph = folds(f0, 2.5, rng, jit=jit, shim=shim, noise=base-.5*(lev+6), gate=g, slope=rng.uniform(7, 11), tilt=tilt, vib=.8 if talk else .3); k = .1*10**(lev/20)/np.sqrt((s**2).mean()); x = np.pad((s+w)*k, 14400); x += 2e-5*rng.standard_normal(len(x)); M = notes(x, sex, 0 if talk else 1); N += [dict(m, rec=j) for m in M]
        if not M: continue
        e = np.exp(2j*np.pi*ph[4800:-4800]); pw = [abs(analytic(sosfiltfilt(FILT[b], w))[4800:-4800])**2 for b in REG[:NR]]; ps = [abs(analytic(sosfiltfilt(FILT[b], s))[4800:-4800])**2 for b in REG]; h = np.bincount((ph[4800:-4800] % 1*64).astype(int), ps[NR], 64)/np.bincount((ph[4800:-4800] % 1*64).astype(int), minlength=64); pk = h.argmax()/64+1/128
        tr.append([[dB(p.mean()/q.mean()), 2*(p*e).mean()/p.mean()/narrow(b, f0)*np.exp(-2j*np.pi*pk)] for p, q, b in zip(pw, ps, REG)])
    t = np.array(tr); return good(quiet([[n for n in N if n["rec"] == j] for j in sorted({n["rec"] for n in N})])), t[..., 0].real.mean(0), t[..., 1].mean(0)
def smooth(a):
    """a made-up person whose spectrum is known: falls by 12 dB an octave, with a valley of `deep` dB at `at` kHz: what does hole() read? Twelve notes, harmonics only and a little breath"""
    i, deep, at = a; rng = np.random.default_rng(i); N = []
    for j in range(12):
        f0 = (130 if i % 2 else 260)*2**rng.random(); n = 2*SR; ph = np.cumsum(f0*2**(.3/12*np.sin(2*np.pi*5.5*np.arange(n)/SR)))/SR; k = np.arange(1, int(20000/f0)); g = lambda f: 10**((-12*np.log2(np.maximum(f, 300)/300)-deep*np.exp(-.5*(np.log2(f/at/1000)/.12)**2))/20); s = sum(g(q*f0)*np.cos(2*np.pi*q*ph+rng.random()*6.3) for q in k); F = np.fft.rfft(rng.standard_normal(n)); F *= g(np.maximum(100, np.arange(len(F))*SR/n)); w = np.fft.irfft(F, n); x = s/s.std()+.1*w/w.std(); x = np.pad(.05*x, 14400); N.append(notes(x+1e-5*rng.standard_normal(len(x)), "m" if i % 2 else "w", 1))
    return hole(spectrum(good(quiet([q for q in N if q])))[0])
quart = lambda v, n=5: None if np.isfinite(np.array(v, float)).sum() < n else [round(float(q), 3) for q in np.nanpercentile(np.array(v, float), [50, 25, 75])]+[int(np.isfinite(np.array(v, float)).sum())]
wrap = lambda a: (a+.5) % 1-.5
def after(e):
    """turns after the clock at which the rest is strongest: middle of the once-a-turn wave"""
    return float(np.angle(e)/2/np.pi)
def show(row, d=2, w=5): return " ".join(" "*(w-1)+"-" if v is None else f"{v[0]:{w}.{d}f}" for v in row)
def full(row, d=2): return " ".join("-" if v is None else f"{v[0]:.{d}f} [{v[1]:.{d}f}, {v[2]:.{d}f}] n{v[3]}" for v in row)
if __name__ == "__main__" and ARG[0] == "check":
    out = {}
    with cf.ProcessPoolExecutor(CPUS) as ex:
        for sex in "wm":
            for kind in range(4):
                X = list(ex.map(made, [(sex, i, kind) for i in range(int((ARG+["10"])[1] if len(ARG) > 1 else 10))])); r = collections.defaultdict(list)
                for N, tl, te in X:
                    for way in ("a", "plain"):
                        B = breath(N, way); g = lambda i, f: np.nan if B[i] is None else f(B[i]); r[way+" level, off by dB"].append([g(i, lambda b: b["level"]-tl[i]) for i in range(NR)]); r[way+" depth"].append([g(i, lambda b: abs(b["e"][0])) for i in range(NR)]); r[way+" depth, off by"].append([g(i, lambda b: abs(b["e"][0])-abs(te[i])) for i in range(NR)]); r[way+" when, off by turns"].append([g(i, lambda b: wrap(after(b["e"][0])-after(te[i]))) if abs(te[i]) > .2 else np.nan for i in range(NR)])
                    r["true level, dB"].append(tl); r["true depth"].append(abs(te)); r["depth as in airs.py"].append([np.nan if b is None else b["raw"][0] for b in breath(N, "plain").values()]); m = moves(N, breath(N), np.array([n["rec"] for n in N]), False, 8); r["level for 10 dB louder (true -5)"].append(m[:, 0, 0]); r["level per octave (true 0)"].append(m[:, 0, 1]); r["depth for 10 dB louder (true 0)"].append(m[:, 1, 0]); r["depth per octave (true 0)"].append(m[:, 1, 1])
                nm = ("women" if sex == "w" else "men")+(", still breath" if kind % 2 else ", gated breath")+(", as if spoken" if kind > 1 else ""); print(nm, len(X), "made-up; regions from", " ".join(str(e) for e in ED)); out[nm] = {k: [quart(np.array(v)[:, i]) for i in range(NR)] for k, v in r.items()}; [print(f"  {k:36s}", show(v), "  quartiles", " ".join("-" if q is None else f"{q[1]:.2f}/{q[2]:.2f}" for q in v)) for k, v in out[nm].items()]
        for deep, at in ((0, 6), (10, 6), (10, 7.2)): H = list(ex.map(smooth, [(i, deep, at) for i in range(10)])); nm = f"smooth spectrum, 12 dB an octave down, a valley of {deep} dB at {at} kHz"; out[nm] = {q: quart([h[q] for h in H]) for q in ("depth", "at", "bump", "valley", "valley_at", "over", "slope")}; print(nm, {q: v[:3] for q, v in out[nm].items()})
    os.makedirs(WORK, exist_ok=True); json.dump(out, open(WORK+"/check.json", "w"))
SETS_ = ("vocalset", "vocalset-spoken", "ravdess-song", "ravdess-speech", "covox", "covox-spoken"); LEAK = -13          # dB: under this the rest is mostly pulses that change from turn to turn (check), and says nothing about breath
def letter(a):
    """one person through split() and pulse of airs.py as they are (24 kHz, no jitter followed, width of the region not taken into account), on the same kind of stretches"""
    import phases as F; (w, sex, sung), files = a; A.RANGE["warm"] = RANGE[sex, sung]; S = np.zeros((10, 4), complex); s24 = 24000; ed = [1000, 1500, 2100, 2800, 3600, 4500, 5600, 7000, 8500, 10000]; ed = list(zip(ed, [*ed[1:], 11800]))
    for f in files:
        try: x = load(f); hz = A.follow(resample_poly(x, 1, 2), *RANGE[sex, sung]); runs = steady(x-x.mean(), hz, sung); y = resample_poly(x, 1, 2); ph, v, _ = F.track(y); at, C, on, f0 = F.apart(y, ph, v, 11500); m = F.sound(C, at, ph); on = np.interp(np.arange(len(y)), ph.searchsorted(at), on)
        except Exception: continue
        ok = np.zeros(len(y), bool)
        for a_, b_ in runs: ok[a_//2:b_//2] = True
        ok &= on > .95
        if ok.sum() < 1000: continue
        e = np.exp(2j*np.pi*ph[ok])
        for i, b in enumerate(ed): p, h = (abs(F.hilbert(sosfiltfilt(butter(4, b, "band", fs=s24, output="sos"), q)))[ok]**2 for q in (y-m, m)); k = 1/h.mean(); S[i] += np.array([(p*e).sum(), p.sum(), (h*e).sum(), h.sum()])*k
    if not S[0, 1]: return w, sex, sung, None
    p, q = 2*S[:, 0]/S[:, 1], 2*S[:, 2]/S[:, 3]; return w, sex, sung, np.array([abs(p), abs(q), np.angle(p*np.conj(q))/2/np.pi, dB((S[:, 1]/S[:, 3]).real)])
if __name__ == "__main__" and ARG[0] == "letter":
    J = {}
    for n in SETS_: [J.setdefault((j[0], j[1], j[2]), []).append(j[4]) for j in sets(n)]
    J = [(k, v[::max(1, len(v)//8)][:8]) for k, v in J.items()][int(ARG[1])::int(ARG[2])]
    with cf.ProcessPoolExecutor(CPUS) as ex: X = list(ex.map(letter, J))
    pickle.dump(X, open(f"{WORK}/letter-{ARG[1]}.pk", "wb")); print(len(X), sum(x[3] is not None for x in X))
SETS = {"vocalset": "trained", "vocalset-spoken": "trained", "ravdess-song": "actors", "ravdess-speech": "actors", "covox": "light", "covox-spoken": "light"}
def everybody():
    """{(w or m, sung): {(collection, person): notes}}"""
    F = {}
    for p in sorted(glob.glob(WORK+"/*.pkl")):
        n = os.path.basename(p).rsplit("-", 1)[0]
        for who, sex, sung, how, N in pickle.load(open(p, "rb")):
            if N: F.setdefault((sex, sung), {}).setdefault((SETS[n], who), []).append(N)
    return {k: {w: N for w, f in d.items() if len(N := good(quiet(f))) >= 8} for k, d in F.items()}
def person(a):
    key, w, N = a; L, over = spectrum(N); B = breath(N); C = breath(N, "c"); l = np.array([n["lev"] for n in N]); rec = np.array([n["rec"] for n in N]); own = w[0] == "light"; m = moves(N, B, rec, own); x = np.array([n["spec"] for n in N], float)-np.array([n["fspec"] for n in N], float); Q = dB(np.maximum(x, 1e-14)/np.maximum(x[:, :18].sum(1), 1e-14)[:, None]); f = np.array([n["f0"] for n in N]); X = np.c_[l/10, np.log2(f)]; c = l-np.array([np.median(l[rec == r]) for r in rec]) if own else l
    louder = np.array([line(Q[:, b], X, rec if own else None) if len(N) >= 20 else (np.nan, np.nan) for b in range(NB)]); half = [hole(spectrum([n for n in N if n["rec"] % 2 == h])[0]) if sum(n["rec"] % 2 == h for n in N) >= 5 else None for h in (0, 1)]; soft, loud = np.percentile(c, [30, 70]); part = [hole(spectrum([n for n, q in zip(N, c) if ok(q)])[0]) for ok in (lambda q: q <= soft, lambda q: q >= loud)]
    return key, w, dict(L=L, over=over, hole=hole(L), half=half, part=part, B=B, C=C, m=m, louder=louder, n=len(N), secs=sum(n["sec"] for n in N), f0=float(np.median(f)), range=float(np.subtract(*np.percentile(l, [90, 10]))), jit=float(np.median([n["jit"] for n in N])))
NAME = {("w", 1): "women, sung", ("m", 1): "men, sung", ("w", 0): "women, spoken", ("m", 0): "men, spoken"}
def tables(P):
    """the numbers of one group of people, pooled"""
    g = lambda f: quart([f(p) for p in P]); reg = lambda f, way="B": [quart([np.nan if p[way][i] is None else f(p[way][i]) for p in P]) for i in range(NR)]; T = dict(people=len(P), stretches=int(sum(p["n"] for p in P)), minutes=round(sum(p["secs"] for p in P)/60, 1), pitch=g(lambda p: p["f0"]), jitter=g(lambda p: p["jit"]))
    T["spectrum"] = [g(lambda p: p["L"][b]) if np.mean([p["over"][b] > 3 for p in P]) >= .5 else None for b in range(NB)]; T["share of people whose band is 3 dB over the noise of the recording"] = [round(float(np.mean([p["over"][b] > 3 for p in P])), 2) for b in range(NB)]; T["band, for 10 dB louder"] = [g(lambda p: p["louder"][b][0]) for b in range(NB)]; T["band, per octave"] = [g(lambda p: p["louder"][b][1]) for b in range(NB)]
    H = [p["hole"] for p in P]; T["hole"] = {q: quart([h[q] for h in H]) for q in H[0]}; d = np.array([h["depth"] for h in H]); T["hole"]["share deeper than 3 dB"] = round(float((d > 3).mean()), 2); T["hole"]["share deeper than 6 dB"] = round(float((d > 6).mean()), 2); T["hole"]["share where 9-11.5 is stronger than 6-8 kHz"] = round(float(np.mean([h["over"] > 0 for h in H])), 2); T["hole"]["share where 9-11.5 is 5 dB stronger"] = round(float(np.mean([h["over"] > 5 for h in H])), 2); T["hole"]["share where 9-11.5 is 10 dB stronger than 6-8.5 kHz"] = round(float(np.mean([h["over85"] > 10 for h in H])), 2); T["hole"]["share whose spectrum comes back by 3, by 6 dB"] = [round(float(np.mean([h["valley"] > q for h in H])), 2) for q in (3, 6)]; T["hole"]["share of people with their valley at 4-5, 5-6, 6-7, 7-9 kHz"] = [round(float(np.mean([a <= h["valley_at"] < b for h in H])), 2) for a, b in ((4, 5), (5, 6), (6, 7), (7, 9))]; T["hole"]["share with their lowest band (5.5 to 8.5) at 5.5-6, 6-7, 7-8.5 kHz"] = [round(float(np.mean([a <= h["at"] < b for h in H])), 2) for a, b in ((5.5, 6), (6, 7), (7, 8.5))]
    h2 = [p["half"] for p in P if all(p["half"])]; T["hole"]["half of the recordings against the other: depth, frequency"] = [quart([abs(a["depth"]-b["depth"]) for a, b in h2]), quart([abs(a["at"]-b["at"]) for a, b in h2])]; T["hole"]["soft third"], T["hole"]["loud third"] = ({q: quart([p["part"][i][q] for p in P]) for q in ("depth", "over", "slope")} for i in (0, 1))
    T["level of the rest against the partials, dB"] = reg(lambda b: b["level"]); sure = lambda f: lambda b: f(b) if b["level"] > LEAK else np.nan; T["share of people whose rest is over -13 dB"] = [round(float(np.mean([p["B"][i] is not None and p["B"][i]["level"] > LEAK for p in P])), 2) for i in range(NR)]; T["depth once a turn"] = reg(sure(lambda b: abs(b["e"][0]))); T["depth twice a turn"] = reg(sure(lambda b: abs(b["e"][1]))); mid = lambda v: None if len(v := v[np.isfinite(v)]) < 5 else (lambda c: [round(float(q), 3) for q in (wrap(np.median(wrap(v-c))+c), *(np.percentile(wrap(v-c), [25, 75])+c))]+[len(v)])(np.angle(np.exp(2j*np.pi*v).mean())/2/np.pi)
    ang = lambda f, way="B": [mid(np.array([np.nan if p[way][i] is None else f(p[way][i]) for p in P], float)) for i in range(NR)]; T["strongest, turns after the partials at 2-4 kHz"] = ang(sure(lambda b: after(b["e"][0]) if abs(b["e"][0]) > .2 else np.nan)); T["twice a turn: strongest"] = ang(sure(lambda b: after(b["e"][1]) if b["e"][1] == b["e"][1] and abs(b["e"][1]) > .1 else np.nan)); T["partials of the same region: depth"] = reg(lambda b: abs(b["E"][0])); T["partials of the same region: depth twice"] = reg(lambda b: abs(b["E"][1])); T["partials of the same region: strongest"] = ang(lambda b: after(b["E"][0]))
    e = [[p["B"][i]["e"] for p in P if p["B"][i] and np.isfinite(p["B"][i]["e"][0]) and p["B"][i]["level"] > LEAK] for i in range(NR)]; T["mean gate, share of its mean at sixteen moments after the clock"] = [None if len(v) < 5 else [round(float(1+sum((np.nanmean([x[k] for x in v] or [0])*np.exp(-2j*np.pi*(k+1)*s/16)).real for k in (0, 1) if np.isfinite([x[k] for x in v]).any())), 2) for s in range(16)] for v in e]
    T["depth, width of the region not taken into account"] = reg(sure(lambda b: b["raw"][0])); T["what noise alone gives: median, 95 of 100"] = [None if len(q := [x for p in P if p["B"][i] for x in p["B"][i]["no"]]) < 20 else [round(float(v), 3) for v in np.percentile(q, [50, 95])] for i in range(NR)]; T["C: level"] = reg(lambda b: b["level"], "C"); T["C: depth once a turn"] = reg(sure(lambda b: abs(b["e"][0])), "C"); T["C: strongest"] = ang(sure(lambda b: after(b["e"][0]) if abs(b["e"][0]) > .2 else np.nan), "C")
    for nm, a, b in (("level, for 10 dB louder", 0, 0), ("level, per octave", 0, 1), ("depth, for 10 dB louder", 1, 0), ("depth, per octave", 1, 1)): T[nm] = [quart([p["m"][i, a, b] if p["B"][i] and p["B"][i]["level"] > LEAK else np.nan for p in P]) for i in range(NR)]
    return T
if __name__ == "__main__" and ARG[0] == "show":
    E = everybody(); out = {}
    with cf.ProcessPoolExecutor(CPUS) as ex: X = list(ex.map(person, [(k, w, N) for k, d in E.items() for w, N in d.items()], chunksize=2))
    pickle.dump(X, open(WORK+"/people.pk", "wb"))
    for key, nm in NAME.items():
        P = [(w, p) for k, w, p in X if k == key]; out[nm] = tables([p for _, p in P])
        for c in ("trained", "light", "actors"):
            q = [p for w, p in P if w[0] == c]
            if len(q) >= 5: out[f"{nm}, only {c}"] = tables(q)
    Y = [x for p in sorted(glob.glob(WORK+"/letter-*.pk")) for x in pickle.load(open(p, "rb")) if x[3] is not None]
    for (s, k), nm in NAME.items():
        V = np.array([x[3] for x in Y if x[1] == s and x[2] == k])
        if len(V) >= 5: out[nm]["through airs.py to the letter, regions up to 11.8 kHz"] = {q: [quart(V[:, j, i]) for i in range(10)] for j, q in enumerate(("pulse", "pulse of the harmonics", "later by turns", "level against the harmonics, dB"))}
    # the same person, spoken against sung
    D = {}; [D.setdefault((k[0], w), {}).__setitem__(k[1], p) for k, w, p in X]
    for s, nm in (("w", "women"), ("m", "men")): V = [d for (x, _), d in D.items() if x == s and len(d) == 2]; out[nm+", the same person sung less spoken"] = dict(people=len(V), spectrum=[quart([d[1]["L"][b]-d[0]["L"][b] for d in V]) for b in range(NB)], hole_depth=quart([d[1]["hole"]["depth"]-d[0]["hole"]["depth"] for d in V]), hole_apart_kHz=quart([abs(d[1]["hole"]["at"]-d[0]["hole"]["at"]) for d in V]), level=[quart([d[1]["B"][i]["level"]-d[0]["B"][i]["level"] if d[1]["B"][i] and d[0]["B"][i] else np.nan for d in V]) for i in range(NR)], depth=[quart([abs(d[1]["B"][i]["e"][0])-abs(d[0]["B"][i]["e"][0]) if d[1]["B"][i] and d[0]["B"][i] and min(d[1]["B"][i]["level"], d[0]["B"][i]["level"]) > LEAK else np.nan for d in V]) for i in range(NR)])
    if os.path.exists(WORK+"/check.json"): out["made-up voices whose breath is known"] = json.load(open(WORK+"/check.json"))
    json.dump(dict(what="pooled over people, one vote each: [median, lower quartile, upper quartile, how many people]; nothing for fewer than five. docs/research/top.md, tools/typical/top.py", bands_kHz=[[b/2, b/2+.5] for b in range(NB)], regions_Hz=ED, tables=out), open(ROOT+"/docs/research/top.json", "w"), separators=(",", ":"))
    for nm, T in out.items():
        if "made-up" in nm: continue
        print("\n=====", nm, {k: v for k, v in T.items() if k in ("people", "stretches", "minutes", "pitch", "jitter")})
        for k, v in T.items():
            if isinstance(v, list) and len(v) == NB: v = v[6:32]
            if k in ("hole",) or "letter" in k: [print("  ", a, b) for a, b in v.items()]
            elif isinstance(v, list) and len(v) in (26, NR) and isinstance(next((x for x in v if x), None), list): print(f"  {k[:46]:46s}", show(v), "\n"+" "*36+"quartiles ", " ".join("    -" if q is None else f"{q[1]:5.1f}" if len(v) == 26 else f"{q[1]:5.2f}" for q in v), "\n"+" "*46, " ".join("    -" if q is None or len(q) < 3 else f"{q[2]:5.1f}" if len(v) == 26 else f"{q[2]:5.2f}" for q in v)) if "sixteen" not in k else [print("   gate", q) for q in v]
            elif isinstance(v, list) and len(v) == 26: print(f"  {k[:46]:46s}", " ".join("    -" if q is None else f"{q:5.2f}" for q in v))
