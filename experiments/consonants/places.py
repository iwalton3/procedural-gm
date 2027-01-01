"""python3 -I experiments/consonants/places.py <folder of twincheck.py> [name=<folder of ours>:<id>:<word>[:n] <sound> ...]   T or K? The last stop of pairs that differ only in it, said by the same people (ends.py): which measure tells the two apart in how many of them, and on which side ours lies. high-mid: colour of the first 12 ms, over 4.5 kHz against 1.2 to 2.6 kHz; mid-rest: how far 1.2 to 2.6 kHz stands out of its neighbours; dies: dB it has lost after 10 ms; F2 and F3: half steps from 100 ms to 8 ms before the voice stops."""
import sys, glob, os, numpy as np, concurrent.futures as cf; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from ends import one; from traits import border
PAIRS = {"late | lake": [("late", "late T:-1", "lake K:-1")], "frost | frosk": [("frosk", "frost T:-1", "frosk K:-1")], "jote | joke": [("jote", "joke K:-1", "jote T:-1")], "band | bank": [("band", "band D:-1", "bank K:-1")], "seat, light | pike": []}
def more(r): return {"high-mid": r["high"]-r["mid"], "mid-rest": r["mid"]-max(r["low"], r["top"], r["high"]), "dies": -r["+10"], "gap": r["gap"], "let go": r["let go"], "F2": r.get("F2 8", np.nan), "F3": r.get("F3 8", np.nan)} if isinstance(r, dict) and r["let go"] > -50 else {}
if __name__ == "__main__":
    D = sys.argv[1]; O = sys.argv[2:]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex:
        T, K = [], []
        for n, L in PAIRS.items():
            for name, a, b in L:
                A = {os.path.basename(f).split("-")[1]: more(r) for f, r in ex.map(one, [(f, *a.split()) for f in sorted(glob.glob(f"{D}/{name}-*-a.wav"))])}; B = {os.path.basename(f).split("-")[1]: more(r) for f, r in ex.map(one, [(f, *b.split()) for f in sorted(glob.glob(f"{D}/{name}-*-b.wav"))])}
                if name == "jote": A, B = B, A
                both = [p for p in A if A[p] and B.get(p)]; T += [A[p] for p in A if A[p]]; K += [B[p] for p in B if B[p]]; print(f"{n}: let go {sum(map(bool, A.values()))} of {len(A)} | {sum(map(bool, B.values()))} of {len(B)}; "+"  ".join(f"{k} {np.nanmedian([A[p][k] for p in both]):.0f} | {np.nanmedian([B[p][k] for p in both]):.0f} (larger in the first in {sum(A[p][k] > B[p][k] for p in both)} of {len(both)})" for k in ("high-mid", "mid-rest", "dies", "gap", "F2", "F3") if both))
        E = {}
        for k in ("high-mid", "mid-rest", "dies"): x, y = (np.array([r[k] for r in L if np.isfinite(r[k])]) for L in (T, K)); b, s = border(x, y); E[k] = (b, s); print(f"all T and D ({len(x)}) against all K ({len(y)}): {k}, border {b:.0f}, right in {100*((s*(x-b) > 0).mean()+(s*(y-b) < 0).mean())/2:.0f}%")
        for i in range(0, len(O)-1, 2): n, r = O[i].split("=", 1); d, q, w = r.split(":", 2); m = more(one((f"{d}/{q}.wav", w, O[i+1]))[1]); print(f"> {n} {O[i+1]}: "+"  ".join(f"{k} {m[k]:.0f} ({'T' if E[k][1]*(m[k]-E[k][0]) > 0 else 'K'})" for k in E) if m else f"> {n}: not let go")
