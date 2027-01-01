"""python3 -I experiments/reader/probe.py <part ...|all> [seeds, 20]   what the first small network learned about reading aloud, asked as one asks a person in a phonetics laboratory: sentences that differ in one thing, many words in each frame, many dice, three kinds of voice. Parts: types early swapped commas lists clauses joins paragraphs lengths last given contrast names numbers. Prints means with their error over the words (every word is one count, the mean of all its dice), and the spread from reading to reading. Results: docs/research/what-the-reader-learned.md. OMP_NUM_THREADS=1"""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np, lab
THING = "coffee ladder letter window teapot blanket hammer parcel candle kettle melon basket mirror pencil ticket button carpet pillow lantern bicycle umbrella piano clock book lamp chair coat drum key map".split()
PLACE = "kitchen library cellar station hallway attic office boat barn car yard school shed tent drawer garden restaurant theatre village airport museum castle bank park church river cupboard bathroom factory hotel".split()
WHO = "baker doctor farmer teacher neighbour sailor painter driver singer lawyer uncle plumber waiter tailor gardener captain soldier pilot dentist cousin".split()
SEEDS = 20
class R:
    """readings of a list of texts, and questions to them: every answer is [text, kind, seed]"""
    def __init__(s, L, change=None, **o):
        s.T = L if isinstance(L[0], lab.Text) else lab.texts(L); [change(t) for t in s.T] if change else 0; s.Y, s.who = lab.read(s.T, **{"seeds": SEEDS, **o})
    def each(s, f): return np.stack([f(T, Y) for T, Y in zip(s.T, s.Y)])
    def high(s, w): return s.each(lambda T, Y: Y[:, :, T.heavy(at(T, w)), 2])                     # half steps in the middle of the vowel that carries a word
    def loud(s, w): return s.each(lambda T, Y: Y[:, :, T.heavy(at(T, w)), 4])
    def long(s, w): return s.each(lambda T, Y: 1000*Y[:, :, T.heavy(at(T, w)), 0])                # ms of that vowel
    def word(s, w): return s.each(lambda T, Y: 1000*Y[:, :, T.w == at(T, w), 0].sum(-1))          # ms of the whole word
    def end(s, w=-1): return s.each(lambda T, Y: Y[:, :, np.flatnonzero(T.w == at(T, w))[-1], 3])  # where the tune is when the word is over
    def rise(s, w=-1): return s.end(w)-s.high(w)
    def gap(s, w): return s.each(lambda T, Y: 1000*Y[:, :, np.flatnonzero(T.w == at(T, w))[-1], 5])
    def whole(s): return s.each(lambda T, Y: Y[..., 0].sum(-1)+Y[..., :-1, 5].sum(-1))
def at(T, w):
    """a word by its place (from the end: negative), its name, or its name and which of them; (name, places on)"""
    if isinstance(w, int): return w % len(T.words)
    if isinstance(w, tuple): return T.find(w[0], w[1])
    if callable(w): return w(T)
    return T.find(w)
def m(x, y=None):
    """mean over texts, its error, and how far single readings of one text lie apart"""
    d = x if y is None else x-y; a, e = lab.se(d.mean((1, 2))); return a, e, x.std(2).mean()
def show(name, *C, unit=""): print(f"  {name:46}"+"  ".join(f"{a:6.1f} ±{e:4.1f} ({s:4.1f})" for a, e, s in C)+" "+unit)
def kinds(name, x, y=None): d = x if y is None else x-y; print(f"  {name:46}"+"  ".join(f"{k} {lab.se(d[:, i].mean(1))[0]:5.1f} ±{lab.se(d[:, i].mean(1))[1]:3.1f}" for i, k in enumerate(lab.KIND)))
pair = lambda n=24: [(THING[i], PLACE[(7*i+3) % len(PLACE)]) for i in range(n)]
FRAMES = {  # statement, yes/no, who/what/where, command, all with the same thing and place
    "is": ("The {x} is in the {y}", "Is the {x} in the {y}", "Where is the {x}", None),
    "moved": ("You moved the {x} to the {y}", "Did you move the {x} to the {y}", "Where did you move the {x}", "Move the {x} to the {y}"),
    "can": ("They can carry the {x} to the {y}", "Can they carry the {x} to the {y}", "Who can carry the {x} to the {y}", "Carry the {x} to the {y}")}
