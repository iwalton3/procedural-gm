"""python3 -I experiments/consonants/lastk.py people=<folder> name=<folder> ...   the last K of lastk.json after UH AA IH EY, men and women apart, people first (twins.py with SLOWLY=1, twincheck.py), ours behind (LOW=7 LIST=lastk.json humsay.mjs <folder> 0/1 6 '{}' '<SPELT>' .15: vowels of 300 ms, people's 110 to 260). far: rms dB between the middles, 300 Hz to 8 kHz, 3 to 100 ms after the opening; half of the people against the other half first. Then where the burst peaks in its first 14 ms, how wide at -6 dB, how far it stands out at 40 ms. ROWS=1: the courses, dB against the loudest 30 ms of the vowel"""
import sys, os, glob, numpy as np, concurrent.futures as cf; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import shutting as S; from moment import Clip, SR, butter, sosfiltfilt
E = [90, 300, 600, 1000, 1500, 2000, 2600, 3400, 5000, 8000]; T = [-60, -30, -12, 3, 8, 14, 22, 32, 45, 60, 80, 100, 120, 150]; BANDS = [butter(3, b, "bandpass", fs=SR, output="sos") for b in zip(E, E[1:])]; G = np.geomspace(700, 5000, 90); VOWEL = {w: v for v, ws in dict(UH="book look hook cook", AA="clock knock lock rock", IH="brick stick kick trick", EY="cake lake snake rake").items() for w in ws.split()}; CELLS = [(v, k) for v in ("UH", "AA", "IH", "EY") for k in ("man", "women")]
def spec(x, t, w):
    n = int(w*SR); i = int((t-w/2)*SR); p = np.abs(np.fft.rfft(x[i:i+n]*np.hanning(n), 4096))**2; F = np.fft.rfftfreq(4096, 1/SR); return np.array([10*np.log10(p[(F > g*2**-.1) & (F < g*2**.1)].mean()+1e-13) for g in G])
def one(f):
    r = S.one(f)
    if not r or r["last"] != "K" or "at" not in r or r["word"] not in VOWEL: return None
    c = Clip(f); s, long = r["shut"], r["secs"]/1000; o = s+r["at"]/1000; A = np.cumsum(np.r_[0, c.x**2]); ref = c.lev(A, np.arange(s-max(.05, .75*long), s-.03, .004), .03).max(); L, M = spec(c.x, o+.006, .016), spec(c.x, o+.04, .04); k = a = b = int(np.argmax(L[6:-20]))+6
    while a > 0 and L[a] > L[k]-6: a -= 1
    while b < len(G)-1 and L[b] > L[k]-6: b += 1
    q = max(0, k-12)+int(np.argmax(M[max(0, k-12):k+13])); h = c.formants(s-.02)
    return dict(v=VOWEL[r["word"]], k="man" if r["kind"] == "man" else "women", secs=r["secs"], at=r["at"], peak=G[k], wide=np.log2(G[b]/G[a]), out=float(M[q]-np.median(M)), f2=h[1] if len(h) > 2 else np.nan, course=[[float(c.lev(C, o+t/1000, .006 if 0 < t < 15 else .012)-ref) for t in T] for C in (np.cumsum(np.r_[0, sosfiltfilt(b, c.x)**2]) for b in BANDS)])
def far(P, Q):
    D = {}
    for c in CELLS: a, b = (np.median([q["course"] for q in z if (q["v"], q["k"]) == c], 0)[1:, 3:12] for z in (P, Q)); D[c] = np.sqrt(((a-b)**2).mean())
    return D
if __name__ == "__main__":
    R = {}
    for a in sys.argv[1:]:
        n, d = a.split("=", 1)
        with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 4))) as X: R[n] = [q for q in X.map(one, glob.glob(d+"/*.wav"), chunksize=8) if q]
    n0, *N = R; rg = np.random.default_rng(1); half = [(lambda z: np.mean(list(far(z[::2], z[1::2]).values())))([R[n0][i] for i in rg.permutation(len(R[n0]))]) for _ in range(20)]; print(f"{n0}, one half from the other: {np.mean(half):.1f} dB")
    for n in N: D = far(R[n0], R[n]); print(f"{n} from {n0}: {np.mean(list(D.values())):.1f} dB |", " ".join(f"{v} {k} {x:.1f}" for (v, k), x in D.items()))
    for v, k in CELLS:
        M = []
        for n, Q in R.items(): z = [q for q in Q if (q["v"], q["k"]) == (v, k)]; m = lambda y: np.nanmedian([q[y] for q in z], 0); M.append(m("course")); print(f"{v} {k} {n}: {len(z)}, vowel {m('secs'):.0f} ms, shut {m('at'):.0f}, peak {m('peak'):.0f} Hz, wide {m('wide'):.2f}, stands out {m('out'):.0f} dB, second resonance {m('f2'):.0f}")
        if os.environ.get("ROWS"): print("     ms", *(f"{t:4d}" for t in T)); [print(f"  {e:5d}", " | ".join(" ".join(f"{x:4.0f}" for x in r) for r in rows)) for e, *rows in zip(E, *M)]
