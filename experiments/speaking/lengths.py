"""TTS=<scratch folder> python3 -I experiments/speaking/lengths.py <marks.json of marks.mjs> [marks to leave out]   how long made-up people who read aloud make every sound: seconds of each sound by itself, and one factor (as exponent) for every mark that stretch() of src/speak.js finds. Learned on two thirds of the texts; how far off it is, and how well it follows the mean reader, on the others."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from read_aloud import *
M = json.load(open(sys.argv[1])); N = M["stretch"]; use = [i for i, n in enumerate(N) if n not in sys.argv[2:]]; C = theirs(); by = collections.defaultdict(list); [by[c["text"]].append(c) for c in C]; PH = sorted({s[0] for w in "ql" for t in M[w] for p in t for y in p for s in y["sounds"]}); D = {}
for (w, t), L in by.items():
    snd = [s for p in M[w][t] for y in p for s in y["sounds"]]
    if len(snd) != len(L[0]["pl"]): print("other sounds", w, t); continue
    d = np.array([np.log(np.maximum(c["d"], .02)) for c in L]); r = d.mean(1, keepdims=True); D[w, t] = np.array([[*(s[0] == p for p in PH), *(s[1+i] for i in use)] for s in snd], float), d.mean(0), d, np.array([x["vow"] for x in L[0]["pl"]])
tr, te = [t for t in D if t[1] % 3 != 2], [t for t in D if t[1] % 3 == 2]; rate = {t: 0. for t in tr}
def fit(cols): 
    for _ in range(4): A = np.concatenate([D[t][0][:, cols] for t in tr]); y = np.concatenate([D[t][1]-rate[t] for t in tr]); b = np.linalg.solve(A.T@A+np.eye(len(cols)), A.T@y); rate.update({t: float((D[t][1]-D[t][0][:, cols]@b).mean()) for t in tr}); m = np.mean(list(rate.values())); rate.update({t: r-m for t, r in rate.items()})
    return b
def off(cols, b): r = [(D[t][1]-D[t][0][:, cols]@b) for t in te]; return np.mean([(x-x.mean()).std() for x in r]), np.mean([np.corrcoef(D[t][0][:, cols]@b, D[t][1])[0, 1] for t in te])
al = list(range(len(PH)+len(use))); b = fit(al); e, c = off(al, b); print(f"held back texts: off by {e:.3f} (as exponent), follows the mean reader {c:.3f}; one reader off from the mean {np.mean([(D[t][2]-D[t][2].mean(1, keepdims=True)-D[t][1]+D[t][1].mean()).std() for t in te]):.3f}, people's tempo +- {np.std([x for t in D for x in D[t][2].mean(1)-D[t][1].mean()]):.3f}")
print("worth (1/1000)", " ".join(f"{n}:{1000*(off(k := [i for i in al if i != len(PH)+j], fit(k))[0]-e):.0f}" for j, n in enumerate(N[i] for i in use))); print(json.dumps(dict(zip(PH, np.exp(b[:len(PH)]).round(3).tolist())))); print(json.dumps(dict(zip([N[i] for i in use], b[len(PH):].round(2).tolist()))))
