"""python3 tools/typical/tables.py [1-7 ...]: everything that may leave the wall. Medians and quartiles over singers, each singer one vote, women and men apart, ours beside them. Nothing for fewer than five singers."""
from voice import *; import math
SEX = json.loads((WORK/"sex.json").read_text()) if (WORK/"sex.json").exists() else {}; RAW = ("n20em", "vocadito", "lm-ssd")
def sex(w): return w[0] if w[0] in OURS else SEX.get("/".join(w))
def both(w): return w[0] if w[0] in OURS else "all"
def alone(w): return w[0] if w[0] in OURS else None if w[0] == "musdb-cc" else "all"     # published voice tracks hold doubles and harmonies, which look like breaks and wobble
def rec(w): return w[0] if w[0] in OURS else "raw" if w[0] in RAW else "studio" if w[0] == "musdb-cc" else "treated"
def table(title, cols, rows, name, by, width=22):
    """rows: [(label, key, digits)]"""
    print(f"\n### {title}\n{'':34s}"+"".join(f"{c:>{width}s}" for c in cols))
    for lab, key, d in rows: S = singers(name, key, by); print(f"{lab:34s}"+"".join(f"{pooled(S.get(c, []), d):>{width}s}" for c in cols))
MAIN = OURS[:4]; SX = ["women", "men", *OURS]; RC = ["raw", "treated", "studio", *MAIN]; AL = ["all", *MAIN, *OURS[-2:]]; H = lambda k: (lambda r: [h[k] for h in r["held"] if h.get(k) is not None])
STEPS = [("G2-A#2", 43), ("B2-D3", 47), ("D#3-F#3", 51), ("G3-A#3", 55), ("B3-D4", 59), ("D#4-F#4", 63), ("G4-A#4", 67), ("B4-D5", 71), ("D#5-F#5", 75)]
def note(lo=0, hi=200, a=-99, b=99, least=3):              # notes of a height and a loudness, against the singer's own middle
    def pick(r, f): v = [f(n) for n in r["notes"] if lo-.5 <= n[0] < hi-.5 and a <= n[1] < b]; return v if len(v) >= least else []
    return pick
def one():
    for (nm, lo) in STEPS:
        for lab, a, b in (("all", -99, 99), ("soft", -99, -3), ("middle", -3, 3), ("loud", 3, 99)):
            k = note(lo, lo+4, a, b); table(f"1 {nm} {lab}", SX, [(f"partial {h+1} against 1, dB", lambda r, h=h: k(r, lambda n: n[3+h]-n[3]), 1) for h in (1, 2, 3)], "colour", sex)
    k = note(55, 67); table("1 broad bands of the notes G3 to F#4, dB against all", SX, [(f"{a}-{b} Hz", lambda r, i=i: k(r, lambda n: n[7+i]), 0) for i, (a, b) in enumerate(zip(EDGES, EDGES[1:]))], "colour", lambda w: None if w[0] == "n20em" else sex(w)); table("1 the same by recording, women", RC, [(f"{a}-{b} Hz", lambda r, i=i: k(r, lambda n: n[7+i]), 0) for i, (a, b) in enumerate(zip(EDGES, EDGES[1:]))], "colour", lambda w: rec(w) if w[0] in OURS or w[0] != "n20em" and sex(w) == "women" else None)
    k = note(); table("1 broad bands, dB against all", SX, [(f"{a}-{b} Hz", lambda r, i=i: k(r, lambda n: n[7+i]), 0) for i, (a, b) in enumerate(zip(EDGES, EDGES[1:]))], "colour", lambda w: None if w[0] == "n20em" else sex(w)); table("1 the same by recording", RC, [(f"{a}-{b} Hz", lambda r, i=i: k(r, lambda n: n[7+i]), 0) for i, (a, b) in enumerate(zip(EDGES, EDGES[1:]))], "colour", rec)
    for nm, a, b in (("soft", -99, -3), ("loud", 3, 99)): k2 = note(0, 200, a, b); table(f"1 bands of {nm} notes", SX, [(f"{a_}-{b_} Hz", lambda r, i=i: k2(r, lambda n: n[7+i]), 0) for i, (a_, b_) in enumerate(zip(EDGES[:7], EDGES[1:]))], "colour", sex)
    table("1 loudness from note to note", SX, [("spread of the notes, dB", lambda r: float(np.std([n[1] for n in r["notes"]])), 1), ("loudest tenth over quietest tenth", lambda r: float(np.subtract(*np.percentile([n[1] for n in r["notes"]], [90, 10]))), 1), ("more than 3 dB under the middle, share", lambda r: float(np.mean([n[1] < -3 for n in r["notes"]])), 2), ("more than 3 dB over, share", lambda r: float(np.mean([n[1] > 3 for n in r["notes"]])), 2), ("dB louder per octave higher", lambda r: float(np.polyfit([n[0]/12 for n in r["notes"]], [n[1] for n in r["notes"]], 1)[0]) if len(r["notes"]) > 8 and np.std([n[0] for n in r["notes"]]) > 1.5 else None, 1)], "colour", sex)
    P = lambda q: (lambda r: [h[q] for h in r["phrases"]]); table("1 within a phrase", SX, [("loudness spread, dB", P("e"), 1), ("colour spread (1-5k against 0-1k)", P("a"), 1), ("dB of colour per dB of loudness", P("follow"), 2), ("first fifth: loudness", P("e0"), 1), ("last fifth: loudness", P("e1"), 1), ("first fifth: colour", P("a0"), 1), ("last fifth: colour", P("a1"), 1)], "colour", sex)
