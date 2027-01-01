"""KIND=warm|high|man python3 -I experiments/made-up/partials.py <folder of between.py> <the clip of the made-up person>   how strong each of the lowest partials is against the whole voice, for every rung against the person: on average (a colour), and from moment to moment (how far it moves, how much of that is the movement of the person). Izzie on the rules: "the fundamentals of the harmonics"."""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; D, CLIP = sys.argv[1:3]; sys.argv = ["", "", ""]; import numpy as np, alike as A, beside as B; SR = B.SR
T = json.load(open(D+"/said.json")); key = np.array(T["pitch"]); W = 1536; w = np.hanning(W); NF = 8192
def partials(x, H=8):
    out = []
    for k, m in enumerate(key):
        g = 440*2**((m-69)/12); c = int(k*T["step"]*SR); s = x[max(0, c-W//2):c+W//2]
        if len(s) < W: out.append([np.nan]*(H+2)); continue
        P = abs(np.fft.rfft(s*w, NF))**2; f = lambda a, b: P[int(a*NF/SR):int(b*NF/SR)+1]; al = f(70, 9000).sum(); out.append([10*np.log10(f((h-.3)*g, (h+.3)*g).sum()/al+1e-7) for h in range(1, H+1)]+[10*np.log10(f(2500, 9000).sum()/al+1e-7), 10*np.log10(al+1e-9)])
    return np.array(out)
a = partials(B.load(CLIP)); hz = A.follow(B.load(CLIP), *A.RANGE[A.KIND]); v = np.interp(np.arange(len(key))*T["step"], np.arange(len(hz))*.005, (hz > 0).astype(float)) > .99; on = v & (a[:, -1] > np.nanpercentile(a[:, -1], 95)-22)
print(A.KIND, on.sum(), "moments, pitch", round(440*2**((np.median(key[on])-69)/12)), "Hz; partials 1-8, then all over 2.5 kHz. Person, dB:", *np.nanmean(a[on], 0)[:-1].round(1))
for r in "3abcmd5":
    f = f"{D}/{r}.wav"
    if not os.path.exists(f): continue
    b = partials(B.load(f)); n = min(len(a), len(b)); o = on[:n]; x, y = a[:n][o][:, :-1], b[:n][o][:, :-1]; ok = np.isfinite(x).all(1) & np.isfinite(y).all(1); x, y = x[ok], y[ok]; co = [np.corrcoef(x[:, h], y[:, h])[0, 1] for h in range(x.shape[1])]
    print(f"  {r}  off", " ".join(f"{q:5.1f}" for q in (y-x).mean(0)), "  moves", " ".join(f"{q:4.2f}" for q in y.std(0)/x.std(0)), "  with the person", " ".join(f"{q:4.2f}" for q in co))
