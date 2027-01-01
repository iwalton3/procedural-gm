"""ARCHIVE=<refs/archive-2026-12/networks> python3 -I experiments/reader/people.py [stress]   was it lost in the small network, or did the readers it learned from not do it either? The same texts, read by them (made-up people, one to three readings each) and by the network (5 dice, the same kind of voice), construction by construction: the word where it happens, height of its vowel, how far it still goes to its end, loudness, length, the pause behind it. Then how much of a reading hangs on the text, and pauses where no sign stands. stress: only which word of a statement is highest, loudest, longest, and what the length of the sentence does. Five minutes, OMP_NUM_THREADS=1"""
import sys, os, re; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np, lab
P = lab.People(); r = np.random.default_rng(5); AUX = "is are was were do does did can could would will have has had shall should may might must am".split()
def stress():
    I = [i for i in P.by if [w["e"] for w in P.PH[i] if w["e"]] == ["."] and 3 <= sum(not w["s"] for w in P.PH[i]) <= 6]; r.shuffle(I); I = I[:500]; T = [P.text(int(i)) for i in I]; Y, _ = lab.read(T, seeds=5); C = {}; S = {}
    for i, t, y in zip(I, T, Y):
        h = [t.heavy(k) for k, w in enumerate(t.W) if not w["s"]]; light = [v for v in t.v if v not in h]; K = P.of(int(i)); M = np.exp(np.log(y[..., 0]).mean((0, 1)))
        for who, a in (("people", np.stack([q for _, q in K])), ("network", np.concatenate([y[k] for k, _ in K]))):
            for n, j in (("highest", 2), ("loudest", 4), ("longest", 0)): x = a[:, h, j].argmax(1); C.setdefault((n, who), []).append([(x == 0).mean(), (x == len(h)-1).mean(), ((x > 0) & (x < len(h)-1)).mean()])
            if light: S.setdefault(who, []).append([a[:, h, 2].mean()-a[:, light, 2].mean(), a[:, h, 4].mean()-a[:, light, 4].mean(), 100*(np.exp(np.log(a[:, h, 0]).mean()-np.log(a[:, light, 0]).mean())-1)])
    print(len(I), "statements with three to six heavy words: the first, the last, one between is ..., % of readings"); [print(f"   {n:8} {w:8}", *[f"{100*x:4.0f}" for x in np.mean(v, 0)]) for (n, w), v in C.items()]; print("the vowels with stress of heavy words against all others: half steps, dB, % longer"); [print(f"   {w:8}", *["%5.1f ±%3.1f" % lab.se(x) for x in np.array(v).T]) for w, v in S.items()]
def length():
    I = [i for i in P.by if [w["e"] for w in P.PH[i] if w["e"]] == ["."] and any(not w["s"] for w in P.PH[i])]; r.shuffle(I); I = I[:900]; T = [P.text(int(i)) for i in I]; Y, _ = lab.read(T, seeds=5); x = np.log2([len(t.v) for t in T]); print(f"a single statement, half steps for twice as many syllables ({len(I)} texts, {min(len(t.v) for t in T)} to {max(len(t.v) for t in T)} syllables)")
    for n, h in (("its first heavy vowel", lambda t: (t.heavy(next(k for k, w in enumerate(t.W) if not w["s"])), 2)), ("its end", lambda t: (-1, 3))):
        for who, f in (("people", lambda i, t, y, k, j: np.mean([q[k, j] for _, q in P.of(int(i))])), ("network", lambda i, t, y, k, j: y[:, :, k, j].mean())): v = np.array([f(i, t, y, *h(t)) for i, t, y in zip(I, T, Y)]); (a, _), c = np.polyfit(x, v, 1, cov=True); print(f"   {n:24} {who:8} {a:5.2f} ±{c[0, 0]**.5:4.2f}")