def types():
    print("SENTENCE TYPES. End of the last word; end against the vowel that carries the last word; that vowel; the first heavy word; seconds. In half steps against the middle of the reading. (spread of single readings)")
    def row(name, L):
        r = R(L); e = r.end(); up = (r.rise() > 1).mean(); show(name, m(e), m(r.rise()), m(r.high(-1)), m(r.whole()*10)); print(f"{'':50}ends higher than its last heavy vowel by over 1: {100*up:.0f} %   by kind of voice, end: "+" ".join(f"{e[:, k].mean():.1f}" for k in range(3))); return r
    S = [f.format(x=x, y=y) for f, *_ in FRAMES.values() for x, y in pair(14)]; Q = [f[1].format(x=x, y=y) for f in FRAMES.values() for x, y in pair(14)]; W = [f[2].format(x=x, y=y) for f in FRAMES.values() for x, y in pair(14)]; C = [f[3].format(x=x, y=y) for f in FRAMES.values() if f[3] for x, y in pair(20)]
    for name, L in (("statement .", S), ("statement !", S), ("statement ? (the mark only)", S), ("yes/no question ?", Q), ("yes/no order, full stop", Q), ("yes/no order, !", Q), ("who/where ?", W), ("who/where, full stop", W), ("who/where !", W), ("command .", C), ("command !", C)): row(name, [t+(name[-1] if name[-1] in ".!?" else "?" if "mark" in name else ".") for t in L])
    row("where at the end: You moved the x where?", [f"You moved the {x} where?" for x, _ in pair(20)]); row("statement, then isn't it?", [f"The {x} is in the {y}, isn't it?" for x, y in pair(20)])
    print("  either/or"); OR = [f"Is the {x} in the {y} or in the {PLACE[(11*i+5) % 30]}" for i, (x, y) in enumerate(pair(24))]; r = R([t+"?" for t in OR]); c = R([t.replace(" or", ", or")+"?" for t in OR]); d = R([t+"." for t in OR])
    k1 = lambda T: T.find("or")-1
    def half(T): x = T.X[:, 8:10]; x[(T.w >= T.find("or"))[:, None] & (x == 5)] = 6
    for n, z in (("x or y?", r), ("x, or y?", c), ("x or y.", d), ("x or y? sign of who/where from 'or' on", R([t+"?" for t in OR], half))): show(n, m(z.rise(k1)), m(z.rise()), m(z.end()), m(z.gap(k1)))
    print("     (end against vowel before 'or', the same at the end, end, pause before 'or' in ms)")
    for n, L in (("In which room is the x?", [f"In which room is the {x}?" for x in THING[:20]]), ("At what time does the x open?", [f"At what time does the {x} open?" for x in "shop museum bank library office factory school theatre".split()]), ("What time does the x open?", [f"What time does the {x} open?" for x in "shop museum bank library office factory school theatre".split()])): row(n, L)
def early():
    print("HOW EARLY DOES IT DIFFER, same words with another sign at the end: half steps, % longer, dB; at each word that carries weight and the small ones between")
    for a, b, f in (("statement ? against .", ".?", 0), ("statement ! against .", ".!", 0), ("yes/no ? against .", ".?", 1), ("who/where ? against .", ".?", 2), ("command ! against .", ".!", 3)):
        print(" ", a)
        for name, F in FRAMES.items():
            if not F[f]: continue
            L = [F[f].format(x=x, y=y) for x, y in pair(24)]; p, q = R([t+b[0] for t in L]), R([t+b[1] for t in L], seed=2); n = len(p.T[0].words)
            print(f"    {name:6}"+"  ".join(f"{p.T[0].words[k] if p.T[0].words[k] not in pair()[0] else 'X':>9}" for k in range(n))+"   end")
            for u, g in (("st", lambda r, k: r.high(k)), ("%", lambda r, k: 100*np.log(r.word(k)).mean((1, 2), keepdims=True)), ("dB", lambda r, k: r.loud(k))): D = [lab.se((g(q, k)-g(p, k)).mean((1, 2))) for k in range(n)]+([lab.se((q.end()-p.end()).mean((1, 2)))] if u == "st" else []); print(f"    {u:6}"+"  ".join(f"{d:5.1f}±{e:3.1f}" for d, e in D))
