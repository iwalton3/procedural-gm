"""KIND=.. python3 -I experiments/made-up/decoder.py <folder of made-up people> <folder with <clip>.wav.json> [@N]   Izzie: "my guess is it has inverse-fft type artifacting". Is the breath of the speech model real noise? In its S and SH, where nobody's folds move, against noise of ours filtered to the same spectrum and loudness, frame by frame: lines: how far a long average spectrum sticks out at multiples of 24000/n Hz (strides of a decoder) against the frequencies beside them, dB. beat: how strongly the loudness of the hiss repeats at the rates such decoders work with (frames a second), as share of its strength. crest: how peaked it is (Gaussian noise: kurtosis 3). near: how alike the loudness of regions 300 Hz apart moves within 20 ms (noise: 0)."""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; ARG = [a for a in sys.argv[1:] if a[0] != "@"]; MANY = int(([a[1:] for a in sys.argv[1:] if a[0] == "@"]+[48])[0]); FOLK, SAID = ARG; sys.argv = ["", "", ""]
import numpy as np, alike as A, beside as B; from scipy.signal import stft, istft, butter, sosfiltfilt, hilbert; import concurrent.futures as cf; SR = B.SR
def same(x, r):
    """noise with the spectrum of x, smoothed over 15 ms and 400 Hz"""
    f, t, X = stft(x, SR, nperseg=256, noverlap=192); P = abs(X)**2; k = np.hanning(11)[1:-1]; k /= k.sum(); P = np.array([np.convolve(p, k, "same") for p in P]); P = np.array([np.convolve(p, np.array([.25, .5, .25]), "same") for p in P.T]).T; _, _, N_ = stft(r.standard_normal(len(x)), SR, nperseg=256, noverlap=192); N_ /= np.sqrt((abs(N_)**2).mean()); return istft(N_*np.sqrt(P), SR, nperseg=256, noverlap=192)[1][:len(x)]
def job(n):
    x = B.load(f"{FOLK}/{n}"); T = json.load(open(f"{SAID}/{n}.json")); out = []; r = np.random.default_rng(len(n)*7+int(n.split("-t")[1].split("-")[0]))
    for m in T["notes"]:
        for q, a, b in m["phones"]:
            if q not in ("S", "SH", "F", "TH") or b-a < .07: continue
            i, j = int((a+.012)*SR), int((b-.012)*SR); s = x[max(0, i-1200):j+1200]; o = min(i, 1200); L = j-i; out.append((x[i:j], same(s, r)[o:o+L]))
    return out
def seen(L):
    res = {}; NF = 9600; P = np.zeros(NF//2+1); K = []; C = []; E = []; RATE = np.arange(20, 400, 2.5)
    for s in L:
        s = s-s.mean(); P += abs(np.fft.rfft(s*np.hanning(len(s)), NF))**2/(s**2).sum(); h = sosfiltfilt(butter(4, 3000, "high", fs=SR, output="sos"), s); u = h/(np.sqrt(np.convolve(h**2, np.hanning(481)/240.5, "same"))+1e-9); K.append((u**4).mean()/(u**2).mean()**2)
        e = u**2-(u**2).mean(); t = np.arange(len(e))/SR; w = np.hanning(len(e)); E.append([abs((e*w*np.exp(-2j*np.pi*f*t)).sum())**2/(w**2).sum()/(e**2).mean()/1 for f in RATE])
        Y = [abs(hilbert(sosfiltfilt(butter(3, (c-100, c+100), "band", fs=SR, output="sos"), s))) for c in (5000, 5300, 6000, 6300, 7000, 7300)]; C.append(np.mean([np.corrcoef(Y[i], Y[i+1])[0, 1] for i in (0, 2, 4)]))
    f = np.fft.rfftfreq(NF, 1/SR); D = 10*np.log10(P+1e-12); flat = np.array([np.median(D[max(0, i-60):i+61]) for i in range(len(D))]); R = D-flat; res["lines"] = {n: float(np.mean([R[int(round(m*SR/n/2.5))-1:int(round(m*SR/n/2.5))+2].max() for m in range(1, n) if 3000 < m*SR/n < 11500])) for n in (8, 10, 12, 16, 20, 32, 40, 48, 64, 80, 96)}; E = np.median(E, 0); res["beat"] = (RATE, E); res["kurt"] = float(np.median(K)); res["near"] = float(np.mean(C)); res["spread"] = float(R[(f > 3000) & (f < 11500)].std()); return res
if __name__ == "__main__":
    F = sorted(n[:-5] for n in os.listdir(SAID) if n.endswith(".wav.json") and os.path.exists(f"{FOLK}/{n[:-5]}"))[:MANY]
    with cf.ProcessPoolExecutor(12) as ex: L = [q for r in ex.map(job, F) for q in r]
    p, o = seen([a for a, _ in L]), seen([b for _, b in L]); print(A.KIND, len(L), "hisses. kurtosis", round(p["kurt"], 2), "noise", round(o["kurt"], 2), "| neighbours alike", round(p["near"], 3), "noise", round(o["near"], 3), "| roughness of the long spectrum", round(p["spread"], 2), "noise", round(o["spread"], 2))
    print(" lines at multiples of 24000/n:", " ".join(f"{n}:{p['lines'][n]:+.1f}/{o['lines'][n]:+.1f}" for n in p["lines"]), "(speech model/noise)"); r, e = p["beat"]; q = o["beat"][1]; k = np.argsort(-(e/q))[:8]; print(" loudness beats most at", " ".join(f"{r[i]:.0f} Hz x{e[i]/q[i]:.1f}" for i in sorted(k)), "| 25, 50, 75, 93.75, 100 Hz:", " ".join(f"x{(e/q)[np.argmin(abs(r-h))]:.1f}" for h in (25, 50, 75, 93.75, 100)))
