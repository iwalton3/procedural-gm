"""python3 -I experiments/consonants/short.py <folder of sing.mjs> ... [END=-mix]   do words get lost because they are short? The recogniser that does not know the text (tools/hear.py), and for every word of the clips: how long its vowel lasts, whether it is one of the small words, how many sounds it has. Percent that arrive wrong, and a logistic regression of all of it at once. A second folder with the same songs is set beside the first, word by word."""
import sys, os, re, glob, json, difflib, collections, subprocess; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "../../tools")); ARG = sys.argv[1:]; sys.argv = [""]; import numpy as np, torch, hear as H; dev = os.environ.get("DEV", "cuda"); net = H.net.to(dev); END = os.environ.get("END", "")
src = open(os.path.join(HERE, "../made-up/sungwords.py")).read(); a = src.index("def text(f):"); exec(src[a:src.index("\n", src.index("return re.sub", a))])
VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW AX".split()); norm = lambda s: re.sub("[^A-Z' ]", " ", s.upper()).split()
SMALL = set("A AN THE AND OR BUT OF TO IN ON AT FOR FROM WITH AS BY IF I YOU HE SHE IT WE THEY ME HIM HER US THEM MY YOUR HIS ITS OUR THEIR IS ARE WAS WERE BE BEEN AM DO DOES DID HAVE HAS HAD WILL WOULD CAN COULD I'M YOU'RE HE'S SHE'S IT'S WE'RE THEY'RE THAT THAT'S I'LL WE'LL YOU'LL SO THERE THIS I'VE WE'VE THAN THEN".split())
def words(d):
    out = {}
    for f in sorted(glob.glob(d + "/*.txt")):
        P = json.load(open(f[:-4] + ".json")); want = norm(open(f).read()); say = collections.defaultdict(list); [say[p[0]].append(p) for p in P if p[0] >= 0]
        if len(say) != len(want): continue
        with torch.no_grad(): got = text(f[:-4] + END + ".wav")
        ok = [""] * len(want)
        for q, i, j, k, l in difflib.SequenceMatcher(None, want, got, autojunk=False).get_opcodes():
            for m in range(i, j): ok[m] = "" if q == "equal" else (got[k + m - i] if j - i == l - k else " ".join(got[k:l]) or "-")
        for m, w in enumerate(sorted(say)):
            p = say[w]; v = [x for x in p if x[1] in VOW]; out[(os.path.basename(f)[:-4], m)] = dict(w=want[m], bad=ok[m] != "", got=ok[m], small=want[m] in SMALL, vowel=1000 * max([x[3] - x[2] for x in v] or [0]), whole=1000 * (p[-1][3] - p[0][2]), n=len(p), syl=len(v))
    return out
def table(R, name):
    W = list(R.values()); print(f"\n{name}: {len(W)} words, wrong {100*np.mean([w['bad'] for w in W]):.1f}% (small words {100*np.mean([w['bad'] for w in W if w['small']]):.1f}, the others {100*np.mean([w['bad'] for w in W if not w['small']]):.1f})"); B = [0, 90, 130, 180, 250, 400, 9999]
    for what, C in (("others, one syllable", [w for w in W if not w["small"] and w["syl"] == 1]), ("others, longer", [w for w in W if not w["small"] and w["syl"] > 1]), ("small words", [w for w in W if w["small"]])):
        print(f"  {what:22s} longest vowel " + "  ".join(f"{a}-{b if b < 9999 else ''} ms {100*np.mean([w['bad'] for w in C if a <= w['vowel'] < b]):.0f}% of {sum(a <= w['vowel'] < b for w in C)}" for a, b in zip(B, B[1:]) if any(a <= w["vowel"] < b for w in C)))
    X = np.array([[1, np.log2(max(w["vowel"], 40) / 150), w["small"], (w["n"] - 3) / 2, w["syl"] > 1] for w in W], float); y = np.array([w["bad"] for w in W], float); b = np.zeros(5)
    for _ in range(25): p = 1 / (1 + np.exp(-X @ b)); I = (X * (p * (1 - p))[:, None]).T @ X + np.eye(5) * .01; b += np.linalg.solve(I, X.T @ (y - p) - .01 * b)
    e = np.sqrt(np.diag(np.linalg.inv(I))); print("  odds of being lost, times: vowel twice as long %.2f (%.2f to %.2f), a small word %.2f (%.2f to %.2f)" % tuple(np.exp(v) for v in (b[1], b[1] - 2 * e[1], b[1] + 2 * e[1], b[2], b[2] - 2 * e[2], b[2] + 2 * e[2])))
A = [words(d) for d in ARG]; [table(r, d.rstrip("/").split("/")[-1] + END) for r, d in zip(A, ARG)]
if os.environ.get("SHOW"): print(collections.Counter((w["w"], w["got"]) for w in A[0].values() if w["bad"] and not w["small"] and w["vowel"] < 180).most_common(40))
for r, d in zip(A[1:], ARG[1:]):
    K = [k for k in A[0] if k in r]; F = collections.defaultdict(list); [F[k[0]].append(r[k]["bad"] - A[0][k]["bad"]) for k in K]; S_ = [sum(v) for v in F.values()]; g = np.random.default_rng(1); m = [100 * np.sum(g.choice(S_, len(S_))) / len(K) for _ in range(4000)]
    for n, t in (("all", lambda w: True), ("others", lambda w: not w["small"]), ("small", lambda w: w["small"])): print(f"{d.rstrip('/').split('/')[-1]} against the first, {n}: {100*np.mean([r[k]['bad']-A[0][k]['bad'] for k in K if t(A[0][k])]):+.1f} points", end="; ")
    print(f"all, 95%: {np.percentile(m, 2.5):+.1f} to {np.percentile(m, 97.5):+.1f}")