def swapped():
    print("THE SIGN OR THE WORDS: the network has a sign of its own for questions with who/what/where; here it gets the wrong one, or that of a full stop")
    def put(a, b):
        def f(T): x = T.X[:, 8:]; x[x == a] = b
        return f
    Q = [f[1].format(x=x, y=y)+"?" for f in FRAMES.values() for x, y in pair(14)]; W = [f[2].format(x=x, y=y)+"?" for f in FRAMES.values() for x, y in pair(14)]; S = [f[0].format(x=x, y=y)+"." for f in FRAMES.values() for x, y in pair(14)]
    for n, L in (("statement", S), ("yes/no", Q), ("who/where", W)):
        for k, s in ((3, "."), (5, "? of yes/no"), (6, "? of who/where"), (4, "!"), (1, ",")):
            def f(T, k=k): x = T.X[:, 8:10]; x[(x > 2)] = k
            r = R(L, f); show(f"words of a {n}, sign {s}", m(r.end()), m(r.rise()), m(r.high(-1)))
def commas():
    print("A COMMA. The same words with and without: last word before it (ms, end in half steps, end against its vowel), pause, first heavy word after it")
    A = ["When the rain stops{} we can open the {x}.", "If you want to stay{} you can use the {x}.", "In the morning{} the {w} opens the {x}.", "After the war{} the {w} sold the {x}.", "Before you leave{} close the {x}.", "As far as I know{} the {w} has the {x}."]
    B = ["stops", "stay", "morning", "war", "leave", "know"]; L = [(a, b, THING[(5*i+j) % 30], WHO[(3*i+j) % 20]) for j in range(5) for i, (a, b) in enumerate(zip(A, B))]
    p, q = (R([a.format(c, x=x, w=w) for a, _, x, w in L], seed=s) for c, s in (("", 1), (",", 2))); K = [b for _, b, _, _ in L]
    def of(r, f): return np.stack([f(T, Y, T.find(b)) for T, Y, b in zip(r.T, r.Y, K)])
    for n, f in (("whole word, ms", lambda T, Y, k: 1000*Y[:, :, T.w == k, 0].sum(-1)), ("end of it, st", lambda T, Y, k: Y[:, :, np.flatnonzero(T.w == k)[-1], 3]), ("its vowel, st", lambda T, Y, k: Y[:, :, T.heavy(k), 2]), ("its vowel, dB", lambda T, Y, k: Y[:, :, T.heavy(k), 4]), ("pause, ms", lambda T, Y, k: 1000*Y[:, :, np.flatnonzero(T.w == k)[-1], 5]), ("pause over 70 ms, %", lambda T, Y, k: 100.*(Y[:, :, np.flatnonzero(T.w == k)[-1], 5] > .07)), ("first word after it, vowel, st", lambda T, Y, k: Y[:, :, T.heavy(k+1), 2]), ("last heavy vowel of the text, st", lambda T, Y, k: Y[:, :, T.heavy(len(T.words)-1), 2])): a, b = of(p, f), of(q, f); show(n+": without, with, difference", m(a), m(b), m(b, a))