def two():
    for kind, cls, t in (("held", None, "held syllable"), ("new", "soft", "new syllable with M N L R W Y V"), ("new", "stop", "with B D G J Z"), ("new", "hard", "with S F H P T K")):
        K = lambda q: (lambda r: [float(h[q]) for h in r[kind] if h.get(q) is not None and h["cls"] == cls]); rows = [("dip in loudness, dB", K("dip"), 1), ("dip above 1 kHz against below", K("dark"), 1), ("quickest rise in 20 ms, dB", K("rise"), 1), ("voice breaks off, share", lambda r: [1-float(h["whole"]) for h in r[kind] if h["cls"] == cls], 2), ("periodicity lost", K("rough"), 2), ("15-85% of the way, ms", K("slide"), 0), ("past the note, cents", K("over"), 0)]
        table("2 "+t, AL, rows, "joins", alone); 
        if kind == "held": table("2 held, by recording", RC, rows, "joins", rec); table("2 held, big dips", AL, [("dip over 3 dB, share", lambda r: float(np.mean([h["dip"] > 3 for h in r["held"]])) if r["held"] else None, 2), ("dip over 6 dB, share", lambda r: float(np.mean([h["dip"] > 6 for h in r["held"]])) if r["held"] else None, 2)], "joins", alone)
    def spread(k):                       # inside one singer: how far apart the middle half of the changes is, as a ratio
        def f(r): v = [h[k] for q in ("held", "new") for h in r[q] if h.get(k) is not None and h["cls"] in (None, "soft")]; return float(np.percentile(v, 75)/max(5, np.percentile(v, 25))) if len(v) > 5 else None
        return f
    table("2 how alike the changes of one singer are", AL, [("time: upper quartile over lower", spread("slide"), 2), ("dip: the same", lambda r: (lambda v: float(np.std(v)) if len(v) > 5 else None)([h["dip"] for q in ("held", "new") for h in r[q] if h["cls"] in (None, "soft")]), 1)], "joins", alone); K = lambda lo, hi: (lambda r: v if len(v := [h["slide"] for q in ("held", "new") for h in r[q] if h.get("slide") is not None and h["cls"] in (None, "soft") and lo <= abs(h["step"]) < hi]) > 1 else [])
    table("2 time by size of the step", AL, [("1-2 semitones", K(.9, 2.5), 0), ("3-4", K(2.5, 4.5), 0), ("5-9", K(4.5, 9), 0)], "joins", alone); N = {}
    for c, w, r in json.loads((WORK/"joins.json").read_text()): g = both((c, w)); N[g] = N.get(g, np.zeros(2))+[len(r["held"]), len(r["new"])]
    print({k: v.tolist() for k, v in N.items()})
