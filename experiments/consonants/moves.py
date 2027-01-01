"""python3 -I experiments/consonants/moves.py <folder of line-readings.py> <out folder of line-steps.mjs> <rows.npz of moves-rows.py> <part/of> <names, comma>   can the movement inside the sounds come from a rule? Our voice with its own lengths, tune and loudness (take 0), and in place of the moving spectrum of a person (ours+shape, ours+inside: the ceiling) one that nobody made for this line. The table never holds a line with either word of the pair, nor the speaker of the line, nor the one who lends the consonant.
mover, mover-inside: src/reader-move.js, all of its spectrum, or only what moves inside the sounds (ask: writes what moves-mover.mjs needs); -lid: over 3.5 kHz no stop and no hiss gets louder than it is; -low: nothing over 4 kHz, all of it under 3; -own: that for stops and hisses only, whose treble stays as it is, not for vowels and M N NG L R W Y.
table: movement of a sound given the part of the mouth before it and behind it (CLASS), mean of its kind of voice, 5 moments x 40 bands; the same with -low: under 3.5 kHz; -quiet: not in P T K B D G CH JH; -near: single sounds before and behind; -alone: whatever stands beside it; -full: with the mean spectrum of the sound as well; -means: only that, the movement stays ours; -held: in a sound longer than usual the ways in and out take their usual time and the middle stands (for songs).
BASE=song: on the clips of <out>/song instead of <out>/0 (moves.sh puts lines and songs there), names song+... SIDES=a and "words" in jobs.json: single lines, and the words that no line of the table may have
formula: movement = share x (mean spectrum of the neighbour - own) x exp(-ms to the border / time), a share and a time for every part of the mouth, into and out of it; -ours: with the mean spectra of our own sounds in that very clip instead of people's.
wrong: the table with two other parts of the mouth beside every sound, as large as the right one; back: the right movement backwards in time"""
import sys, os, json, glob, zlib; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+"/../shape"); IN, OUT, ROWS, PART, NAMES = sys.argv[1:6]; BASE = os.environ.get("BASE", "0"); TO = "" if BASE == "0" else BASE+"+"; from bench import *; import hear, shutil; import importlib.util as iu
HERE = os.path.dirname(os.path.abspath(__file__)); m_ = iu.spec_from_file_location("rows_", HERE+"/moves-rows.py"); sys.argv = ["", "x", "0/1"]; R_ = iu.module_from_spec(m_); m_.loader.exec_module(R_); split, fifths = R_.split, R_.fifths
CLASS = {**dict.fromkeys("P B M F V".split(), "lips"), **dict.fromkeys("T D N S Z TH DH".split(), "tip"), **dict.fromkeys("SH ZH CH JH Y".split(), "palate"), **dict.fromkeys("K G NG".split(), "back"), "L": "L", "R": "R", "W": "W", "HH": "HH", "SIL": "SIL", **dict.fromkeys("IY IH EY EH AE".split(), "front"), **dict.fromkeys("AH ER AA AY AW".split(), "middle"), **dict.fromkeys("UW UH OW AO OY".split(), "dark")}; STOP = set("P T K B D G CH JH".split()); LOWB = MID < 3500; U5 = np.array([.1, .3, .5, .7, .9])
def like(L, A):
    """in singing AA W is one long sound of ours: cut like the reading A has it"""
    o, a = [], [r[1] for r in A]
    for r in L:
        o.append(list(r[:4]))
        for v, w in (("AA", "W"), ("AO", "Y")):
            if r[1] == v and a[len(o)-1:len(o)+1] == [v, w] and L[min(len(L)-1, L.index(r)+1)][1] != w: m = r[2]+.55*(r[3]-r[2]); o[-1][3] = m; o.append([r[0], w, m, r[3]]); break
    return o