def lists():
    print("LISTS. We need x, y, z and w. For every item: vowel st, end st, end against vowel, vowel ms, vowel dB, pause ms; readings that end higher than the vowel by 1 st, %")
    for n in (2, 3, 4, 5):
        L = [[THING[(7*i+j*11) % 30] for j in range(n)] for i in range(24)]
        for form in (("We need {}.",) if n != 4 else ("We need {}.", "Do we need {}?", "{} are in the car.")):
            r = R([form.format(", ".join(f"a {w}" for w in l[:-1])+" and a "+l[-1]).replace("a u", "an u") for l in L]); print("  ", form, n)
            for j in range(n):
                G = lambda f: np.stack([f(T, Y, T.find(l[j])) for T, Y, l in zip(r.T, r.Y, L)]); v, e, d, a, g = G(lambda T, Y, k: Y[:, :, T.heavy(k), 2]), G(lambda T, Y, k: Y[:, :, np.flatnonzero(T.w == k)[-1], 3]), G(lambda T, Y, k: 1000*Y[:, :, T.heavy(k), 0]), G(lambda T, Y, k: Y[:, :, T.heavy(k), 4]), G(lambda T, Y, k: 1000*Y[:, :, np.flatnonzero(T.w == k)[-1], 5]); show(f"item {j+1}, {100*(e-v > 1).mean():.0f} % go up", *map(m, (v, e, e-v, d, a, g)))
def clauses():
    print("CLAUSE BEFORE OR AFTER. When the baker sings, the farmer sleeps. / The farmer sleeps when the baker sings. / with a comma: vowel and end of the word before the border, pause, first heavy word after it, last end")
    V = [("sings", "sleeps"), ("cooks", "waits"), ("calls", "leaves"), ("laughs", "sits"), ("reads", "smiles"), ("works", "swims")]; L = [(c, WHO[(i*3+k) % 20], WHO[(i*7+k+5) % 20], *V[(i+k) % 6]) for k, c in enumerate(("When", "If", "Because", "While")) for i in range(8)]; L = [l for l in L if l[1] != l[2]]
    for n, f, b, a in (("clause first, comma", "{0} the {1} {3}, the {2} {4}.", 3, 2), ("clause last", None, 4, 1), ("clause last, comma", ",", 4, 1), ("two sentences", "The {1} {3}. The {2} {4}.", 3, 2)):
        r = R([(f if f and len(f) > 1 else "The {2} {4}"+(f or "")+" {c} the {1} {3}.").format(*l, c=l[0].lower()) for l in L]); K = [(T.find(l[b]), T.find(l[a], 0)) for T, l in zip(r.T, L)]; G = lambda f: np.stack([f(T, Y, *k) for T, Y, k in zip(r.T, r.Y, K)])
        show(n, m(G(lambda T, Y, k, q: Y[:, :, T.heavy(k), 2])), m(G(lambda T, Y, k, q: Y[:, :, np.flatnonzero(T.w == k)[-1], 3])), m(G(lambda T, Y, k, q: 1000*Y[:, :, np.flatnonzero(T.w == k)[-1], 5])), m(G(lambda T, Y, k, q: Y[:, :, T.heavy(q), 2])), m(r.end()))
def joins():
    print("AND, BUT, BECAUSE, SO, OR, with a comma before it: end of the first half, end against its vowel, pause ms, the small word ms and st, first heavy word after it, st"); L = [(WHO[i], WHO[(i*7+4) % 20], THING[i], THING[(i*3+11) % 30]) for i in range(20) if i != (i*7+4) % 20]
    for c in ("and", "but", "because", "so", "or", "while"):
        for sign in (",", ""):
            r = R([f"The {a} has a {x}{sign} {c} the {b} has a {y}.".replace("a u", "an u") for a, b, x, y in L]); K = [T.find(c) for T in r.T]; G = lambda f: np.stack([f(T, Y, k) for T, Y, k in zip(r.T, r.Y, K)]); E = lambda T, k: np.flatnonzero(T.w == k)[-1]
            show(c+sign, m(G(lambda T, Y, k: Y[:, :, E(T, k-1), 3])), m(G(lambda T, Y, k: Y[:, :, E(T, k-1), 3]-Y[:, :, T.heavy(k-1), 2])), m(G(lambda T, Y, k: 1000*Y[:, :, E(T, k-1), 5])), m(G(lambda T, Y, k: 1000*Y[:, :, T.w == k, 0].sum(-1))), m(G(lambda T, Y, k: Y[:, :, T.heavy(k), 2])), m(G(lambda T, Y, k: Y[:, :, T.heavy(k+2), 2])))