def three():
    R = [(f"syllable of {lo}-{hi} s: {n}", lambda r, i=i, lo=lo, hi=hi: v if len(v := [s[i] for s in r["syl"] if lo <= s[0] < hi]) > 2 else [], 2) for lo, hi in ((.15, .3), (.3, .5), (.5, 1.5)) for i, n in ((1, "voiced"), (2, "within 6 dB"), (3, "15 dB down"))]; X = [(n, lambda r, k=k: r.get(k), d) for k, n, d in (("voiced", "voiced share of a phrase", 2), ("breaks", "breaks of the voice per second", 2), ("breaklen", "length of a break, ms", 0), ("joined", "neighbours joined by voice, share", 2), ("rate", "syllables per second", 2))]
    table("3", AL, R+X, "joins", both, 24); table("3 by recording", RC, X, "joins", rec, 24); C = [("S", "S"), ("F", "F"), ("T", "T"), ("K", "K"), ("P", "P"), ("H", "H HH"), ("M N", "M N"), ("L", "L"), ("R", "R"), ("W", "W"), ("B D G", "B D G")]
    table("3 consonants between vowels: ms", AL, [(n, lambda r, q=q.split(): [c[2] for c in r["cons"] if c[0] in q], 0) for n, q in C], "joins", both, 24); table("3 consonants: depth, dB", AL, [(n, lambda r, q=q.split(): [c[3] for c in r["cons"] if c[0] in q and c[3] is not None], 0) for n, q in C], "joins", both, 24); table("3 depth by recording", RC, [(n, lambda r, q=q.split(): [c[3] for c in r["cons"] if c[0] in q and c[3] is not None], 0) for n, q in C], "joins", rec, 24)
def four():
    R = [("partials 2-4 wander, dB", H("wander_low"), 2), ("partials 5-10", H("wander_mid"), 2), ("partials 11-20", H("wander_top"), 2), ("without what all share: 2-4", H("own_low"), 2), ("5-10", H("own_mid"), 2), ("11-20", H("own_top"), 2), ("neighbours move alike: 2-4", H("pair_low"), 2), ("5-10", H("pair_mid"), 2), ("11-20", H("pair_top"), 2), ("quick part (over 5 Hz), dB", H("quick"), 2), ("slow part, dB", H("slow"), 2), ("loudness of the whole, dB", H("loud"), 2), ("follows the pitch: 2-4", H("bypitch_low"), 2), ("5-10", H("bypitch_mid"), 2), ("dB per semitone: 2-4", H("slope_low"), 1), ("5-10", H("slope_mid"), 1), ("voice over what lies between: 0-1k", H("hnr0"), 0), ("1-2k", H("hnr1000"), 0), ("2-4k", H("hnr2000"), 0), ("4-7.5k", H("hnr4000"), 0), ("pitch moves, cents", H("pitchmove"), 0), ("jitter, %", H("jitter"), 2), ("shimmer, dB", H("shimmer"), 2), ("vowel, begin to end, dB", H("vowelmove"), 1), ("vowel wanders, dB", H("vowelwander"), 1)]
    table("4 held vowels", AL, R, "colour", alone); table("4 by recording", RC, R, "colour", rec); table("4 widths of resonances, notes under 220 Hz", ["women", "men", "clear low", "natural low"], [(f"resonance {i+1}, Hz", lambda r, i=i: r["B"][i] if r.get("B") else None, 0) for i in range(4)], "colour", sex)
