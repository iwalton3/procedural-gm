"""python3 -I experiments/consonants/within.py <folder of twincheck.py>[,<folder>] ASIDE=<person,person,line,line> name=<folder of sing.mjs or misheard.mjs> ...   are our last stops such as single people make? For every last stop of ours and seven measures (lastly.py): share that lies between the 5th and the 95th of a hundred single stops of people of the same kind with the same sound, and how far outside the others lie (middle, in the unit of the measure). The people and lines of ASIDE, on which nothing was tuned, are a second yardstick; and people against people (one left out) say how much is to be had.
silence: ms between the voice and the release; first, later, end: dB of the first 8 ms, of 20-35 and of 55-80 ms, over 1 kHz; colour: over 4.5 kHz against 1 to 2.8 (first 20 ms); low: under 1 kHz against the rest (first 8 ms); hum: the voice before a B D G is let go."""
import sys, os, glob, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lastly import one
def what(n, r):
    P = 10**(r["rows"]/10); e = lambda q, a, b: 10*np.log10(P[q, a:b].sum()); o = {"silence": r["silence"], "first": e(0, 3, 13), "later": e(2, 3, 13), "end": e(4, 3, 13), "colour": 10*np.log10(P[:2, 8:].sum()/P[:2, 3:6].sum()), "low": e(0, 0, 3)-e(0, 3, 13)}
    if n in ("D", "ND", "B", "G"): o["hum"] = r["hum"]
    return o
KEYS = ["silence", "first", "later", "end", "colour", "low", "hum"]; kindof = lambda f: next(k for k in ("man", "warm", "high") if k in os.path.basename(f))
if __name__ == "__main__":
    A = sys.argv[1:]; O = dict(a.split("=", 1) for a in A[1:]); aside = O.pop("ASIDE", "").split(","); KINDS = dict(x.split(":") for x in os.environ.get("KINDS", "").split(",") if x)
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 5))) as ex:
        run = lambda D: [(f, n, what(n, r)) for f, L in ex.map(one, [f for d in D.split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".json") and not f.endswith(("-folds.wav", "-breath.wav", "-hiss.wav", "-gasp.wav"))], chunksize=6) if not isinstance(L, str) for n, r in L if r]
        P = run(A[0]); T, H = collections.defaultdict(list), collections.defaultdict(list); [(H if any(x in os.path.basename(f)[:-4].split("-") for x in aside) else T)[n, kindof(f)].append((os.path.basename(f).split("-")[1], o)) for f, n, o in P]
        def inside(L, Y):
            R = collections.defaultdict(list)
            for k, who, o in L:
                y = [q for w, q in Y.get(k, []) if w != who]
                if len(y) < 8: continue
                for m in KEYS:
                    if m not in o or not np.isfinite(o[m]): continue
                    a, b = np.nanquantile([q[m] for q in y if m in q], [.05, .95]); R[m].append(max(a-o[m], o[m]-b, 0)); R["all"].append(R[m][-1] > 0)
            return R
        show = lambda n, R: print(f"{n:26s}"+"".join(f"{m} {100*np.mean(np.array(R[m]) == 0):3.0f}%"+(f" (else {np.median([x for x in R[m] if x]):.0f})" if any(R[m]) else "")+"  " for m in KEYS if R[m])+f"| all {100*(1-np.mean(R['all'])):.0f}% of {len(R['all'])}")
        L = [((n, k), w, o) for (n, k), v in T.items() for w, o in v]; show("people, one left out", inside(L, T)); show("people aside, against them", inside([((n, k), w, o) for (n, k), v in H.items() for w, o in v], T))
        for name, D in O.items():
            Q = [((n, KINDS.get(os.path.basename(f)[:-4]) or kindof(f)), "ours", o) for f, n, o in run(D)]; show(name, inside(Q, T)); show(name+" / those aside", inside(Q, H))
