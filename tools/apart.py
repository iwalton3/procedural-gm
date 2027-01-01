"""python3 tools/apart.py name=glob ...: are these different people? Everybody sings two tunes: whose second tune is this, judging by the first? And how far two singers are apart, against one singer in two tunes."""
import sys, glob, re, collections, numpy as np; from style import *
T = ['h1h2', 'alpha', 'ring', 'bump', 'high', 'hnr', 'vibtime', 'vib', 'rate', 'scooped', 'sit', 'slope', 'swell', 'hiss', 'over', 'slide']
def table(R):
    P = sorted({r['p'][:3] for r in R}); X = {}
    for r in R: X[(r['p'][:3], 0 if re.search(r'_A|AL_', r['p']) else 1)] = np.r_[np.array(r['ltas'])-np.mean(r['ltas']), [r[k] if r.get(k) is not None else np.nan for k in T], np.log2(r['pitch'])*12]
    P = [p for p in P if (p, 0) in X and (p, 1) in X]; return P, np.array([[X[(p, 0)], X[(p, 1)]] for p in P])
with cf.ProcessPoolExecutor(6) as ex: D = {a.split('=')[0]: [r for r in ex.map(job, sorted(sum((glob.glob(g) for g in a.split('=')[1].split(',')), []))) if r] for a in sys.argv[1:]}
P0, REF = table(D[next(iter(D))]); sd = np.nanstd(REF-np.nanmean(REF, axis=0, keepdims=True), axis=(0, 1))+1e-9    # the spread among real women is the yardstick for everybody
for n, R in D.items():
    P, X = table(R); Z = np.nan_to_num((X-np.nanmean(X, axis=0, keepdims=True))/sd); w = np.r_[np.full(21, 1/21**.5), np.full(len(T), 1/len(T)**.5), 0]; Z = Z*w; A, B = Z[:, 0], Z[:, 1]; d = np.linalg.norm(A[:, None]-B[None], axis=2); hit = np.mean([np.argmin(d[i]) == i for i in range(len(P))]); same = np.median(np.diag(d)); other = np.median(d[~np.eye(len(P), dtype=bool)]); col = np.linalg.norm((Z[:, :, None][:, 0]-0)[:, 0], axis=1)
    s = lambda k: np.nanmean(np.nanstd(X[:, :, 21+T.index(k)], axis=0)); print(f"{n:12s} {len(P)} singers: found again {100*hit:3.0f}% (chance {100/len(P):.0f}%), two people {other:.2f} apart, one person in two tunes {same:.2f}, ratio {other/same:.2f} | spread: colour of the voice {np.mean(np.std(X[:, :, :21], axis=0)):.1f} dB, H1-H2 {s('h1h2'):.1f}, breath {s('hnr'):.1f} dB, vibrato {s('vib'):.0f} cents, pitch {np.mean(np.std(X[:, :, -1], axis=0)):.1f} semitones")
