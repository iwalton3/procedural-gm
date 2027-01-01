"""python3 -I experiments/made-up/throats.py <folder of made-up voices> [folder of ours ...]   do people who speak higher have smaller throats? For every person: the middle pitch, and how far the whole curve of tone from 1.2 to 9 kHz has to be moved along a log scale to lie on that of everybody (all say the same words). Folders of ours, whose throat is known, show how far the reading can be trusted."""
import sys, os, glob; import concurrent.futures as cf; import numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import beside as B
STEP = 1/24; G = np.arange(np.log2(1100), np.log2(9500), STEP)
def person(f):
    x = B.load(f); P = B.pitch(x); f0 = P[:, 0]; fr = np.arange(B.NF//2+1)*B.SR/B.NF; s, w = np.zeros(len(G)), np.zeros(len(G)); F = []
    for i in range(2, len(f0)-2):
        q = f0[i-2:i+3]
        if (q <= 0).any() or q.max()/q.min() > 1.06 or P[i, 1] < .8: continue
        g = f0[i]; F.append(g); S = abs(np.fft.rfft(x[i*B.H:i*B.H+B.N]*B.WIN, B.NF))**2; at = np.arange(1, int(10000/g)+1)*g; L = B.dB(np.array([S[(fr > a-.22*g) & (fr < a+.22*g)].sum() for a in at])); L = L-B.dB(np.mean(10**(L[at < 8000]/10))); y = np.interp(G, np.log2(at), L); s += y; w += 1
    return f, np.median(F), s/np.maximum(w, 1)
flat = lambda y: (lambda z: z-z.mean())(np.convolve(y-np.polyval(np.polyfit(G, y, 2), G), np.ones(5)/5, "same"))
def moved(y, ref, most=.32):
    y, best = flat(y), (-9, 0)
    for k in range(-int(most/STEP), int(most/STEP)+1):
        a, b = (y[k:], ref[:len(ref)-k]) if k >= 0 else (y[:k], ref[-k:]); c = np.corrcoef(a, b)[0, 1]
        if c > best[0]: best = (c, k)
    return 2**(best[1]*STEP), best[0]
if __name__ == "__main__":
    with cf.ProcessPoolExecutor(8) as E: R = [list(E.map(person, sorted(glob.glob(d+"/*.wav")))) for d in sys.argv[1:]]
    P = R[0]; ref = np.mean([flat(y) for *_, y in P], 0)
    for _ in range(3): Y = [np.interp(G+np.log2(moved(y, ref)[0]), G, flat(y)) for *_, y in P]; ref = np.mean(Y, 0)
    M = np.array([moved(y, ref) for *_, y in P]); f = np.array([q[1] for q in P]); ok = M[:, 1] > .45; x, z = np.log2(f[ok]), np.log2(M[ok, 0]); r = np.corrcoef(x, z)[0, 1]; b = np.polyfit(x, z, 1); rng = np.random.default_rng(1); BS = [np.polyfit(x[i], z[i], 1)[0] for i in rng.integers(0, len(x), (800, len(x)))]
    print(f"{ok.sum()} of {len(P)} people readable; throat (1 = middle of them) from {np.percentile(M[ok,0], 10):.2f} to {np.percentile(M[ok,0], 90):.2f}; pitch {np.percentile(f, 10):.0f} to {np.percentile(f, 90):.0f} Hz"); print(f"an octave higher: resonances {100*(2**b[0]-1):+.0f}% [{100*(2**np.percentile(BS, 5)-1):+.0f}, {100*(2**np.percentile(BS, 95)-1):+.0f}], correlation {r:.2f}")
    for lo, hi in ((0, 290), (290, 340), (340, 400), (400, 900)): m = ok & (f >= lo) & (f < hi); print(f"  speaking at {lo}-{hi} Hz: {m.sum():3} people, throat {np.median(M[m, 0]) if m.any() else np.nan:.3f}")
    for d, Q in zip(sys.argv[2:], R[1:]): m = np.array([moved(y, ref) for *_, y in Q]); print(f"{d.split('/')[-1]:14} throat {np.median(m[:, 0]):.3f} [{m[:, 0].min():.2f}, {m[:, 0].max():.2f}], like everybody {np.median(m[:, 1]):.2f}, pitch {np.median([q[1] for q in Q]):.0f}")
