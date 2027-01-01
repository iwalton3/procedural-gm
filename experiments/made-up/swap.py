"""KIND=high|warm|man python3 -I experiments/made-up/swap.py <clip of voices.py> <out folder> [settings.json]   which part of our voice is the "rubber tube"? A made-up person and ours say the same at the same moments, so their parts can be exchanged:
plain: ours as in the radio. tone: ours with the mean colour of the person, one filter that never moves. shape: ours with the shapes of the person's mouth, moment by moment; folds, breath, loudness of ours stay. turned: the person with the shapes of our mouth. person: untouched, through the same filter bank.
If `turned` sounds like the tube, it is in the shapes. If `shape` still does, it is in the folds and the breath."""
import sys, os, json, subprocess; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; import numpy as np, alike as A, beside as B; from scipy.io import wavfile
SR, NF, HOP = B.SR, 2048, 96; fr = np.arange(NF//2+1)*SR/NF
def shape(x, f0):
    """the shape without the partials, power, every 4 ms: three turns of the folds, smoothed over one partial (after CheapTrick, Morise 2015)"""
    out = []; q = np.arange(NF)/SR; q = np.minimum(q, NF/SR-q); y = np.pad(x, NF)
    for k, g in enumerate(f0):
        n = int(1.5*SR/g); c = NF+k*HOP; w = .5+.5*np.cos(np.pi*np.arange(-n, n+1)/n); s = y[c-n:c+n+1]*w; P = abs(np.fft.rfft(s/np.sqrt((w**2).sum()), NF))**2
        low = fr < g; P[low] = P[low]+np.interp(g-fr[low], fr, P); C = np.r_[0, np.cumsum(np.r_[P, P[-2:0:-1]])]*SR/NF; pos = np.interp(np.r_[fr+g/3], np.arange(len(C))*SR/NF-SR/NF/2, C)-np.where(fr-g/3 >= 0, np.interp(fr-g/3, np.arange(len(C))*SR/NF-SR/NF/2, C), -np.interp(g/3-fr, np.arange(len(C))*SR/NF-SR/NF/2, C)); P = np.maximum(pos/(2*g/3), 1e-12)
        c = np.fft.irfft(np.log(P)); z = np.pi*g*q; c = c*np.where(z > 0, np.sin(z)/np.maximum(z, 1e-9), 1)*(1.3-.3*np.cos(2*np.pi*q*g)); out.append(np.fft.rfft(c).real)
    return np.array(out)                                                    # log power
def through(x, H):
    """x through the filters H (log amplitude every 4 ms), each with the phase of a tube"""
    W = 960; w = np.sqrt(np.hanning(W+1)[:W]); y = np.pad(x, (W, NF+W)); out = np.zeros(len(y)+NF); sum_ = np.zeros(len(out))
    for k, h in enumerate(H):
        c = np.fft.irfft(h); c[1:NF//2] *= 2; c[NF//2+1:] = 0; a = W+k*HOP-W//2; s = np.fft.irfft(np.fft.rfft(y[a:a+W]*w, 2*NF)*np.exp(np.fft.rfft(c, 2*NF)), 2*NF)
        s = s[:NF+W]*np.r_[np.ones(NF), np.linspace(1, 0, W)]; out[a:a+len(s)] += s*(w.max()); sum_[a:a+W] += w
    return (out/max(sum_.max(), 1e-9))[W:W+len(x)]
def main(clip, OUT, as_):
    os.makedirs(OUT, exist_ok=True); T = A.read(clip); json.dump(T, open(OUT+"/said.json", "w")); s = A.node("serve", A.KIND); s.stdout.readline(); s.stdin.write(json.dumps({"from": OUT+"/said.json", "out": OUT+"/ours.wav", "as": as_})+"\n"); s.stdin.flush(); assert s.stdout.readline().strip() == "done"; s.stdin.close()
    a, b = B.load(clip), B.load(OUT+"/ours.wav"); n = min(len(a), len(b)); a, b = a[:n], b[:n]; b *= np.sqrt((a**2).mean()/(b**2).mean()); K = n//HOP; at = np.arange(K)*HOP/SR; f0 = 440*2**((np.interp(at, np.arange(len(T["pitch"]))*T["step"], T["pitch"])-69)/12); f0 = np.clip(f0, 70, 700)
    X, Y = shape(a, f0), shape(b, f0); lev = lambda Z: np.log(np.exp(Z)[:, fr < 9000].sum(1)+1e-9)[:, None]; la, lb = lev(X), lev(Y); D = ((X-la)-(Y-lb))/2; on = (la[:, 0] > np.percentile(la, 95)-3.5) & (lb[:, 0] > np.percentile(lb, 95)-3.5)
    cap = 3.2; soft = lambda H: cap*np.tanh(H/cap); fade = np.interp(fr, [0, 60, 90, 9500, 11000], [0, 0, 1, 1, .3]); calm = lambda H: np.apply_along_axis(lambda z: np.convolve(np.pad(z, 1, "edge"), [.25, .5, .25], "valid"), 0, H)
    from scipy.ndimage import gaussian_filter1d, median_filter
    def slow(H, ms=12):
        """the shapes without the flicker of the breath in them: smoothed over time, the more the higher"""
        G = gaussian_filter1d(median_filter(H, (3, 1)), ms/4, axis=0); return calm(H)+(G-calm(H))*np.interp(fr, [1500, 3500], [0, 1])
    Z = {"plain": b, "tone": through(b, np.repeat(soft(D[on].mean(0)*fade)[None], K, 0)), "shape": through(b, calm(soft(D*fade))), "slow": through(b, slow(soft(D*fade))), "turned": through(a, calm(soft(-D*fade))), "person": through(a, np.zeros_like(D))}
    for k, z in Z.items():
        wavfile.write(OUT+"/_.wav", SR, (z/abs(z).max()*.9*32767).astype(np.int16)); L = [l for l in subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", OUT+"/_.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr.splitlines() if "I:" in l][-1].split()[1]; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", OUT+"/_.wav", "-af", f"volume={-20-float(L)}dB", "-ar", "44100", "-ac", "2", f"{OUT}/{k}.wav"], check=True)
    q = lambda P, R: np.sqrt((((P-lev(P))-(R-lev(R)))[on][:, (fr > 150) & (fr < 8000)]**2).mean())*4.343
    print(os.path.basename(clip), "dB between the shapes, the person against:", " ".join(f"{k} {q(X, shape(B.load(f'{OUT}/{k}.wav')[:n], f0)):.1f}" for k in Z), "  ours against:", " ".join(f"{k} {q(Y, shape(B.load(f'{OUT}/{k}.wav')[:n], f0)):.1f}" for k in Z))
if __name__ == "__main__": main(sys.argv[1], sys.argv[2], json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {})
