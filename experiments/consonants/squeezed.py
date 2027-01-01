"""python3 -I experiments/consonants/squeezed.py heard <folder of misheard.mjs, without SPELT>   were the words that a listener wrote down wrong (../reviews/misheard.md, in songs) the ones whose consonants had too little time? Least share of what `spelt.needs` asks for, word by word; of the clips on the page only what was heard whole.
python3 -I experiments/consonants/squeezed.py where <songs.json> <folder of sing.mjs>   words of songs whose consonants get less than .6 of it, with the words around them: lines for a listening page"""
import sys, os, re, json, glob; from math import comb; H = os.path.dirname(os.path.abspath(__file__)); VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split()); src = open(os.path.join(H, "../../radio/v2/styles.js")).read(); src = src[src.index("export const spelt"):]; NEED = {a or b: float(c) for a, b, c in re.findall(r"(?:'([A-Z]+ end)'|\b([A-Z]{1,2})): (\.\d+)", src[:src.index("meets: true")])}
WRONG = {"gate": "stood forgotten seat new sleep at:2 noon", "map": "pipes board in floors", "skate": "we're eating chips at five alive sun's the shops long stops", "stall": "fish honey seller", "rent": "said good went slow", "door": "door a joke that's all they spoke"}; LEFT_OUT = {"gate": "soon coming i'm", "map": "have used to", "skate": "left i don't know your name love you", "rent": "now for me and you", "door": "light", "stall": "knife grinder by"}
def shares(f):
    T = json.load(open(f+".json")); W = re.sub("[^a-z0-9' ]", "", open(f+".txt").read().lower()).split(); out = []
    for w, x in enumerate(W):
        P = [q for q in T if q[0] == w]; v = next((i for i, q in enumerate(P) if q[1] in VOW), 0); r = [((q[3]-q[2])/NEED.get(q[1]+(" end" if i > v else ""), NEED.get(q[1], 1e-3)), q[1]) for i, q in enumerate(P) if q[1] not in VOW and q[1] != "?"]; out.append((x, min(r) if r else (9, "-")))
    return out
if sys.argv[1] == "heard":
    tab = [[0, 0], [0, 0]]; low = []
    for f, wrong in WRONG.items():
        seen = {}
        for x, (s, p) in shares(f"{sys.argv[2]}/{f}"):
            seen[x] = seen.get(x, 0)+1
            if x in LEFT_OUT[f].split(): continue
            bad = any(q == x or q == f"{x}:{seen[x]}" for q in wrong.split()); tab[bad][s < .8] += 1; low.append((round(s, 2), x, p, "wrong" if bad else "right"))
    (d, c), (b, a) = tab; print(f"under .8 of its need: {a} of {a+c} words wrong, others: {b} of {b+d}; by chance {sum(comb(a+c, k)*comb(b+d, a+b-k) for k in range(a, min(a+b, a+c)+1))/comb(a+b+c+d, a+b):.3f}"); print("  ".join(f"{x} {p} {s} {h}" for s, x, p, h in sorted(low)[:24]))
else:
    L = json.load(open(sys.argv[2])); n = {}
    for x in L:
        n[x["kind"]] = n.get(x["kind"], -1)+1; f = f"{sys.argv[3]}/{x['kind']}-{n[x['kind']]:02d}"
        if not os.path.exists(f+".json"): continue
        R = shares(f); hit = [i for i, (_, (s, p)) in enumerate(R) if s < .6]
        if len(hit) > 1: print(f"{len(hit):2d} {x['code']} {x['disc']}-{x['n']} {x['kind']} {x['genre']}: "+" | ".join(" ".join(r[0] for r in R[max(0, i-3):i])+f" [{R[i][0]} {R[i][1][1]} {R[i][1][0]:.2f}] "+" ".join(r[0] for r in R[i+1:i+4]) for i in hit))
