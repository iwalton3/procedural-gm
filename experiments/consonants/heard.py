"""python3 -I experiments/consonants/heard.py name=<folder> ... [name=<times.json,..>:<folder of made-up people>:<texts.json>]   which consonants cost words: a recogniser that does not know the text (tools/hear.py) on clips with their words (.txt) and sounds (.json) beside them. For every sound at the beginning, in the middle and at the end of a word: percent of the words with it that arrive wrong, against the words of the same pile without it (odds, all sounds at once: a small logistic regression), and what is heard instead most often. MORE=<sound> lists the words that got lost with it."""
import sys, os, re, glob, json, difflib, collections, subprocess; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "../../tools")); ARG = sys.argv[1:]; sys.argv = [""]; import numpy as np, torch, hear as H; dev = os.environ.get("DEV", "cuda"); net = H.net.to(dev)
src = open(os.path.join(HERE, "../made-up/sungwords.py")).read(); a = src.index("def text(f):"); exec(src[a:src.index("\n", src.index("return re.sub", a))])
VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split()); norm = lambda s: re.sub("[^A-Z' ]", " ", s.upper()).split()
def pile(a):
    if a.count(":") == 2:
        ts, d, tx = a.split(":"); T = json.load(open(tx))
        for t in ts.split(","):
            for n, P in list(json.load(open(t)).items())[::int(os.environ.get("EVERY", 1))]: yield f"{d}/{n}", T[int(n.split("-t")[1].split("-")[0])], P
    else:
        for f in sorted(glob.glob(a+"/*.txt")): yield f[:-4]+".wav", open(f).read(), json.load(open(f[:-4]+".json"))
R = {}
with torch.no_grad():
    for arg in ARG:
        n, a = arg.split("=", 1); W = []
        for f, t, P in pile(a):
            want, got = norm(t), text(f); say = collections.defaultdict(list); [say[p[0]].append(p[1].replace("AX", "AH")) for p in P if p[0] >= 0]; ok = ["" for _ in want]; same = len(say) == len(want); ks = sorted(say)
            for q, i, j, k, l in difflib.SequenceMatcher(None, want, got, autojunk=False).get_opcodes():
                for m in range(i, j): ok[m] = "" if q == "equal" else (got[k+m-i] if j-i == l-k else " ".join(got[k:l]) if l > k else "-")
            W += [(want[m], ok[m], say[ks[m]] if same else None, os.path.basename(f).split("-")[0]) for m in range(len(want))]
        R[n] = W; print(f"{n:9s} {len(W)} words, wrong {100*np.mean([w[1] != '' for w in W]):.1f}%", " ".join(f"{k} {100*np.mean([w[1] != '' for w in W if w[3] == k]):.1f}" for k in sorted({w[3] for w in W}) if k[0] != 'v'), "; sounds known for", sum(w[2] is not None for w in W), flush=True)
def feats(ph):
    v = [i for i, p in enumerate(ph) if p in VOW]
    if not v: return set()
    out = set()
    for i, p in enumerate(ph):
        if p not in VOW: out.add(p+(" start" if i < v[0] else " end" if i > v[-1] else " middle"))
    on = [p for p in ph[:v[0]]]; co = ph[v[-1]+1:]
    if len(on) > 1: out.add("cluster start")
    if len(co) > 1: out.add("cluster end")
    return out
def odds(W, keys):
    X = np.array([[1]+[k in f for k in keys]+[len(p), len(p) < 3] for p, f in ((w[2], feats(w[2])) for w in W if w[2])], float); X[:, -2] = (X[:, -2]-3)/2; y = np.array([w[1] != "" for w in W if w[2]], float); b = np.zeros(X.shape[1])
    for _ in range(25): p = 1/(1+np.exp(-X@b)); H_ = (X*(p*(1-p))[:, None]).T@X+np.eye(len(b))*1.0; b += np.linalg.solve(H_, X.T@(y-p)-1.0*b*(np.arange(len(b)) > 0))
    return b, np.sqrt(np.diag(np.linalg.inv(H_)))
C = collections.Counter(k for W in R.values() for w in W if w[2] for k in feats(w[2])); keys = [k for k, c in C.items() if c > 25*len(R)]; T = {n: odds(W, keys) for n, W in R.items()}; first = list(R)[0]
print("\npercent wrong of the words with it (how many), and log odds +- error; sorted by the first pile minus the last")
for k in sorted(keys, key=lambda k: -(T[first][0][keys.index(k)+1]-T[list(R)[-1]][0][keys.index(k)+1])):
    print(f"{k:14s}", " | ".join(f"{n} {100*np.mean([w[1] != '' for w in W if w[2] and k in feats(w[2])]):3.0f}% ({sum(1 for w in W if w[2] and k in feats(w[2])):4d}) {T[n][0][keys.index(k)+1]:+.1f}+-{T[n][1][keys.index(k)+1]:.1f}" for n, W in R.items()))
for n, W in R.items(): c = collections.Counter((w[0], w[1]) for w in W if w[1]); print("\n"+n, "| ".join(f"{k} {a}->{b}" for (a, b), k in c.most_common(40)))
if os.environ.get("MORE"):
    for n, W in R.items(): print("\n"+n, os.environ["MORE"], collections.Counter((w[0], w[1]) for w in W if w[1] and w[2] and os.environ["MORE"] in feats(w[2])).most_common(60))
