"""What every script here shares: who there is to measure, how a recording is read, its pitch, loudness, notes and phrases. The same yardstick for recordings and for ours.
Results about one singer go to refs/typical-singing/work/ (ignored by git) and stay there. pooled() is the only way out: quartiles over singers, and nothing for fewer than five."""
import os; os.environ["OMP_NUM_THREADS"] = os.environ["OPENBLAS_NUM_THREADS"] = "1"
import sys, json, subprocess, pathlib, re, concurrent.futures as cf, numpy as np
from scipy.signal import butter, sosfiltfilt
ROOT = pathlib.Path(__file__).resolve().parents[2]; REFS = ROOT/"refs"; HOME = REFS/"typical-singing"; WORK = HOME/"work"; SR = 44100; HOP = 220; FR = SR/HOP
db = lambda e: 10*np.log10(np.maximum(e, 1e-13)); OURS = ["clear now", "natural now", "clear styled", "natural styled", "natural mouth15", "natural mouth20", "clear low", "natural low", "clear goeson", "natural goeson"]
# edges of the broad bands, Hz
EDGES = [80, 250, 500, 1000, 2000, 3000, 4500, 7000, 10000, 15000]
def load(p, secs=80):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-t", str(secs), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout; x = np.frombuffer(raw, np.float32).astype(np.float64); return x/(np.abs(x).max()+1e-9)
def files():
    """[(collection, singer, path)]: singer is only a key for pooling"""
    F = [("n20em", p.stem.rsplit("-", 1)[0], p) for p in sorted((HOME/"n20em").glob("*.flac"))]+[("ursing", p.stem, p) for p in sorted((HOME/"ursing").glob("*.flac"))]
    if (HOME/"musdb-cc/index.json").exists(): J = json.loads((HOME/"musdb-cc/index.json").read_text()); F += [("musdb-cc", J[p.stem[:3]]["artist"], p) for p in sorted((HOME/"musdb-cc").glob("*_voice.m4a"))]
    if (REFS/"vocadito").exists(): W = dict(l.split(",")[:2] for l in (REFS/"vocadito/vocadito_metadata.csv").read_text().split()[1:]); F += [("vocadito", W[re.sub(r"\D", "", p.stem)], p) for p in sorted((REFS/"vocadito/Audio").glob("*.wav"))]
    F += [("lm-ssd", p.stem.split("_")[-2], p) for p in sorted((REFS/"lm-ssd").glob("*_CM_*.wav"))]
    F += [(f"{p.stem.split('-')[1]} {how}", p.stem, p) for how in ("now", "styled", "mouth15", "mouth20", "low", "goeson") for p in sorted((WORK/f"ours-{how}").glob("*.flac"))]; return F
def spoken_lines():
    """RAVDESS: actors singing two sentences, neutral, calm and happy. Good for consonants, not for how songs are sung"""
    return [("ravdess", p.stem[-2:], p) for p in sorted((HOME/"ravdess-song").glob("*.*")) if p.suffix in (".wav", ".flac") and p.stem.split("-")[2] in ("01", "02", "03")]
