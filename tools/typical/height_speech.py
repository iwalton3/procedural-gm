"""python3 -I tools/typical/height_speech.py lay|read|show   the same people speak and sing the same two sentences (RAVDESS, 24 actors): what differs in the vowels at comparable pitch and loudness.
lay: when every sound is said (phones.py). read: for every voiced sound its pitch, loudness, partials, the shape without partials at five moments, how alike one turn of the folds is to the next. Both keep their results in work/women-men (ignored by git). show: pooled numbers over actors, women and men apart."""
import sys, os, re, json, pathlib, subprocess, pickle; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import numpy as np
ROOT = pathlib.Path(__file__).resolve().parents[2]; TS = ROOT/"refs/typical-singing"; HERE = TS/"work/women-men"; LAID = HERE/"height-laid.json"; TOK = HERE/"height-tokens.pkl"
SAID = {"01": "K IH D Z|AA R|T AO K IH NG|B AY|DH AH|D AO R", "02": "D AO G Z|AA R|S IH T IH NG|B AY|DH AH|D AO R"}
FILES = lambda: [(m, p) for m, d in ((0, "ravdess-speech"), (1, "ravdess-song")) for p in sorted((TS/d).glob("*.flac")) if p.stem[6:8] in ("01", "02", "03", "04", "05", "06")]
def wave(p, sr): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def lay():
    import phones, voice, concurrent.futures as cf; M = phones.Model(); F = FILES(); out = {}
    with cf.ProcessPoolExecutor(8) as ex: X = ex.map(prepare, [p for _, p in F], chunksize=16)
    for (m, p), (slow, x, a, b) in zip(F, X): sc, o = phones.lay(M, M.scores(x, None)[a:b], [q.split() for q in SAID[p.stem.split("-")[4]].split("|")]); out[p.stem] = dict(score=float(sc), sounds=[(w, q, (u+a)/100*slow, (v+a)/100*slow) for w, q, u, v in o])
    LAID.write_text(json.dumps(out)); print(len(out), "lines laid")
