"""What goes along with height, what moves in a held note, what happens when the note changes, and where the vowels lie: real singers and ours on the same words, notes and times, out of the throats of bodies.py. A corrected experiments/singing/laws.py; what was wrong there for songs of many people:
- "held" was a stretch of one pitch, over every syllable sung on it, so a change of vowel counted as a movement in a held note. Here it is one vowel on one note.
- "height" compared the middle of all high moments with that of all low ones: other vowels, consonants, other recordings with another distance to the microphone. Here every vowel counts once, and vowel and recording are taken out (robust least squares).
- the halfway point of a movement was the first moment over one half, which noise makes too early. Here a ramp is fitted to the whole movement.
- "the same vowel" could be two syllables with a consonant between. Here it is one vowel that goes on.
- slope and 1st partial were read as the finder gives them. It holds them near the middle of the singer, so that a quarter to a half of a change of slope arrives and a tenth to a quarter of one of the 1st partial (bodies_sure.py). For whole vowels they are fitted once more without that, which brings half of a change of the 1st partial, but no more of the slope: the resonances swallow it. So both show directions, not sizes, and only inside one singer. Beside them two numbers without any model: bright (dB of the partials at 1.2 to 4 kHz against the whole voice) and root (the 1st partial against the whole voice).
python3 -I tools/typical/bodies_laws.py rows    numbers of every singer (people, ours, ours in a room, and the truth of the engine), kept in refs/typical-singing/work/bodies/rows.json
python3 -I tools/typical/bodies_laws.py pool    quartiles over at least five singers, one vote each, and differences singer by singer -> docs/research/bodies.json
python3 -I tools/typical/bodies_laws.py show [word ...]   the numbers whose names have these words
python3 -I tools/typical/bodies_laws.py old     what laws.py itself says to the same throats
Half steps for places, dB, ms."""
import sys, os, re, json, pathlib, warnings, collections, concurrent.futures as cf; ARGS = sys.argv[1:]; sys.argv = ["", "x"]; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE]
import numpy as np; import bodies as B; warnings.filterwarnings("ignore"); ROWS, OUT = B.OUT/"rows.json", B.ROOT/"docs/research/bodies.json"
STEP = .01; NAMES = ("R1", "R2", "R3", "slope", "first", "loud", "bright", "root"); K = len(NAMES); VOW = "IY IH EY EH AE AA AO AH UH OW UW ER AY AW OY".split(); PLAIN = set("IY IH EH AE AA AO AH UH UW ER OW EY".split()); STILL = set("IY IH EH AE AA AO AH UH UW".split()); CLOSE, OPEN = {"IY", "IH", "UW", "UH"}, {"EH", "AE", "AA", "AO", "AH"}
VOICED = set("M N NG L R W Y V DH Z ZH B D G JH".split()); SETS = ("people", "ours", "room", "truth", "warm", "warmroom", "warmtruth", "narrow", "narrowtruth"); folder = lambda q: {"truth": "ours", "warmtruth": "warm", "narrowtruth": "narrow"}.get(q, q); AGAINST = (("room", ""), ("warmroom", "warm")); med = np.nanmedian; iqr = lambda x: np.subtract(*np.nanpercentile(x, [75, 25]))/1.349
def calm(x, n): w = np.hanning(n+2)[1:-1]; return np.convolve(np.pad(x, n//2, mode="edge"), w/w.sum(), "valid")
def shares(P, f0):
    """whole level, dB; partials at 1.2 to 4 kHz and the 1st one against it"""
    e = 10**(P/10); a = e.sum(1); f = f0[:, None]*np.arange(1, e.shape[1]+1); return 10*np.log10(np.c_[a, (e*((f > 1200) & (f < 4000))).sum(1)/a+1e-6, e[:, 0]/a])
def loose(E, W):
    """slope (dB an octave) and 1st partial (dB) of a whole vowel, out of what mouth and colour leave of its partials"""
    h = np.arange(1, E.shape[1]+1); M = np.stack([np.ones(len(h)), -np.log2(h), (h == 1).astype(float)], 1); w = W.sum(0); e = (W*E).sum(0)/np.maximum(w, 1e-9); k = w > 0
    for _ in range(4): b = np.linalg.lstsq(M[k]*w[k, None]**.5, e[k]*w[k]**.5, rcond=None)[0]; r = abs(e-M@b); w = W.sum(0)*np.minimum(1, 4/np.maximum(r, 1e-6))
    return b[1], b[2]
class Singer:
    """clips of one singer on even grids of 10 ms: per clip t, key, X (steps x numbers, NaN where nobody sounds), and the sounds"""
    def __init__(s, q, w):
        s.q, s.w = q, w; d = B.OUT/folder(q)/w; G = np.load(d/"throat.npz"); s.wide = G["wide"]*(80, 100, 150); seen = []; s.size = float(G["size"]); s.G = G; s.clips = []; R = G["R"].copy(); Z = np.load(d/"rest.npz"); s.E, s.W = Z["E"], Z["W"]
        for i, n in enumerate(G["names"]):
            m = G["clip"] == i; S = json.loads((d/f"{n}.sounds.json").read_text()); end = max(b for _, b, *_ in S)+.5; T = np.arange(0, end, STEP); key = np.full(len(T), np.nan); X = np.full((len(T), K), np.nan); U = np.full((len(T), 3), 9.); run = np.full(len(T), -1); row = np.full(len(T), -1)
            if m.sum():
                k = np.round(G["t"][m]/STEP).astype(int); ok = k < len(T); k = k[ok]; r = 12*np.log2(R[m][ok]/s.size); u = G["sure"][m][ok][:, :3]
                if q.endswith("truth"):
                    W = np.array(json.loads((d/f"{n}.tracks.json").read_text())); j = np.clip(np.searchsorted(W[:, 0], G["t"][m][ok]), 0, len(W)-1); r = 12*np.log2(W[j, 2:5]/s.size); r[abs(W[j, 0]-G["t"][m][ok]) > .03] = np.nan; u = u*0; seen.append(W[j, 6:9])
                key[k] = 69+12*np.log2(G["f0"][m][ok]/440); X[k] = np.c_[r, G["slope"][m][ok], G["first"][m][ok], shares(G["P"][m][ok], G["f0"][m][ok])]; U[k] = u; run[k] = G["run"][m][ok]; row[k] = np.flatnonzero(m)[ok]
                for a, b in zip(k, k[1:]):                                    # single steps that rounding left out
                    if 1 < b-a <= 3 and run[a] == run[b]: key[a+1:b] = key[a]; X[a+1:b] = X[a]; U[a+1:b] = U[a]; run[a+1:b] = run[a]
            s.clips.append(dict(name=str(n), rec=str(n).split("-")[0], T=T, key=key, X=X, U=U, run=run, row=row, S=S))
        if seen: s.wide = np.nanmedian(np.concatenate(seen), 0)
HEAVY = {}
def heavy():
    if not HEAVY:
        J = {}; [J.setdefault(p["rec"], []).append(p) for p in B.pieces()]
        for r, P in J.items(): HEAVY.update({(B.who(p), f"{B.zlib.crc32(r.encode())%10000:04d}-{i:02d}", k): x["heavy"] for i, p in enumerate(P) for k, x in enumerate(p["syl"])})
    return HEAVY
TUNES = {}
def sung(w, name):
    """the notes of a piece, the same for the singer and for ours"""
    if not TUNES:
        J = {}; [J.setdefault(p["rec"], []).append(p) for p in B.pieces()]; TUNES.update({(B.who(p), f"{B.zlib.crc32(r.encode())%10000:04d}-{i:02d}"): p["notes"] for r, P in J.items() for i, p in enumerate(P)})
    return TUNES[w, name]
def tokens(s):
    """one entry a vowel: the middle 40% of it"""
    out = {}
    for c in s.clips:
        for a, b, ph, k, v in c["S"]:
            if not v or b-a < .06: continue
            i, j = int(round((a+(b-a)*.3)/STEP)), int(round((b-(b-a)*.3)/STEP))+1; x = c["X"][i:j].copy(); ky = c["key"][i:j]; u = c["U"][i:j]
            if np.isfinite(ky).sum() < 3: continue
            y = np.nanmedian(x, 0); o = c["row"][i:j]; o = o[o >= 0]; y[3:5] = loose(s.E[o], s.W[o]); y[:3][np.nanmedian(u, 0) > (1.6, 1.2, 1.2)] = np.nan; out[c["name"], k] = dict(ph=ph, rec=c["rec"], key=float(med(ky)), x=y, dur=b-a, heavy=heavy().get((s.w, c["name"], k), 0))
    return out
def robust(M, y, rounds=12):
    """least squares that does not listen to outliers (Huber)"""
    w = np.ones(len(y))
    for _ in range(rounds): b = np.linalg.lstsq(M*w[:, None]**.5, y*w**.5, rcond=None)[0]; e = y-M@b; s = 1.4826*np.median(abs(e-np.median(e)))+1e-6; w = np.minimum(1, 1.5*s/np.maximum(abs(e), 1e-9))
    return b, e
def dummies(L):
    u = [x for x, n in collections.Counter(L).items() if n >= 3]; return np.array([[float(l == x) for x in u] for l in L]), np.isin(L, u)
def height(T, out):
    """by how much each number changes for 6 half steps more, vowel and recording taken out; and beside that with 10 dB more, and in stressed syllables; what is left is how much a singer varies from vowel to vowel"""
    P = np.array([t["ph"] for t in T]); K = np.array([t["key"] for t in T]); X = np.array([t["x"] for t in T]); rec = [t["rec"] for t in T]; H = np.array([float(t["heavy"]) for t in T]); V, okv = dummies(P); Q, okr = dummies(rec); long = np.log2(np.array([t["dur"] for t in T])/.2)
    if len(T) < 60: return
    low = np.percentile(K, 10); out["low note"] = low; out["notes, 10 to 90%"] = np.ptp(np.percentile(K, [10, 90])); base = np.c_[V, Q[:, 1:]]; k = (K-K.mean())/6; loud = X[:, 5]
    for j, n in enumerate(NAMES):
        q = np.isfinite(X[:, j]) & okv & okr
        if q.sum() < 50: continue
        b, e = robust(np.c_[base, k][q], X[q, j]); out[f"height {n}"] = b[-1]; out[f"height {n} varies"] = iqr(e)
        for name, C in (("close", CLOSE), ("open", OPEN)):
            z = np.isin(P, list(C)); h = z & q
            if h.sum() > 25: M = np.c_[V[h][:, V[h].any(0)], Q[h][:, 1:], k[h]]; b, e = robust(M, X[h, j]); out[f"height {name} {n}"] = b[-1]
        bins = [(lo <= K-low) & (K-low < hi) for lo, hi in ((-20, 2), (2, 5), (5, 8), (8, 11), (11, 15))]; use = [z for z in bins[1:]]; b, e = robust(np.c_[base, np.array(use).T.astype(float)][q], X[q, j])
        for z, name, c in zip(use, ("+3.5", "+6.5", "+9.5", "+13"), b[-4:]):
            if (z & q).sum() >= 8: out[f"steps {name} {n}"] = c
        M = np.c_[base, k, H, long]; b, e = robust(M[q], X[q, j]); out[f"stress {n}"] = b[-2]; out[f"twice as long {n}"] = b[-1]
        if j != 5: b, e = robust(np.c_[base, k, loud/10][q], X[q, j]); out[f"10 dB louder {n}"] = b[-1]; out[f"height, as loud {n}"] = b[-2]
def notes(key):
    """where the pitch stays, as in laws.py: [from, to) in steps"""
    s = np.convolve(np.pad(key, 9, mode="edge"), np.ones(19)/19, "valid") if len(key) > 24 else calm(key, 9); still = abs(np.gradient(calm(s, 3)))/STEP < 5; d = np.diff(np.r_[0, still.astype(int), 0]); return [(a, b) for a, b in zip(np.where(d == 1)[0], np.where(d == -1)[0]) if b-a >= 8]
def courses(T, s):
    """[(token, key, X)] for every vowel, only as far as there is a voice without a gap in its middle"""
    C = {c["name"]: c for c in s.clips}
    for (name, k), t in T.items():
        c = C[name]; a, b = next((a, b) for a, b, ph, kk, v in c["S"] if v and kk == k); i, j = int(round(a/STEP)), int(round(b/STEP)); m = (i+j)//2
        if m >= len(c["run"]) or c["run"][m] < 0: continue
        r = c["run"] == c["run"][m]; yield (name, k), t, i, j, c, np.where(r, c["key"], np.nan), np.where(r[:, None], c["X"], np.nan)
AFTER = {**dict.fromkeys("P T K CH".split(), "P T K"), **dict.fromkeys("B D G JH".split(), "B D G"), **dict.fromkeys("M N NG".split(), "M N"), **dict.fromkeys("L R W Y".split(), "L R W Y"), **dict.fromkeys("F S SH TH HH Z V DH ZH".split(), "a hiss")}
BEGIN = (0, 20, 40, 60, 80, 100, 150, 200); END = (150, 100, 80, 60, 40, 20, 0)
def held(T, s, out):
    """one vowel on one note for 350 ms or more, without its first and last 60 ms; and how a vowel of 200 ms or more begins and ends"""
    L, on, off, form, pair, past = [], [], [], [], [], {}
    for tag, t, i, j, c, key, X in courses(T, s):
        n = j-i; z = X[i:j]; k = key[i:j]
        if n >= 20 and t["ph"] in PLAIN:
            m0 = z[int(n*.4):int(n*.7)]; mk = med(k[int(n*.4):int(n*.7)]); mx = med(m0, 0)
            on.append([np.r_[k[a//10]-mk, z[a//10]-mx] if a//10 < n*.6 else np.full(K+1, np.nan) for a in BEGIN]); past.setdefault(next((AFTER.get(ph) for a, b, ph, k_, v in reversed(c["S"]) if k_ == tag[1] and not v and a < i*STEP), "nothing"), []).append([on[-1][q][6] for q in (0, 1, 2)]); off.append([np.r_[k[n-1-a//10]-mk, z[n-1-a//10]-mx] if a//10 < n*.35 else np.full(K+1, np.nan) for a in END])
        if n < 35 or t["ph"] not in STILL: continue
        a, b = 6, n-6; k, z = k[a:b], z[a:b]
        if not np.isfinite(k).all() or np.isnan(z).any(): continue
        N = [x for x in notes(k) if x[1]-x[0] >= 22]
        if len(N) != 1: continue
        a, b = N[0]; k, z = k[a:b], z[a:b]; n = b-a; y = np.stack([calm(v, 21) for v in z.T], 1); ky = calm(k, 21); f = z-y; fk = k-ky; v = fk.std(); d = med(z[-n//3:], 0)-med(z[:n//3], 0); g = y-y.mean(0)
        L.append(np.r_[d, abs(d), y.std(0), f.std(0), (f*fk[:, None]).mean(0)/v**2 if v > .12 else np.full(K, np.nan), med(k[-n//3:])-med(k[:n//3]), ky.std(), v, n*10]); form.append([med(z[int(n*u):int(n*u)+max(2, n//5), 5]) for u in (0, .2, .4, .6, .79)]); pair.append(g)
    if len(L) >= 4:
        g = med(np.array(L), 0)
        for q, name in enumerate(("drift", "drift, size", "slow", "fast", "with vibrato")): out.update({f"held {n} {name}": g[q*K+j] for j, n in enumerate(NAMES)})
        out.update({"held pitch drift": g[5*K], "held pitch slow": g[5*K+1], "held pitch fast": g[5*K+2], "held ms": g[5*K+3], "held notes": len(L)}); f = np.array(form); f = med(f-f.max(1, keepdims=True), 0); out.update({f"held loud at {u}%": f[q] for q, u in enumerate((10, 30, 50, 70, 90))}); g = np.concatenate(pair); l = g[:, 5]
        out.update({f"held 10 dB louder {n}": 10*(g[:, j]@l)/(l@l) for j, n in enumerate(NAMES) if j != 5})
    for name, C in past.items():
        if len(C) >= 4: g = med(np.array(C, float), 0); out.update({f"begins after {name}, loud {ms} ms": g[q] for q, ms in enumerate((0, 20, 40))})
    for name, C, at in (("begins", on, BEGIN), ("ends", off, END)):
        if len(C) >= 10:
            C = np.array(C, float); m, a = med(C, 0), med(abs(C), 0)
            for q, ms in enumerate(at): out.update({f"{name} {n} {ms} ms": m[q, j] for j, n in enumerate(("pitch",)+NAMES)}); out.update({f"{name} {n} off {ms} ms": a[q, j] for j, n in enumerate(("pitch",)+NAMES[:3])})
def ramp(y):
    """the ramp from one level to another that fits best (sum of absolute misses): (centre in steps, steps from 20 to 80%, from, to)"""
    n = len(y); t = np.arange(n); best = (1e9,)
    for w in (1, 2, 3, 4, 6, 8, 11, 15, 20, 26, 33):
        for c in np.arange(3, n-3, 1.):
            u = np.clip((t-c)/w+.5, 0, 1); u = u*u*(3-2*u); M = np.c_[1-u, u]; W = M.T@M
            if np.linalg.det(W) < 1e-3: continue
            p = np.linalg.solve(W, M.T@y); e = abs(y-M@p).sum()
            if e < best[0]: best = (e, c, w*.574, *p)
    return best[1:] if len(best) > 1 else None
PLACE = re.compile(r"vowel [A-Z]{2} \w+ R\d( Hz)?$|middle of vowels"); LAG = np.arange(-20, 21); AT = (-150, -100, -50, 0, 50, 100, 150)
def change(T, s, out):
    """the note changes while one vowel goes on (up and down apart), and from one vowel to the next without a gap in the voice"""
    same = {1: [], -1: []}; new = []; V = {}
    for tag, t, i, j, c, key, X in courses(T, s):
        V[tag] = (t, i, j, c, key, X)
        if t["ph"] not in PLAIN: continue
        N = [n for n in sung(s.w, c["name"]) if n["syl"] == tag[1]]
        for q in range(1, len(N)):
            by = N[q]["key"]-N[q-1]["key"]; m = int(round(N[q]["t"]/STEP)); q0, q1 = max(i+2, m-25, int(N[q-1]["t"]/STEP)), min(j-2, m+25, int((N[q]["t"]+N[q]["d"])/STEP))
            if abs(by) < .8 or m-q0 < 6 or q1-m < 6: continue
            k, z = key[q0:q1], X[q0:q1]
            if not np.isfinite(k).all() or np.isnan(z).any(): continue
            r = ramp(k)
            if r is None or abs(r[3]-r[2]) < .6 or (r[3]-r[2])*by < 0 or not 4 <= r[0] <= len(k)-4: continue
            f = int(round(r[0])); w = max(2, int(round(r[1]/2/.6))); A, D = med(z[:max(3, f-w)], 0), med(z[min(len(z)-3, f+w):], 0); L = f+LAG; ok = (L >= 0) & (L < len(k)); y = np.full((41, K), np.nan); y[ok] = z[L[ok]]; u = np.clip((LAG+6)/12, 0, 1)[:, None]
            move = [ramp(z[:, g]) if abs(D[g]-A[g]) > least else None for g, least in ((0, 1.), (1, 1.), (5, 2.))]; out.setdefault("_events", {})[f"{c['name']} {N[q]['t']}"] = [int(np.sign(by)), abs(r[3]-r[2]), *(D-A)]; same[int(np.sign(by))].append((abs(r[3]-r[2]), r[1]*10, D-A, y-A, y-(A*(1-u)+D*u), [(v[0]-r[0])*10 if v else np.nan for v in move], (r[0]+q0-m)*10))
    for up, L in same.items():
        w = "up" if up > 0 else "down"; out[f"slide {w} n"] = len(L)
        if len(L) < 2: continue
        out[f"slide {w} by"], out[f"slide {w} pitch ms"], out[f"slide {w} pitch after the written note, ms"] = med([l[0] for l in L]), med([l[1] for l in L]), med([l[6] for l in L]); out.update({f"slide {w} {n} after pitch, ms": med(v) for g, n in enumerate(("R1", "R2", "loud")) if np.isfinite(v := [l[5][g] for l in L]).sum() >= 2}); D, Y, Z = med(np.array([l[2] for l in L]), 0), med(np.array([l[3] for l in L]), 0), med(np.array([l[4] for l in L]), 0)
        for j, n in enumerate(NAMES): out[f"slide {w} {n} after"] = D[j]; out.update({f"slide {w} {n} at {a}": Y[20+a//10, j] for a in AT})
        out[f"slide {w} dip dB"] = min(Z[16:25, 5]); out[f"slide {w} size of change R1"] = med([abs(l[2][0]) for l in L]); out[f"slide {w} size of change R2"] = med([abs(l[2][1]) for l in L])
    for (name, k), (t, i, j, c, key, X) in V.items():
        if (name, k+1) not in V: continue
        t2, i2, j2, _, key2, X2 = V[name, k+1]; m, m2 = (i+j)//2, (i2+j2)//2; r = c["run"][m:m2]
        if (r != r[0]).any() or r[0] < 0 or m2-m > 90 or m2-m < 12: continue
        between = [ph for a, b, ph, kk, v in c["S"] if not v and a >= c["T"][m] and b <= c["T"][m2]+.02]; y, x = c["key"][max(i, m-15):min(j2, m2+15)], c["X"][max(i, m-15):min(j2, m2+15)]; at = max(i, m-15); dk = t2["key"]-t["key"]; d = t2["x"]-t["x"]; kind = "none" if not between else "soft" if set(between) <= VOICED else "other"
        row = dict(kind=kind, dk=dk, d=d, gap=(i2-j)*10); 
        if abs(dk) >= 1.2: p = ramp(calm(y, 3)); row.update(pitch=(p[0]+at-i2)*10 if p else np.nan, pitch_ms=p[1]*10 if p else np.nan)
        for q, n, least in ((0, "R1", 2.), (1, "R2", 3.)):
            if abs(d[q]) >= least and kind == "none": p = ramp(x[:, q]); row.update({n: (p[0]+at-i2)*10 if p else np.nan, n+"_ms": p[1]*10 if p else np.nan})
        l = x[:, 5]; e = np.interp(np.arange(len(l)), [m-at, m2-at], [t["x"][5], t2["x"][5]]); row["dip"] = float(np.min((l-e)[m-at:m2-at+1])); new.append(row)
    P = [(V[n, k], V[n, k+1]) for n, k in V if (n, k+1) in V and V[n, k+1][1]-V[n, k][2] <= 25]                 # how much of the note and of the mouth before is still there when a vowel has begun, and how much of the next is there before one ends: 1 all, 0 nothing
    for what, turn in (("left of the one before", False), ("already the next", True)):
        for tau in (0, 20, 40, 60, 80, 100):
            Y, Z = [], []
            for A, D in P:
                (t, i, j, c, key, X), o = (A, D[0]) if turn else (D, A[0])
                if j-i < 15: continue
                m = j-1-tau//10 if turn else i+tau//10; Y.append(np.r_[key[m]-t["key"], X[m, :3]-t["x"][:3]]); Z.append(np.r_[o["key"]-t["key"], o["x"][:3]-t["x"][:3]])
            if len(Y) < 25: continue
            Y, Z = np.array(Y), np.array(Z)
            for g, n in enumerate(("note", "R1", "R2")):
                ok = np.isfinite(Y[:, g]) & np.isfinite(Z[:, g])
                if ok.sum() >= 25: out[f"{what}: {n}, {tau} ms"] = robust(np.c_[Z[ok, g], np.ones(ok.sum())], Y[ok, g])[0][0]
    for kind in ("none", "soft"):
        L = [r for r in new if r["kind"] == kind and abs(r["dk"]) >= 1.2 and "pitch" in r]; F = [r for r in new if r["kind"] == kind and abs(r["dk"]) < .7]; name = "vowel to vowel" if kind == "none" else "over a voiced consonant"; out[f"{name} n"] = len(L)
        if len(L) >= 4: out.update({f"{name} pitch after the new vowel, ms": med([r["pitch"] for r in L]), f"{name} pitch ms": med([r["pitch_ms"] for r in L]), f"{name} dip dB": med([r["dip"] for r in L])})
        if len(F) >= 4: out[f"{name} dip dB, same note"] = med([r["dip"] for r in F])
    L = [r for r in new if r["kind"] == "none"]
    for n in ("R1", "R2"):
        Q = [r for r in L if n in r]; out[f"vowel to vowel {n} n"] = len(Q)
        if len(Q) >= 4: out[f"vowel to vowel {n} after the new vowel, ms"] = med([r[n] for r in Q]); out[f"vowel to vowel {n} ms"] = med([r[n+"_ms"] for r in Q])
        Q = [r for r in Q if "pitch" in r]; 
        if len(Q) >= 4: out[f"vowel to vowel {n} after pitch, ms"] = med([r[n]-r["pitch"] for r in Q])
def vowels(T, out, size):
    """every vowel on low notes (up to 4 half steps over the low note) and on high ones (6 and more): places as Hz of a throat of usual size, and against the middle of all vowels of the singer; slope, 1st partial and loudness against that middle"""
    K = np.array([t["key"] for t in T]); low = np.percentile(K, 10); X = np.array([t["x"] for t in T]); P = np.array([t["ph"] for t in T]); names = [v for v in VOW if (P == v).sum() >= 3]; M = np.array([med(X[P == v], 0) for v in names]); C = med(M, 0)
    if len(names) > 6: out["space R1"], out["space R2"] = M[:, 0].std(), M[:, 1].std(); out["middle of vowels R1"], out["middle of vowels R2"], out["middle of vowels R3"] = 2**(C[:3]/12)
    for v in VOW:
        for name, z in (("low", K < low+4), ("high", K >= low+6), ("all", K > -99)):
            q = (P == v) & z
            if q.sum() < 2: continue
            m = med(X[q], 0); out.update({f"vowel {v} {name} {n}": 2**(m[j]/12) for j, n in enumerate(NAMES[:3])}); out.update({f"vowel {v} {name} {n} Hz": 2**(m[j]/12)*size for j, n in enumerate(NAMES[:3])}); out.update({f"vowel {v} {name} {n} against own": m[j]-C[j] for j, n in enumerate(NAMES)})
def one(w):
    S = {q: Singer(q, w) for q in SETS if (B.OUT/folder(q)/w/"throat.npz").exists()}; T = {q: tokens(s) for q, s in S.items()}; both = set.intersection(*(set(t) for t in T.values())); R, E = {}, {}
    for k in both:                                                            # a number that cannot be read in one of them counts in none
        bad = np.any([np.isnan(t[k]["x"]) for t in T.values()], 0)
        for t in T.values(): t[k]["x"] = np.where(bad, np.nan, t[k]["x"])
    for q, s in S.items():
        t = {k: T[q][k] for k in sorted(both)}; out = dict(size=s.size, R4=float(s.G["r4"]), step=float(s.G["step"]), miss=float(med(s.G["miss"])), **{f"width R{j+1}": float(s.wide[j]) for j in range(3)}, vowels=len(t))
        L = list(t.values()); height(L, out); vowels(L, out, s.size); held(t, s, out); change(t, s, out); R[q] = {k: float(v) for k, v in out.items() if k[0] != "_" and v is not None and np.isfinite(v)}; E[q] = out.get("_events", {})
    for q in E:                                                               # the note changes in one vowel, only where the singer and ours can both be read; both directions together, as if all went up
        L = [E[q][k] for k in E[q] if all(k in E[o] for o in ("people", folder(q)) if o in E)] if q != "people" else [E[q][k] for k in E[q] if k in E["room"]]; R[q]["slide n"] = len(L)
        if len(L) >= 2: g = med(np.array([[u*x for x in d] for u, _, *d in L]), 0); R[q].update({f"slide, as if up, {n} after": float(g[j]) for j, n in enumerate(NAMES)}); R[q]["slide by"] = float(med([l[1] for l in L]))
    return R
def rows():
    W = [w for w in B.clips("people") if (B.OUT/"people"/w/"throat.npz").exists()]
    with cf.ProcessPoolExecutor(14) as ex: ROWS.write_text(json.dumps(dict(zip(W, ex.map(one, W)))))
    print(len(W), "singers")
def quart(x): x = np.asarray(x, float); x = x[np.isfinite(x)]; return [float(f"{v:.3g}") if abs(v) < 100 else round(float(v)) for v in np.percentile(x, [50, 25, 75])]+[len(x)] if len(x) >= 5 else None
def pool():
    J = json.loads(ROWS.read_text()); O = {"what": "tools/typical/bodies_laws.py: N20EMv2 (students singing English pop) and ours on the same words, notes and times. [median, lower, upper quartile, singers], one vote each, nothing for fewer than five. people; ours: as rendered; room: ours in a made-up room with noise; truth: ours, resonances and widths as the engine had them; ours, room, truth: women sung by the bright kind (as same-words.mjs has it), warm, warmroom, warmtruth: by the warm kind, whom the radio takes for tunes as low as these; narrow, narrowtruth: the warm ones with resonances half as wide, only to test the finder. off (warmoff): ours in the room minus the person it sings for, singer by singer; far: middle of off in spreads of the people (their quartiles / 1.349); sign: share of singers in which ours lie on that side; sure: 90% range of the middle of off if other singers had been asked. Half steps, dB, ms; Hz for places of vowels, for a throat of the usual size of a woman"}
    for sex, c in (("women", "w"), ("men", "m")):
        R = [r for w, r in J.items() if w[0] == c]; P = {}
        for k in dict.fromkeys(k for r in R for q in r.values() for k in q):
            if re.search(r" off \d|^slide (up|down) (R3|slope|first|root)| n$|^narrow", k): continue
            place = re.search(r"R[123]|^middle|^space", k); e = {q: v for q in SETS if (place or q[-5:] != "truth") and (place or q != "narrow") and (v := quart([r[q][k] for r in R if q in r and k in r[q]]))}; turn = (lambda x: 12*np.log2(x)) if PLACE.match(k) else (lambda x: x)
            for a, name in AGAINST:
                D = [turn(r[a][k])-turn(r["people"][k]) for r in R if a in r and k in r[a] and k in r["people"]]; d = quart(D)
                if "people" in e and d: p = np.array([turn(r["people"][k]) for r in R if k in r["people"]]); e[name+"off"] = d; e[name+"far"] = round(d[0]/max(float(iqr(p)), 1e-3), 2); e[name+"sign"] = round(float(np.mean(np.sign(D) == np.sign(d[0]))), 2); x = np.array(D); x = x[np.isfinite(x)]; e[name+"sure"] = [round(float(v), 3) for v in np.percentile(np.median(x[np.random.default_rng(1).integers(0, len(x), (2000, len(x)))], 1), [5, 95])]
            if "people" in e: P[k] = e
        O[sex] = dict(singers=len(R), numbers=P)
    J_ = lambda x, d: json.dumps(x) if d == 0 or not isinstance(x, dict) else "{\n"+",\n".join(f"{json.dumps(a)}: {J_(b, d-1)}" for a, b in x.items())+"\n}"; OUT.write_text(J_(O, 3)+"\n"); print(OUT, {s: len(O[s]["numbers"]) for s in ("women", "men")})
def show(words):
    O = json.loads(OUT.read_text()); f = lambda v, n=6: f"{v[0]:7.2f} [{v[1]:6.2f},{v[2]:6.2f}]" if v else " "*24
    for sex in ("women", "men"):
        print(f"\n{sex}, {O[sex]['singers']}".ljust(46)+"".join(f"{q:>24}" for q in SETS)+f"{'room - people':>24}   far sign  n")
        for k, e in O[sex]["numbers"].items():
            if all(w in k for w in words): print(f"{k:44}"+"".join(f(e.get(q)) for q in SETS)+f(e.get("off"))+(f" {e['far']:6.1f} {e['sign']:4.2f} {e['off'][3]:3}" if "far" in e else ""))
def old():
    sys.path.insert(0, str(B.ROOT/"experiments/singing")); import laws; keep = B.OUT/"old"; keep.mkdir(exist_ok=True)
    for q in ("people", "ours", "room"):
        for sex, c in (("women", "w"), ("men", "m")):
            R = []
            for w in B.clips(q):
                if w[0] != c or not (B.OUT/q/w/"throat.npz").exists(): continue
                G = dict(np.load(B.OUT/q/w/"throat.npz")); G["t"] = G["t"]+1000.*G["clip"]; V = [(a+1000*i, b+1000*i, v) for i, n in enumerate(G["names"]) for a, b, v in json.loads((B.OUT/q/w/f"{n}.vowels.json").read_text())]; G = {k: (float(v) if np.ndim(v) == 0 else v) for k, v in G.items() if k != "names"}; R.append(laws.singer(G, V))
            P = {k: v for k in dict.fromkeys(k for r in R for k in r) if (v := quart([r.get(k, np.nan) for r in R]))}; (keep/f"{q}-{sex}.json").write_text(json.dumps(dict(kind=sex, singers=len(R), numbers=P)))
if __name__ == "__main__": {"rows": rows, "pool": pool, "old": old}[ARGS[0]]() if ARGS[0] != "show" else show(ARGS[1:])
