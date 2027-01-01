"""python3 -I -B far.py   the part of the grain that has nothing to do with what is sung at the moment: the same singer on the same note (within 15 cents) at two far moments. in a song: other syllables of the same recording, another note, over .3 s apart. other vowel: another recording of the same scale on another vowel. dB = root of what both have in common (noise adds nothing to it), stays = correlation. Harmonics j are cut at 20 dB."""
import sys, os; sys.argv = ["x", "none"]; G = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, G); from grain import *
def vowel(p): m = re.search(r"_([aeiou])(\(\d\))?\.wav$", p); return m[1] if m else None
def get():
    D = {}
    for n in ("ours", "actors", "covox", "vocalset-songs", "vocalset-long", "vocalset-scales"):
        J = sets(n)
        for q in sorted(glob.glob(f"{G}/part/{n}-*.pkl")):
            a = int(q.rsplit("-", 1)[1][:-4]); b = len(glob.glob(f"{G}/part/{n}-*.pkl")); X = pickle.load(open(q, "rb")); K = J[a::b]; X = X if len(X) == len(K) else None
            if X is None: print("order lost", q); continue
            for (who, sex, kind, x), k in zip(X, K):
                if x["far"] is not None: D.setdefault((kind, sex), {}).setdefault(kind if kind.startswith("g-") else who, []).append((vowel(k[3]), x["far"].astype(float)))
    return D
def notes(x):
    """a number for every moment: which note it belongs to. A new one begins after a gap or 1.2 half steps away"""
    c = 1200*np.log2(x[:, 1]); out = np.zeros(len(x), int); run = [0]
    for i in range(1, len(x)):
        new = x[i, 0]-x[i-1, 0] > .1 or abs(c[i]-np.median(c[run[-12:]])) > 120; run = [i] if new else run+[i]; out[i] = out[i-1]+new
    return out
def pairs(files, mode, lo, hi, r):
    """[(harmonics now, harmonics then, Hz)] of one singer"""
    U, V, W = [], [], []
    for a in range(len(files)):
        for b in range(a, len(files)):
            va, x = files[a]; vb, y = files[b]
            if mode == "song" and a != b or mode == "vowel" and (va is None or vb is None or va == vb): continue
            kx, ky = (x[:, 1] >= lo) & (x[:, 1] < hi), (y[:, 1] >= lo) & (y[:, 1] < hi); nx, ny = NOTE[id(x)][kx], NOTE[id(y)][ky]; x, y = x[kx], y[ky]
            if len(x) < 2 or len(y) < 2: continue
            near = abs(1200*np.log2(x[:, None, 1]/y[None, :, 1])) < 15
            if mode == "song": near &= ((y[None, :, 0]-x[:, None, 0]) > .3) & (nx[:, None] != ny[None])
            i, k = np.nonzero(near)
            if len(i) > 1500: p = r.choice(len(i), 1500, replace=False); i, k = i[p], k[p]
            if len(i): U.append(x[i]); V.append(y[k])
    return (np.concatenate(U), np.concatenate(V)) if U else None
if __name__ == "__main__":
    D = get(); NOTE = {id(x): notes(x) for d in D.values() for L_ in d.values() for _, x in L_}; out = {}; r = np.random.default_rng(1); f = lambda x: "    -" if x is None else f"{x[0]:5.2f}"
    for (kind, sex), d in D.items():
        mine = kind.startswith("g-"); mode = "vowel" if kind in ("vocalset-long", "vocalset-scales") else "song"
        for bn, (lo, hi) in [("all notes", (0, 9e9))]+[(f"{a}-{b} Hz", (a, b)) for a, b in BINS[sex]]:
            for clear in (False, True):
                S, C = [], []
                for w, files in d.items():
                    p = pairs(files, mode, lo, hi, r)
                    if p is None: S.append([np.nan]*5); C.append([np.nan]*5); continue
                    x, y = p; h = np.arange(60)*x[:, 1:2]; u, v = np.clip(x[:, 3:63], -20, 20), np.clip(y[:, 3:63], -20, 20); ok = np.isfinite(u) & np.isfinite(v) & ((x[:, 63:] > 0) & (y[:, 63:] > 0) if clear else True); s, c = [], []
                    for a, b in REG:
                        m = ok & (h >= a) & (h < b); p_, q_ = u[m], v[m]
                        if len(p_) < 400: s.append(np.nan); c.append(np.nan); continue
                        cv = (p_*q_).mean()-(p_.mean()+q_.mean())**2/4; s.append(cv/np.sqrt(p_.var()*q_.var())); c.append(np.sign(cv)*abs(cv)**.5)
                    S.append(s); C.append(c)
                row = {"dB in common": [pool([c[k] for c in C], mine) for k in range(5)], "stays": [pool([s[k] for s in S], mine) for k in range(5)]}
                if any(x for v in row.values() for x in v): out[f"{kind}, {sex}, {bn}, {'10 dB over the noise' if clear else 'every harmonic'}"] = row; print(f"{kind+', '+sex+', '+bn+(', clear' if clear else ''):58s}", " | ".join(n+" "+" ".join(map(f, v)) for n, v in row.items()), max((x[3] for v in row.values() for x in v if x), default=0))
    J = json.load(open(G+"/grain.json")) if os.path.exists(G+"/grain.json") else {}; J["far moments"] = out; json.dump(J, open(G+"/grain.json", "w"))