def prepare(p):
    """16 kHz, high voices played slower, because the model hardly knows them; from where to where somebody speaks"""
    import voice; x = wave(p, voice.SR); f, _ = voice.pitch(x/abs(x).max()); f0 = np.median(f[f > 0]) if (f > 0).any() else 150; s = min(1, 210/f0); y = np.interp(np.arange(0, len(x), voice.SR/16000*s), np.arange(len(x)), x); y /= abs(y).max(); e = np.array([np.sqrt((y[k*160:k*160+400]**2).mean()) for k in range(len(y)//160)]); on = np.flatnonzero(e > .03*np.percentile(e, 98)); return s, y.astype(np.float32), max(0, on[0]-15), min(len(e), on[-1]+15)
HZ = np.geomspace(120, 10000, 120); BAND = [(100, 1000), (1000, 2000), (2000, 3500), (3500, 5000), (5000, 8000)]; HM = 60
def shape(x, sr, at, g, NF=4096):
    """the shape without the partials at the sample `at`, dB on HZ, each point as strong as the region of one partial around it (CheapTrick, as in experiments/made-up/swap.py)"""
    n = int(1.5*sr/g); s = x[at-n:at+n+1]; w = .5+.5*np.cos(np.pi*np.arange(-n, n+1)/n); fr = np.arange(NF//2+1)*sr/NF; P = abs(np.fft.rfft(s*w/np.sqrt((w**2).sum()), NF))**2; low = fr < g; P[low] += np.interp(g-fr[low], fr, P); C = np.r_[0, np.cumsum(np.r_[P[:0:-1], P])]*sr/NF; k = np.r_[-fr[:0:-1], fr]; k = np.r_[k-sr/NF/2, k[-1]+sr/NF/2]
    P = np.maximum((np.interp(np.minimum(fr+g/3, sr/2), k, C)-np.interp(fr-g/3, k, C))/(2*g/3), 1e-14); q = np.arange(NF)/sr; q = np.minimum(q, NF/sr-q); c = np.fft.irfft(np.log(P)); c *= np.sinc(g*q)*(1.3-.3*np.cos(2*np.pi*q*g)); return np.interp(HZ, fr, np.fft.rfft(c).real*4.343)
def tokens(a):
    """every sound with voice of one recording"""
    import voice; from scipy.signal import butter, sosfiltfilt, resample_poly; m, p, L = a; sr = voice.SR; x = wave(p, sr); pk = abs(x).max(); f, _ = voice.pitch(x/pk); lev = voice.level(x, 80, 15000); FR = voice.FR; n = min(len(f), len(lev)); up = resample_poly(x, 2, 1); up = np.pad(up, 8192); B = [sosfiltfilt(butter(3, b, "band", fs=2*sr, output="sos"), up) for b in BAND]; out = []; meta = p.stem.split("-"); S = L["sounds"]
    for j, (w, q, u, v) in enumerate(S):
        i0, i1 = int(u*FR), min(int(v*FR), n)
        if q not in ("IH", "AO", "AA", "AY", "AH", "R", "NG", "D", "Z", "G", "DH") or i1-i0 < 4: continue
        k = np.arange(i0, i1); on = k[f[k] > 0]
        if len(on) < 4: continue
        d = dict(mode=m, actor=int(meta[6]), how=meta[2:4], line=meta[4], word=w, sound=q, j=j, before=S[j-1][1] if j else "SIL", after=S[j+1][1] if j+1 < len(S) else "SIL", dur=v-u, voiced=len(on)/len(k), f=f[on].astype(np.float32), lev=lev[on].astype(np.float32), first=float((on[0]-i0)/FR)); mid = on[len(on)//4:len(on)-len(on)//4]; d["f0"] = float(np.median(f[mid])); d["l"] = float(np.median(lev[mid]))
        T5 = on[np.round(np.linspace(.1, .9, 5)*(len(on)-1)).astype(int)]; X = np.pad(x, 4096); d["S"] = np.array([shape(X, sr, 4096+t*voice.HOP, f[t]) for t in T5], np.float32)
        if q in ("IH", "AO", "AA", "AY", "AH", "NG", "R"):
            fr = on if q in ("AY", "R") else mid; Tk = [shape(X, sr, 4096+t*voice.HOP, f[t]) for t in fr[::2]]; d["track"] = np.array(Tk, np.float16); P, N, C = [], [], []
            for t in mid[::3]:
                c = 8192+2*t*voice.HOP; per = 2*sr/f[t]; lo, hi = int(per*.92), int(per*1.08)+2; h = int(per/2)+1; ref = B[0][c-h:c+h]; R = np.array([(ref*B[0][c-h+g:c+h+g]).sum()/np.sqrt((ref**2).sum()*(B[0][c-h+g:c+h+g]**2).sum()+1e-20) for g in range(lo, hi)]); g = lo+int(R.argmax()); C.append([(b[c-h:c+h]*b[c-h+g:c+h+g]).sum()/np.sqrt((b[c-h:c+h]**2).sum()*(b[c-h+g:c+h+g]**2).sum()+1e-20) for b in B])
                # partials: four turns, a Hann window has its zeros on the neighbours; what lies half way is noise
                per = float(g); M = int(4*per); s = up[c-M//2:c-M//2+M]; W = np.hanning(M+1)[:M]; e = np.exp(-2j*np.pi*np.outer(np.arange(2, 4*HM+4)/4/per, np.arange(M))); A = abs(e@(s*W)*2/W.sum())**2; P.append(A[2::4][:HM]); N.append((A[0::4][:HM]+A[4::4][:HM])/2)
            d["P"] = (10*np.log10(np.median(P, 0)+1e-14)).astype(np.float32); d["N"] = (10*np.log10(np.median(N, 0)+1e-14)).astype(np.float32); d["alike"] = np.median(C, 0)
        out.append(d)
    return out
def read():
    import concurrent.futures as cf; L = json.loads(LAID.read_text())
    with cf.ProcessPoolExecutor(11) as ex: R = [d for q in ex.map(tokens, [(m, p, L[p.stem]) for m, p in FILES() if p.stem in L], chunksize=8) for d in q]
    pickle.dump(R, open(TOK, "wb")); print(len(R), "sounds")
if __name__ == "__main__": dict(lay=lay, read=read)[sys.argv[1]]() if sys.argv[1] in ("lay", "read") else __import__("height_show").main()