def five():
    R = [("pitch, Hz", lambda r: r["pitch"], 0), ("spacing of resonances 3 and 4, Hz", lambda r: r.get("spacing"), 0), ("slope 0.5-6 kHz, dB per octave", lambda r: r["slope"], 1), ("voice over breath 1.5-5k, dB", lambda r: r["breath"], 1), ("partial 2 against 1, dB", lambda r: [n[4]-n[3] for n in r["notes"]], 1)]+[(f"resonance {i+1}, Hz", lambda r, i=i: r["F"][i] if "F" in r else None, 0) for i in range(4)]; table("5", SX, R, "colour", sex)
    P = {}
    for c, w, r in json.loads((WORK/"colour.json").read_text()):
        if r.get("spacing"): P.setdefault((c, w), []).append((r["spacing"], r["slope"], r["breath"], float(np.median([n[4]-n[3] for n in r["notes"]])), 12*math.log2(r["pitch"]/440)+69))
    G = {}
    for k, v in P.items(): g = sex(k); G.setdefault(g, []).append(np.median(v, axis=0)) if g else None
    G = {g: np.array(v) for g, v in G.items()}; W = G["women"]; print("\nwomen, one row for each singer, for URSing one for each song; 5th 50th 95th percentile", {n: np.round(np.percentile(W[:, i], [5, 50, 95]), 1).tolist() for i, n in enumerate(("spacing", "slope", "breath", "h2-h1", "key"))}, len(W)); print("go together (rank correlation):"); rk = lambda a: np.argsort(np.argsort(a))
    for i, a in enumerate(("spacing", "slope", "breath", "h2-h1", "key")): print(f"  {a:8s}", [f"{np.corrcoef(rk(W[:, i]), rk(W[:, j]))[0, 1]:.2f}" for j in range(5)])
    top, lim_c, lim_l = np.percentile(W[:, 0], 66), np.percentile(W[:, 2], 80), np.percentile(W[:, 3], 33); C2 = {"small throat (upper third) and clean (cleanest fifth)": lambda X: (X[:, 0] > top) & (X[:, 2] > lim_c), "weak 2nd partial (lower third) and clean": lambda X: (X[:, 3] < lim_l) & (X[:, 2] > lim_c), "all three": lambda X: (X[:, 0] > top) & (X[:, 2] > lim_c) & (X[:, 3] < lim_l), "smaller throat than 95% of women": lambda X: X[:, 0] > np.percentile(W[:, 0], 95)}
    for n, f in C2.items(): print(f"{n:56s}", {g: f"{np.mean(f(G[g])):.0%}" for g in ["women", *OURS[:4]]})
    small = W[:, 0] >= np.percentile(W[:, 0], 66)
    for nm, m in (("small throats", small), ("the other women", ~small)): print(nm, m.sum(), {n: pooled([(v, 1) for v in W[m][:, i]]) for i, n in enumerate(("spacing", "slope", "breath", "h2-h1", "key"))})
    m, C = W.mean(0), np.cov(W.T); D = lambda X: np.sqrt(np.einsum("ij,jk,ik->i", X-m, np.linalg.inv(C), X-m)); edge = np.percentile(D(W), 95)
    for o in OURS: X = G[o]; lim = np.percentile(W, [5, 95], axis=0); print(f"{o:16s} outside the cloud of women: {np.mean(D(X) > edge):.0%} of {len(X)}; outside 5-95% alone:", {n: f"{np.mean(X[:, i] < lim[0, i]):.0%} under {np.mean(X[:, i] > lim[1, i]):.0%} over" for i, n in enumerate(("spacing", "slope", "breath", "h2-h1", "key"))}, "small and dark or clean:", f"{np.mean((X[:, 0] > np.percentile(W[:, 0], 66)) & (X[:, 2] > lim[1, 2])):.0%}")