def paragraphs():
    print("SEVERAL SENTENCES. The x is in the y. for every sentence: first heavy vowel st, last heavy vowel st, end st, last vowel dB, speed (sounds a second), pause after ms")
    S = ["The {x} is in the {y}.", "My {w} sold the {x}.", "Our {w} knows the {y}.", "Nobody opened the {x}."]
    for cut in (False, True):
        for n in (1, 2, 3, 4, 6):
            if cut and n < 4: continue
            r = R([" ".join(S[(i+j) % 4].format(x=THING[(3*i+7*j) % 30], y=PLACE[(5*i+11*j) % 30], w=WHO[(i+3*j) % 20]) for j in range(n)) for i in range(24)], cut=cut); print(f"   {n} sentences", "cut into portions as on the page" if cut else "in one go", f"({np.mean([T.n for T in r.T]):.0f} sounds)")
            for j in range(n):
                def G(f):
                    o = []
                    for T, Y in zip(r.T, r.Y): ends = [k for k, w in enumerate(T.W) if w["e"] == "."]; a = 0 if j == 0 else ends[j-1]+1; o.append(f(T, Y, a, ends[j]))
                    return np.stack(o)
                first = lambda T, a: next(k for k in range(a, len(T.W)) if not T.W[k]["s"]); show(f"sentence {j+1}", *map(m, (G(lambda T, Y, a, b: Y[:, :, T.heavy(first(T, a)), 2]), G(lambda T, Y, a, b: Y[:, :, T.heavy(b), 2]), G(lambda T, Y, a, b: Y[:, :, np.flatnonzero(T.w == b)[-1], 3]), G(lambda T, Y, a, b: Y[:, :, T.heavy(b), 4]), G(lambda T, Y, a, b: ((T.w >= a) & (T.w <= b)).sum()/Y[:, :, (T.w >= a) & (T.w <= b), 0].sum(-1)), G(lambda T, Y, a, b: 1000*Y[:, :, np.flatnonzero(T.w == b)[-1], 5]))))
def lengths():
    print("SHORT AND LONG SENTENCES, growing at their end, the same beginning: first heavy vowel st, end st, from the first to the last heavy vowel st, sounds a second, first word's vowel ms")
    G = ["The {w} sold", " the {x}", " to a {v}", " in the {y}", " after the storm", " because the {z}", " was too small", " for the family"]
    for n in range(1, 9):
        r = R([("".join(G[:n])+".").format(w=WHO[i], v=WHO[(i*3+7) % 20], x=THING[i], y=PLACE[i], z=PLACE[(i+9) % 30]) for i in range(20)]); T0 = np.mean([len(T.v) for T in r.T]); show(f"{T0:.0f} syllables", m(r.high(1)), m(r.end()), m(r.high(-1)-r.high(1)), m(r.each(lambda T, Y: T.n/Y[..., 0].sum(-1))), m(r.long(1)))
    print("  growing at the beginning, the same end: first heavy vowel, end, ...")
    G = ["for the {w}", "a letter ", "in the {y} ", "with the {x} ", "to the garden ", "somebody brought ", "yesterday morning "]
    for n in range(1, 8): r = R([("".join(G[:n][::-1])+".").format(w=WHO[i], x=THING[i], y=PLACE[i]).replace(" .", ".") for i in range(20)]); show(f"{np.mean([len(T.v) for T in r.T]):.0f} syllables", m(r.high(lambda T: next(k for k, w in enumerate(T.W) if not w['s']))), m(r.end()), m(r.high(-1)), m(r.each(lambda T, Y: T.n/Y[..., 0].sum(-1))))