if "stress" in sys.argv: stress(); length(); sys.exit()
def places():
    """{construction: [(text, word)]}"""
    C = {}; add = lambda n, i, k: C.setdefault(n, []).append((i, k))
    for i in P.by:
        t, W = P.T[i], P.PH[i]; ws = [w["t"] for w in W]; ends = [k for k, w in enumerate(W) if w["e"]]; seen = set()
        for a, k in enumerate(ends):
            b = ends[a-1]+1 if a else 0; e = W[k]["e"]; nx = ends[a+1] if a+1 < len(ends) else None
            if e == ",":
                add("before a comma", i, k)
                if k-b <= 2 and nx and W[nx]["e"] == "," and nx-k <= 2: add("list, not the last thing", i, k)
                if ws[b] in ("if", "when", "because", "before", "after", "while", "as"): add("clause first, at its comma", i, k)
                if nx and ws[k+1] in ("but", "and"): add("comma before "+ws[k+1], i, k)
            elif W[k].get("w"): add("who/what question", i, k)
            elif e == "?":
                if "or" in ws[b:k]: add("x or y? at its end", i, k); add("x or y? before or", i, b+ws[b:k].index("or")-1)
                elif ws[k] in ("it", "she", "you") and "n't" in ws[k-1]: add("..., isn't it?", i, k)
                else: add("yes/no question" if ws[b] in AUX else "question by its sign only", i, k)
            elif e == ".": add("statement, last of the text" if k == len(W)-1 else "statement, more follows", i, k)
            elif e == "!": add("!", i, k)
        for k, w in enumerate(W):
            if w["s"]: continue
            if w["t"] in seen: add("word said again", i, k)
            elif len(w["t"]) > 1: add("word said for the first time", i, k)
            seen.add(w["t"])
        if re.search(r"wanted the \w+, not the \w+\.", t): k = ws.index("not"); add("the X, not the ...", i, k-1); add("..., not the X", i, k+2)
        if re.search(r"This \w+ is mine\. That one is yours", t): k = ws.index("mine"); add("THIS x is mine", i, k-3); add("THAT one is yours", i, k+1)
        for w in ("only", "even", "never", "nobody", "nothing", "very", "every"): add(f'"{w}"', i, ws.index(w)) if w in ws else 0
    return C
C = places(); [r.shuffle(v) for v in C.values()]; C = {n: [tuple(map(int, x)) for x in v[:260]] for n, v in C.items()}; ids = sorted({i for v in C.values() for i, _ in v}); T = [P.text(i) for i in ids]; Y, _ = lab.read(T, seeds=5); D = {i: (t, y) for i, t, y in zip(ids, T, Y)}
print(f"{len(ids)} texts. People, network, and people minus network with its error over the texts\n{'':30}  n   vowel, st                end against vowel, st     goes up by over 1, %   vowel dB      vowel longer %   pause ms, how often over 70 ms")
for n, v in sorted(C.items()):
    o = []
    for i, k in v:
        t, y = D[i]; h = t.heavy(k); l = np.flatnonzero(t.w == k)[-1]; K = P.of(i); g = lambda a: (a[:, h, 2].mean(), (a[:, l, 3]-a[:, h, 2]).mean(), (a[:, l, 3]-a[:, h, 2] > 1).mean(), a[:, h, 4].mean(), 100*np.log(a[:, h, 0]).mean(), 1000*a[:, l, 5].mean(), (a[:, l, 5] > .07).mean()); o.append((*g(np.stack([q for _, q in K])), *g(np.concatenate([y[k_] for k_, _ in K]))))
    o = np.array(o); a, b = o[:, :7], o[:, 7:]; d = a-b; f = lambda j: "%5.1f ±%3.1f" % lab.se(d[:, j]); print(f"{n:30}{len(o):4}  {a[:, 0].mean():5.1f} {b[:, 0].mean():5.1f} {f(0)}  {a[:, 1].mean():5.1f} {b[:, 1].mean():5.1f} {f(1)}   {100*a[:, 2].mean():3.0f} {100*b[:, 2].mean():3.0f}   {f(3)}   {f(4)}   {a[:, 5].mean():4.0f} {b[:, 5].mean():4.0f}  {a[:, 6].mean():.2f} {b[:, 6].mean():.2f}")
no = [(np.mean([q[l, 5] > .07 for _, q in P.of(i)]), (D[i][1][:, :, l, 5] > .07).mean()) for i in ids for l in np.flatnonzero((D[i][0].X[:-1, 7] > 0) & (D[i][0].X[:-1, 8] == 0))]; print("\npauses where no sign stands, %% of the borders between words: people %.1f, network %.1f" % tuple(100*np.mean(no, 0)))
print("\nhow much of one vowel hangs on the text (two readers of one text go the same way), and how far a reader is off it")
for n, f in (("length, log", lambda y: np.log(y[..., 0])), ("tune, st", lambda y: y[..., 2]), ("loudness, dB", lambda y: y[..., 4])):
    a, b = [], []
    for i, c in P.by.items():
        if len(c) > 1: q = lab.ISV[P.X[P.at[c[0]]:P.at[c[0]+1], 0]]; x, z = [f(P.Y[P.at[m]:P.at[m+1]])[q] for m in c[:2]]; a += [*x, *z]; b += [*z, *x]
    a, b = np.array(a), np.array(b); v = a.var(); t = ((a-a.mean())*(b-b.mean())).mean(); M = np.concatenate([f(y)[:, :, t_.v].mean((0, 1)) for t_, y in D.values()]); W = np.concatenate([f(y)[:, :, t_.v].var((0, 1), ddof=1) for t_, y in D.values()]).mean(); m = M.var()-W/15
    print(f"   {n:14} people {100*t/v:.0f} %, off by {(v-t)**.5:.2f};   network {100*m/(m+W):.0f} %, off by {W**.5:.2f}")
