"""TTS=<scratch folder> python3 -I experiments/speaking/rules.py <marks.json of marks.mjs> [names of marks to leave out]   the rules of src/speak.js for tune and loudness out of made-up people who read aloud: one weight for every mark of a syllable, for the height of the middle of its vowel (half steps over the middle of the person), its slope from 10 to 90% of the vowel, its bend (the middle over the mean of the two) and its loudness (dB over what this vowel usually has); and what is left, which people do differently every time: how it goes on from syllable to syllable. Learned on two thirds of the texts and three quarters of the voices. Prints how well the rule meets the mean reader of texts it has not seen, what every mark is worth there, and the tables."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from read_aloud import *
M = json.load(open(sys.argv[1])); NAMES = M["names"]; OUT = set(sys.argv[2:]); use = [i for i, n in enumerate(NAMES) if n not in OUT]; C = theirs(); usual = collections.defaultdict(list)
for c in C:
    if not HELD_T(c): [usual[c["pl"][i]["p"]].append(g) for i, g in zip(c["vow"], c["g"][:, 2])]
usual = {p: np.mean(v) for p, v in usual.items()}; X = {(w, t): np.array([s["marks"] for p in x for s in p], float) for w in "ql" for t, x in enumerate(M[w])}; PH = {(w, t): np.concatenate([[i]*len(p) for i, p in enumerate(x)]) for w in "ql" for t, x in enumerate(M[w])}; WHAT = ["height", "slope", "bend", "loud"]
def Y(c): y = np.clip(c["y"], -11, 13); return np.c_[y[:, 2], y[:, 4]-y[:, 0], y[:, 2]-(y[:, 0]+y[:, 4])/2, np.clip(c["g"][:, 2]-np.array([usual[c["pl"][i]["p"]] for i in c["vow"]]), -14, 9)]
C = [c for c in C if len(X[c["text"]]) == len(c["vow"])]; learn = [c for c in C if not HELD_T(c) and not HELD_V(c)]; by = collections.defaultdict(list); [by[c["text"]].append(Y(c)) for c in C if HELD_T(c)]; MEAN = {t: np.mean(v, 0) for t, v in by.items()}
XX = np.concatenate([X[c["text"]] for c in learn]); YY = np.concatenate([Y(c) for c in learn])
def fit(cols, lam=15.): A = XX[:, cols]; return np.linalg.solve(A.T@A+lam*np.diag([1e-3]+[1]*(len(cols)-1)), A.T@YY)
def meets(cols, b): return np.mean([[np.corrcoef(X[t][:, cols]@b[:, j], m[:, j])[0, 1] for j in range(4)] for t, m in MEAN.items()], 0)
b = fit(use); full = meets(use, b)
if __name__ == "__main__":
    print(len(learn), "readings learned,", len(MEAN), "texts held back; rule against the mean reader there:", dict(zip(WHAT, full.round(3))))
    print("worth of every mark (1/1000 of correlation lost without it, pitch and loudness):"); w = sorted([((full-meets([i for i in use if i != j], fit([i for i in use if i != j])))[[0, 3]]*1000, NAMES[j]) for j in use[1:]], key=lambda x: -x[0].max()); print(" ".join(f"{n}:{a[0]:.0f}/{a[1]:.0f}" for a, n in w))
R = []
for c in learn:
    e = Y(c)-X[c["text"]][:, use]@b; ph = PH[c["text"]]
    for p in np.unique(ph): R.append((e[ph == p], X[c["text"]][ph == p]))
if __name__ == "__main__":
    I = NAMES.index; q = lambda a: " ".join(f"{v:+.1f}" for v in np.percentile(a, [2, 10, 25, 50, 75, 90, 98])); V = np.concatenate([np.c_[e, np.r_[np.full((1, 4), np.nan), e[:-1]], x[:, [I("strong"), I("first"), I("last")]]] for e, x in R]); end = V[:, 4]+V[:, 5]/2-V[:, 6]; mid = (V[:, 9] == 0) & (V[:, 10] == 0); LEFT = {}
    for n, y, by_ in (("height", 0, dict(height_before=V[:, 4], end_before=end)), ("slope", 1, dict(height=V[:, 0], end_before=end)), ("bend", 2, dict(height=V[:, 0])), ("loud", 3, dict(height=V[:, 0], loud_before=V[:, 7]))):
        A = np.c_[np.ones(mid.sum()), np.stack(list(by_.values()), 1)[mid]]; w = np.linalg.lstsq(A, V[mid, y], rcond=None)[0]; e = V[:, y]-sum(np.nan_to_num(v)*u for v, u in zip(by_.values(), w[1:])); LEFT[n] = e; print(n, "goes with", {k: round(float(u), 2) for k, u in zip(by_, w[1:])}, "| new, at 2 10 25 50 75 90 98 of 100: strong", q(e[mid & (V[:, 8] > 0)]), "| weak", q(e[mid & (V[:, 8] == 0)]), "| first", q(e[V[:, 9] > 0]), "| last", q(e[V[:, 10] > 0]))
    print(json.dumps(dict(zip([NAMES[i] for i in use], b.round(2).tolist()))))
