"""what the scripts of this folder share: a clip of a made-up reader and ours with the same sounds, pitch and loudness (readers.py, experiments/speaking/reader.mjs), both cut into 40 bands every 5 ms, and in each of them how much is partials and how much is noise.
The noise is what lies in the valleys: the sound is stretched until every turn of the folds lasts equally long, then a window of four turns has a zero between any two partials. Below about 1 kHz it is mostly unsteadiness of the partials, in our voice as in theirs, so ours is measured in the same way and never taken from its known parts."""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "../reader")); import numpy as np, soundfile as sf; from scipy.signal import resample_poly; from hear import shape, MID
SR = 24000; HOP = 120; N = 480; P = 256; W = np.sqrt(np.hanning(N+1)[:N]); F = np.fft.rfftfreq(N, 1/SR); LF, LM = np.log(np.maximum(F, 60)), np.log(MID); VOW = set("AA AE AH AO AY EH ER EY IH IY OW UH UW".split()); PARTS = ("folds", "breath", "hiss", "gasp", "air")
def load(f, n=None):
    x, sr = sf.read(f); x = x if x.ndim == 1 else x[:, 0]
    if sr != SR: from math import gcd; g = gcd(SR, sr); x = resample_poly(x, SR//g, sr//g)
    return x if n is None else np.pad(x, (0, max(0, n-len(x))))[:n]
def stft(x): x = np.pad(x, N); k = (len(x)-N)//HOP; return np.fft.rfft(x[np.arange(k)[:, None]*HOP+np.arange(N)]*W, axis=1)
def back(X, n):
    y, w = np.zeros(len(X)*HOP+N), np.zeros(len(X)*HOP+N)
    for i, f in enumerate(np.fft.irfft(X, N, axis=1)): y[i*HOP:i*HOP+N] += f*W; w[i*HOP:i*HOP+N] += W*W
    return (y/np.maximum(w, .1))[N:N+n]
def gain(G, k):
    """dB in bands, frame q at q*5 ms -> factors for the k frames of stft(), whose middles lie at i*HOP+N/2-N"""
    t = np.clip(np.arange(k)-N/2/HOP, 0, len(G)-1.001); i = t.astype(int); u = (t-i)[:, None]; g = G[i]*(1-u)+G[np.minimum(i+1, len(G)-1)]*u; b = np.clip((LF-LM[0])/(LM[1]-LM[0]), 0, 38.999); j = b.astype(int); v = b-j; return 10**((g[:, j]*(1-v)+g[:, j+1]*v)/20)
def turned(x, f0):
    """x stretched to P samples a turn, and at which of them every 5 ms lies"""
    up = resample_poly(x, 3, 1); t5 = np.arange(len(f0))*HOP/SR; t = np.arange(len(x))/SR; ph = np.concatenate([[0], np.cumsum(np.interp(t, t5, f0))[:-1]])/SR; m = np.arange(int(ph[-1]*P)); at = np.interp(m/P, ph, t)*SR*3; return np.interp(at, np.arange(len(up)), up), np.interp(t5, t, ph)*P
HANN = .5+.5*np.cos(2*np.pi*(np.arange(4*P)-2*P)/(4*P))
def shares(x, f0, voiced):
    """how much of every band is noise, 0 to 1, every 5 ms; 1 where there is no voice"""
    w, at = turned(x, f0); c = np.round(at).astype(int); w = np.pad(w, 4*P); X = np.abs(np.fft.rfft(w[(c[:, None]+4*P)+np.arange(4*P)-2*P]*HANN, axis=1))**2; ker = np.array([1, 2, 1])/4; X = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 1, "edge"), ker, "valid"), 0, X); out = np.ones((len(f0), 40)); k = np.arange(X.shape[1])
    for q in np.flatnonzero(voiced):
        f = k*f0[q]/4; top = f < 11800; lf = np.log(np.maximum(f[top], 30)); wide = np.maximum(np.log(MID[1]/MID[0]), 1.6*f0[q]/MID)[:, None]; g = np.clip(1-np.abs(lf[None]-LM[:, None])/wide, 0, None); v = (k[top] % 4 == 2); n = (g[:, v]*X[q, top][v]).sum(1)/np.maximum(g[:, v].sum(1), 1e-9); a = (g*X[q, top]).sum(1)/np.maximum(g.sum(1), 1e-9); out[q] = np.clip(n/np.maximum(a, 1e-20), 1e-5, 1)
    return out
