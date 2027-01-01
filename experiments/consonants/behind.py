"""python3 -I experiments/consonants/behind.py name=<folder of twincheck.py or sing.mjs>[,<folder>] ...   L and R behind P T K in one syllable ("tray", "plate"), by how much time the syllables have (q as in voicing.py): ms from the release until the voice is back, and from there until the vowel begins (the voiced rest of L or R); and L R W Y with a vowel before them, how long they are. From release to vowel is what counts: where noise ends and R begins, no aligner knows."""
import sys, os, glob, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, sosfiltfilt; from voicing import T, UP, LOW
def run(f):
    try: c = Clip(f)
    except Exception: return []
    L = c.T; R = []; u = np.cumsum(np.r_[0, sosfiltfilt(UP, c.x)**2]); l = np.cumsum(np.r_[0, sosfiltfilt(LOW, c.x)**2]); v = [i for i, q in enumerate(L) if q[1] in VOW]
    for i in range(1, len(L)-1):
        q, n = L[i], L[i+1]; pv = [k for k in v if k < i]
        if not pv or n[1] not in VOW or q[1] not in ("L", "R") or q[0] != n[0] or L[i-1][1] in ("SIL", "."): continue
        a = pv[-1]
        if any(L[k][1] in ("SIL", ".") for k in range(a, i)): continue
        w = (n[2]-L[a][2])/(1.09*sum(T.get(L[k][1], .08) for k in range(a, i+1)))
        if L[i-1][1] in VOW: R.append(("alone", q[1], w, 1000*(q[3]-q[2]), np.nan)); continue
        s = L[i-1]
        if s[1] not in ("P", "T", "K") or s[0] != q[0] or (i > 1 and L[i-2][1] == "S"): continue
        t = np.arange(s[2]-.02, n[2]+.03, .001); ref = c.ref(i+1); U = c.lev(u, t, .004)-ref; V = c.lev(l, t, .008)-ref; g = np.array([U[k+1:k+7].max()-U[max(0, k-6):k].mean() if k > 8 and k < len(U)-8 and t[k] < q[3] else 0 for k in range(len(U))]); k = int(np.argmax(g))
        if g[k] < 9: continue
        back = next((j for j in range(k+4, len(t)) if V[j] > -10 and V[j:j+8].min() > -14), None)
        if back: R.append(("behind", q[1], w, 1000*max(0, n[2]-t[back]), back-k-3))
    return R
if __name__ == "__main__":
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 7))) as ex:
        for a in sys.argv[1:]:
            name, D = a.split("=", 1); R = [r for x in ex.map(run, [f for d in D.split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".json")], chunksize=10) for r in x]
            for p in "RL":
                for lo, hi in ((.5, 1), (1, 1.5), (1.5, 3.5)):
                    X = [r for r in R if r[1] == p and lo <= r[2] < hi]; B = [r for r in X if r[0] == "behind"]; A = [r[3] for r in X if r[0] == "alone"]; m = lambda x: f"{np.median(x):4.0f}" if len(x) > 4 else "   ."
                    print(f"{name:8s}{p} q {lo}-{hi}: release to voice {m([r[4] for r in B])}, voiced rest {m([r[3] for r in B])}, together {m([r[3]+r[4] for r in B])} ({len(B)}); between vowels {m(A)} ({len(A)})")
