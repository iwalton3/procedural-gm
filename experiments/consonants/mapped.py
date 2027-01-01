"""python3 -I experiments/consonants/mapped.py <people>[,<folder>] <ours> [more ours ...]   the map as straight lines (docs/research/consonants-ways.md): where the second and third resonance of a vowel stand at the border of a consonant (5 ms), against the same vowel 60 ms away: border = slope x vowel + shift, half steps from the middle of the voice; people, then ours; how much of the way is left 15, 25, 35 and 45 ms from the border; and how far each is off people who had no part in the fit. Men and warm women: in bright ones nobody can read them. CPUS=6. Folders: twincheck.py and aligned.py, LIST=map.json"""
import sys, collections, warnings, numpy as np; warnings.filterwarnings("ignore"); sys.path.insert(0, __file__.rsplit("/", 1)[0]); import wayfinder as W
nI = len(W.IN); KINDS = ("man", "warm"); PARTS = {"lips": "P B M F V", "tip": "T D N S Z TH DH", "palate": "SH CH JH Y", "back": "K G NG", "L": "L", "R": "R", "W": "W"}
def points(X, c, side, j, who=lambda w: True):
    """[vowel, border at 5 ms, 15, 25, 35, 45, 55] for every person and vowel"""
    o = []
    for n in range(3):
        for w, v in X.get((c, side, n), {}).items():
            if not w.startswith(KINDS) or not who(w): continue
            x, y = (np.nanmean(v[[1, 2], j]), v[1:nI, j][::-1]) if side == "co" else (np.nanmean(v[[nI+8, nI+9, nI+10], j]), v[nI+3:nI+9, j])
            if np.isfinite(x) and np.isfinite(y).all(): o.append((x, *y))
    return np.array(o)
def line(P):
    if len(P) < 8: return np.nan, np.nan, np.nan
    x, y = P[:, 0], P[:, 1]; w = np.ones(len(x))
    for _ in range(8): s, a = np.linalg.lstsq(np.c_[x, np.ones(len(x))]*w[:, None], y*w, rcond=None)[0]; r = y-s*x-a; w = 1/np.sqrt(1+(r/1.5)**2)
    return s, a, np.median(abs(r))
if __name__ == "__main__":
    X, *O = (W.gather(a)[0] for a in sys.argv[1:]); who = sorted({w for v in X.values() for w in v if w.startswith(KINDS)})
    for j in (1, 2):
        for side in ("co", "on"):
            print(f"resonance {j+1}, {'into the consonant' if side == 'co' else 'out of it'}")
            for part, cs in PARTS.items():
                for c in cs.split():
                    P = points(X, c, side, j)
                    if len(P) < 8: continue
                    s, a, e = line(P); move = s*P[:, 0]+a-P[:, 0]; big = abs(move) > 1; left = [100*np.median((P[big, k]-P[big, 0])/move[big]) if big.sum() > 5 else np.nan for k in (2, 3, 4, 5)]; print(f"  {part:7s}{c:3s} people {s:5.2f} {a:+5.1f} (within {e:.1f}, {len(P)})  ours "+"  ".join("%5.2f %+5.1f" % line(points(o, c, side, j))[:2] for o in O)+"   left "+" ".join(f"{x:.0f}" for x in left))
            E = collections.defaultdict(list)
            for h in (0, 1):
                for cs in PARTS.values():
                    C = [c for c in cs.split() if len(points(X, c, side, j)) >= 8]; A = {c: points(X, c, side, j, lambda w: who.index(w) % 2 == h) for c in C}; B = {c: points(X, c, side, j, lambda w: who.index(w) % 2 != h) for c in C}
                    if not C: continue
                    al = line(np.concatenate([a for a in A.values() if len(a)]))
                    for c in C:
                        if len(B[c]) < 4 or len(A[c]) < 8: continue
                        off = lambda l: np.median(abs(B[c][:, 1]-l[0]*B[c][:, 0]-l[1])); E["no movement"].append(off((1, 0))); [E[f"ours {k+1}"].append(off(line(points(o, c, side, j)))) for k, o in enumerate(O)]; E["one line for a part"].append(off(al)); E["one for a consonant"].append(off(line(A[c])))
            print("  half steps off people left out: "+", ".join(f"{k} {np.nanmean(v):.2f}" for k, v in E.items()))
