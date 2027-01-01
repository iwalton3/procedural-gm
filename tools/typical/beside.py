"""python3 -I tools/typical/beside.py <picture> <what> [length=.4] [seed=1] [of=real,real,radio,found] [top=8000]: real women beside ours, labelled, the same axes. what: phrase, vowel, onset, end, join:M/N (one consonant between two vowels). Goes to work/looking/pics/, which git ignores: pictures of recordings are never committed"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blind import *; O = LOOK/"pics"; O.mkdir(exist_ok=True)
if __name__ == "__main__":
    out, what = sys.argv[1:3]; o = dict(s.split("=") for s in sys.argv[3:]); L = float(o.get("length", .4)); rnd = random.Random(o.get("seed", "1")+what); W = women(); G = {}; ex = []; used = set()
    for w in W: G.setdefault(w[0], {}).setdefault(w[1], []).append(w)
    for g in o.get("of", "real,real,real,real,radio,radio,found,found").split(","):
        for _ in range(400):
            k = rnd.choice(sorted(G[g])); T = take(rnd.choice(G[g][k])); P = [p for p in pick(T, what, L, rnd) if "covox" not in k]
            if P and (g, k) not in used: break
        used.add((g, k)); a, b = rnd.choice(P); ex.append((T, a, b, g))
    draw(ex, O/f"{out}.png", size=(22, 11), top=int(o.get("top", 8000)), near=4500); print(O/f"{out}.png")