class Pair:
    def __init__(s, reading):
        R = json.load(open(reading)); s.R = R; s.name = os.path.basename(reading)[:-5]; s.kind = ["man", "warm", "high"].index(R["kind"]); D = os.path.dirname(reading);  s.x = load(f"{D}/{s.name}.wav"); s.n = n = len(s.x); O = os.path.join(D, "../ours", s.name); s.parts = {p: load(f"{O}.{p}.wav", n) for p in PARTS if os.path.exists(f"{O}.{p}.wav")}; s.folds = s.parts["folds"]; s.noise = sum(v for k, v in s.parts.items() if k != "folds"); s.y = s.folds+s.noise
        k = n//HOP; s.f0 = np.resize(440*2**((np.array(R["key5"])-69)/12), k); s.v = np.resize(np.array(R["voiced"]), k) > 0; s.ph = R["phones"]; s.t = np.arange(k)*.005; m = np.zeros(k, bool)
        for p, a, b in s.ph: m[(s.t >= a+.005) & (s.t < b)] |= p in VOW
        s.vow = m; f = np.where(s.v, s.f0, 0); s.Ex, s.Ey = [shape5(z, f) for z in (s.x, s.y)]
def shape5(z, f): return shape(z, np.repeat(f, 2), H=HOP)      # shape() takes every other value of a track of 5 ms for its 10
def level(z): return z*.08/np.sqrt((z[np.abs(z) > 1e-3]**2).mean())
def save(d, name, z): os.makedirs(d, exist_ok=True); sf.write(f"{d}/{name}.wav", np.clip(level(z), -1, 1), SR)
def wanted(s, much=30):
    """dB that every band of ours needs to move as theirs does; our own colour stays"""
    k = min(len(s.Ex), len(s.Ey)); D = s.Ex[:k]-s.Ex[:k][s.vow[:k]].mean(0)-s.Ey[:k]+s.Ey[:k][s.vow[:k]].mean(0); return np.clip(D, -much, much)
Q = 512
class Turns:
    """a clip turn by turn: x = harmonic part (what stays the same from turn to turn) + the rest. cyc: spectrum of every turn of the harmonic part"""
    def __init__(s, x, f0, voiced):
        s.n = len(x); t5 = np.arange(len(f0))*HOP/SR; t = np.arange(s.n)/SR; s.ph = np.concatenate([[0], np.cumsum(np.interp(t, t5, f0))[:-1]])/SR; s.m = int(np.ceil(s.ph[-1]))+1; up = resample_poly(x, 4, 1); at = np.interp(np.arange(s.m*Q)/Q, s.ph, t, right=t[-1])*SR*4; s.w = np.interp(at, np.arange(len(up)), up).reshape(s.m, Q)
        on = np.convolve(np.interp(t, t5, voiced.astype(float)), np.ones(240)/240, "same"); s.on = np.clip(on*2-1, 0, 1); k = np.array([1, 2, 3, 2, 1])/9; pad = np.pad(s.w, ((2, 2), (0, 0)), "edge"); s.h = sum(a*pad[i:i+s.m] for i, a in enumerate(k)); s.C = np.fft.rfft(s.h, axis=1); s.har = s.unturn(s.h)*s.on; s.rest = x-s.har
    def unturn(s, w):
        """back in time: w[turn, place within it], blended from turn to turn"""
        up = resample_poly(w.ravel(), 2, 1); return np.interp(s.ph*Q*2, np.arange(len(up)), up)
    def sing(s, C):
        """a sound out of spectra of turns; every turn fades into the next one"""
        c = np.fft.irfft(C, Q, axis=1); u = np.arange(Q)/Q; g = .5-.5*np.cos(np.pi*u); nx = np.vstack([c[1:], c[-1:]]); mid = Q//2; r = np.roll(c, 0, 1); a = np.zeros_like(c); pv = np.vstack([c[:1], c[:-1]]); f = np.where(u < .5, .5-.5*np.cos(np.pi*(u+.5)), 1); b = np.where(u >= .5, .5+.5*np.cos(np.pi*(u-.5)), 1)
        a = np.where(u < .5, r*f+pv*(1-f), r*b+nx*(1-b)); return s.unturn(a)*s.on
def match(z, want, f, k):
    """z with the 40 bands of another sound (both without partials in the shape)"""
    G = np.clip(want[:k]-shape5(z, f)[:k], -40, 40); Z = stft(z); return back(Z*gain(G, len(Z)), len(z))
