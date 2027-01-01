"""python3 -I experiments/consonants/fronts.py <folder of twincheck.py>[,<folder>] name=<folder of sing.mjs> ...   have the last stops of whole songs the colour of their place? Over 4.5 kHz against 1 to 2.8 kHz in the first 20 ms after the release (lastly.py): the border that tells T and D from K in made-up people, then percent of the T, D, K of the songs on their own side, by kind of singer (how many); and dB lost from the first 20 to 35-55 ms (people die away). Also the first resonance of AA AE AH AO EH AY in under 100 ms, half steps against the same vowel of the same singer in over 160."""
import sys, os, glob, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lastly import one; from traits import border; from moment import Clip
def colour(r): R = r["rows"][:2]; e = lambda a, b: 10*np.log10((10**(R[:, a:b]/10)).sum()); return e(8, 13)-e(3, 6)
def dies(r): L = 10*np.log10((10**(r["rows"]/10)).sum(1)); return max(L[:2])-L[3]
def opens(f):
    c = Clip(f); L = collections.defaultdict(list); S = []
    for w, p, a, b, *_ in c.T:
        if p not in ("AA", "AE", "AH", "AO", "EH", "AY"): continue
        F = np.nanmedian([(c.formants((a+b)/2+x)+[np.nan])[0] for x in (-.006, 0, .006)])
        if b-a > .16: L[p].append(F)
        elif b-a < .1: S.append((p, F))
    return [12*np.log2(F/np.median(L[p])) for p, F in S if L[p]]
if __name__ == "__main__":
    O = dict(a.split("=", 1) for a in sys.argv[2:])
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 7))) as ex:
        run = lambda D: [(os.path.basename(f), n, r) for f, L in ex.map(one, [f for d in D.split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".json")], chunksize=4) if not isinstance(L, str) for n, r in L if r]
        P = run(sys.argv[1]); T = [colour(r) for _, n, r in P if n in ("T", "ST", "NT", "ND")]; K = [colour(r) for _, n, r in P if n in ("KB", "KF", "NK", "SK")]; b, s = border(np.array(T), np.array(K)); print(f"people: {len(T)} T and ND, {len(K)} K; border {b:.1f} dB, on their side {100*np.mean(np.array(T) > b):.0f} and {100*np.mean(np.array(K) < b):.0f}%; dies by {np.median([dies(r) for _, n, r in P if n in ('T', 'ST', 'NT', 'ND')]):.0f} and {np.median([dies(r) for _, n, r in P if n[0] == 'K']):.0f} dB")
        for o, D in O.items():
            R = run(D); line = []
            for name, L, up in (("T D", ("T", "ST", "NT", "ND"), 1), ("K", ("KB", "KF", "NK", "SK"), 0)):
                for k in ("man", "warm", "high"): v = [colour(r) for f, n, r in R if n in L and f.startswith(k)]; line.append(f"{name} {k} {100*np.mean([(x > b) == bool(up) for x in v]) if v else 0:.0f}% ({len(v)})")
                line.append(f"dies {np.median([dies(r) for f, n, r in R if n in L] or [0]):.0f} dB")
            q = np.array([x for l in ex.map(opens, sorted(glob.glob(D+"/*.wav"))) for x in l]); q = q[np.isfinite(q)]; print(f"{o:6s} "+"  ".join(line)+f"  | short vowels: {np.median(q):.1f} half steps from the long ones, under -3: {100*np.mean(q < -3):.0f}% of {len(q)}")
