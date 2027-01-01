"""python3 -I experiments/consonants/swap.py <new folder> <way> <folder> [<donor folder>]   which piece of the end of a word carries its last stop: clips of lastd.json, lastp.json and noses.json (M P) with a piece from the same word of a donor of the same kind and number, as loud against its vowel as there. For fallsover.py.
way: letters for what comes from the donor: W the last 70 ms before the mouth shuts, H the closed mouth, B all from the release on, or of that only F its first 25 ms, R the rest, L what lies under 900 Hz, U what lies over it, C the colour and the course in 12 regions, the noise staying its own; 0: nothing, only cut and joined. v600: no donor; the vowel made 600 ms long (or short) from its own middle, silence after the shutting; v600r: with its release"""
import sys, os, glob, shutil, numpy as np, soundfile as sf, concurrent.futures as cf; from scipy.signal import butter, sosfiltfilt, resample_poly; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import shutting as S
SR, PAD = 24000, .2; LOW = butter(4, 900, "low", fs=SR, output="sos"); EDGES = [90, 300, 600, 1000, 1500, 2000, 2600, 3400, 4500, 6000, 8500, 11500]; rms = lambda x: np.sqrt((x**2).mean()+1e-12); low = lambda x: sosfiltfilt(LOW, np.pad(x, 2400))[2400:-2400]
def last(f):
    """the clip, seconds of the shutting, what shutting.py measured"""
    r = S.one(f)
    if not r or r["last"] == "-" or "shut" not in r: return None
    x, sr = sf.read(f); x = x if x.ndim == 1 else x[:, 0]; return x if sr == SR else resample_poly(x, 80, 147), r["shut"]-PAD, r
def donor(b, D):
    n, v, s = b.split("-"); return next((f for w in (v, v+"slow", v.replace("slow", "")) for f in [f"{D}/{n}-{w}-{s}.wav"] if os.path.exists(f)), None)
at = lambda x, t: int(max(0, min(len(x), round(t*SR)))); fit = lambda x, n: x[:n] if len(x) >= n else np.r_[x, np.zeros(n-len(x))]
def vowel(x, s, long): z = x[at(x, s-.75*long):max(at(x, s-.05), at(x, s-.75*long)+800)]; return max(rms(z[i:i+720]) for i in range(0, max(1, len(z)-720), 240))
def join(P, k=96):
    y, w = P[0].copy(), np.linspace(0, 1, k)
    for q in P[1:]: y = np.r_[y, q] if len(q) < k or len(y) < k else np.r_[y[:-k], y[-k:]*np.sqrt(1-w)+q[:k]*np.sqrt(w), q[k:]]
    return y
def parts(x, s, r, X): go = s+(r["at"]/1000-.004 if "at" in r else .05); return [x[:at(x, s-X)+48], x[at(x, s-X)-48:at(x, s+.006)+48], x[at(x, s+.006)-48:at(x, go)+48], np.r_[x[at(x, go)-48:at(x, go+.32)], np.zeros(1200)]]
def coloured(a, z):
    y, w = np.zeros(len(a)), np.hanning(289); w /= w.sum()
    for e, f in zip([20]+EDGES[:-1], EDGES): o = butter(3, (e, f), "bandpass", fs=SR, output="sos"); p, q = (sosfiltfilt(o, np.pad(u, 2400))[2400:-2400] for u in (a, z)); y += p*np.minimum(np.sqrt((np.convolve(q**2, w, "same")+1e-13)/(np.convolve(p**2, w, "same")+1e-13)), 30)
    return y
def longer(x, a, b, n):
    """x[a:b] as n samples: windows of 30 ms, laid where they fit best within 8 ms"""
    w, h, r = 720, 360, 192; win = np.hanning(w+1)[:w]; m = max(1, int(np.ceil(n/h))); y, c, was = np.zeros(m*h+2*w), np.zeros(m*h+2*w), None
    for i in range(m+1):
        p = min(max(a+int((b-a)*min(1, i*h/max(n, 1))), w), len(x)-2*w-r)
        if was is not None: q = x[was+h:was+h+w]; p += max(range(-r, r+1, 4), key=lambda k: float(np.dot(x[p+k:p+k+w], q)/(np.linalg.norm(x[p+k:p+k+w])+1e-9)))
        y[i*h:i*h+w] += x[p:p+w]*win; c[i*h:i*h+w] += win; was = p
    return y[h:h+n]/np.maximum(c[h:h+n], .1)
def stretched(x, s, r, way):
    T, long = int(way[1:].rstrip("r"))/1000, r["secs"]/1000; i, j = int((s-long+min(.04, .3*long))*SR), int((s-min(.07, .45*long))*SR); n = max(int(T*SR)-(int(long*SR)-(j-i)), 960); m = longer(x, i, j, n); A, B = x[:i], x[j:]; y = join([A, m, B], 120)
    if way.endswith("r"): return np.r_[y, np.zeros(4800)]
    e = len(A)+len(m)-240+int((s+.012)*SR)-j; y = y[:e].copy(); y[-144:] *= np.linspace(1, 0, 144); return np.r_[y, np.zeros(8400)]
def swapped(x, s, r, z, t, q, way):
    X = min(.07, .45*r["secs"]/1000, .6*q["secs"]/1000); P, Z = parts(x, s, r, X), parts(z, t, q, X); v = vowel(x, s, r["secs"]/1000)/vowel(z, t, q["secs"]/1000); i, j, p = at(x, s-X), at(z, t-X), int(.03*SR); n = max(len(P[3]), len(Z[3])); o, d = fit(P[3], n), fit(Z[3], n)*v; w = np.clip((np.arange(n)-.029*SR)/72+.5, 0, 1)
    if "W" in way: P[1] = Z[1]*rms(x[i-p:i])/rms(z[j-p:j])
    if "H" in way: P[2] = Z[2]*v
    for k, y in (("B", lambda: d), ("F", lambda: d*(1-w)+o*w), ("R", lambda: o*(1-w)+d*w), ("L", lambda: low(d)+o-low(o)), ("U", lambda: low(o)+d-low(d)), ("C", lambda: coloured(o, d))):
        if k in way: P[3] = y()
    return join(P)
def one(a):
    f, D, out, way = a; b = os.path.basename(f)[:-4]; A = last(f)
    if not A: return 0
    if way[0] == "v": y = stretched(*A, way)
    else:
        g = donor(b, D); B = g and last(g)
        if not B: return 0
        y = swapped(*A, *B, way)
    sf.write(f"{out}/{b}.wav", y, SR)
    for e in (".txt", ".json"): shutil.copy(f[:-4]+e, f"{out}/{b}{e}")
    return 1
if __name__ == "__main__":
    out, way, base, *don = sys.argv[1:]; os.makedirs(out); F = glob.glob(base+"/*.wav")
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 4))) as X: print(way, sum(X.map(one, [(f, (don or [""])[0], out, way) for f in F], chunksize=12)), "of", len(F))