class Table:
    def __init__(s):
        Z = [np.load(f) for f in sorted(glob.glob(ROWS.replace(".npz", "-*.npz")))]; s.X = np.concatenate([z["X"] for z in Z]).astype(np.float32); P = np.concatenate([z["P"] for z in Z]); s.p, s.a, s.b, s.who, s.kind = P.T; s.kind = s.kind.astype(int); s.secs = np.concatenate([z["secs"] for z in Z]); text = np.concatenate([z["text"] for z in Z]); s.texts, s.t = np.unique(text, return_inverse=True); s.tw = [set(x.split()) for x in s.texts]; s.ca, s.cb = [np.array([CLASS.get(x, "SIL") for x in q]) for q in (s.a, s.b)]
        s.ix = {}
        for i, (p, k) in enumerate(zip(s.p, s.kind)): s.ix.setdefault((p, k), []).append(i)
        s.ix = {k: np.array(v) for k, v in s.ix.items()}; s.usual = {k: float(np.median(s.secs[v])) for k, v in s.ix.items()}; s.back = collections.Counter()
    def without(s, words, people): bad = np.array([bool(w & words) for w in s.tw]); s.ok = ~bad[s.t] & ~np.isin(s.who, list(people))
    def get(s, p, a, b, k, near=False, alone=False, count=True):
        """mean of the rows for sound p between a and b (sounds), and how it was found"""
        i = s.ix.get((p, k), np.zeros(0, int)); i = i[s.ok[i]]; ca, cb = CLASS.get(a, "SIL"), CLASS.get(b, "SIL"); steps = ([("sounds", (s.a[i] == a) & (s.b[i] == b))] if near else [])+([] if alone else [("parts", (s.ca[i] == ca) & (s.cb[i] == cb))])
        for n, m in steps:
            if m.sum() >= 6: s.back[n] += count; return s.X[i[m]].mean(0)
        if not alone:
            m, w = s.ca[i] == ca, s.cb[i] == cb
            if m.sum() >= 6 and w.sum() >= 6: s.back["one side each"] += count; g = np.linspace(1, 0, 5)[:, None]; return s.X[i[m]].mean(0)*g+s.X[i[w]].mean(0)*(1-g)
        if len(i) >= 6: s.back["the sound alone"] += count; return s.X[i].mean(0)
        s.back["nothing"] += count; return None
import collections
def fitted(T, k):
    """for every part of the mouth, into (behind the sound) and out of (before it): the share and the time that explain people best, from the rows that are allowed. Means of sounds in M"""
    M = {}
    for (p, kk), i in T.ix.items():
        if kk == k: i = i[T.ok[i]]; M[p] = T.X[i].mean((0, 1)) if len(i) >= 6 else None
    F = {}; rng = np.random.default_rng(1)
    for side in ("out", "into"):
        for c in sorted(set(CLASS.values())-{"SIL"}):
            i = np.flatnonzero(T.ok & (T.kind == k) & ((T.ca if side == "out" else T.cb) == c)); i = i[[M.get(T.p[j]) is not None and M.get((T.a if side == "out" else T.b)[j]) is not None and T.p[j] not in STOP for j in i]] if len(i) else i
            if len(i) < 20: continue
            i = rng.permutation(i)[:900]; nb = (T.a if side == "out" else T.b)[i]; D = np.stack([M[n]-M[p] for n, p in zip(nb, T.p[i])]); X = T.X[i]-T.X[i].mean(1, keepdims=True); d = T.secs[i]; best = None
            for tau in (.012, .02, .03, .045, .065, .09, .13):
                t = d[:, None]*(U5 if side == "out" else 1-U5); w = np.exp(-t/tau); w = w-w.mean(1, keepdims=True); q = w[:, :, None]*D[:, None]; g = max(0., float((q*X).sum()/((q*q).sum()+1e-9))); e = float(((X-g*q)**2).mean())
                if best is None or e < best[0]: best = (e, g, tau)
            F[side, c] = best[1:]
    return M, F
