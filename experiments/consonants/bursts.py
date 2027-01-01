"""python3 -I experiments/consonants/bursts.py name=<folder> name=<folder> [OF=K,G,D,B,P] [BY=word]   how the last stops of lastd.json and lastp.json are let go, the first folder against the second: ten regions 4 to 180 ms after it, dB against the loudest 30 ms of the vowel, middle of the kinds; periodic: 90 to 900 Hz 15 to 60 ms after it, 1 would be a voice; silence: ms from the shutting. And where a K or G peaks in its first 14 ms (.7 to 5 kHz), how wide 6 dB under that, octaves, with the second and third resonance 14 ms before the mouth shuts"""
import sys, os, glob, numpy as np, concurrent.futures as cf; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import shutting as S; from moment import Clip, SR, butter, sosfiltfilt
E = [90, 300, 600, 1000, 1500, 2000, 2600, 3400, 4500, 6000, 8500]; T = [.004, .010, .018, .028, .040, .06, .09, .13, .18]; O = [butter(3, b, "bandpass", fs=SR, output="sos") for b in [*zip(E, E[1:]), (90, 8500), (90, 900)]]; G = np.geomspace(500, 6000, 120)
def one(f):
    r = S.one(f)
    if not r or r["last"] == "-" or "at" not in r: return None
    c = Clip(f); s, long = r["shut"], r["secs"]/1000; o = s+r["at"]/1000; *C, A = (np.cumsum(np.r_[0, sosfiltfilt(b, c.x)**2]) for b in O[:-1]); ref = c.lev(A, np.arange(s-max(.05, .75*long), s-.03, .004), .03).max(); q = dict(last="M+P" if r["nose"] else r["last"], kind=r["kind"], word=r["word"], at=r["at"], course=[[float(c.lev(z, o+t, .008 if t < .03 else .02)-ref) for t in T] for z in C])
    i = int((o+.015)*SR); w = sosfiltfilt(O[-1], c.x)[i:i+int(.045*SR)]; w = w-w.mean(); a = np.correlate(w, w, "full")[len(w)-1:]; q["voice"] = float(a[int(SR/420):int(SR/75)].max()/(a[0]+1e-9)) if len(w) > SR/75 else np.nan
    if r["last"] in "KG":
        i, n = int((o-.001)*SR), int(.016*SR); w = c.x[i:i+n]*np.hanning(n+n//2)[n//2:]; p, F = np.abs(np.fft.rfft(w, 4096))**2, np.fft.rfftfreq(4096, 1/SR); L = np.array([10*np.log10(p[(F > g*2**-.125) & (F < g*2**.125)].mean()+1e-12) for g in G]); k = a = b = int(np.argmax(L[8:-6]))+8
        while a > 0 and L[a] > L[k]-6: a -= 1
        while b < len(G)-1 and L[b] > L[k]-6: b += 1
        h = c.formants(s-.014); q.update(peak=G[k], wide=np.log2(G[b]/G[a]), f2=h[1] if len(h) > 2 else np.nan, f3=h[2] if len(h) > 2 else np.nan)
    return q
if __name__ == "__main__":
    R = {}; mid = lambda Q, k: np.nanmedian([q[k] for q in Q], 0); print("Hz", *E, "| ms after the release", *(int(1000*t) for t in T))
    for a in sys.argv[1:]:
        n, d = a.split("=", 1)
        with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 4))) as X: R[n] = [q for q in X.map(one, glob.glob(d+"/*.wav"), chunksize=12) if q]
    for w in os.environ.get("OF", "K,G,D,B,P,T,M+P").split(","):
        for wd in sorted({q["word"] for Q in R.values() for q in Q if q["last"] == w}) if os.environ.get("BY") else [""]:
            m = []
            for n, Q in R.items():
                K = {k: [q for q in Q if q["last"] == w and q["kind"] == k and wd in ("", q["word"])] for k in ("man", "warm", "high")}; K = {k: q for k, q in K.items() if len(q) > 2}
                if not K: continue
                m.append(np.mean([mid(q, "course") for q in K.values()], 0)); print(f"{w} {wd} {n}: {sum(map(len, K.values()))}, periodic {np.mean([mid(q, 'voice') for q in K.values()]):.2f}, silence {np.mean([mid(q, 'at') for q in K.values()]):.0f} ms", *(f"| {k} {mid(q, 'peak'):.0f} Hz, wide {mid(q, 'wide'):.1f}, F2 {mid(q, 'f2'):.0f} F3 {mid(q, 'f3'):.0f}" for k, q in K.items() if w in "KG"))
            for e, *rows in zip(E, *m): print(f"  {e:5d} ", " | ".join(" ".join(f"{x:4.0f}" for x in y) for y in rows))