def pitch(x, lo=75, hi=1050, W=2048):
    """autocorrelation pitch every 5 ms, 0 where unvoiced; how periodic it is, 0 to 1"""
    n = len(x)//HOP; y = np.pad(x, (W//2, W)); w = np.hanning(W); ww = np.fft.irfft(np.abs(np.fft.rfft(w, 4096))**2)[:W//2]; a, b = int(SR/hi), int(SR/lo); F, Q, E = [], [], []
    for s in range(0, n, 2000):
        fr = np.lib.stride_tricks.sliding_window_view(y, W)[s*HOP:min(n, s+2000)*HOP:HOP]*w; r = np.fft.irfft(np.abs(np.fft.rfft(fr, 4096))**2)[:, :W//2]; r = r/(r[:, :1]+1e-12)/(ww/ww[0]+1e-3); g = r[:, a:b]; best = g.max(axis=1, keepdims=True)
        k = a+np.argmax((g > .92*best) & (g >= np.roll(g, 1, 1)) & (g >= np.roll(g, -1, 1)), axis=1); i = np.arange(len(r)); y0, y1, y2 = r[i, k-1], r[i, k], r[i, k+1]; d = .5*(y0-y2)/(y0-2*y1+y2-1e-12); F.append(SR/(k+np.clip(d, -.5, .5))); Q.append(best[:, 0]); E.append(np.sqrt((fr**2).mean(axis=1)))
    f, q, e = map(np.concatenate, (F, Q, E)); f = np.where((q > .75) & (e > .02*np.percentile(e, 98)), f, 0)
    c = np.where(f > 0, 12*np.log2(np.maximum(f, 1)/440), np.nan)          # single frames an octave off
    for i in np.flatnonzero(f > 0):
        m = np.nanmedian(c[max(0, i-12):i+13]); s = round((c[i]-m)/12)
        if s and abs(c[i]-m-12*s) < 2: f[i] /= 2.0**s
    for a_, b_ in runs(f > 0):
        if b_-a_ < 8: f[a_:b_] = 0
    return f, q
def runs(m): d = np.flatnonzero(np.diff(np.r_[0, np.asarray(m).astype(int), 0])); return list(zip(d[::2], d[1::2]))
def level(x, lo, hi, W=441):
    y = sosfiltfilt(butter(4, [lo, min(hi, SR/2*.98)], "band", fs=SR, output="sos"), x)**2; return db(np.convolve(y, np.ones(W)/W, "same")[::HOP])
def notes(c, v):
    """[(from, to, cents, start and end of the voiced stretch)]: the pitch without its vibrato stays within 65 cents. The same rule as tools/style.py"""
    N = []
    for a, b in runs(v):
        z = c[a:b]; k = int(.19*FR); s = np.convolve(np.pad(z, k//2, "edge"), np.ones(k)/k, "valid")[:len(z)] if len(z) > k else z; i = 0
        while i < len(z):
            j = i; m = s[i]
            while j < len(z) and abs(s[j]-m) < 65: m += (s[j]-m)*.06; j += 1
            if j-i > .12*FR: N.append((a+i, a+j, float(np.median(z[i:j])), a, b)); i = j
            else: i += 1
    return N
class Take:
    """One recording: x, f (Hz, 0 = unvoiced), v, c (cents from A4), E (dB), ref (dB, its loud quarter), N notes, J phrases"""
    def __init__(s, p, secs=80):
        s.path = pathlib.Path(p); s.x = load(p, secs); s.f, s.q = pitch(s.x); s.n = len(s.f); s.E = level(s.x, 80, 15000)[:s.n]; v = s.f > 0; s.ref = float(np.percentile(s.E[v], 75)) if v.any() else 0; s.v = v & (s.E > s.ref-28); s.c = np.where(s.v, 1200*np.log2(np.maximum(s.f, 1)/440), np.nan); s.N = notes(s.c, s.v); J = []
        for a, b in runs(s.E > s.ref-24):
            if J and a-J[-1][1] < .18*FR: J[-1][1] = b
            elif b-a > .12*FR: J.append([a, b])
        s.J = [j for j in J if j[1]-j[0] > .5*FR and s.v[j[0]:j[1]].mean() > .4]
def sounds(p):
    """what is sung when. Recordings: [(s, letter)] from letters.py, ours: [(from, to, phoneme)] from the engine"""
    p = pathlib.Path(p); j = p.with_suffix(".json")
    if j.exists() and "ours-" in str(p): return "ours", json.loads(j.read_text())
    q = WORK/"letters"/f"{p.stem}.json"; return ("letters", json.loads(q.read_text())) if q.exists() else (None, None)
VOWEL = re.compile(r"^(IY|IH|EH|AE|AA|AO|AH|UH|UW|ER|EY|AY|OW|[aiueo])$")
def vowels(p):
    """[(from, to)] in frames: stretches with one vowel and nothing else, without the 60 ms beside a consonant. None where nobody can say (other languages)"""
    how, S = sounds(p)
    if how is None or how == "letters" and not english(p): return None
    if how == "ours": return [(int((a+.06)*FR), int((b-.03)*FR)) for a, b, k in S["sounds"] if VOWEL.match(k) and b-a > .15]
    V = []; i = 0
    while i < len(S):
        if S[i][1] in "AEIOU" and S[i][2] > .4:
            j = i
            while j+1 < len(S) and S[j+1][1] in "AEIOU" and S[j+1][0]-S[j][0] < .25: j += 1
            end = S[j+1][0] if j+1 < len(S) else S[j][0]+.5
            if end-S[i][0] > .2: V.append((int((S[i][0]+.04)*FR), int((end-.08)*FR)))
            i = j
        i += 1
    return V
COMMON = set("THE I YOU AND TO A ME MY IT IN IS OF LOVE THAT YOUR ON WITH BE FOR ALL SO I'M DON'T KNOW JUST LIKE BUT WHEN WE NO NOT CAN WAS THIS WHAT IF NEVER".split())
def english(p):
    """the recognizer knows English only. vocadito says what is sung; two thirds of URSing are not English and it does not say so: count the commonest words"""
    p = pathlib.Path(p)
    if "ursing" in str(p): w = re.sub(r"[^A-Z' ]", " ", "".join(c for _, c, _ in json.loads((WORK/"letters"/f"{p.stem}.json").read_text()))).split(); return len(w) > 5 and sum(x in COMMON for x in w)/len(w) > .2
    if "vocadito" not in str(p): return True
    k = re.sub(r"\D", "", pathlib.Path(p).stem); return dict((l.split(",")[0], l.split(",")[3]) for l in (REFS/"vocadito/vocadito_metadata.csv").read_text().strip().split("\n")[1:])[k].startswith("English")
def med(a, least=1): a = [v for v in a if v is not None and np.isfinite(v)]; return float(np.median(a)) if len(a) >= least else None
def each(job, name, F=None, procs=5):
    """job(path) for everybody, kept in work/<name>.json as [collection, singer, result]"""
    F = F or files(); only = sys.argv[1] if len(sys.argv) > 1 else ""; out = WORK/f"{name}.json"; old = json.loads(out.read_text()) if out.exists() else []; F = [f for f in F if re.search(only, f[0])]
    with cf.ProcessPoolExecutor(procs) as ex: R = list(ex.map(job, [str(p) for *_, p in F], chunksize=2))
    new = [[a, b, r] for (a, b, _), r in zip(F, R) if r]; done = {f[0] for f in F}; out.write_text(json.dumps([o for o in old if o[0] not in done]+new)); print(len(new), "recordings measured for", name); return out
def singers(name, key, group=lambda who: who):
    """[(value, votes)], one value per singer: the median of what their recordings gave. key: result -> number or list. URSing has 22 singers and 65 songs and does not say who is who: a song has 22/65 of a vote"""
    G = {}
    for coll, who, r in json.loads((WORK/f"{name}.json").read_text()):
        g = group((coll, who))
        if g is None: continue
        y = key(r); G.setdefault(g, {}).setdefault((coll, who), []).extend(y if isinstance(y, list) else [y])
    return {g: [(m, 22/65 if k[0] == "ursing" else 1) for k, a in W.items() if (m := med(a)) is not None] for g, W in G.items()}
def quantile(v, w, q):
    """weighted, the same as numpy's when everybody has one vote"""
    v, w = np.asarray(v, float), np.asarray(w, float); i = np.argsort(v); v, w = v[i], w[i]; c = np.cumsum(w)-w/2; lo, hi = c[0], c[-1]; return np.interp(lo+np.asarray(q)*(hi-lo), c, v)
def pooled(a, digits=1, least=5):
    n = int(sum(w for _, w in a)+.5)
    if n < least: return f"({n} singers)"
    q = quantile(*zip(*a), [.5, .25, .75]); return f"{q[0]:.{digits}f} [{q[1]:.{digits}f}, {q[2]:.{digits}f}] n{n}"