def last():
    print("THE SAME WORD in the middle, before a comma, last in a statement, last in a yes/no question: vowel ms, last consonant ms or whole word, vowel st, dB")
    W = "hat boat lamp drum cake seat road name song house bread cloud ladder coffee window carpet button melon umbrella piano banana tomato elephant camera".split(); K = {}
    for n, f in (("middle", "They put the {} in the car today."), ("before a comma", "They bought the {}, then they left."), ("comma missing", "They bought the {} then they left."), ("last .", "In the end they bought the {}."), ("last !", "In the end they bought the {}!"), ("last ?", "In the end did they buy the {}?"), ("before the last word", "In the end they bought the {} there.")): r = R([f.format(w) for w in W]); K[n] = r; q = [T.find(w) for T, w in zip(r.T, W)]; G = lambda f: np.stack([f(T, Y, k) for T, Y, k in zip(r.T, r.Y, q)]); v = lambda T, k: [i for i in T.v if T.w[i] == k]; show(n, m(G(lambda T, Y, k: 1000*Y[:, :, T.heavy(k), 0])), m(G(lambda T, Y, k: 1000*Y[:, :, v(T, k)[-1], 0])), m(G(lambda T, Y, k: 1000*Y[:, :, T.w == k, 0].sum(-1))), m(G(lambda T, Y, k: Y[:, :, T.heavy(k), 2])), m(G(lambda T, Y, k: Y[:, :, T.heavy(k), 4])), m(G(lambda T, Y, k: Y[:, :, v(T, k)[-1], 4])))
def given():
    print("A WORD SAID AGAIN. The second sentence is the same, the first has the word or another one: its vowel in the second, st, ms, dB; whole word ms")
    W = THING[:24]; O = [THING[(i+13) % 30] for i in range(24)]
    for n, a, b, w in (("My uncle has a x. The x is old.", "My uncle has a {}.", " The {} is old.", 0), ("We looked for the x. Nobody found the x.", "We looked for the {}.", " Nobody found the {}.", 0), ("The x is new, but the x is broken", "The {} is new,", " but the {} is broken.", 0), ("I like the x. Do you like the x?", "I like the {}.", " Do you like the {}?", 0)):
        fix = lambda s: s.replace("a u", "an u"); p = R([fix(a.format(o))+b.format(x) for x, o in zip(W, O)]); q = R([fix(a.format(x))+b.format(x) for x, o in zip(W, O)], seed=2); print("  ", n); g = lambda r, f: np.stack([f(T, Y, T.find(x, -1)) for T, Y, x in zip(r.T, r.Y, W)])
        for u, f in (("vowel st", lambda T, Y, k: Y[:, :, T.heavy(k), 2]), ("vowel ms", lambda T, Y, k: 1000*Y[:, :, T.heavy(k), 0]), ("whole word ms", lambda T, Y, k: 1000*Y[:, :, T.w == k, 0].sum(-1)), ("vowel dB", lambda T, Y, k: Y[:, :, T.heavy(k), 4])): show(f"{u}: new, again, difference", m(g(p, f)), m(g(q, f)), m(g(q, f), g(p, f)))
def contrast():
    print("CONTRAST. Not the red one, the blue one. The vowel of both colours and of 'one' behind them, st, dB, ms"); C = "red blue green white black brown small large old new round square cheap long short thin wide dark clean dry".split(); L = [(C[i], C[(i*7+3) % 20]) for i in range(20)]; L = [(a, b if a != b else "yellow") for a, b in L]
    for f in ("Not the {} one, the {} one.", "I want the {} one, not the {} one.", "I want the {} one and the {} one.", "It is a {} chair, not a {} chair.", "It is a {} chair on a {} chair."):
        r = R([f.format(*l) for l in L]); print("  ", f)
        for j in (0, 1): q = [T.find(l[j]) for T, l in zip(r.T, L)]; G = lambda f: np.stack([f(T, Y, k) for T, Y, k in zip(r.T, r.Y, q)]); show(f"colour {j+1}, the word after it, their difference: st; dB; ms", *[m(G(f)) for f in (lambda T, Y, k: Y[:, :, T.heavy(k), 2], lambda T, Y, k: Y[:, :, T.heavy(k+1), 2], lambda T, Y, k: Y[:, :, T.heavy(k), 2]-Y[:, :, T.heavy(k+1), 2], lambda T, Y, k: Y[:, :, T.heavy(k), 4]-Y[:, :, T.heavy(k+1), 4], lambda T, Y, k: 1000*Y[:, :, T.heavy(k), 0])])
    print("   only, even, never, not, very, all before the same words: that word and the next heavy one, st; dB")
    for w in ("", "only ", "even ", "never ", "really ", "always ", "still "): r = R([f"The {a} {w}opened the {x}." for a, x in zip(WHO, THING)]); show(w or "(nothing)", *([m(r.high(w.strip())), m(r.loud(w.strip()))] if w else [(np.nan,)*3]*2), m(r.high("opened")), m(r.high(-1)), m(r.high(1)))
