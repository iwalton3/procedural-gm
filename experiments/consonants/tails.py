"""python3 -I experiments/consonants/tails.py <folder of twincheck.py> [name=<folder of ours>=<clip>:<word>,..]   how a word that ends in a vowel ends (stow, row, dough) and how the same person says it with a V behind it (stove, rove, dove), moment by moment: step, most dB that 0.9-4 kHz lose within 25 ms while the voice (80-900 Hz) is still over -20; after, ms that the voice goes on after that; murmur, ms in which the voice is there but the rest over 900 Hz lies 25 dB or more under what it had in the middle of the vowel; fade, ms from -6 to -25 dB of everything; air, loudest 20 ms over 2.6 kHz after the voice has gone; airs, ms of it over -50; cut, most dB everything loses in 10 ms. dB against the loudest 20 ms of the vowel."""
import sys, os, json, glob, numpy as np; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); from moment import Clip, VOW; from traits import BD, sosfiltfilt, border
def tail(c, i):
    w, p, a, b, *_ = c.T[i]; ref = c.ref(i); Z = {k: np.cumsum(np.r_[0, sosfiltfilt(BD[k], c.x)**2]) for k in ("voice", "hf")}; from scipy.signal import butter; Z["up"] = np.cumsum(np.r_[0, sosfiltfilt(butter(4, (900, 4000), "bandpass", fs=24000, output="sos"), c.x)**2]); end = len(c.x)/24000-.02; t = np.arange(a, min(end, b+.45), .0025); L = lambda k, W=.01: c.lev(Z[k], t, W)-ref; V, U, H, A = L("voice"), L("up"), L("hf", .02), c.lev(c.all, t, .01)-ref
    n = 10; d = U[:-n]-U[n:]; ok = (V[n:] > -20) & (t[n:] > a+.06); k = int(np.argmax(np.where(ok, d, -99))); off = np.where(V > -25)[0]; last = off[off >= k].max() if (off >= k).any() else k; mid = np.median(U[(t > a+.03) & (t < b-.03)]) if b-a > .1 else U.max(); lo6 = np.where(A > -6)[0].max(); rest = np.arange(len(t)) > last+4
    q = np.where(A[lo6:] < -25)[0]; return {"step": d[k], "after": 2.5*(last-k-n/2), "murmur": 2.5*((V > -25) & (U < mid-25)).sum(), "fade": 2.5*(q[0] if len(q) else len(A)-lo6), "air": H[rest].max() if rest.any() else np.nan, "airs": 2.5*(H[rest] > -50).sum(), "cut": max((A[:-4]-A[4:])[lo6-1:], default=np.nan)}
if __name__ == "__main__":
    np.seterr(all="ignore"); O = {}
    for a in sys.argv[2:]:
        name, d, L = a.split("=")
        for q in L.split(","):
            f, w = q.split(":", 1); c = Clip(f"{d}/{f}.wav"); W = w.replace("/", ":"); ix = [i for i, x in enumerate(c.T) if x[0] == c.T[c.find(W, next(x[1] for x in c.T if x[0] == [j for j, y in enumerate(c.words) if y == W.split(':')[0]][int((W.split(':')+['1'])[1])-1]))][0] and x[1] in VOW]; O[f"{name} {w}"] = tail(c, ix[-1])
    for n, va in (("stow", "OW"), ("row", "OW"), ("dough", "OW")):
        P = {}
        for f in sorted(glob.glob(f"{sys.argv[1]}/{n}-*.wav")):
            _, who, h = os.path.basename(f)[:-4].split("-"); c = Clip(f); L = [i for i, q in enumerate(c.T) if q[0] == len(c.words)-1 and q[1] in VOW]; P.setdefault(who, {})[h] = tail(c, L[-1])
        both = [p for p in P if len(P[p]) == 2]; print(f"== {n}, {len(both)} people")
        for k in ("step", "after", "murmur", "fade", "air", "airs", "cut"):
            G = np.array([(P[p]["a"][k], P[p]["b"][k]) for p in both]); G = G[np.isfinite(G).all(1)]; hit = 0
            for j in range(len(G)): R = np.delete(G, j, 0); b, s = border(R[:, 0], R[:, 1]); hit += int(s*(G[j, 0]-b) > 0)+int(s*(G[j, 1]-b) < 0)
            b, s = border(G[:, 0], G[:, 1]); print(f"  {k:7s} apart {50*hit/len(G):3.0f}%  larger without V {int((G[:, 0] > G[:, 1]).sum()):2d} of {len(G)}  middle {np.median(G[:, 0]):6.1f} | {np.median(G[:, 1]):6.1f}  border {b:6.1f}  quarters without V {np.quantile(G[:, 0], .25):.0f} {np.quantile(G[:, 0], .75):.0f}  ours: "+", ".join(f"{q} {v[k]:.0f}{'' if s*(v[k]-b) > 0 else ' WRONG SIDE'}" for q, v in O.items()))