def six():
    g = lambda w: w[0] if w[0] in OURS else "actors" if w[0] == "ravdess" else "songs"; A = ["songs", "actors", *OURS]; wide = lambda w: None if w[0] == "n20em" else g(w); E = [500, 1000, 2000, 3000, 4500, 7000, 10000, 15000]
    for c in ("K", "T", "CH", "SH", "S"):
        q = lambda k, f=1: (lambda r: [h[k]*f for h in r if h["c"] == c and h.get(k) is not None]); rows = [("voiceless altogether, ms", q("voiceless"), 0)]+([("closed before the burst, ms", q("closed"), 0), ("burst until the voice, ms", q("vot"), 0), ("quietest moment, dB", q("floor"), 0), ("noise after the burst, dB", q("afterlevel"), 0)] if c in ("K", "T", "CH") else [("hiss, ms", q("hiss"), 0)])+[("loudest 5 ms against the vowel, dB", q("peak"), 0), ("1.5-10k against the vowel there", q("hf"), 0)]
        table("6 "+c, A, rows, "consonants", g)
        for key, t in (("bands", "burst or hiss"), ("after", "after the burst")):
            if key == "after" and c not in ("K", "T", "CH"): continue
            table(f"6 {c}, {t}, dB against all", A, [(f"{a}-{b} Hz", lambda r, i=i: [h[key][i] for h in r if h["c"] == c and key in h], 0) for i, (a, b) in enumerate(zip(E, E[1:]))], "consonants", wide)
    N = {}
    for a, w, r in json.loads((WORK/"consonants.json").read_text()):
        for h in r: N[(g((a, w)), h["c"])] = N.get((g((a, w)), h["c"]), 0)+1
    print(N)
def seven():
    S = lambda k, w="starts": (lambda r: [h[k] for h in r[w] if h.get(k) is not None and h["voiced"]]); R = [("length of a phrase, s", lambda r: r["len"], 1), ("rest between phrases, s", lambda r: r["rest"], 2), ("start: -20 to -3 dB, ms", S("soft"), 0), ("start: loudest 80 ms over the note", S("above"), 1), ("start: pitch of the first 30 ms, cents", S("pitch"), 0), ("start: on pitch after, ms", S("until"), 0), ("starts 50 cents low, share", lambda r: float(np.mean([h["pitch"] < -50 for h in r["starts"] if h.get("pitch") is not None])) if sum(h.get("pitch") is not None for h in r["starts"]) > 2 else None, 2), ("end: -3 to -20 dB, ms", S("to20", "ends"), 0), ("end: last 30 ms against the note, cents", S("fall", "ends"), 0), ("last note loses, dB", S("decline", "ends"), 1), ("rests with a breath, share", lambda r: r["share"], 2)]+[(n, lambda r, k=k: [h[k] for h in r["breaths"]], d) for k, n, d in (("len", "breath, s", 2), ("peak", "breath 1-8k against the voice there", 0), ("all", "breath against the voice, dB", 0), ("before", "breath ends before the voice, s", 2))]+[(f"breath {n} against its all, dB", lambda r, i=i: [h["bands"][i] for h in r["breaths"]], 0) for i, n in enumerate(("0.15-1k", "1-2k", "2-4k", "4-8k"))]
    table("7", AL, R, "phrases", both, 24); table("7 by recording", RC, R, "phrases", rec, 24)
def who():
    N = {}
    for c, w, r in json.loads((WORK/"colour.json").read_text()): N.setdefault(c, set()).add(w)
    for c, s in N.items(): print(c, len(s), "songs of 22 singers" if c == "ursing" else "singers" if c not in OURS else "songs", {k: sum(sex((c, w)) == k for w in s) for k in ("women", "men", "?")} if c not in OURS else "")
for a in sys.argv[1:] or "0123456": [who, one, two, three, four, five, six, seven][int(a)]()
