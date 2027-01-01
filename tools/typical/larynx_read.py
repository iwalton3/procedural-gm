"""python3 -I tools/typical/larynx_read.py [ours]   the vowels, hisses and pauses of one singer with a neutral, a high and a low larynx (docs/research/larynx-height.md), or of ours from larynx_ours.mjs: partials and what lies between them. Prints only how many it read; everything goes to refs/lem-singing/work/ and stays there."""
import os; os.environ["OMP_NUM_THREADS"] = os.environ["OPENBLAS_NUM_THREADS"] = "1"
import sys, io, json, pathlib, concurrent.futures as cf, numpy as np, soundfile as sf
ROOT = pathlib.Path(__file__).resolve().parents[2]; HOME = ROOT/"refs/lem-singing"; WORK = HOME/"work"; SR = 44100
db = lambda e: 10*np.log10(np.maximum(e, 1e-16)); POSTURE = {1: "neutral", 2: "high", 3: "low"}; NAMES = {n: i for i, n in enumerate("C C# D D# E F F# G G# A A# B".split())}
midi = lambda s: NAMES[s[:-1]]+12*(int(s[-1])+1); hz = lambda m: 440*2**((m-69)/12)
VOWELS = {**{p: p for p in "iy ih eh ae aa ao ah uh uw er ax a i u e o".split()}, "ja/a": "a", "ja/i": "i", "ja/u": "u", "ja/e": "e"}; HISS = {"s", "sh", "t", "k", "hh", "h", "ch", "f", "th", "p", "exh"}
EDGES = [0, 500, 1000, 2000, 3000, 4500, 7000, 10000]; C, W, TAPS, FINE = 256, 8, 16, 64; HANN = .5-.5*np.cos(2*np.pi*np.arange(C*W)/(C*W)); MOST = 90
d = np.arange(TAPS)-TAPS/2+1-np.arange(FINE+1)[:, None]/FINE; SINC = np.sinc(d)*(.5+.5*np.cos(np.pi*d/(TAPS/2)))
def at(x, t):
    """the wave between its samples"""
    k = np.floor(t).astype(int); u = (t-k)*FINE; f = u.astype(int); g = (u-f)[:, None]; z = x[np.clip(k[:, None]+np.arange(TAPS)-TAPS//2+1, 0, len(x)-1)]; return (z*(SINC[f]*(1-g)+SINC[f+1]*g)).sum(1)
def pitch(x, near, a, b, hop=220):
    """pitch every 5 ms between samples a and b, within 4.5 semitones of the note; how periodic it is"""
    lo, hi = near*2**(-4.5/12), near*2**(4.5/12); n = int(3*SR/near)//2*2; T = np.arange(a, b, hop); F, Q = [], []
    for c in T:
        l = int(SR/lo)+2; i0 = int(c-n//2-l//2)
        if i0 < 0 or i0+n+l+1 > len(x): F.append(np.nan); Q.append(0); continue
        s = x[i0:i0+n]; z = x[i0:i0+n+l+1]; r = np.correlate(z, s, "valid"); e = np.convolve(z*z, np.ones(n), "valid"); r = r/np.sqrt((s@s)*e+1e-18); k0 = int(SR/hi); k = k0+int(np.argmax(r[k0:l])); y = r[k-1:k+2] if k+1 < len(r) else r[k-1:k+1]
        F.append(SR/(k+(.5*(y[0]-y[2])/(y[0]-2*y[1]+y[2]-1e-12) if len(y) == 3 else 0))); Q.append(r[k])
    return T, np.array(F), np.array(Q)
def partials(x, near, a, b):
    """the partials of a held note between samples a and b, read at 256 points for each cycle, eight cycles at a time, as in experiments/singing/faults.mjs; None where it is not steady"""
    T, F, Q = pitch(x, near, a, b)
    if len(T) < 8 or np.isnan(F).any() or np.median(Q) < .8: return None
    m = np.median(F); G = np.where(np.abs(np.log2(F/m)) < .12, F, m); s = np.convolve(np.pad(G, 2, "edge"), np.ones(5)/5, "valid"); turns = np.r_[0, np.cumsum((s[1:]+s[:-1])/2*np.diff(T)/SR)]; n = int(turns[-1])
    if n < W+2: return None
    y = at(x, np.interp(np.arange(n*C)/C, turns, T)); E = np.lib.stride_tricks.sliding_window_view(y, C*W)[::C*4]*HANN; P = np.abs(np.fft.rfft(E, axis=1))**2/(C*W)**2*4/1.5*2; H = min(MOST, int(10500/m)); h = np.arange(1, H+1)*W
    L = P[:, h-1]+P[:, h]+P[:, h+1]; N = (P[:, h+3]+P[:, h+4]+P[:, h+5]+P[:, h-3]+P[:, h-4]+P[:, h-5])/6*W; p = np.full(MOST, np.nan); q = p.copy(); p[:H] = db(L.mean(0)); q[:H] = db(N.mean(0)); wob = np.full(12, np.nan); k = min(12, H); wob[:k] = db(L[:, :k]).std(0)
    return dict(f0=float(np.exp(np.log(s).mean())), move=float(1200*np.log2(s.max()/s.min())), q=float(np.median(Q)), H=p, N=q, wob=wob)
def spectrum(x, n=1024): E = np.lib.stride_tricks.sliding_window_view(np.pad(x, (0, max(0, n-len(x)))), n)[::n//4]*np.hanning(n); return (np.abs(np.fft.rfft(E, axis=1))**2).mean(0)/(np.hanning(n)**2).sum()
def bands(x): S = spectrum(x, 2048); f = np.arange(len(S))*SR/2048; return [float(db(S[(f >= a) & (f < b)].sum())) for a, b in zip(EDGES, EDGES[1:])]
def take(x, phones, durs, near, meta):
    """every held vowel, every hiss and the first pause"""
    V, K = [], []; t = 0
    for j, (p, d) in enumerate(zip(phones, durs)):
        a, b = t, t+d; t = b; v = VOWELS.get(p); near_ = phones[j-1] if j else "SP", phones[j+1] if j+1 < len(phones) else "SP"
        if v and d > .22:
            r = partials(x, near, int((a+.3*d)*SR), int((a+.78*d)*SR))
            if r: V.append(dict(meta, j=j, v=v, before=near_[0], after=near_[1], d=round(d, 3), bands=bands(x[int((a+.3*d)*SR):int((a+.78*d)*SR)]), **r))
        elif p in HISS and d > .03 or p == "SP" and d > .08: K.append(dict(meta, j=j, p=p, before=near_[0], after=near_[1], d=round(d, 3), S=spectrum(x[int((a+.15*d)*SR):int((a+.85*d)*SR)], 512)))
    return V, K
def job(i):
    import pyarrow.parquet as pq
    V, K = [], []
    for r in pq.ParquetFile(HOME/"train.parquet").read_row_group(i).to_pylist():
        x, sr = sf.read(io.BytesIO(r["audio"]["bytes"])); assert sr == SR; note = next(n for n in r["note_seq"].split() if n != "rest"); m = midi(note); F = r["pitch_folder"]; meta = dict(who=POSTURE[r["spk_id"]], reg="M2" if "H" in F.split("_")[0] else "M1", key=m, take=r["recording_key"]); a, b = take(x, r["ph_seq"].split(), [float(z) for z in r["ph_dur"].split()], hz(m), meta); V += a; K += b
    return V, K
def ours(p):
    x, sr = sf.read(p); J = json.loads(p.with_suffix(".json").read_text()); V = []
    for q in J["vowels"]:
        a, b = q["t0"], q["t1"]; d = b-a; r = partials(x, hz(q["key"]), int((a+.3*d)*SR), int((a+.78*d)*SR))
        if r: V.append(dict(who=J["who"], reg="M1", key=q["key"], take=J["take"], j=q["j"], v=q["v"], before="-", after="-", d=d, bands=bands(x[int((a+.3*d)*SR):int((a+.78*d)*SR)]), F=q["F"], **r))
    return V, []
if __name__ == "__main__":
    import pickle
    mine = "ours" in sys.argv; todo = sorted((WORK/"ours").glob("*.wav")) if mine else range(91)
    with cf.ProcessPoolExecutor(10) as ex: R = list(ex.map(ours if mine else job, todo))
    V = [v for a, _ in R for v in a]; K = [k for _, b in R for k in b]; pickle.dump((V, K), open(WORK/("ours.pkl" if mine else "read.pkl"), "wb")); print(len(V), "vowels,", len(K), "hisses and pauses")
