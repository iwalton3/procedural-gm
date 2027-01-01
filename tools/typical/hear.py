"""What the scripts about hearing share (picture.py, courses.py, cycles.py, pulse.py, rest.py, effort.py): who there is, our own voices dry and in a made-up room, one vote each singer, effect sizes. docs/research/hearing-voices.md says what came out.
Our voices: `TRACKS=1 ONLY=bright node tools/typical/ours-now.mjs refs/typical-singing/work/ear/radio 8 <0..7>` and the same into .../found with the settings of the voice that a search found. Results per singer stay in work/ear/ (ignored by git)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from same import *; import same, voice, pickle, zlib, warnings; from scipy.signal import fftconvolve; warnings.filterwarnings("ignore")
EAR = WORK/"ear"; WORK.exists() and EAR.mkdir(exist_ok=True); PROCS = int(os.environ.get("PROCS", 8))
PEOPLE = ("pop", "covox", "trained"); OUR = ("radio", "found"); MEN = ("pop men", "trained men")
HOW = {"straight": "middle", "vibrato": "middle", "forte": "loud", "slow_forte": "loud", "pp": "soft", "slow_piano": "soft", "belt": "belt", "breathy": "breathy"}
def sexes():
    """{collection/singer: women or men}: women.py decides, from the lowest notes (pop) or from what the collection says. Kept, because its table is large"""
    q = EAR/"who.json"
    if not q.exists(): import women; q.write_text(json.dumps({"/".join(k): v for k, v in women.WHO.items()}))
    return {k: v for k, v in json.loads(q.read_text()).items()}
def takes(want=".", full=False):
    """[(group, singer, path, how)]. path#room3: the same in a made-up room. full: also the loud, soft, belted and breathy takes of the trained singers"""
    S = sexes(); T = []
    for c, w, p in everybody():
        g = S.get(f"{c}/{w}", [None, None])
        if c in ("n20em", "vocadito", "lm-ssd") and g[1]: T.append(("pop" if g[1] == "women" else "pop men", f"{c}/{w}", str(p), "middle"))
        elif c == "covox" and "_cl_" not in p.name: T.append(("covox", w, str(p), "middle"))
    r = np.random.default_rng(1); V = {}
    for w, t, v, p in vocalset(): V.setdefault((w, HOW[t]), []).append((str(p), t))
    for (w, how), L in V.items():
        if how != "middle" and not full: continue
        L = sorted(L, key=lambda a: zlib.crc32(a[0].encode())); song = [a for a in L if "excerpts" in a[0]]; rest = [a for a in L if "excerpts" not in a[0]]; T += [("trained" if w[0] == "f" else "trained men", w, a[0], "song" if a in song else how) for a in (song[:6]+rest[:10] if how == "middle" else rest[:8])]
    for g in OUR:
        if full: T += [(g, p.stem, str(p), how) for how in ("soft", "loud") for p in sorted((EAR/f"{g}-{how}").glob("*.wav"))]          # VEL=.55 and 1.5 for ours-now.mjs
        for p in sorted((EAR/g).glob("*.wav")): k = "" if p.stem.startswith("bright") else " men"; T.append((g+k, p.stem, str(p), "middle")); T.append((g+k+" room", p.stem, f"{p}#room", "middle")) if not k else None
    return [t for t in T if re.search(want, t[0])]
