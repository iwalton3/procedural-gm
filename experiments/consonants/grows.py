"""python3 -I experiments/consonants/grows.py <folder of twincheck.py>[,<folder>]   how much longer does a consonant get when its syllables have more time? From vowel to vowel: the time they have against the time the reading rules give them (src/secs.js), and the same for every consonant between. slope: 0 = a consonant keeps its length and the vowel takes all, 1 = both grow alike (what a slower reading by rule does); of one person against themselves, so that slow people do not make it, and between people (talk against half sung). at 1.5 and 2.5: times as long as the rule, middle of the people, when there is 1.3 to 1.8 and 2 to 3.2 times as much time. share: of the vowel in that time."""
import sys, os, re, glob, json, warnings, numpy as np; warnings.filterwarnings("ignore"); HERE = os.path.dirname(os.path.abspath(__file__)); VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW AX".split())
src = "".join(open(os.path.join(HERE, "../../src", f)).read() for f in ("secs.js", "speak.js") if os.path.exists(os.path.join(HERE, "../../src", f))); T = {k: float(v) for k, v in re.findall(r"(\w+): (\.\d+)", re.search(r"(?:LASTS|SECS) = \{([^}]*)\}", src)[1])}; T.update(AX=T["AH"], AW=.14, OY=.14)
CL = {**{p: "closed P T K" for p in "PTK"}, **{p: "closed B D G" for p in "BDG"}, **{p: "hiss S SH F TH" for p in ("S", "SH", "F", "TH")}, **{p: "CH JH" for p in ("CH", "JH")}, **{p: "M N NG" for p in ("M", "N", "NG")}, **{p: "L R W Y" for p in "LRWY"}, **{p: "V Z DH" for p in ("V", "Z", "DH")}}
R = []
for d in sys.argv[1].split(","):
    for f in glob.glob(d+"/*.json"):
        if f.endswith("kept.json"): continue
        who = os.path.basename(f)[:-5].split("-")[1]; L = [q for q in json.load(open(f))]; v = [i for i, q in enumerate(L) if q[1] in VOW]
        for a, b in zip(v, v[1:]):
            M = L[a:b]; 
            if any(q[1] in ("SIL", ".") for q in M) or b-a < 2: continue
            have = L[b][2]-L[a][2]; rule = 1.09*sum(T.get(q[1], .08) for q in M); [R.append((who, q[1], CL.get(q[1], "HH"), have/rule, (q[3]-q[2])/(1.09*T.get(q[1], .08)), (M[0][3]-M[0][2])/have, b-a-1)) for q in M[1:]]
W = sorted({r[0] for r in R}); slow = lambda w: "slow" in w
print(len(R), "consonants between vowels of", len(W), "people; time against the rule, middle:", ", ".join(f"{w} {np.median([r[3] for r in R if r[0] == w]):.2f}" for w in W))
for c in sorted(set(CL.values())):
    X = [r for r in R if r[2] == c]; s = []
    for w in W:
        x = np.array([(np.log(r[3]), np.log(max(r[4], .1))) for r in X if r[0] == w]); s.append(np.polyfit(x[:, 0], x[:, 1], 1)[0]) if len(x) > 12 else None
    if len(s) < 4: print(c, len(X), "too few"); continue
    m = np.array([(np.median([np.log(r[3]) for r in X if r[0] == w]), np.median([np.log(max(r[4], .1)) for r in X if r[0] == w])) for w in W]); at = lambda lo, hi: np.median([np.median([r[4] for r in X if r[0] == w and lo < r[3] < hi]) for w in W if sum(r[0] == w and lo < r[3] < hi for r in X) > 2] or [np.nan])
    print(f"{c:16s}{len(X):6d}  slope in one person {np.median(s):.2f} ({np.quantile(s, .1):.2f} to {np.quantile(s, .9):.2f}), between people {np.polyfit(m[:, 0], m[:, 1], 1)[0]:.2f}   at 1.0: {at(.8, 1.2):.2f}  at 1.5: {at(1.3, 1.8):.2f}  at 2.5: {at(2, 3.2):.2f}")
for lo, hi in ((.8, 1.2), (1.3, 1.8), (2, 3.2)): x = [r for r in R if lo < r[3] < hi and r[6] == 1]; y = [r for r in R if lo < r[3] < hi and r[6] > 1]; print(f"vowel's share, {lo} to {hi} times the rule: one consonant {100*np.median([r[5] for r in x]):.0f}%, more {100*np.median([r[5] for r in y]):.0f}%")