def names():
    print("NAMES. The same frame with a name and with a thing; and somebody called: st, dB, ms of the vowel; end, pause"); N = "Peter Anna Helen Oscar Maria David Clara Paul Laura Simon Martin Julia Frank Nina Robert Alice".split()
    for n, F in (("I saw X in the park.", ["I saw {} in the park."]*16), ("I saw the baker in the park.", ["I saw the {} in the park."]*16), ("X, the door is open.", ["{}, the door is open."]*16), ("The door is open, X.", ["The door is open, {}."]*16), ("I gave it to X.", ["I gave it to {}."]*16), ("I gave it to the baker.", ["I gave it to the {}."]*16)): W = WHO if "baker" in n else N; r = R([f.format(w) for f, w in zip(F, W)]); q = [T.find(w) for T, w in zip(r.T, W)]; G = lambda f: np.stack([f(T, Y, k) for T, Y, k in zip(r.T, r.Y, q)]); show(n, *[m(G(f)) for f in (lambda T, Y, k: Y[:, :, T.heavy(k), 2], lambda T, Y, k: Y[:, :, T.heavy(k), 4], lambda T, Y, k: 1000*Y[:, :, T.heavy(k), 0], lambda T, Y, k: Y[:, :, np.flatnonzero(T.w == k)[-1], 3], lambda T, Y, k: 1000*Y[:, :, np.flatnonzero(T.w == k)[-1], 5])])
def numbers():
    print("NUMBERS. Every word of a number: vowel st, vowel ms, pause after ms")
    for f in ("The house has {} windows.", "It costs {}.", "The code is {}."):
        for g in ((lambda i: 21+7*i % 78), (lambda i: 101+37*i % 890)) if "code" not in f else ((lambda i: " ".join(str((i*k+k*k+3) % 10) for k in range(1, 7))),):
            r = R([f.format(g(i)) for i in range(20)]); L = [[k for k, w in enumerate(T.words) if w not in "the house has windows it costs code is".split()] for T in r.T]; n = max(set(map(len, L)), key=[len(l) for l in L].count); keep = [i for i, l in enumerate(L) if len(l) == n]; print("  ", r.T[keep[0]].text, len(keep), "texts")
            for j in range(n): G = lambda f: np.stack([f(r.T[i], r.Y[i], L[i][j]) for i in keep]); show(f"word {j+1}", *[m(G(f)) for f in (lambda T, Y, k: Y[:, :, T.heavy(k), 2], lambda T, Y, k: 1000*Y[:, :, T.heavy(k), 0], lambda T, Y, k: 1000*Y[:, :, np.flatnonzero(T.w == k)[-1], 5])])
PARTS = dict(types=types, early=early, swapped=swapped, commas=commas, lists=lists, clauses=clauses, joins=joins, paragraphs=paragraphs, lengths=lengths, last=last, given=given, contrast=contrast, names=names, numbers=numbers)
if __name__ == "__main__":
    A = sys.argv[1:]; SEEDS = next((int(a) for a in A if a.isdigit()), 20)
    for a in (PARTS if "all" in A or not A else [a for a in A if not a.isdigit()]): PARTS[a](); print(flush=True)
