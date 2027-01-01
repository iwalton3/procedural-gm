"""python3 -I experiments/consonants/hissmoves.py name=<folder of clips with .json>[,<folder>] ...   how the colour of a hiss moves: at 12, 25, 40 ms after its beginning and before its end against its own middle, dB in seven regions, loudness taken off; middle of the people (first name: people), and how far ours lie from it (rms, dB). beside a vowel only. The edge is where the voice (80 to 500 Hz) comes within 18 dB of its vowel, not where the aligner puts it; also dB of the hiss over 3 kHz there against its middle. SOUNDS=S,SH,F,TH; NEXT=1: before front and before round vowels apart"""
import os; [os.environ.setdefault(k, "1") for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS")]
import sys, glob, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt; LOW = butter(4, (80, 500), "bandpass", fs=SR, output="sos")
WANT = os.environ.get("SOUNDS", "S,SH,F,TH,Z,CH").split(","); BD = [(.8, 1.4), (1.4, 2.2), (2.2, 3.2), (3.2, 4.6), (4.6, 6.4), (6.4, 8.6), (8.6, 11.2)]; HZ = np.arange(241)*50; IDX = [(HZ >= a*1000) & (HZ < b*1000) for a, b in BD]; AT = [.008, .016, .025, .04]; FR, RO = ("IY", "IH", "EY", "EH", "AE"), ("UW", "UH", "OW", "AO")
def bands(x, t, w=.016): n = int(w*SR); i = int(t*SR)-n//2; y = x[i:i+n]*np.hanning(n); F = np.abs(np.fft.rfft(y, 480))**2; return np.array([F[k].mean() for k in IDX])+1e-12
def look(f):
    try: c = Clip(f)
    except Exception: return []
    out = []
    for i in range(1, len(c.T)-1):
        w, p, a, b = c.T[i][:4]
        if p not in WANT or b-a < .07: continue
        L0 = np.cumsum(np.r_[0, sosfiltfilt(LOW, c.x)**2]) if not out else L0; m = (a+b)/2; near = lambda q: c.lev(L0, np.arange(q[2], q[3], .005), .02).max()-18
        if c.T[i+1][1] in VOW: t = np.arange(m, b+.04, .001); v = c.lev(L0, t, .008); g = near(c.T[i+1]); b = next((x for x, y in zip(t, v) if y > g), b)
        if c.T[i-1][1] in VOW: t = np.arange(m, a-.04, -.001); v = c.lev(L0, t, .008); g = near(c.T[i-1]); a = next((x for x, y in zip(t, v) if y > g), a)
        if b-a < .06: continue
        mid = np.mean([bands(c.x, t) for t in np.linspace(a+.42*(b-a), a+.58*(b-a), 5)], 0); L = {}
        if c.T[i-1][1] in VOW: L["in"] = [bands(c.x, a+t) for t in AT]
        if c.T[i+1][1] in VOW: L["out"] = [bands(c.x, b-t) for t in AT]
        for k, v in L.items(): v = c.T[i-1 if k == "in" else i+1][1]; out.append((os.path.basename(f)[:-4].split("-")[1], p, k, v, np.array([L[k][j] for j in range(4)]), mid))
    return out
if __name__ == "__main__":
    G = {}
    for a in sys.argv[1:]:
        n, ds = a.split("=", 1); R = collections.defaultdict(list)
        for no, d in enumerate(ds.split(",")):
            with cf.ProcessPoolExecutor(5) as EX:
                for q in EX.map(look, sorted(glob.glob(d+"/*.wav")), chunksize=8):
                    for w, p, k, v, E, m in q: R[p, k, w[:3], f"{w}.{no}"].append((v, E, m))
        G[n] = R
    first = next(iter(G)); far = collections.defaultdict(list)
    def move(L): E = np.mean([e for _, e, _ in L], 0); m = np.mean([m for _, _, m in L], 0); D = 10*np.log10(E/m); return np.c_[D-D.mean(1, keepdims=True), 10*np.log10(E[:, 3:].sum(1)/m[3:].sum())]
    print("ms from the edge, seven regions .8 to 11 kHz")
    for p in WANT:
        for k in ("in", "out"):
            ref = None
            for n, R in G.items():
                M = [move(L) for key, L in R.items() if key[:2] == (p, k) and len(L) > 2]
                if len(M) < 4: continue
                m = np.median(M, 0); e = "" if ref is None else f" | off {np.sqrt(((m-ref)[:, :7]**2).mean()):.1f}, without any movement {np.sqrt((ref[:, :7]**2).mean()):.1f}"; ref = m if ref is None else ref
                print(f"{p:2s} {k:3s} {n:7s} {len(M):2d} "+" / ".join(f"{int(1000*t):2d}: "+" ".join("%+3.0f" % x for x in r[:7])+" (%+.0f)" % r[7] for t, r in zip(AT, m))+e)
