"""python3 -I experiments/reader/fit.py <scratch of gather.py> [only | people]   fits the numbers of formula.mjs to the mean reading of the small network and writes them into it (only: leaves them as they are; people: fits the same rules of the tune to the made-up readers instead, puts both side by side and leaves them too); then says how much of the mean the rules explain on texts they have not seen, beside the older rules, score() of src/speak.js. OMP_NUM_THREADS=2"""
import sys, os, re, json, glob, pickle, subprocess; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np, lab
S = sys.argv[1]; F = HERE+"/formula.mjs"; VOICED = lab.SON | np.isin(lab.P39, "B D G V Z DH JH ZH".split())
def load():
    L = []
    for f in sorted(glob.glob(S+"/set-*.pkl")):
        Z = pickle.load(open(f, "rb"))
        for s, W, Y, o, who in zip(Z["S"], Z["W"], Z["Y"], Z["old"], Z["who"]): T = lab.Text(s[1], W); T.set, T.id, T.who = s[0], s[2], who; T.Y = Y.astype(np.float32); T.O = o; T.len = np.log(T.Y[..., 0]).mean((0, 1)); T.M = T.Y.mean((0, 1)); T.seam = np.zeros(T.n, bool); T.seam[[b-1 for a, b in lab.portions(T)]] = True; L.append(T)      # the last sound before a seam: the network has not seen what comes
    return L
def ask(L, what="rules"): json.dump([T.text for T in L], open(S+"/fit-t.json", "w")); subprocess.run(["node", "--max-old-space-size=8000", F, "design", S+"/fit-t.json", S+"/fit-o.json", what], check=True); return json.load(open(S+"/fit-o.json"))
def put(table, w):
    """numbers into a table, in order"""
    s = open(F).read(); a = s.index(f"export const {table} = ["); b = s.index("];\n", a); it = iter(w); t, n = re.subn(r"(\['(?:[^'\\]|\\.)*', )-?[\d.]+(?=, )", lambda m: m[1]+num(next(it)), s[a:b]); assert n == len(w), (table, n, len(w)); open(F, "w").write(s[:a]+t+s[b:])
def num(x): t = f"{x:.2f}".rstrip("0").rstrip("."); t = re.sub(r"^(-?)0\.", r"\1.", t); return "0" if t in ("-0", "", "-") else t
def base(**k):
    s = open(F).read()
    for n, v in k.items(): s = re.sub(rf"(BASE = {{[^}}]*{n}: )-?[\d.]+", lambda m: m[1]+num(v), s)
    open(F, "w").write(s)
def solve(X, y, w=None): w = np.ones(len(y)) if w is None else w**.5; return np.linalg.lstsq(X*w[:, None], y*w, rcond=None)[0]
r2 = lambda y, f: 1-((y-y.mean()-f+f.mean())**2).sum()/((y-y.mean())**2).sum(); c2 = lambda y, f: np.corrcoef(y, f)[0, 1]**2
def people(L):
    P = lab.People(); G = [T for T in L if T.id in P.by]; D = ask(G); names = ["(where no rule holds)"]+D["names"]["TUNE"]+D["names"]["TAIL"]+D["names"]["BENDS"]; X, y, z, w, at = [], [], [], [], []; r = np.random.default_rng(1); again, first = [], []
    for q, (T, d) in enumerate(zip(G, D["texts"])):
        Q = np.mean([Y for _, Y in P.of(T.id)], 0); k = T.vow; X.append(np.array(d["tune"])[k].reshape(-1, len(names))); y.append(T.M[k, 1:4].ravel()); z.append(Q[k, 1:4].ravel()); at += [q]*3*k.sum(); seen = set()
        for k, W in enumerate(T.W):
            if not W["s"]: h = T.heavy(k); (again if W["t"] in seen else first).append((Q[h, 2]-T.M[h, 2], Q[h, 4]-T.M[h, 4], 100*(np.log(Q[h, 0])-T.len[h]))); seen.add(W["t"])
    X, y, z = map(np.concatenate, (X, y, z)); at = np.array(at); R = [np.flatnonzero(at == q) for q in range(len(G))]; B = [[], []]
    for b in range(40): i = np.concatenate([R[q] for q in r.integers(0, len(G), len(G))]); [B[j].append(solve(X[i], v[i])) for j, v in enumerate((y, z))]
    a, b, sa, sb = solve(X, y), solve(X, z), np.std(B[0], 0), np.std(B[1], 0); print(f"the same rules of the tune, fitted to the vowels of {len(G)} texts: network, people"); [print(f"   {n:58}{u:6.2f} ±{s:4.2f} {v:6.2f} ±{q:4.2f}"+("   not the same" if abs(u-v) > 2.5*np.hypot(s, q) else "")) for n, u, s, v, q in zip(names, a, sa, b, sb)]
    print("a heavy word said again, and one said for the first time: people minus network, half steps, dB, % longer"); [print(f"   {n:12}{len(v):6}", *["%5.2f ±%4.2f" % lab.se(c) for c in np.array(v).T]) for n, v in (("again", again), ("first", first))]
