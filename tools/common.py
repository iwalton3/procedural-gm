import numpy as np, subprocess, pathlib
from scipy.signal import stft, get_window
ROOT = pathlib.Path(__file__).resolve().parent.parent; SR = 44100
def load(p):
    """any audio file -> float array (n, 2) at 44.1k"""
    raw = subprocess.run(["ffmpeg","-v","error","-i",str(p),"-f","f32le","-ac","2","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def onset(x, thr=0.02):
    """sample where a note starts: first 2 ms block above thr*peak"""
    m = np.abs(x).max(axis=1); b = len(m)//88; e = m[:b*88].reshape(b, 88).max(axis=1)
    return max(0, int(np.argmax(e > thr*e.max()))*88 - 44)
def split_scale(x, min_gap=0.9):
    """split a chromatic-scale recording into notes at sharp energy rises"""
    m = (x**2).mean(axis=1); h = 441; e = 10*np.log10(m[:len(m)//h*h].reshape(-1, h).mean(axis=1)+1e-12); out = []; last = -1e9
    for i in range(6, len(e)-3):
        if e[i:i+3].max() - e[i-6:i-1].mean() > 14 and e[i:i+3].max() > e.max()-28 and (i-last)*h/SR > min_gap: out.append(i*h); last = i
    return [x[max(0, a-200):b-600] for a, b in zip(out, out[1:]+[len(x)])]
def f0_near(x, guess, cents=80):
    n = min(len(x), SR); s = np.abs(np.fft.rfft(x[:n]*np.hanning(n), 1<<18)); f = np.arange(len(s))*SR/(1<<18); r = 2**(cents/1200)
    i = (f > guess/r) & (f < guess*r); return f[i][np.argmax(s[i])]
def partials(x, f0, n=24, B=0.0, t0=0.05, win=None, search=0.03, ratios=None):
    """per partial: (freq ratio, dB rel. strongest, T60 s of the early decay)"""
    win = win or int(SR*max(.08, min(.25, 6/f0))); hop = win//4; w = get_window("blackmanharris", win); pad = 1 << 16
    fr = [x[i:i+win]*w for i in range(int(t0*SR), min(len(x)-win, int(SR*2.8)), hop)]
    S = np.abs(np.fft.rfft(np.array(fr), pad, axis=1))/w.sum()*2; res = []
    for k in (ratios or range(1, n+1)):
        f = f0*k*np.sqrt(1+B*k*k) if not ratios else f0*k
        if f > 17000: break
        a, b = int(f*(1-search/ (1 if ratios else max(1, k/4)))*pad/SR), int(f*(1+search/(1 if ratios else max(1, k/4)))*pad/SR)+2
        pk = a+np.argmax(S[:3, a:b].mean(axis=0)); db = 20*np.log10(S[:, max(0,pk-2):pk+3].max(axis=1)+1e-9)
        top = db[:3].max(); use = db > max(top-35, -105); m = int(np.argmin(use)) if not use.all() else len(use)
        t60 = np.nan
        if m >= 4: sl = np.polyfit(np.arange(m)*hop/SR, db[:m], 1)[0]; t60 = -60/sl if sl < -.5 else np.inf
        res.append((pk*SR/pad/f0, top, t60))
    mx = max(r[1] for r in res); return [(a, b-mx, c) for a, b, c in res]
def sf_note(wav, i, slot=5.0): a = int(i*slot*SR); return wav[a:a+int(slot*SR)]
def fit_B(ps):
    k = np.arange(1, len(ps)+1); r = np.array([p[0] for p in ps]); g = np.array([p[1] for p in ps]) > -50
    y = (r/k)**2; 
    if g.sum() < 4: return 0
    c = np.polyfit(k[g]**2, y[g], 1); return c[0]/c[1]
