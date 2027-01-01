"""python3 tools/realsing.py: measure held notes from real female singers (VocalSet) and from our voices with the same yardstick."""
import sys, re, json, pathlib, concurrent.futures as cf; from common import *
HOP = 220; BANDS = [(1500,3000),(3000,5000),(5000,8000),(8000,12000)]
def f0track(x, lo=170, hi=900, W=1764):
    """autocorrelation pitch, every 5 ms; 0 where unvoiced"""
    fr = np.lib.stride_tricks.sliding_window_view(np.pad(x, (W//2, W)), W)[::HOP][:len(x)//HOP]*np.hanning(W); S = np.abs(np.fft.rfft(fr, 4096))**2; r = np.fft.irfft(S)[:, :W//2]; w = np.fft.irfft(np.abs(np.fft.rfft(np.hanning(W), 4096))**2)[:W//2]
    r = r/(r[:, :1]+1e-12)/(w/w[0]+1e-3); a, b = int(SR/hi), int(SR/lo); seg = r[:, a:b]; best = seg.max(axis=1, keepdims=True); k = a+np.argmax((seg > .93*best) & (seg >= np.roll(seg, 1, 1)) & (seg >= np.roll(seg, -1, 1)), axis=1)
    y0, y1, y2 = r[np.arange(len(r)), k-1], r[np.arange(len(r)), k], r[np.arange(len(r)), k+1]; d = .5*(y0-y2)/(y0-2*y1+y2-1e-12); f = SR/(k+np.clip(d, -.5, .5)); e = np.sqrt((fr**2).mean(axis=1)); return np.where((best[:, 0] > .8) & (e > .08*e.max()), f, 0)
def notes(x, need):
    """stretches where the pitch stays within a tone, trimmed at both ends"""
    f = f0track(x); c = 1200*np.log2(np.maximum(f, 1)/440); out = []; i = 0
    while i < len(c):
        if not f[i]: i += 1; continue
        j = i; m = c[i]
        while j < len(c) and f[j] and abs(c[j]-m) < 130: m += (c[j]-m)*.05; j += 1
        if (j-i)*HOP/SR > need: out.append((i, j))
        i = max(j, i+1)
    return f, out
def measure(x, f, i, j):
    a, b = i+int(.12*SR/HOP), j-int(.08*SR/HOP); 
    if b-a < 60: return None
    b = min(b, a+400); s = x[a*HOP:b*HOP]; fs = f[a:b]; t = np.arange(len(s))/SR; fi = np.interp(np.arange(len(s))/HOP, np.arange(len(fs)), fs); ph = 2*np.pi*np.cumsum(fi)/SR; f0 = np.exp(np.log(fs).mean()); W = 1024; w = np.hanning(W); w /= w.sum(); H = []; Hn = []
    for h in range(1, 29):
        if h*f0 > 14000: break
        z = np.convolve(s*np.exp(-1j*h*ph), w, "valid")[::HOP]; H.append(2*np.abs(z)); z2 = np.convolve(s*np.exp(-1j*(h+.5)*ph), w, "valid")[::HOP]; Hn.append(2*np.abs(z2))   # on the harmonic, and halfway to the next = noise
    H, Hn = np.array(H), np.array(Hn); P = (H**2).mean(axis=1); L = 10*np.log10(P/P.sum()+1e-9); N = 10*np.log10((Hn**2).mean(axis=1)/P.sum()+1e-9); c = 1200*np.log2(fs/f0); q = np.arange(len(c)); d = c-np.polyval(np.polyfit(q, c, 2), q)
    S = np.abs(np.fft.rfft(d*np.hanning(len(d)), 4096)); fq = np.arange(len(S))*SR/HOP/4096; m = (fq > 3.8) & (fq < 8.5); pk = np.argmax(S*m); low = (fq > .4) & (fq < 3); hd = 20*np.log10(H[:12]+1e-7); hd = hd-hd.mean(axis=1, keepdims=True)
    smooth = np.convolve(c, np.ones(9)/9, "same"); return dict(f0=f0, L=L.tolist(), N=N.tolist(), vib=2*S[pk]/np.hanning(len(d)).sum(), rate=fq[pk], drift=float(np.sqrt((np.convolve(d, np.ones(40)/40, "valid")**2).mean())), flutter=float((c-smooth)[8:-8].std()), move=[float(v) for v in hd.std(axis=1)], loud=float((20*np.log10(np.sqrt(np.convolve(s**2, np.ones(882)/882, "valid")[::HOP])+1e-7)).std()))
def job(a):
    p, who, style, vow = a; x = load(p).mean(axis=1); f, N = notes(x, .45); return [dict(m, who=who, style=style, v=vow) for i, j in N if (m := measure(x, f, i, j))]
if __name__ == "__main__":
    J = [(p, m[1], m[2]+"_"+m[3], m[4]) for p in sorted((ROOT/"refs/vocalset").glob("*.wav")) if (m := re.match(r"(f\d+)_(long|scales)_(straight|vibrato)_([aeiou])", p.name))]
    keep = []; old = ROOT/"out/realsing.json"; V = sys.argv[1:] or ["high", "pop"]
    if len(sys.argv) > 1 and old.exists(): keep = [r for r in json.loads(old.read_text()) if r["who"] not in V]; J = []          # name voices to remeasure only those
    J += [(ROOT/f"out/vow_{v}_{q}.wav", v, "ours", q) for v in V for q in "aeiou"]
    with cf.ProcessPoolExecutor(14) as ex: R = sum(ex.map(job, J, chunksize=4), keep)
    (ROOT/"out/realsing.json").write_text(json.dumps(R)); print(len(J), "files,", len(R), "held notes from", len({r["who"] for r in R if r["style"] != "ours"}), "singers")
