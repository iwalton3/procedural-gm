"""Read consonants in spectrograms without knowing what is said, first in voices where the truth is known.
python3 -I experiments/consonants/blind.py cards <folder of made-up pairs> <out> <set> <how many> <seed>   one line of every person, the word as sung (-a) or as misheard (-b), shuffled -> <out>/<set>/001.png .. (look.py) and <out>/<set>-key.json, which stays shut until the answers are written
python3 -I experiments/consonants/blind.py score <out> <set> <answers.txt>   answers: one per card, a letter of `LETTERS`: the first means the word as sung, the second the other
The folder: <line>-<person>-a.wav, .txt, .json (times) and the same with -b, both said by the same person; experiments/consonants/twins.json lists such lines."""
import sys, os, glob, json, random, collections, subprocess; HERE = os.path.dirname(os.path.abspath(__file__))
VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW AX".split()); WIN = {"first": (-.13, .19), "last": (-.17, .22)}
SETS = {"BW": ["first", "bay", "bell", "board"], "FV": ["first", "fan", "ferry", "few", "floors"], "GD": ["first", "gate", "go"], "GB": ["first", "goat"], "NM": ["first", "night", "need", "net", "nail", "new"], "JCH": ["first", "jeep", "joke"], "W": ["first", "went"], "WDH": ["first", "we"], "endT": ["last", "seat", "light"], "endDK": ["last", "stood"], "endPK": ["last", "pikes"], "endPF": ["last", "cups"], "endV": ["last", "dough"]}
LETTERS = {"BW": "bw", "FV": "fv", "GD": "gd", "GB": "gb", "NM": "nm", "JCH": "jc", "W": "w-", "WDH": "wd", "endT": "t-", "endDK": "dk", "endPK": "pk", "endPF": "pf", "endV": "-v"}
plain = lambda f: ["".join(c for c in w.lower() if c.isalpha() or c == "'") for w in open(f).read().split()]
def cards(made, out, name, many, seed):
    r = random.Random(seed); where, *lines = SETS[name]; by = collections.defaultdict(list)
    for line in lines:
        for fa in sorted(glob.glob(f"{made}/{line}-*-a.txt")):
            fb = fa[:-5]+"b.txt"
            if not os.path.exists(fb): continue
            A, B = plain(fa), plain(fb); w = next(i for i, (x, y) in enumerate(zip(A, B)) if x != y); ab = r.choice("ab"); f = fa[:-5]+ab; q = [t for t in json.load(open(f+".json")) if t[0] == w]; v = [t for t in q if t[1] in VOW]
            if q and v: t = q[0][2] if where == "first" else v[-1][3]; by[line].append({"wav": f+".wav", "at": t, "from": t+WIN[where][0], "to": t+WIN[where][1], "is": ab, "pair": [A[w], B[w]]})
    [r.shuffle(v) for v in by.values()]; C = []
    while len(C) < many and any(by.values()): C += [by[k].pop() for k in list(by) if by[k]][:many-len(C)]
    r.shuffle(C); os.makedirs(out, exist_ok=True); json.dump(C, open(f"{out}/{name}-key.json", "w")); json.dump([{k: c[k] for k in ("wav", "at", "from", "to")} for c in C], open(f"{out}/{name}-cards.json", "w")); subprocess.run([sys.executable, "-I", HERE+"/look.py", f"{out}/{name}-cards.json", f"{out}/{name}", "5", "short"], check=True); print(len(C), "cards; answer with", *LETTERS[name])
def score(out, name, answers):
    K, A = json.load(open(f"{out}/{name}-key.json")), open(answers).read().split(); assert len(K) == len(A), (len(K), len(A)); bad = [(i, k["pair"]["ab".index(k["is"])], a) for i, (k, a) in enumerate(zip(K, A), 1) if LETTERS[name].index(a[0]) != "ab".index(k["is"])]; print(name, len(K)-len(bad), "of", len(K), "right; wrong (card, word, read):", bad)
if __name__ == "__main__": (cards(*sys.argv[2:5], int(sys.argv[5]), int(sys.argv[6])) if sys.argv[1] == "cards" else score(*sys.argv[2:5]))
