"""V="IY EY" python3 -I experiments/consonants/opening.py <name>=<times.json,..>:<wavs> [<name>=<folder of wav + json> ...]   how the treble comes after M and N: dB in five regions against the same region 60 ms after the opening. For one vowel the N, then the M beside it. Ours with their times: openings.mjs"""
import sys, os, collections, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); A = sys.argv[1:]; sys.argv = [""]
from parts import SR, VOW, load, times; from scipy.signal import butter, sosfiltfilt
BANDS = [(700, 1300), (1300, 2000), (2000, 3000), (3000, 4300), (4300, 6500)]; SOS = [butter(4, b, "bandpass", fs=SR, output="sos") for b in BANDS]; AT = [-20, -5, 0, 5, 10, 15, 20, 30, 40, 60]; n = int(.004*SR); print("ms after the opening".ljust(36), " ".join("%4d" % a for a in AT[:-1]))
for a in A:
    name, where = a.split("=", 1); src, wavs = where.rsplit(":", 1) if ":" in where else (where, where); R = collections.defaultdict(list)
    for f, T in times(src, wavs):
        Y = None
        for i, (w, p, t0, b, *_) in enumerate(T):
            if p not in ("M", "N") or i+1 >= len(T) or T[i+1][1] not in VOW or T[i+1][3]-T[i+1][2] < .075: continue
            if Y is None: x = load(f); Y = [np.cumsum(np.r_[0, sosfiltfilt(s, x)**2]) for s in SOS]
            if int((b+.08)*SR) >= len(x) or b < .04: continue
            tot = sum(Y); E = [10*np.log10((tot[int(t*SR)+n]-tot[int(t*SR)-n])/2/n+1e-10) for t in np.arange(b-.033, b+.033, .002)]; o = b-.033+.002*(int(np.argmax([E[k+8]-E[k] for k in range(len(E)-8)]))+4)   # where most is gained within 16 ms
            R[p, T[i+1][1]].append([[10*np.log10((y[k+n]-y[k-n])/2/n+1e-10) for k in [int((o+t/1000)*SR) for t in AT]] for y in Y])
    for v in os.environ.get("V", "IY IH EY EH").split():
        for p in "NM":
            L = np.array(R[p, v]); 
            if len(L) < 4: print(name, p, v, "too few"); continue
            for b, m in zip(BANDS, np.median(L-L[:, :, -1:], 0)): print(name.ljust(10), p, v, str(len(L)).rjust(4), ("%d-%d" % b).rjust(10), "   ", " ".join("%4.0f" % q for q in m[:-1]))