if __name__ == "__main__":
    L = load(); A = [T for T in L if T.set == "learn"]
    if "people" in sys.argv: people(L); sys.exit()
    if "only" not in sys.argv:
        D = ask(A); N = D["names"]; w = solve(np.concatenate([d["length"] for d in D["texts"]]), np.concatenate([T.len for T in A])); base(length=w[0]); put("LENGTH", w[1:]); w = solve(np.concatenate([d["loud"] for d in D["texts"]]), np.concatenate([T.M[:, 4] for T in A]), np.concatenate([1+2.*T.vow for T in A])); base(loud=w[0]); put("LOUD", w[1:])
        D = ask(A); X = np.concatenate([np.array(d["tune"]).reshape(-1, len(d["tune"][0][0])) for d in D["texts"]]); y = np.concatenate([T.M[:, 1:4].ravel() for T in A]); w = solve(X, y, np.concatenate([np.repeat(np.where(T.vow, 1, np.where(VOICED[T.X[:, 0]], .6, .1)), 3) for T in A])); base(tune=w[0]); i = 1
        for t in ("TUNE", "TAIL", "BENDS"): put(t, w[i:i+len(N[t])]); i += len(N[t])
    M = ask(L, "mean")
    for T, m in zip(L, M): T.F = np.array(m)
    print("How much of the mean reading of the network is explained: share of variance, the mean taken off (and what a straight line through it would explain)"); print(f"{'':44}{'rules':>14}{'older rules':>16}")
    for st, n in (("learn", "fitted to"), ("held", "held back"), ("own", "ordinary.json, held back")):
        G = [T for T in L if T.set == st]; cat = lambda f: np.concatenate([f(T) for T in G]); print(f"{n}, {len(G)} texts")
        for q, y, f, o in (("length of every sound (log)", lambda T: T.len, lambda T: np.log(T.F[:, 0]), lambda T: np.log(T.O[..., 0]).mean(0)), ("length of vowels", lambda T: T.len[T.v], lambda T: np.log(T.F[T.v, 0]), lambda T: np.log(T.O[..., 0]).mean(0)[T.v]),
            ("tune, middle of vowels", lambda T: T.M[T.v, 2], lambda T: T.F[T.v, 2], lambda T: T.O[..., 2].mean(0)[T.v]), ("tune, all sounds with voice", lambda T: T.M[VOICED[T.X[:, 0]], 1:4].ravel(), lambda T: T.F[VOICED[T.X[:, 0]], 1:4].ravel(), lambda T: T.O.mean(0)[VOICED[T.X[:, 0]], 1:4].ravel()),
            ("tune, one syllable to the next", lambda T: np.diff(T.M[T.v, 2]), lambda T: np.diff(T.F[T.v, 2]), lambda T: np.diff(T.O[..., 2].mean(0)[T.v])), ("where a clause ends", lambda T: T.M[ends(T), 3], lambda T: T.F[ends(T), 3], lambda T: T.O[..., 3].mean(0)[ends(T)]), ("loudness, all sounds", lambda T: T.M[:, 4], lambda T: T.F[:, 4], None), ("loudness, vowels", lambda T: T.M[T.v, 4], lambda T: T.F[T.v, 4], None),
            ("pauses, mean s, at every border of words", lambda T: T.M[gaps(T), 5]*1., lambda T: T.F[gaps(T), 5], lambda T: T.O[..., 4].mean(0)[gaps(T)]), ("pauses, only at signs", lambda T: T.M[signs(T), 5], lambda T: T.F[signs(T), 5], lambda T: T.O[..., 4].mean(0)[signs(T)])):
            ends = lambda T: np.flatnonzero((T.X[:, 7] > 0) & (T.X[:, 8] > 0)); gaps = lambda T: np.flatnonzero((T.X[:, 7] > 0) & ~T.seam); signs = lambda T: np.flatnonzero((T.X[:, 7] > 0) & (T.X[:, 8] > 0) & ~T.seam)
            a, b = cat(y), cat(f); print(f"   {q:42}{r2(a, b):6.2f} ({c2(a, b):.2f}) "+(f"{r2(a, cat(o)):6.2f} ({c2(a, cat(o)):.2f})" if o else "   says nothing")+f"   off by {np.sqrt(((a-a.mean()-b+b.mean())**2).mean()):.3f}")
    if os.path.exists(lab.ARCHIVE+"/data.npz"):
        P = lab.People(); print("\nHow much of ONE made-up person's reading is explained (share of variance, a straight line allowed), texts held back: the mean of the network, the rules, the older rules"); G = [T for T in L if T.set == "held" and T.id in P.by]
        for q, y, n, f, o in (("length of every sound (log)", lambda Y, T: np.log(Y[:, 0]), lambda T: T.len, lambda T: np.log(T.F[:, 0]), lambda T: np.log(T.O[..., 0]).mean(0)), ("tune, middle of vowels", lambda Y, T: Y[T.v, 2], lambda T: T.M[T.v, 2], lambda T: T.F[T.v, 2], lambda T: T.O[..., 2].mean(0)[T.v]), ("loudness, vowels", lambda Y, T: Y[T.v, 4], lambda T: T.M[T.v, 4], lambda T: T.F[T.v, 4], None)):
            a = np.concatenate([y(Y, T) for T in G for _, Y in P.of(T.id)]); print(f"   {q:42}"+"  ".join(f"{c2(a, np.concatenate([h(T) for T in G for _ in P.of(T.id)])):.2f}" if h else "-" for h in (n, f, o)), f"  ({sum(len(P.of(T.id)) for T in G)} readings)")
