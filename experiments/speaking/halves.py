"""python3 -I experiments/speaking/halves.py <folder of reading.py> <our clips, LTG> <out folder> warm=.. man=..   which half of a voice gives it away: two clips with the same sounds at the same moments, and one property at a time from the other. For judge.py; <out>/<name>/<clip>.
o-env  ours, with the shape of the sound (40 bands, every 5 ms) of the reading      r-env  the reading, with the shape of ours      o-slow, r-slow  the same, only what holds for the whole clip
o-<class>  the reading, but these sounds are ours      r-<class>  ours, but these sounds are the reading's (vowel, nasal and glide, voiced, stop, hiss, quiet = the pauses)
p-<part>  ours, with only a part of what o-env does: the level or the shape alone, movements under or over 4 and 12 a second, some bands, some sounds; v-, c-: in what is sung and in the other consonants, over and under 12 a second; broad, fine: over how many bands (six an octave); half, over: too little and too much of it; chance: as much movement, at other moments"""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); RD, US, OUT = sys.argv[1:4]; A = dict(a.split("=", 1) for a in sys.argv[4:]); sys.argv = ["", RD]; import numpy as np, soundfile as sf; from beside_one import load, SR, CLASS; import concurrent.futures as cf
H, N = 120, 480; W = np.sqrt(np.hanning(N+1)[:N]); F = np.fft.rfftfreq(N, 1/SR); ED = np.array([90*(11500/90)**(i/41) for i in range(42)]); MEL = np.array([np.clip(np.minimum((F-a)/(b-a), (c-F)/(c-b)), 0, None) for a, b, c in zip(ED, ED[1:], ED[2:])]); MEL[MEL.sum(1) == 0, 0] = 1; MID = ED[1:-1]
def stft(x): x = np.pad(x, N); return np.array([np.fft.rfft(x[i:i+N]*W) for i in range(0, len(x)-N, H)])
def back(X, n):
    y, w = np.zeros(len(X)*H+N), np.zeros(len(X)*H+N)
    for i, f in enumerate(X): y[i*H:i*H+N] += np.fft.irfft(f, N)*W; w[i*H:i*H+N] += W*W
    return (y/np.maximum(w, .1))[N:N+n]
def env(X):
    """shape without the partials: they lie closer than the bands under 1 kHz, so three frames and wide bands"""
    P = np.abs(X)**2; P = (np.vstack([P[:1], P[:-1]])+2*P+np.vstack([P[1:], P[-1:]]))/4; return 10*np.log10(P@MEL.T/np.maximum(MEL.sum(1), 1e-9)+1e-9)
def shape(X, D): G = np.array([np.interp(np.log(np.maximum(F, 60)), np.log(MID), d) for d in np.clip(D, -30, 30)]); return X*10**(G/20)
def one(r):
    R = json.load(open(r)); b = os.path.basename(r)[:-5]; k, c = b.split("-", 1)
    if k not in A: return
    x, y = load(f"{A[k]}/{c}.wav"), load(f"{US}/{b}.wav"); n = min(len(x), len(y)); x, y = x[:n], y[:n]; y = y*np.sqrt((x**2).mean()/(y**2).mean()); X, Y = stft(x), stft(y); Ex, Ey = env(X), env(Y); loud = Ex.max(1) > Ex.max()-45; sl = Ex[loud].mean(0)-Ey[loud].mean(0); res = {}
    res["o-env"] = back(shape(Y, Ex-Ey), n); res["r-env"] = back(shape(X, Ey-Ex), n); res["o-slow"] = back(shape(Y, np.tile(sl, (len(Y), 1))), n); res["r-slow"] = back(shape(X, np.tile(-sl, (len(X), 1))), n); ys = res["o-slow"]
    lab = np.array(["quiet"]*n, dtype=object); G = dict(vowel=CLASS["vowel"], soft=CLASS["nasal"] | CLASS["glide"], voiced=CLASS["voiced"], stop=CLASS["stop"], hiss=CLASS["hiss"])
    for p, a, z in R["phones"]: lab[int(a*SR):int(z*SR)] = next(q for q, S in G.items() if p in S)
    D = Ex-Ey; lev = D.mean(1, keepdims=True); smooth = lambda D, hz: np.apply_along_axis(lambda v: np.convolve(np.pad(v, 400, "edge"), (lambda w: w/w.sum())(np.exp(-.5*(np.arange(-200, 201)*H/SR*2*np.pi*hz/1.177)**2)), "same")[400:-400], 0, D); s4, s12 = smooth(D, 4), smooth(D, 12); fl = lab[np.minimum(n-1, np.arange(len(X))*H)]; on = lambda q: np.convolve((fl == q).astype(float), [.25, .5, .25], "same")[:, None]
    P_ = dict(level=np.repeat(lev, D.shape[1], 1), shape=D-lev, under4=s4, under12=s12, over12=D-s12, over4=D-s4, low=D*(MID < 900), mid=D*((MID >= 900) & (MID < 3000)), high=D*((MID >= 3000) & (MID < 6000)), top=D*(MID >= 6000)); P_.update({"in-"+q: D*on(q) for q in [*G, "quiet"]}); P_["sounds"] = D*(1-on("quiet")); singing = np.clip(on("vowel")+on("soft"), 0, 1); wide = lambda D, s: np.array([np.convolve(np.pad(r, 12, "edge"), (lambda w: w/w.sum())(np.exp(-.5*(np.arange(-12, 13)/s)**2)), "valid") for r in D]); draw = np.random.default_rng(3)
    P_.update({"v-all": D*singing, "v-fast": (D-s12)*singing, "v-slow": s12*singing, "c-all": D*(1-singing), "c-fast": (D-s12)*(1-singing), "c-slow": s12*(1-singing), "broad4": wide(D, 4), "broad2": wide(D, 2), "broad1": wide(D, 1), "fine1": D-wide(D, 1), "fine2": D-wide(D, 2), "fine4": D-wide(D, 4), "half": .5*D, "over": 1.3*D})
    Z = np.fft.rfft(D-D.mean(0), axis=0); P_["chance"] = np.fft.irfft(np.abs(Z)*np.exp(2j*np.pi*draw.random((len(Z), 1)))*np.exp(1j*np.angle(Z)), len(D), axis=0)   # the same movements in every band and between them, at other moments
    for q, d in P_.items(): res["p-"+q] = back(shape(Y, d), n)
    ram = np.hanning(int(.012*SR)); ram /= ram.sum()
    for q in [*G, "quiet"]: m = np.convolve((lab == q).astype(float), ram, "same"); res["o-"+q] = x*(1-m)+ys*m; res["r-"+q] = ys*(1-m)+x*m
    for w, z in res.items(): os.makedirs(f"{OUT}/{w}", exist_ok=True); z = z*.08/np.sqrt((z**2).mean()); sf.write(f"{OUT}/{w}/{c}.wav", np.clip(z, -1, 1), SR)
if __name__ == "__main__":
    with cf.ProcessPoolExecutor(4) as ex: list(ex.map(one, sorted(glob.glob(RD+"/*.json"))))
