"""python3 -I experiments/consonants/hissdetail.py <picture.png or -> name=<folder of clips with .json> ...   the hisses of single voices at fine resolution (100 Hz), middle 60 % of each: per person and sound the mean spectrum. rough: how far single points lie off a curve smoothed over a third of an octave, dB, in the mean of a person (what stays the same from hiss to hiss: their mouth) and in halves of their hisses against each other (alike: correlation of that roughness, 0 = chance); between: the same between two people of a kind. edge: kHz where it is 10 dB under its loudest third of an octave from below; q: height and width (-3 dB) of the strongest hump. slide: Hz that the lower edge moves from the first fifth to the middle and from the middle to the last fifth. SOUNDS=S,SH"""
import os; [os.environ.setdefault(k, "1") for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS")]; import sys, glob, collections, itertools, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR
N = 480; HZ = np.arange(N//2+1)*SR/N; WANT = os.environ.get("SOUNDS", "S,SH,F,TH,Z").split(","); BAND = (HZ > 1500) & (HZ < 11500)
def power(x, t, w=.02): n = int(w*SR); i = int(t*SR)-n//2; y = x[max(0, i):i+n]; return np.abs(np.fft.rfft(y*np.hanning(len(y)), N))**2/(np.hanning(n)**2).sum() if len(y) == n else np.full(N//2+1, np.nan)
def look(f):
    try: c = Clip(f)
    except Exception: return []
    out = []
    for i, (w, p, a, b, *_) in enumerate(c.T):
        if p not in WANT or b-a < .05: continue
        ref = 10**(c.ref(i)/10); t = lambda u: a+u*(b-a); P = lambda u, v: np.nanmean([power(c.x, t(q)) for q in np.linspace(u, v, 6)], 0)/ref/SR*2; nx = c.T[i+1][1] if i+1 < len(c.T) else ""; out.append((os.path.basename(f)[:-4].split("-")[1], p, P(.2, .8), P(.05, .2), P(.8, .95), nx))
    return out
smooth = lambda D: np.array([D[(HZ > f/2**(1/6)) & (HZ < f*2**(1/6))].mean() if f > 300 else D[k] for k, f in enumerate(HZ)]); db = lambda x: 10*np.log10(x+1e-14)
def edge(P): S = smooth(P); k = np.where(BAND, S, 0).argmax(); j = k; m = S[k]/10; 
def edge(P):
    S = smooth(P); k = int(np.where(BAND, S, 0).argmax()); j = k
    while j > 5 and S[j] > S[k]/10: j -= 1
    return HZ[j]
if __name__ == "__main__":
    pic, *A = sys.argv[1:]; ALL = {}
    for a in A:
        n, d = a.split("=", 1); R = collections.defaultdict(list)
        with cf.ProcessPoolExecutor(6) as EX:
            for q in EX.map(look, sorted(glob.glob(d+"/*.wav")), chunksize=4):
                for r in q: R[r[1], r[0]].append(r)
        ALL[n] = R
        for p in WANT:
            for kind in ("man", "warm", "high"):
                W = {w: L for (q, w), L in R.items() if q == p and w.startswith(kind) and len(L) > 5}
                if not W: continue
                M = {w: db(np.mean([r[2] for r in L], 0)) for w, L in W.items()}; rough = {w: (m-smooth(m))[BAND] for w, m in M.items()}; half = [np.corrcoef(*[(lambda m: (m-smooth(m))[BAND])(db(np.mean([r[2] for r in L[h::2]], 0))) for h in (0, 1)])[0, 1] for L in W.values()]; pairs = [np.corrcoef(rough[a], rough[b])[0, 1] for a, b in itertools.combinations(rough, 2)]; E = [np.median([edge(r[2]) for r in L]) for L in W.values()]; s1 = [np.median([edge(r[2])-edge(r[3]) for r in L]) for L in W.values()]; s2 = [np.median([edge(r[4])-edge(r[2]) for r in L]) for L in W.values()]
                print(f"{n:7s} {p:2s} {kind:4s} {len(W)} people, {np.mean([len(L) for L in W.values()]):.0f} each | rough {np.mean([r.std() for r in rough.values()]):.1f} dB, alike in halves {np.mean(half):.2f}, between people {np.mean(pairs) if pairs else float('nan'):.2f} | edge {' '.join('%.1f' % (e/1000) for e in sorted(E))} | slides in {np.median(s1):+.0f}, out {np.median(s2):+.0f} Hz")
    if pic != "-":
        import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt; P = [p for p in WANT][:4]; fig, ax = plt.subplots(len(P), 3*len(A), figsize=(8*len(A), 2.6*len(P)), sharex=True, sharey=True)
        for i, p in enumerate(P):
            for j, (n, R) in enumerate(ALL.items()):
                for k, kind in enumerate(("man", "warm", "high")):
                    x = ax[i][j*3+k]; [x.plot(HZ/1000, db(np.mean([r[2] for r in L], 0)), lw=.9) for (q, w), L in sorted(R.items()) if q == p and w.startswith(kind) and len(L) > 5]; x.set_title(f"{n} {p} {kind}", fontsize=8); x.set_ylim(-85, -40); x.grid(alpha=.3)
        fig.tight_layout(); fig.savefig(pic, dpi=70)
