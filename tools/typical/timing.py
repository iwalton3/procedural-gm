"""python3 tools/typical/timing.py: how far the recognizer's letter times are from the truth, on our own voices, where the truth is known. Run letters.py ours first."""
from voice import *; import collections
D = collections.defaultdict(list); hit = tot = 0; VO = []
for how in ("now",):
    for p in sorted((WORK/f"ours-{how}").glob("*.json")):
        q = WORK/"letters"/p.name; S = json.loads(p.read_text())["sounds"]; L = [l for l in json.loads(q.read_text()) if l[2] > .5] if q.exists() else []
        for l, ph in (("S", ("S",)), ("T", ("T-", "T")), ("K", ("K-", "K")), ("M", ("M",)), ("N", ("N",)), ("L", ("L",)), ("D", ("D-", "D")), ("B", ("B-", "B")), ("F", ("F",)), ("W", ("W",)), ("R", ("R",))):
            C = [(a, b) for a, b, k in S if k == ph[0] or k == ph[-1]]
            for t, c, _ in L:
                if c == l:
                    d = [t-(a+b)/2 for a, b in C]; m = min(d, key=abs) if d else 9; tot += 1
                    if abs(m) < .2: D[l].append(m*1000); hit += 1
        for a, b, k in S:
            if VOWEL.match(k):
                d = [t-a for t, c, _ in L if c in "AEIOU" and -.15 < t-a < .3]
                if d: VO.append(min(d)*1000)
print(f"{hit} of {tot} letters belong to such a sound within 200 ms"); [print(l, len(v), "median %.0f ms after the middle of the sound, quartiles %.0f %.0f" % tuple(np.percentile(v, [50, 25, 75]))) for l, v in D.items()]; print("vowels", len(VO), "first letter after the vowel begins: %.0f [%.0f, %.0f] ms" % tuple(np.percentile(VO, [50, 25, 75])))
