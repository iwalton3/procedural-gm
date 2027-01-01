"""python3 -I experiments/speaking/joins.py <readings>=<folder of clips> ...   how single readers get from one sound to the next at stops: how often the stop is let go of at all, when (ms after the sound begins, share of it, ms before the next one), how strong the burst is (2 to 8 kHz, dB against the vowels of the clip), how silent it was before, and for how long the folds are still. By what stands before and after."""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); JOBS = sys.argv[1:]; sys.argv = ["", "", "", ""]; import numpy as np; from beside_one import load, SR; import concurrent.futures as cf; from collections import defaultdict
VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split()); STOP = set("P T K B D G CH JH".split()); h = 48; W = np.hanning(240); F = np.fft.rfftfreq(256, 1/SR)
def one(a):
    r, d = a; R = json.load(open(r)); b = os.path.basename(r)[:-5]; c = b.split("-", 1)[1]; x = load(f"{d}/{c}.wav"); n = (len(x)-240)//h
    if n < 50: return []
    X = np.abs(np.fft.rfft(np.stack([x[i*h:i*h+240] for i in range(n)])*W, 256))**2; hi = 10*np.log10(X[:, (F > 2000) & (F < 8000)].sum(1)+1e-9); lo = 10*np.log10(X[:, (F > 80) & (F < 1500)].sum(1)+1e-9); P = R["phones"]; at = lambda t: int(min(n-1, max(0, (t*SR-120)/h))); vw = [i for p, s, z in P if p in VOW for i in range(at(s+.02), at(z-.02))]; vh, vl = np.median(hi[vw]), np.median(lo[vw]); vo = R["voiced"]; out = []
    st = [q["heavy"] for q in R["notes"] for _ in q["phones"]]
    for i, (p, s, z) in enumerate(P):
        if p not in STOP: continue
        q = P[i-1] if i and s-P[i-1][2] < .05 else None; w = P[i+1] if i+1 < len(P) and P[i+1][1]-z < .05 else None; a_, b_ = at(s-.012), at(z+.008); e = hi[a_:b_+1]
        if len(e) < 8: continue
        up = np.array([e[j:j+3].mean()-e[max(0, j-5):max(1, j-1)].mean() for j in range(2, len(e)-2)]); j = int(up.argmax())+2; t = (a_+j)*h/SR+.005; k = np.array([vo[min(len(vo)-1, int(u/.005))] for u in np.arange(t, t+.15, .005)]); still = (int(np.argmax(k))*5 if k.any() else 150)
        out.append((p, "pause" if q is None else q[0], "pause" if w is None else w[0], st[i], (t-s)*1000, (t-s)/(z-s), (z-t)*1000, float(up.max()), float(e[j:j+6].max()-vh), float(lo[a_+max(0, j-8):a_+j].min()-vl) if j > 2 else 0., still, (z-s)*1000))
    return out
if __name__ == "__main__":
    J = [(r, d) for a in JOBS for rd, d in [a.split("=")] for r in sorted(glob.glob(rd+"/*.json")) if os.path.basename(r).startswith("man" if d.rstrip("/").endswith("men") else "warm")]
    with cf.ProcessPoolExecutor(4) as ex: T = [q for L in ex.map(one, J) for q in L]
    c = lambda x: "vowel" if x in VOW else "stop" if x in STOP else "M N" if x in ("M", "N", "NG") else "L R W Y" if x in ("L", "R", "W", "Y") else "S" if x in ("S", "SH", "Z") else x if x == "pause" else "hiss"
    g = defaultdict(list)
    for q in T: g[q[0], c(q[1]), c(q[2]), (q[3] if c(q[2]) == "vowel" else "")].append(q)
    print(len(J), "readings; sound, before, after, stressed | n | let go of (rise over 9 dB) | then: ms after its beginning, share, ms before the next | burst, dB against vowels | low sound before it | folds still, ms | length")
    for k, L in sorted(g.items(), key=lambda x: (x[0][0], -len(x[1]))):
        if len(L) < 15: continue
        A = np.array([q[4:] for q in L]); ok = A[:, 3] > 9; m = np.median(A[ok], 0) if ok.sum() > 3 else np.full(8, np.nan); print(f"{k[0]:3} {k[1]:8} {k[2]:8} {k[3]!s:2} {len(L):4} | {100*ok.mean():3.0f}% | {m[0]:4.0f} {m[1]:5.2f} {m[2]:4.0f} | {m[4]:+4.0f} | {m[5]:+4.0f} | {m[6]:3.0f} | {np.median(A[:, 7]):4.0f}")
