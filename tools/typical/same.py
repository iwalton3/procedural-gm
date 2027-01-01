"""python3 -I tools/typical/same.py [collection]: every sung note of every recording as partials and what lies between them, eight cycles at a time, for women.py. Prints only how many recordings it read.
Keeps them in work/women-men/notes/ (ignored by git). The same reading for people and for our own voices (work/women-men/ours, from ours-now.mjs)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voice import *; from scipy.ndimage import spline_filter1d, map_coordinates; from scipy.signal import resample_poly; from scipy.fft import rfft; import voice, zipfile
ZIP = REFS/"vocalset/VocalSet11.zip"; plain = voice.load
def load(p, secs=80):
    """as in voice.py, and files that are still in the archive of VocalSet, without unpacking it"""
    if ".zip/" not in str(p): return plain(p, secs)
    a, b = str(p).split(".zip/"); raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-t", str(secs), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], input=zipfile.ZipFile(a+".zip").read(b), capture_output=True, check=True).stdout; x = np.frombuffer(raw, np.float32).astype(np.float64); return x/(np.abs(x).max()+1e-9)
voice.load = load
key = lambda p: ("vs-" if ".zip/" in str(p) else "")+f"{pathlib.Path(p).parent.name}__{pathlib.Path(p).stem}"
def vocalset():
    """[(singer, technique, vowel or None, path)] of the archive: what is sung, not trilled, fried, breathed in or spoken"""
    if not ZIP.exists(): return []
    out = []
    for n in zipfile.ZipFile(ZIP).namelist():
        m = re.match(r"FULL/(female|male)(\d+)/(arpeggios|scales|long_tones|excerpts)/(belt|breathy|slow_forte|slow_piano|straight|vibrato|forte|pp)/([^/]+)\.wav$", n)
        if m: v = re.search(r"_([aeiou])(?:\(\d\))?$", m[5]); out.append((m[1][0]+m[2], m[4], v[1] if v else None, ZIP/n))
    return out
HERE = WORK/"women-men"; NOTES = HERE/"notes"; C, W = 512, 8; TOP = 10500; HMAX = 90
def everybody():
    """[(collection, singer, path)]: those of voice.files() without our old renders, then the ones whose sex is known, then ours of today"""
    F = [f for f in files() if f[0] not in OURS]; F += [("ravdess", p.stem[-2:], p) for p in sorted((HOME/"ravdess-song").glob("*.*")) if p.suffix in (".wav", ".flac")]
    F += [("covox", p.stem[:3], p) for k in ("pop", "lul", "cl") for p in sorted((REFS/"covox").glob(f"*_{k}_L.wav"))]; F += [("vocalset", w, p) for w, *_, p in vocalset()] or [("vocalset", p.stem.split("_")[0], p) for p in sorted((REFS/"vocalset").glob("*.wav")) if "spoken" not in p.stem]; F += [("scales:"+p.stem.split("-")[0], p.stem.split("_")[0], p) for p in sorted((HERE/"ours-scales").glob("*.wav"))]; F += [(p.stem.split("-")[0], p.stem.split("_")[0], p) for p in sorted((HERE/"made").glob("*.wav"))]
    return F+[(p.stem.rsplit("-", 1)[0], p.stem, p) for p in sorted((HERE/"ours").glob("*.wav"))]
def cut(x4, f, a, b):
    """the wave between two frames at C points for each cycle of the folds: (cycles x C, times of the cycles in frames)"""
    t = np.arange(a, b+1e-9); g = f[a:b+1]; ph = np.r_[0, np.cumsum((g[1:]+g[:-1])/2/FR)]; n = int(ph[-1]); u = np.interp(np.arange(n*C)/C, ph, t); return map_coordinates(x4, [u*HOP*2], order=3, prefilter=False, mode="nearest").reshape(n, C), u[::C]
def read(x4, f, a, b):
    Z, at = cut(x4, f, a, b); n = len(Z)
    if n < W+4: return None
    hop = 2; i = np.arange(0, n-W+1, hop); w = np.hanning(W*C+1)[:-1]; S = rfft(np.stack([Z[k:k+W].ravel() for k in i])*w, axis=1)[:, :HMAX*W+W]*2/(W*C); return Z, at, i, S
def steadied(f, a, b, x4):
    """the pitch once more, from the phase of the first three partials: a slope of the phase is a cycle that was cut too long"""
    r = read(x4, f, a, b)
    if r is None: return None
    Z, at, i, S = r; h = np.array([1, 2, 3]); X = S[:, h*W]; d = X[1:]*np.conj(X[:-1]); e = (np.angle(d)/(2*np.pi*h*2)*np.abs(d)).sum(1)/(np.abs(d).sum(1)+1e-20); mid = at[np.minimum(i[:-1]+W//2+1, len(at)-1)]; g = f.copy(); k = np.arange(a, b+1); g[a:b+1] = f[a:b+1]*(1+np.clip(np.interp(k, mid, np.convolve(np.pad(e, 2, "edge"), np.ones(5)/5, "valid")), -.03, .03)); return g
def notes_of(p):
    """everything about the sung notes of one recording, as named arrays, or None"""
    T = Take(p)
    if len(T.N) < 1 or not T.v.any(): return None
    x4 = spline_filter1d(resample_poly(T.x, 2, 1), order=3); hi = level(T.x, 1000, 4500)[:T.n]; mid = float(np.median([np.median(T.E[a:b]) for a, b, *_ in T.N])); R = {}; k = 0; V = None
    for a, b, m, va, vb in T.N:
        if b-a < .18*FR or b+30 > T.n or a < 30: continue
        f = np.where(T.f > 0, T.f, np.nan).copy(); s = f[a:b]
        if np.isnan(s).any(): ok = np.isfinite(s); s = np.interp(np.arange(b-a), np.flatnonzero(ok), s[ok]); 
        f[a:b] = s; f = np.nan_to_num(f, nan=float(np.median(s)))
        # the vowel in the note: near its own loudness, over all and at 1 to 4.5 kHz, so M, N and L stay out
        e, h = T.E[a:b], hi[a:b]; good = (e > np.percentile(e, 85)-6) & (h > np.percentile(h, 75)-8); z = max(runs(good), key=lambda r: r[1]-r[0], default=(0, 0)); a1, b1 = a+z[0]+4, a+z[1]-4
        if b1-a1 < .12*FR: continue
        b1 = min(b1, a1+int(1.5*FR)); g = steadied(f, a1, b1-1, x4); g = g if g is None else steadied(g, a1, b1-1, x4)
        if g is None: continue
        r = read(x4, g, a1, b1-1)
        if r is None: continue
        Z, at, i, S = r; Q = np.abs(S)**2; c = at[np.minimum(i+W//2, len(at)-1)]; f0 = np.interp(c, np.arange(T.n), g); H = np.arange(1, HMAX); P = (Q[:, H*W-1]+Q[:, H*W]+Q[:, H*W+1])/1.5; N = (Q[:, H*W+3]+Q[:, H*W+4]+Q[:, H*W+5])/3*W/1.5; half = (Q[:, H*W-4]).copy()
        one = P[:, :12].sum(1)/(P[:, :12].sum(1)+N[:, :12].sum(1)+1e-20); keep = one > .8          # two voices at once, or none
        if keep.sum() < 4: continue
        # does the noise pulse with the folds? What one cycle has that the mean of its neighbours has not, by region, over the cycle
        D = Z[1:-1]-(Z[:-2]+Z[2:])/2; F = rfft(D, axis=1); fm = float(np.median(f0)); pul = []
        for lo, hi_ in ((1500, 4000), (4000, 8000)):
            G = np.zeros_like(F); K = np.arange(F.shape[1])*fm; w_ = (K >= lo) & (K < hi_); G[:, w_] = F[:, w_]; an = np.abs(np.fft.ifft(np.concatenate([2*G, np.zeros((len(G), C-G.shape[1]), complex)], axis=1), axis=1))**2; e_ = an.mean(0); pul.append(float(2*np.abs((e_*np.exp(-2j*np.pi*np.arange(C)/C)).sum())/(e_.sum()+1e-20)))
        q = np.sqrt((Z**2).mean(1)); per = np.diff(at)/FR; jit = float(np.median(np.abs(per[1:-1]-(per[:-2]+per[1:-1]+per[2:])/3))/per.mean()*100) if len(per) > 6 else np.nan
        R[f"f{k}"] = f0[keep].astype(np.float32); R[f"P{k}"] = db(P[keep]).astype(np.float16); R[f"N{k}"] = db(N[keep]).astype(np.float16)
        cs = np.where(T.f[a:b] > 0, 1200*np.log2(np.maximum(T.f[a:b], 1)/440), np.nan); pre = T.c[max(0, a-40):a]
        R[f"c{k}"] = cs.astype(np.float32); R[f"e{k}"] = T.E[a:b].astype(np.float32); R[f"h{k}"] = hi[a:b].astype(np.float32)
        R[f"i{k}"] = np.array([a/FR, b/FR, (a1-a)/FR, (b1-a)/FR, m, float(np.median(T.E[a:b])-mid), pul[0], pul[1], jit, float(np.median(np.abs(20*np.log10(q[1:]/q[:-1])))), float(a-va)/FR, float(vb-b)/FR, float(keep.mean())]); k += 1
    if not k: return None
    R["n"] = np.array(k); R["voiced"] = np.array(np.log2(T.f[T.v])).astype(np.float32); return R
def job(p):
    try: R = notes_of(p)
    except Exception as e: return str(e)
    if not R: return None
    np.savez(NOTES/f"{key(p)}.npz", **R); return int(R["n"])
if __name__ == "__main__":
    pat = sys.argv[1] if len(sys.argv) > 1 else "."; NOTES.mkdir(parents=True, exist_ok=True); F = [f for f in everybody() if re.search(pat, f[0])]
    with cf.ProcessPoolExecutor(10) as ex: R = list(ex.map(job, [str(f[2]) for f in F], chunksize=2))
    bad = [(f[0], r) for f, r in zip(F, R) if isinstance(r, str)]; print(len(F), "recordings,", sum(r for r in R if isinstance(r, int)), "notes;", len(bad), "could not be read", {b for b in bad})