if __name__ == "__main__":
    p, of = map(int, PART.split("/")); ALL = json.load(open(IN+"/jobs.json")); W2 = {t[1]: {t[4], t[5]} for l in ("places", "firsts") for t in json.load(open(f"{HERE}/{l}.json"))}; W2.update({q["id"]: set(q["words"]) for q in ALL if "words" in q}); J = [q for i, q in enumerate(ALL) if i % of == p]; NAMES = NAMES.split(","); ask = []; T = None if NAMES == ["ask"] else Table(); size = []
    for q in J:
        k = ["man", "warm", "high"].index(q["kind"])
        if T: T.without(W2[q["id"]], {q["line"].split("-")[1], os.path.basename(q["lender"]).split("-")[1]}); MF = fitted(T, k) if any("formula" in n for n in NAMES) else None
        for ab in os.environ.get("SIDES", "ab"):
            name = f"{q['line']}-{ab}"; y = load(f"{OUT}/{BASE}/{name}.wav"); L = like([r for r in split(json.load(open(f"{OUT}/{BASE}/{name}.json"))) if r[1] != "SIL"], json.load(open(f"{IN}/{name}.words"))); f1 = np.resize(hear.pitch(y, k), len(y)//HOP); E0 = shape5(y, f1); n = min(len(f1), len(E0)); E0 = np.maximum(E0[:n], E0[:n].max()-55); t = np.arange(n)*.005; vow = np.zeros(n, bool)
            for w, s, a, b in L: vow[(t >= a) & (t < b)] |= s in VOW
            E0 -= E0[vow].mean()
            if not T:
                lv = lambda a, b: 10*np.log10((y[int(a*SR):max(int(a*SR)+1, int(b*SR))]**2).mean()+1e-9); ref = np.median([lv(a, b) for w, s, a, b in L if s in VOW]); key = 69+12*np.log2(np.maximum(f1, 1)/440); mk = np.median(key[f1 > 0]); at = lambda u: float(np.interp(u, t[f1[:n] > 0], key[:n][f1[:n] > 0])-mk); ask.append(dict(name=name, text=open(f"{OUT}/{BASE}/{name}.txt").read().strip(), kind=k, secs=len(y)/SR, phones=[[s, a, b, [at(a+u*(b-a)) for u in (.1, .5, .9)], lv(a, b)-ref, w] for w, s, a, b in L])); continue
            Y = stft(y); h = np.hanning(11)[1:-1]/np.hanning(11).sum(); soft = lambda G: np.apply_along_axis(lambda c: np.convolve(np.pad(c, 4, "edge"), h, "valid"), 0, G); means = np.zeros((n, 40)); own = {}
            for j, (w, s, a, b) in enumerate(L):
                g = (t >= a) & (t < b)
                if g.any(): own[j] = E0[g].mean(0); means[g] = own[j]
            inside = np.zeros(n, bool)
            for w, s, a, b in L: inside |= (t >= a) & (t < b)
            move0 = np.where(inside[:, None], E0-means, 0); nb = lambda j, d: (L[j+d][1] if 0 <= j+d < len(L) and (L[j][2]-L[j+d][3] < .03 if d < 0 else L[j+d][2]-L[j][3] < .03) else "SIL")
            def lay(mk, stops=True, low=False, full=False, held=False):
                """mk(j): 5 x 40 for sound j, or None: our own stays"""
                G = np.zeros((n, 40))
                for j, (w, s, a, b) in enumerate(L):
                    g = (t >= a) & (t < b)
                    if not g.any() or not stops and s in STOP: continue
                    m = mk(j)
                    if m is None: continue
                    u = np.clip((t[g]-a)/(b-a), 0, 1)
                    if held: d0 = min(b-a, T.usual.get((s, k), b-a)); u = np.where(t[g]-a < (b-a)/2, np.minimum(.5, (t[g]-a)/d0), 1-np.minimum(.5, (b-t[g])/d0))
                    c = np.stack([np.interp(u, U5, m[:, q_]) for q_ in range(40)], 1); G[g] = c.mean(0)-means[g] if full == "mean" else c-E0[g] if full else (c-c.mean(0))-move0[g]
                if low: G[:, ~LOWB] = 0
                return back(Y*gain(np.clip(soft(G), -45, 45), len(Y)), len(y))
            r_ = np.random.default_rng(zlib.crc32(name.encode())); parts = ["P", "T", "SH", "K", "L", "R", "W", "IY", "AH", "OW"]
            for d in NAMES:
                if d in ("ours+shape", "ours+inside", "ours+five", "mover", "mover-inside", "mover-inside-lid", "mover-inside-low", "mover-inside-own"):
                    if d[:4] == "ours": x = load(f"{IN}/{name}.wav"); R = json.load(open(f"{IN}/{name}.json")); kx = len(x)//HOP; fx = np.where(np.resize(np.array(R["voiced"]), kx) > 0, np.resize(440*2**((np.array(R["key5"])-69)/12), kx), 0); X = shape5(x, fx); A = [r for r in split(json.load(open(f"{IN}/{name}.words"))) if r[1] != "SIL"]
                    else:
                        f = f"{OUT}/../mover{'' if BASE == '0' else '-'+BASE}/{name}.f32"
                        if not os.path.exists(f): continue
                        X = np.repeat(np.fromfile(f, np.float32).reshape(-1, 40), 2, 0); X = np.stack([np.convolve(np.pad(c, 1, "edge"), [.25, .5, .25], "valid") for c in X.T], 1); A = L
                    if len(A) != len(L): continue
                    X = np.maximum(X, X.max()-55); tx = np.arange(len(X))*.005; vx = np.zeros(len(X), bool)
                    for w, s, a, b in A: vx[(tx >= a) & (tx < b)] |= s in VOW
                    X = X-X[vx].mean()
                    if d == "ours+five": z = lay(lambda j: fifths(X, A[j][2], A[j][3]))
                    else:
                        to = np.interp(t, [v for r in L for v in (r[2], r[3]-1e-3)], [v for r in A for v in (r[2], r[3]-1e-3)])/.005; i = np.clip(to, 0, len(X)-1.001); j_ = i.astype(int); u = (i-j_)[:, None]; Z = X[j_]*(1-u)+X[np.minimum(j_+1, len(X)-1)]*u; G = Z-E0
                        if "inside" in d:
                            for w, s, a, b in L:
                                g = (t >= a) & (t < b)
                                if g.any(): G[g] = Z[g]-Z[g].mean(0)-move0[g]
                            G[~inside] = 0; G = soft(G)
                            if "low" in d: G *= np.clip((4000-MID)/1000, 0, 1)
                            if "own" in d:
                                v_ = np.zeros(n)
                                for w, s, a, b in L:
                                    if s in VOW or s in ("M", "N", "NG", "L", "R", "W", "Y"): v_[(t >= a+.01) & (t < b-.01)] = 1
                                v_ = np.convolve(v_, np.ones(5)/5, "same")[:, None]; lo_ = np.clip((4000-MID)/1000, 0, 1); G *= lo_+(1-lo_)*v_
                            if "lid" in d:
                                for w, s, a, b in L:
                                    g = (t >= a-.02) & (t < b+.02)
                                    if s not in VOW and s not in ("M", "N", "NG", "L", "R", "W", "Y"): G[np.ix_(g, ~LOWB)] = np.minimum(G[np.ix_(g, ~LOWB)], 0)
                        z = back(Y*gain(np.clip(G, -45, 45), len(Y)), len(y))
                elif d.startswith("table"): z = lay(lambda j: T.get(L[j][1], nb(j, -1), nb(j, 1), k, near="near" in d, alone="alone" in d, count=d == "table"), stops="quiet" not in d, low="low" in d, full="mean" if "means" in d else "full" in d, held="held" in d)
                elif d == "back": z = lay(lambda j: (lambda m: None if m is None else m[::-1])(T.get(L[j][1], nb(j, -1), nb(j, 1), k, count=False)))
                elif d == "wrong":
                    def other(j):
                        right = T.get(L[j][1], nb(j, -1), nb(j, 1), k, count=False); a, b = [r_.choice([x for x in parts if CLASS[x] != CLASS.get(nb(j, e_), "SIL")]) for e_ in (-1, 1)]; m = T.get(L[j][1], a, b, k, count=False)
                        if m is None or right is None: return None
                        m, right = m-m.mean(0), right-right.mean(0); return m*np.sqrt((right**2).mean()/((m**2).mean()+1e-9))
                    z = lay(other)
                elif d.startswith("formula"):
                    M, F = MF; mean = (lambda s, j: own.get(j)) if "ours" in d else (lambda s, j: M.get(s))
                    def rule(j):
                        w, s, a, b = L[j]
                        if s in STOP or mean(s, j) is None: return None
                        o = np.zeros((5, 40)); D_ = b-a
                        for side, e_ in (("out", -1), ("into", 1)):
                            x = nb(j, e_); v = F.get((side, CLASS.get(x, "SIL"))); q_ = mean(x, j+e_) if x != "SIL" else None
                            if v is None or q_ is None: continue
                            ms = D_*(U5 if side == "out" else 1-U5); o += v[0]*np.exp(-ms/v[1])[:, None]*(q_-mean(s, j))
                        return o
                    z = lay(rule)
                else: raise SystemExit("what is "+d)
                save(f"{OUT}/{TO}{d}", name, z); shutil.copy(f"{OUT}/{BASE}/{name}.txt", f"{OUT}/{TO}{d}/{name}.txt"); json.dump(L, open(f"{OUT}/{TO}{d}/{name}.json", "w"))
        if T and any("formula" in n for n in NAMES) and q is J[0]: print("formula", q["line"], {f"{a} {b}": (round(v[0], 2), int(1000*v[1])) for (a, b), v in MF[1].items()}, flush=True)
    if ask: json.dump(ask, open(f"{OUT}/../ask{'' if BASE == '0' else '-'+BASE}-{p}.json", "w")); print("asked", len(ask))
    if T: print(PART, "how the table was found:", {a: f"{100*b/max(1, sum(T.back.values())):.0f} %" for a, b in T.back.most_common()}, flush=True)
