"""OMP_NUM_THREADS=1 python3 -I experiments/speaking/residual.py <what> ...   how far our reading voice is from ONE made-up person who says the same, moment by moment, and how much of that lies between any two people as well (docs/research/reading-residual.md)
  unpack <shards of speakers.py or takes.py> <the same through hear.py> <texts.json> <out>   clips with their sounds and pitch, one .wav and .json each as readers.py writes them
  shapes <folder> [<readings>]   40 bands every 5 ms without the partials (shape() of experiments/reader/hear.py), kept as .npy beside every clip; readings: whose sounds and pitch a clip of residual.mjs has
  tell <readings> <people> <takes> <ours>/<name> ...   for every name: residual against the person, beside the floors. Then MAP=<name>: what is left, sorted by how much an ear hears of it
The measure: vowels of both clips equally loud (as if 65 dB in the room), then two ways. dB: the plain difference, quiet things lifted to 50 dB under the vowels. heard: difference of loudness in every band, Zwicker's power law over the threshold of hearing, so that a miss in a loud place and where ears are keen counts more; its sum over bands and moments is what the map divides up. Floors: another person of the same kind with the same text, and two takes of one person; sound laid on sound, stretched evenly inside each."""
import sys, os, json, glob, collections, concurrent.futures as cf; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE+"/../shape", HERE+"/../reader"]; import numpy as np, soundfile as sf
ED = np.array([90*(11500/90)**(i/41) for i in range(42)]); MID = ED[1:-1]; WIDE = np.sqrt(MID[1]/MID[0]); LO, HI = MID/WIDE, MID*WIDE; ERB = 24.7*(4.37*MID/1000+1); STEPS = 21.4*(np.log10(1+.00437*HI)-np.log10(1+.00437*LO)); VOW = set("AA AE AH AO AY EH ER EY IH IY OW UH UW".split())
# EVEN=1: every moment (30 ms) of both equally loud, so that only the shape is asked for: ours has the loudness of the reading, another person has their own
EAR = 7*np.exp(-((np.log2(MID/3200)/.95)**2))-4*np.clip(np.log2(400/MID), 0, 2); QUIET = 15.                      # as HEARD in src/pulse-voice.js; QUIET: dB, what a still room and an ear leave
REG = [("90-300", 0, 300), ("300-900", 300, 900), ("900-1800", 900, 1800), ("1.8-3.5k", 1800, 3500), ("3.5-6k", 3500, 6000), ("6-11k", 6000, 12000)]; RB = np.array([next(i for i, (_, a, b) in enumerate(REG) if a <= m < b) for m in MID])
def one(f, rd):
    from hear import shape
    if os.path.exists(f[:-4]+".npy"): return
    R = json.load(open(rd)); x, sr = sf.read(f); x = x if x.ndim == 1 else x[:, 0]
    if sr != 24000: from scipy.signal import resample_poly; from math import gcd; g = gcd(24000, sr); x = resample_poly(x, 24000//g, sr//g)
    f0 = np.where(np.array(R["voiced"]) > 0, 440*2**((np.array(R["key5"])-69)/12), 0); np.save(f[:-4]+".npy", shape(x, np.repeat(f0, 2), H=120).astype(np.float32))
def load(f, R):
    """bands of a clip whose vowels lie at 65 dB"""
    E = np.load(f).astype(float); t = np.arange(len(E))*.005; v = np.zeros(len(E), bool)
    for p, a, b in R["phones"]:
        if p in VOW: v[(t >= a) & (t < b)] = True
    P = 10**(E/10); lev = 10*np.log10((P[v]*(HI-LO)).sum(1).mean()); return E+65-lev
def loud(D): return ((1+10**(np.maximum(D+10*np.log10(ERB)+EAR-QUIET, -40)/10))**.23-1)*STEPS
def seen(D): return np.maximum(D+10*np.log10(HI-LO), 15)
def level(D): return 10*np.log10(np.convolve((10**(seen(D)/10)).sum(1), [1/6]*6, "same"))      # 30 ms
def labels(J, n):
    """for every 5 ms: which row, how far through it (0 to 1); -1 in a pause"""
    t = np.arange(n)*.005; w = np.full(n, -1); u = np.zeros(n)
    for i, r in enumerate(J): m = (t >= r[1]) & (t < r[2]); w[m] = i; u[m] = (t[m]-r[1])/(r[2]-r[1])
    return t, w, u
def place(J, i):
    p, a, b, at = J[i][:4]
    if at == 1: return "vowel"
    if at == 2: return "end"
    return "begin" if J[i][6] or i == 0 or J[i-1][0] not in VOW or J[i-1][2] < a-.05 else "middle"
def laid(J, K, t):
    """where in the other clip a moment of this one lies: sound on sound"""
    A = np.array([x for r in J for x in r[1:3]]); B = np.array([x for r in K for x in r[1:3]]); A = np.maximum.accumulate(A+np.arange(len(A))*1e-7); return np.interp(t, A, B)
EVEN = os.environ.get("EVEN") == "1"
def beside(q):
    """one clip a (npy, json, rows) against another b (npy, json); same: b has the times of a"""
    na, ja, J, nb, jb, same = q; Ra = json.load(open(ja)); Rb = Ra if same else json.load(open(jb)); Da, Db = load(na, Ra), load(nb, Rb); n = len(Da); t, w, u = labels(J, n); ok = (t >= J[0][1]-.05) & (t < min(J[-1][2]+.05, n*.005-.01))
    if same: k = np.minimum(np.arange(n), len(Db)-1); X = Db[k]
    else: k = np.clip(laid(J, [[0, *p[1:]] for p in Rb["phones"]], t)/.005, 0, len(Db)-1.001); i = k.astype(int); g = (k-i)[:, None]; X = Db[i]*(1-g)+Db[i+1]*g
    if EVEN: X = X+np.clip(level(Da)-level(X), -25, 25)[:, None]
    dD, dN = seen(X)-seen(Da), loud(X)-loud(Da); col = dD[(w >= 0)].mean(0); reg = lambda Z: np.stack([Z[:, RB == r].sum(1) for r in range(6)], 1); return dict(w=w[ok], u=u[ok], sq=reg(dD**2)[ok], mv=reg((dD-col)**2)[ok], sg=reg(dD)[ok], ab=reg(np.abs(dN))[ok], si=reg(dN)[ok], a=reg(seen(Da))[ok], x=reg(seen(X))[ok], A=seen(Da)[ok], X=seen(X)[ok])
ROWS = 10
def cells(o, J):
    """sums per (sound, place, third): frames, dB squared, the same without the colour that stands, signed dB, heard, signed heard, how far each of the two moves inside the sound (dB squared), and the two themselves (dB)"""
    C = collections.defaultdict(lambda: np.zeros((ROWS, 6))); inside = lambda Z, m: np.stack([((Z[m]-Z[m].mean(0))**2)[:, RB == r].mean(1) for r in range(6)], 1); n = np.array([(RB == r).sum() for r in range(6)])
    for i in np.unique(o["w"]):
        m = o["w"] == i; name = ("pause", "", "") if i < 0 else (J[i][0], place(J, i), ""); mA, mX = np.zeros((len(m), 6)), np.zeros((len(m), 6)); mA[m], mX[m] = inside(o["A"], m), inside(o["X"], m)
        for th in range(3) if i >= 0 else [0]:
            z = m & (np.minimum((o["u"]*3).astype(int), 2) == th) if i >= 0 else m
            if z.any(): C[name[0], name[1], th] += np.stack([np.full(6, z.sum()), o["sq"][z].sum(0)/n, o["mv"][z].sum(0)/n, o["sg"][z].sum(0)/n, o["ab"][z].sum(0), o["si"][z].sum(0), mA[z].sum(0), mX[z].sum(0), o["a"][z].sum(0)/n, o["x"][z].sum(0)/n])
    return C
def job(q): return dict(cells(beside(q), q[2]))
def pool(fn, Q, k=4):
    with cf.ProcessPoolExecutor(k) as ex: return list(ex.map(fn, Q, chunksize=4))
def _one(a): return one(*a)
CLASS = {**{p: "vowel" for p in VOW}, **{p: "PTK" for p in "PTK"}, **{p: "BDG" for p in "BDG"}, "CH": "CHJH", "JH": "CHJH", **{p: "SSH" for p in ("S", "SH")}, **{p: "ZVDH" for p in ("Z", "ZH", "V", "DH")}, **{p: "FTHH" for p in ("F", "TH", "HH")}, **{p: "MN" for p in ("M", "N", "NG")}, **{p: "LRWY" for p in "LRWY"}, "pause": "pause"}; NB_ = np.array([(RB == r).sum() for r in range(6)])
def total(C, keep=lambda k: k[0] != "pause"):
    """dB, dB without the standing colour, heard, over all moments kept"""
    S = sum((v for k, v in C.items() if keep(k)), np.zeros((ROWS, 6))); n = max(S[0, 0], 1e-9); return np.array([np.sqrt((S[1]*NB_).sum()/n/40), np.sqrt((S[2]*NB_).sum()/n/40), S[4].sum()/n])
def summary(R, names):
    first = names[2] if len(names) > 2 else names[0]; G = ["vowel", "PTK", "BDG", "CHJH", "SSH", "ZVDH", "FTHH", "MN", "LRWY"]; print("per moment of speech: dB, dB without the colour that stands, heard (error over people); against", first, "| heard by kind of sound:", *G, "| in pauses")
    for n in names:
        V = {r: total(C) for r, C in R[n].items()}; X = np.array(list(V.values())); both = [r for r in V if r in R[first]]; d = np.array([V[r]-total(R[first][r]) for r in both]); g = [np.mean([total(C, lambda k: CLASS[k[0]] == c)[2] for C in R[n].values() if any(CLASS[k[0]] == c for k in C)]) for c in G+["pause"]]
        print(f"{n:16s} n {len(X):3d} {X[:, 0].mean():5.2f} {X[:, 1].mean():5.2f} {X[:, 2].mean():5.2f} ({X[:, 2].std()/len(X)**.5:.2f})", f"{d[:, 0].mean():+5.2f} {d[:, 2].mean():+6.3f} ({d[:, 2].std()/max(1, len(d))**.5:.3f})", "|", " ".join(f"{v:5.2f}" for v in g))
def moving(R, names):
    """how far the sound moves inside a sound, and how unlike each other the same sounds of different clips are, dB; people's own beside it"""
    G = ["vowel", "PTK", "BDG", "CHJH", "SSH", "ZVDH", "FTHH", "MN", "LRWY"]; print("\nmovement inside a sound, dB, by kind", *G, "| from clip to clip of the same sound in the same place")
    def row(C, m, l):
        M = merged(C); a = [np.sqrt(sum((v[m]*NB_).sum() for k, v in M.items() if CLASS[k[0]] == c)/max(1, sum(v[0, 0] for k, v in M.items() if CLASS[k[0]] == c))/40) for c in G]; b = []
        for c in G:
            s = w = 0
            for k in M:
                if CLASS[k[0]] != c: continue
                for kind in "mwh":
                    V = np.array([v[k][l]/v[k][0, 0] for r, v in C.items() if KIND(r) == kind and k in v and v[k][0, 0] >= 2])
                    if len(V) > 3: s += (V.var(0, ddof=1)*NB_).sum()/40*len(V); w += len(V)
            b.append(np.sqrt(s/max(w, 1)))
        return " ".join(f"{v:5.2f}" for v in a)+" | "+" ".join(f"{v:5.2f}" for v in b)
    print(f"{'the readers':16s}", row(R[names[-1]], 6, 8))
    for n in names[2:]: print(f"{n:16s}", row(R[n], 7, 9))
def merged(C):
    M = collections.defaultdict(lambda: np.zeros((ROWS, 6)))
    for c in C.values():
        for k, v in c.items(): M[k] += v
    return M
KIND = lambda r: os.path.basename(r).split("-")[0][-1]
def themap(R, name, top=int(os.environ.get("TOP", 24))):
    """over: what is left over the floor of two people. always: what is the same in everybody of a kind (mean difference with its sign, less its error, by third and region), which no two people have, so a rule could mend it. Both as shares of all that is heard of the difference between ours and the person"""
    O = R[name]; F = merged(R["people"]); M = merged(O); allof = sum(v[4].sum() for v in M.values()); per = lambda k: F[k]/F[k][0, 0] if F[k][0, 0] >= 30 else sum((v for q, v in F.items() if q[0] == k[0]), np.zeros((ROWS, 6)))/max(1, sum(v[0, 0] for q, v in F.items() if q[0] == k[0])); names = sorted({k[:2] for k in M}); who = sorted(O)
    X = np.array([[sum((v[4].sum()-per(q)[4].sum()*v[0, 0] for q, v in O[r].items() if q[:2] == k), 0.) for k in names] for r in who]); A = np.array([sum(v[4].sum() for v in O[r].values()) for r in who]); bs = np.array([X[b].sum(0)/A[b].sum() for b in np.random.default_rng(0).integers(0, len(who), (300, len(who)))]); always, way, third = {}, {}, {}
    for k in names:
        z = np.zeros((3, 6))
        for c in "mwh":
            G = [O[r] for r in who if KIND(r) == c]
            for th in range(3):
                V = np.array([g[(*k, th)][[0, 5]] for g in G if (*k, th) in g and g[(*k, th)][0, 0] > 0])
                if len(V) < 4: continue
                n = V[:, 0, 0]; m = V[:, 1].sum(0)/n.sum(); se = np.sqrt((((V[:, 1]/n[:, None]-m)**2)*(n/n.sum())[:, None]**2).sum(0)); z[th] += np.sign(m)*np.maximum(0, np.abs(m)-se)*n.sum()
        always[k] = np.abs(z).sum()/allof*100; way[k] = z.sum(0)/allof*100; third[k] = np.abs(z).sum(1)/allof*100
    print(f"\nMAP {name}: over the floor {100*X.sum()/A.sum():.0f}%, always the same way {sum(always.values()):.0f}% of all that is heard of the difference. sound, place | always | over (error) | moments in 100 | residual, floor | always, by third of the sound | always, by region with its sign:", *[r[0] for r in REG], "| the same in dB")
    for k in sorted(names, key=lambda k: -always[k])[:top]:
        o = sum(M[q] for q in M if q[:2] == k); f = sum(per(q)*M[q][0, 0] for q in M if q[:2] == k); n = o[0, 0]; q = names.index(k); print(f"  {k[0]:5s} {k[1]:6s} | {always[k]:4.1f} | {100*X[:, q].sum()/A.sum():+5.1f} ({100*bs[:, q].std():.1f}) | {100*n/sum(v[0, 0] for v in M.values()):4.1f} | {o[4].sum()/n:5.1f} {f[4].sum()/n:5.1f} | "+" ".join(f"{v:3.1f}" for v in third[k])+" | "+" ".join(f"{v:+4.1f}" for v in way[k])+" | "+" ".join(f"{v:+5.1f}" for v in o[3]/n))
def kinds(R, name):
    """the map in fewer words: kinds of sounds instead of single ones. always and over as in themap(), errors over people (drawn again 200 times); then dB with its sign, by third of the sound and region, where it is more than 2"""
    O, F = R[name], merged(R["people"]); who = sorted(O); G = [(c, pl) for c in ("vowel", "PTK", "BDG", "CHJH", "SSH", "FTHH", "ZVDH", "MN", "LRWY", "pause") for pl in ("", "vowel", "begin", "middle", "end")]; per = lambda k: F[k]/F[k][0, 0] if F[k][0, 0] >= 30 else sum((v for q, v in F.items() if q[0] == k[0]), np.zeros((ROWS, 6)))/max(1, sum(v[0, 0] for q, v in F.items() if q[0] == k[0])); PER = {k: per(k) for k in merged(O)}; rng = np.random.default_rng(0)
    def score(W):
        allof = sum(v[4].sum() for r in W for v in O[r].values()); A, V = collections.defaultdict(float), collections.defaultdict(float); cell = collections.defaultdict(lambda: np.zeros((2, 6)))
        for r in W:
            for k, v in O[r].items(): cell[KIND(r), k] += v[[0, 5]]; V[CLASS[k[0]], k[1]] += (v[4]-PER[k][4]*v[0, 0]).sum()/allof*100
        for (c, k), v in cell.items():
            if v[0, 0] >= 40: A[CLASS[k[0]], k[1]] += np.abs(v[1]).sum()/allof*100
        return A, V
    A, V = score(who); B = [score([who[i] for i in rng.integers(0, len(who), len(who))]) for _ in range(200)]; M = merged(O); frames = sum(v[0, 0] for v in M.values()); print(f"\nKINDS {name}: always the same way | over two people | moments in 100 | dB over 2, by third (1 2 3) and region")
    for g in sorted([g for g in G if A.get(g) or V.get(g)], key=lambda g: -A[g]):
        n = sum(v[0, 0] for k, v in M.items() if (CLASS[k[0]], k[1]) == g); big = []
        for th in range(3):
            s = sum((v for k, v in M.items() if (CLASS[k[0]], k[1], k[2]) == (*g, th)), np.zeros((ROWS, 6))); big += [(s[3, r]/s[0, 0], th+1, REG[r][0]) for r in range(6) if s[0, 0] and abs(s[3, r]/s[0, 0]) > 2]
        print(f"  {g[0]:5s} {g[1]:6s} {A[g]:5.1f} ({np.std([b[0][g] for b in B]):.1f}) | {V[g]:+5.1f} ({np.std([b[1][g] for b in B]):.1f}) | {100*n/frames:4.1f} | "+", ".join(f"{th}: {f} {d:+.0f}" for d, th, f in sorted(big, key=lambda q: -abs(q[0]))[:9]))
if __name__ == "__main__":
    what, *A = sys.argv[1:]
    if what == "unpack":
        Q, HD, TX, OUT = A; T = json.load(open(TX)); os.makedirs(OUT, exist_ok=True); c0 = 0
        for f in sorted(glob.glob(HD+"/s*.npz")):
            Z = dict(np.load(f)); S = dict(np.load(f"{Q}/{os.path.basename(f)}")); key = collections.defaultdict(list); [key[int(i), str(w), int(k)].append(j) for j, (i, w, k) in enumerate(zip(S["i"], S["who"], S["kind"]))]; n, nf = np.cumsum([0, *Z["n"]]), np.cumsum([0, *Z["nf"]]); W = np.array([Z["score"][c]/max(1, Z["n"][c]) for c in range(len(Z["i"]))]); bad = np.percentile(W, 10)
            for c in range(len(Z["i"])):
                j = key[int(Z["i"][c]), str(Z["who"][c]), int(Z["kind"][c])].pop(0); f0 = Z["f0"][nf[c]:nf[c+1]]; v = f0 > 0; x = S["x"][S["at"][j]:S["at"][j+1]].astype(float)/32768
                if W[c] < bad or v.mean() < .25 or len(x) < 24000: continue
                name = f"p{c0+j}{'mwh'[int(Z['kind'][c])]}-t{int(Z['i'][c])}-{str(Z['who'][c]).replace('#', '_') if '#' in str(Z['who'][c]) else 0}"; t = np.arange(len(f0)); x = x*.08/np.sqrt((x[np.abs(x) > 1e-3]**2).mean()); sf.write(f"{OUT}/{name}.wav", np.clip(x, -1, 1), 24000); json.dump(dict(text=T[int(Z["i"][c])], who=str(Z["who"][c]), secs=len(x)/24000, phones=[(str(p), round(float(a), 4), round(float(b), 4)) for p, a, b in zip(Z["ph"][n[c]:n[c+1]], Z["a"][n[c]:n[c+1]], Z["b"][n[c]:n[c+1]])], key5=np.interp(t, t[v], 69+12*np.log2(f0[v]/440)).round(3).tolist(), voiced=v.astype(int).tolist()), open(f"{OUT}/{name}.json", "w"))
            c0 += len(S["i"])
        print(len(glob.glob(OUT+"/*.wav")), "clips")
    elif what == "shapes": D = A[0]; RD = A[1] if len(A) > 1 else D; pool(_one, [(f, f"{RD}/{os.path.basename(f)[:-4]}.json") for f in sorted(glob.glob(D+"/*.wav"))])
    elif what == "look":      # pictures of single cases: look <readings> <out.png> <name folder>[,<name folder>] <sound>[:<place>] [how many]: the clips where that sound costs most, the person above, ours under it, 60 ms more on both sides
        import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt; RD, PNG, NM, WHAT, *M = A; M = int(M[0]) if M else 5; NM = NM.split(","); snd, pl = (WHAT.split(":")+[""])[:2]; got = []
        for f in sorted(glob.glob(RD+"/*.rows")):
            J = json.load(open(f)); R0 = json.load(open(f[:-5]+".json")); D = load(f[:-5]+".npy", R0); X = [load(f"{d}/{os.path.basename(f)[:-5]}.npy", R0) for d in NM]
            for i, r in enumerate(J):
                if r[0] != snd or pl and place(J, i) != pl: continue
                a, b = int(r[1]/.005), int(r[2]/.005); n = min(len(D), *map(len, X))
                if b < n-15 and a > 15: got.append((np.abs(loud(X[0][a:b])-loud(D[a:b])).sum(1).mean(), f, i, J, D, X, a, b))
        got.sort(key=lambda g: -g[0]); got = got[len(got)//8:][::max(1, len(got)*6//8//M)][:M]; fig, ax = plt.subplots(1+len(NM), len(got), figsize=(4.2*len(got), 3*(1+len(NM))), squeeze=False)
        for c, (s, f, i, J, D, X, a, b) in enumerate(got):
            for q, (Z, nm) in enumerate(zip([D, *X], ["person", *[os.path.basename(d) for d in NM]])):
                s0, s1 = a-14, b+14; ax[q][c].imshow(seen(Z)[s0:s1].T, origin="lower", aspect="auto", vmin=18, vmax=62, extent=(s0*5, s1*5, 0, 40), cmap="magma"); ax[q][c].set_yticks([3, 9.7, 15.5, 21.3, 27.2, 33, 38]); ax[q][c].set_yticklabels(["150", "300", "600", "1.2k", "2.4k", "4.8k", "9k"], fontsize=7); ax[q][c].tick_params(labelsize=7); [ax[q][c].axvline(z*5, color="w", lw=.7) for z in (a, b)]; near = " ".join(("["+J[k][0]+"]") if k == i else J[k][0] for k in range(max(0, i-2), min(len(J), i+3))); ax[q][c].set_title(f"{nm} {os.path.basename(f).split('-')[0]} {near}", fontsize=8)
        fig.tight_layout(); fig.savefig(PNG, dpi=60)
    elif what == "tell":
        RD, PP, TK, *NAMES = A; F = sorted(glob.glob(RD+"/*.rows")); ROW = {f[:-5]: json.load(open(f)) for f in F}; info = lambda f: (os.path.basename(f).split("-")[0][-1], os.path.basename(f).split("-")[1]); sounds = lambda f: [q[0] for q in json.load(open(f))["phones"]]; Q, tag = [], []
        P = collections.defaultdict(list); [P[info(f)].append(f) for f in sorted(glob.glob(PP+"/*.json"))]
        for r, J in ROW.items():
            me = json.load(open(r+".json"))["phones"]
            for f in P[info(r)]:
                o = json.load(open(f))["phones"]
                if [q[0] for q in o] == [q[0] for q in J] and sum(abs(x[1]-y[1]) for x, y in zip(o, me)) > .05: Q.append((r+".npy", r+".json", J, f[:-5]+".npy", f, False)); tag.append(("people", os.path.basename(r)))
            T = [f for f in glob.glob(f"{TK}/*-{os.path.basename(r)}_*.json")]
            if len(T) == 2: T.sort(key=lambda f: f[-6]); ph = json.load(open(T[0]))["phones"]; Q.append((T[0][:-5]+".npy", T[0], [[*p, *j[3:]] for p, j in zip(ph, J)], T[1][:-5]+".npy", T[1], False)); tag.append(("takes", os.path.basename(r)))
            for d in NAMES:
                if os.path.exists(f"{d}/{os.path.basename(r)}.npy"): Q.append((r+".npy", r+".json", J, f"{d}/{os.path.basename(r)}.npy", None, True)); tag.append((os.path.basename(d.rstrip("/")), os.path.basename(r)))
        R = collections.defaultdict(lambda: collections.defaultdict(lambda: collections.defaultdict(lambda: np.zeros((ROWS, 6)))))
        for (n, r), C in zip(tag, pool(job, Q)):
            for k, v in C.items(): R[n][r][k] += v
        import pickle; pickle.dump({n: {r: dict(c) for r, c in v.items()} for n, v in R.items()}, open(os.environ.get("OUT", "/dev/null"), "wb"))
        summary(R, ["takes", "people"]+[os.path.basename(d.rstrip("/")) for d in NAMES])
        moving(R, ["takes", "people"]+[os.path.basename(d.rstrip("/")) for d in NAMES])
        if os.environ.get("MAP"): [themap(R, m) for m in os.environ["MAP"].split(",")]
        if os.environ.get("KINDS"): [kinds(R, m) for m in os.environ["KINDS"].split(",")]
