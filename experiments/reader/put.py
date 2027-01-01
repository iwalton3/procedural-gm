"""functions for the others: the shape of a sound (40 bands every 10 ms, hear.py) laid on one of our clips. The clip keeps its folds, its breath and its colour; only how the shape moves comes from elsewhere"""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np, soundfile as sf, hear as H
SR, N, HOP = 24000, 480, 120; W = np.sqrt(np.hanning(N+1)[:N]); FR = np.fft.rfftfreq(N, 1/SR); LM = np.log(H.MID); LF = np.log(np.maximum(FR, 60)); VOW = set("AA AE AH AO AY EH ER EY IH IY OW UH UW".split())
def load(f): x, sr = sf.read(f); x = x if x.ndim == 1 else x.mean(1); return x if sr == SR else __import__("scipy.signal").signal.resample_poly(x, SR//np.gcd(SR, sr), sr//np.gcd(SR, sr))
def vowels(ph, a, b, n):
    m = np.zeros(n, bool)
    for p, x, z in zip(ph, a, b):
        if p in VOW: m[int(x*100)+1:max(int(x*100)+2, int(z*100))] = True
    return m
def own(E, m): return E-E[m[:len(E)]].mean(0)
def put(y, f0, D, m, most=22, less=24):
    """y: our clip, f0: its pitch every 5 ms, D: the wanted shape against the mean of its vowels, m: frames of vowels"""
    Eo = H.shape(y, f0); n = min(len(Eo), len(D)); G = np.clip(D[:n]-(Eo[:n]-Eo[:n][m[:n]].mean(0)), -less, most); quiet = np.clip((D[:n].max(1)+38)/8, 0, 1)*np.clip((Eo[:n].max(1)-Eo.max()+62)/8, 0, 1); G = G*quiet[:, None]; x = np.pad(y, N); k = (len(x)-N)//HOP; F = np.stack([np.fft.rfft(x[i*HOP:i*HOP+N]*W) for i in range(k)]); t = np.clip(((np.arange(k)*HOP+N/2-N)/SR)*100, 0, n-1.001); i = t.astype(int); u = (t-i)[:, None]; g = G[i]*(1-u)+G[np.minimum(i+1, n-1)]*u; g = np.array([np.interp(LF, LM, q) for q in g]); F = F*10**(g/20); o = np.zeros(len(x)); w = np.zeros(len(x))
    for i in range(k): o[i*HOP:i*HOP+N] += np.fft.irfft(F[i], N)*W; w[i*HOP:i*HOP+N] += W*W
    o = (o/np.maximum(w, .1))[N:N+len(y)]; return o*.08/np.sqrt((o[np.abs(o) > 1e-3]**2).mean())
