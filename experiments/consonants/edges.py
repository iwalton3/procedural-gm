"""python3 -I experiments/consonants/edges.py <sounds, as M,N> name=<times.json,..>:<folder> name=<folder with .json> ... [before=vowel|S|any] [who=women|men]   what tells sounds from each other where they are let go: spectra of 12 ms, half thirds of an octave from 350 Hz to 9 kHz, dB against the vowel that follows, 24 and 8 ms before the moment when the sound lets go and 4, 14, 26 and 45 ms after it (M N: the steepest rise from 700 Hz to 4 kHz around the border, stops: over 1.8 kHz). Printed: first sound minus the mean of all in every pile, so what is the same in all of them falls out."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from parts import *
AT = [-24, -8, 4, 14, 26, 45]; CF = 350*2**(np.arange(0, 15)/3)
def one(a):
    f, T, Q, before = a; x = load(f); x = np.pad(x, (0, SR)); R = []; mf = env(x, 700, 4000, 6); hf = env(x, 1800, 11500, 5); ms = HOP/SR*1000; W = np.hanning(288)
    def sp(t): s = x[max(0, int(t*SR)-144):max(0, int(t*SR)-144)+288]*W; P = np.abs(np.fft.rfft(s, 2048))**2; fr = np.arange(1025)*SR/2048; return np.array([10*np.log10(P[(fr >= c*2**(-1/6)) & (fr < c*2**(1/6))].mean()+1e-12) for c in CF]), 10*np.log10(P[(fr > 90)].sum()+1e-12)
    for i, (w, p, a, b, *_) in enumerate(T):
        if p not in Q or w < 0 or i+1 >= len(T) or T[i+1][1] not in VOW or T[i+1][2]-b > .03: continue
        pv = T[i-1] if i and a-T[i-1][3] < .03 and T[i-1][0] >= 0 else None; pn = pv[1] if pv else "SIL"
        if before == "S" and pn != "S" or before == "vowel" and pn == "S": continue
        e = hf if p in STOP else mf; j0, j1 = int(((a if p in STOP else b)-.02)*1000/ms), int((b+(.02 if p in STOP else .03))*1000/ms); j0 = max(j0, 3); j1 = min(j1, len(e)-4)
        if j1-j0 < 4: continue
        o = (j0+int(np.argmax([e[j+2]-e[j-2] for j in range(j0, j1)])))*ms/1000; v = T[i+1]; _, ref = sp(v[2]+.5*(v[3]-v[2])); R.append((p, "front" if v[1] in ("IY", "IH", "EH", "EY", "AE") else "back", os.path.basename(f), [(sp(o+t/1000)[0]-ref+20).tolist() for t in AT]))
    return R
if __name__ == "__main__":
    Q = sys.argv[1].split(","); O = dict(a.split("=", 1) for a in sys.argv[2:]); before = O.pop("before", "vowel"); who = O.pop("who", "women"); D = {}
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 5))) as ex:
        for n, a in O.items():
            src, d = a.split(":") if ":" in a else (a, a); J = [(f, T, Q, before) for f, T in times(src, d) if os.path.basename(f)[0] == "v" or (os.path.basename(f)[:3] == "man") == (who == "men")]; D[n] = [r for l in ex.map(one, J) for r in l]
    print(" "*30+" ".join(f"{c/1000:4.1f}" for c in CF))
    for vow in ("front", "back"):
        for k, t in enumerate(AT):
            for q in Q if len(Q) > 1 else Q:
                for n, R in D.items():
                    m = {p: np.median([r[3][k] for r in R if r[0] == p and r[1] == vow], 0) for p in Q if sum(r[0] == p and r[1] == vow for r in R) > 3}
                    if q in m: print(f"{vow:5s} {t:+3d} ms {q:2s} {n:9s}{sum(r[0] == q and r[1] == vow for r in R):4d} "+" ".join(f"{v:+4.0f}" for v in m[q]-(np.mean([m[p] for p in m], 0) if "raw" not in os.environ.get("HOW", "") else 0)))
