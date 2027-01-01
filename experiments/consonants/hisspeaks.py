"""python3 -I experiments/consonants/hisspeaks.py name=<folder of clips with .json>[,<folder>] ...   how far do single peaks stand out of a hiss? Power every 94 Hz, over 60 ms in the middle of every hiss (all alike long: short ones have higher peaks by chance), against the mean of the half octave around, over 2 kHz.
  peak     the highest one of a single hiss, dB, middle of all; chance: the same for new noise with the smooth spectrum of that very hiss and as long; over: how much more
  person   the same in the mean spectrum of all hisses of one sound by one person (N of them), where chance has nearly gone; alike: how alike that fine picture is in two people (1 = the same: then it belongs to the machine that made the voices and not to a mouth); own peak: the highest when the mean fine picture of all the OTHERS has been taken off, and where; twice: how alike that own picture is in two halves of the hisses of that person (0 = nothing stands)
SOUNDS=S,SH,F,TH,Z,CH  KIND=1: by kind of voice"""
import os; [os.environ.setdefault(k, "1") for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS")]
import sys, glob, collections, itertools, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, SR
WANT = os.environ.get("SOUNDS", "S,SH,F,TH,Z,CH").split(","); N = 256; HZ = np.arange(N//2+1)*SR/N; HI = (HZ > 2000) & (HZ < 11000); WIN = np.hanning(N+1)[:N]; LEN = int(.06*SR)
AROUND = [np.flatnonzero((HZ > f*2**-.25) & (HZ < f*2**.25)) if f > 0 else np.array([0]) for f in HZ]
def welch(x): return np.mean([np.abs(np.fft.rfft(x[i:i+N]*WIN))**2 for i in range(0, len(x)-N+1, 48)], 0)+1e-14
def fine(P): return 10*np.log10(P)-10*np.log10(np.array([P[k].mean() for k in AROUND]))
def noise(P, rng): s = np.sqrt(np.array([P[k].mean() for k in AROUND])); M = LEN+2*N; F = np.fft.rfft(rng.standard_normal(M)); return np.fft.irfft(F*np.interp(np.arange(len(F))*SR/M, HZ, s))[N:N+LEN]
def look(f):
    try: c = Clip(f)
    except Exception: return []
    rng = np.random.default_rng(sum(map(ord, os.path.basename(f)))); out = []; b_ = os.path.basename(f)[:-4].split("-"); who = b_[1] if len(b_) > 1 else "?"
    for w, p, a, b, *_ in c.T:
        if p not in WANT or b-a < .075: continue
        m = int((a+b)/2*SR); x = c.x[m-LEN//2:m-LEN//2+LEN]
        if len(x) < LEN: continue
        P = welch(x); out.append((who, p, P, fine(P)[HI].max(), np.mean([fine(welch(noise(P, rng)))[HI].max() for _ in range(6)])))
    return out
if __name__ == "__main__":
    for a in sys.argv[1:]:
        n, ds = a.split("=", 1); R = collections.defaultdict(list)
        for no, d in enumerate(ds.split(",")):
            with cf.ProcessPoolExecutor(5) as EX:
                for q in EX.map(look, sorted(f for f in glob.glob(d+"/*.wav") if os.path.exists(f[:-4]+".json")), chunksize=8):
                    for w, p, P, pk, ch in q: R[p, f"{w}.{no}"].append((P/P[HI].mean(), pk, ch))
        for p in WANT:
            for kind in (("man", "warm", "high") if os.environ.get("KIND") else ("",)):
                G = {w: L for (q, w), L in R.items() if q == p and w.startswith(kind)}; A = [r for L in G.values() for r in L]; txt = ""
                if len(A) < 6: continue
                avg = lambda L: fine(np.mean([r[0] for r in L], 0)); M = {w: avg(L) for w, L in G.items() if len(L) >= 6}
                if len(M) >= 4:
                    al = np.mean([np.corrcoef(M[a][HI], M[b][HI])[0, 1] for a, b in itertools.combinations(M, 2)]); rest = {w: np.mean([M[v] for v in M if v != w], 0) for w in M}; top = [((M[w]-rest[w])[HI].max(), HZ[HI][(M[w]-rest[w])[HI].argmax()]) for w in M]; tw = np.mean([np.corrcoef((avg(G[w][::2])-rest[w])[HI], (avg(G[w][1::2])-rest[w])[HI])[0, 1] for w in M])
                    txt = f" | person ({np.mean([len(G[w]) for w in M]):.0f} each, {len(M)}): peak {np.median([m[HI].max() for m in M.values()]):.1f}, alike in two people {al:.2f}; own peak {np.median([v[0] for v in top]):.1f}, twice {tw:.2f}, at {' '.join('%.1f' % (v[1]/1000) for v in sorted(top, key=lambda v: v[1])[::max(1, len(top)//9)])} kHz"
                print(f"{n:7s} {p:2s} {kind:4s} {len(A):4d}: peak {np.median([r[1] for r in A]):.1f}, chance {np.median([r[2] for r in A]):.1f}, over {np.median([r[1]-r[2] for r in A]):+.1f}"+txt, flush=True)