def room(x, seed):
    """a small room, a cheap microphone and its hiss, drawn by chance: decay .2 to .5 s, voice 14 to 22 dB over the room (with 6 to 14 the partials let go of their phases twice as much as in any of the recordings), a tilt and two bumps of the microphone, a slope under 80 to 120 Hz, noise as loud as in the pauses of the pop recordings (NOISE)"""
    r = np.random.default_rng(seed); n = int(.6*SR); t = np.arange(n)/SR; rt = r.uniform(.2, .5); tail = r.normal(size=n)*10**(-3*t/rt)*(t > .002); F = np.fft.rfft(tail); f = np.fft.rfftfreq(n, 1/SR); F /= np.sqrt(1+(f/6000)**2); tail = np.fft.irfft(F, n); tail *= 10**(-r.uniform(14, 22)/20)/np.sqrt((tail**2).sum())
    for _ in range(5): tail[int(r.uniform(.001, .02)*SR)] += r.choice([-1, 1])*10**(-r.uniform(18, 28)/20)
    h = tail; h[0] += 1; H = np.fft.rfft(h, 2*n); f = np.fft.rfftfreq(2*n, 1/SR); s = 2j*np.pi*f; w0 = 2*np.pi*r.uniform(80, 120); H = H*s**2/(s**2+1.41*w0*s+w0**2)
    for _ in range(2): c, q, g = np.exp(r.uniform(np.log(300), np.log(9000))), r.uniform(.7, 2), 10**(r.uniform(-5, 5)/20); a = 2j*np.pi*c; b = 2*np.pi*c; H = H*(s**2+s*b*g/q+b**2)/(s**2+s*b/q+b**2)
    y = fftconvolve(x, np.fft.irfft(H)[:n])[:len(x)]; z = r.normal(size=len(x)); Z = np.fft.rfft(z); f = np.fft.rfftfreq(len(x), 1/SR); Z *= 10**(np.interp(np.log2(np.maximum(f, 20)), np.log2([20, 125, 500, 1500, 3000, 6000, 12000, 20000]), NOISE)/20); z = np.fft.irfft(Z, len(x)); z /= np.sqrt((z**2).mean()); e = np.sqrt(np.mean(np.sort(y**2)[-len(y)//3:]))
    return y+z*e*10**(r.uniform(-52, -44)/20)
NOISE = [0, -4, -14, -20, -22, -24, -27, -30]
def load(p, secs=80):
    p = str(p); q = p.split("#")[0]; a, b = q.split(".zip/") if ".zip/" in q else (None, None); x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0" if a else q, "-t", str(secs), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], input=zipfile.ZipFile(a+".zip").read(b) if a else None, capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    if "#room" in p: x = room(x/(np.abs(x).max()+1e-9), zlib.crc32(q.encode()))
    load.peak = float(20*np.log10(np.abs(x).max()+1e-9)); return x*10**(-load.peak/20)
voice.load = same.load = load; tag = lambda p: key(p.split("#")[0])+("#room" if "#" in p else "")
def run(job, T, name, chunk=1, some=False):
    """job(path) for everybody -> work/ear/<name>.pkl: [(group, singer, how, result)]. some: the groups in T replace those that are there, the others stay"""
    with cf.ProcessPoolExecutor(PROCS) as ex: R = list(ex.map(job, [t[2] for t in T], chunksize=chunk))
    out = [(g, w, how, r) for (g, w, _, how), r in zip(T, R) if r is not None]; q = EAR/f"{name}.pkl"
    if some and q.exists(): done = {t[0] for t in T}; out = [o for o in pickle.load(open(q, "rb")) if o[0] not in done]+out
    pickle.dump(out, open(EAR/f"{name}.pkl", "wb")); print(name, len(out), "of", len(T), "recordings"); return out
def quart(v): v = np.asarray(v, float); v = v[np.isfinite(v)]; return [float(a) for a in np.percentile(v, [50, 25, 75])] if len(v) >= 5 else None
def effect(a, b):
    """(how many spreads a lies over b, how often one of a has more than one of b). Spread: that of a normal curve with the same quartiles, both sides together"""
    a, b = (np.asarray(x, float) for x in (a, b)); a, b = a[np.isfinite(a)], b[np.isfinite(b)]
    if min(len(a), len(b)) < 5: return np.nan, np.nan
    iq = lambda x: np.subtract(*np.percentile(x, [75, 25]))/1.349; s = np.sqrt((iq(a)**2+iq(b)**2)/2); s = max(s, .5*b.std(), 1e-9); return float((np.median(a)-np.median(b))/s), float(((a[:, None] > b)+.5*(a[:, None] == b)).mean())
SLOPE = {}
def votes(L, base=64, among=PEOPLE):
    """L: [(group, singer, key, {name: number})], one entry a note or a phrase. Brings every number to note `base` with the change that the same singers show from note to note, then one vote each singer: {name: {group: {singer: number}}}"""
    names = list(dict.fromkeys(q for *_, d in L for q in d)); G = np.array([a[0] for a in L]); W = np.array([f"{a[0]}/{a[1]}" for a in L]); K = np.array([a[2] for a in L], float); inside = np.isin(G, among); u, idx = np.unique(W, return_inverse=True); X = np.array([[d.get(q, np.nan) for q in names] for *_, d in L], float); out = {}
    first = np.array([np.flatnonzero(idx == i)[0] for i in range(len(u))])
    for j, q in enumerate(names):
        y = X[:, j]; ok = np.isfinite(y); o = ok & inside; n = np.bincount(idx[o], minlength=len(u)); mk = np.bincount(idx[o], K[o], len(u))/np.maximum(n, 1); my = np.bincount(idx[o], y[o], len(u))/np.maximum(n, 1); dk, dy = K[o]-mk[idx[o]], y[o]-my[idx[o]]; b = (dk*dy).sum()/((dk*dk).sum()+1e-9) if o.sum() > 30 else 0.
        SLOPE[q] = (float(b), base); z = y-b*(K-base); D = {}
        for i in range(len(u)):
            k = ok & (idx == i)
            if k.sum() >= 3 or k.sum() and G[first[i]] == "covox": D.setdefault(G[first[i]], {})[L[first[i]][1]] = float(np.median(z[k]))
        out[q] = D
    return out
def against(V, of, people=PEOPLE):
    """{group of people: (spreads that `of` lies over it, share of pairs)} for one number of votes()"""
    a = list(V.get(of, {}).values()); return {g: effect(a, list(V.get(g, {}).values())) for g in people}
def rank(E):
    """how far ours lie outside of every group of people: the smallest of the distances if all have the same sign, else 0"""
    d = [e[0] for e in E.values() if np.isfinite(e[0])]; return 0. if len(d) < 2 or min(d)*max(d) <= 0 else float(np.sign(d[0])*min(map(abs, d)))
