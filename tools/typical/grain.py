"""python3 -I -B grain.py read <set> <part> <parts> | show    jagged.py on real singers: the same two numbers in the same five regions, but pooled by singer, by note, with and without vibrato, after 60, 200 and 500 ms, for all harmonics as in jagged.py and for those alone that stand 10 dB over what lies between them (recordings have noise, and noise never stands still)."""
import sys, os, glob, re, json, pickle, io, zipfile, subprocess; ARG = sys.argv[1:]; G = os.path.dirname(os.path.abspath(__file__)); R_ = os.environ.get("REFS") or os.path.join(G, "../../refs"); sys.path[:0] = [G+"/lib", G]; os.environ["KIND"] = "warm"; sys.argv = ["", "/tmp", ""]; import numpy as np, phases as P, alike as A, beside as B; import concurrent.futures as cf
SR = B.SR; REG = [(300, 1200), (1200, 2500), (2500, 4500), (4500, 6500), (6500, 9000)]; LAG = (.06, .2, .5); RANGE = {"woman": (130, 720), "man": (50, 420)}; M, L = P.M, P.L
def load(f):
    if ".zip/" not in f: return B.load(f)
    a, b = f.split(".zip/"); return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], input=zipfile.ZipFile(a+".zip").read(b), capture_output=True).stdout, np.float32).astype(float)
def between(x, ph):
    """as apart(), but what lies half way between the partials"""
    n = int(ph[-1]*M); u = np.interp(np.arange(n)/M, ph, np.arange(len(x))); m = len(x)//2*2; y = np.fft.irfft(np.r_[np.fft.rfft(x[:m]), np.zeros(m*3//2)], m*4)*4; y = np.interp(u*4, np.arange(m*4), y); J = (n-M*L)//(M//2); w = np.hanning(M*L+1)[:-1]; f = np.array([y[j*M//2:j*M//2+M*L]*w for j in range(J)]); C = abs(np.fft.fft(f, axis=1)[:, 2::L][:, :80]/w.sum())**2; return np.c_[C[:, :1], (C[:, 1:]+C[:, :-1])/2]
def one(job):
    who, sex, kind, f = job
    try:
        x = load(f)[:SR*12]
        if len(x) < SR: return None
        A.RANGE["warm"] = RANGE[sex]; ph, voiced, _ = P.track(x); at, C, on, f0 = P.apart(x, ph, voiced); no = between(x, ph)[:len(C)]
    except Exception as e: return str(e)
    a = 20*np.log10(abs(C)+1e-7); K = 80; k = np.arange(K); fk = f0[:, None]*k; lev = 10*np.log10((abs(C)**2).sum(1)+1e-12); v = on > .9
    if v.sum() < 50: return None
    ok = v & (lev > np.percentile(lev[v], 30)); t = ph.searchsorted(at)/SR; snr = a-10*np.log10(no+1e-14); j = np.full_like(a, np.nan); j[:, 2:K-1] = a[:, 2:K-1]-(a[:, 1:K-2]+a[:, 3:K])/2; j[(fk > 9000) | (k < 2)] = np.nan; j[:, :-1][fk[:, 1:] > 9000] = np.nan
    clear = np.zeros_like(j, bool); clear[:, 2:K-1] = np.minimum(np.minimum(snr[:, 1:K-2], snr[:, 3:K]), snr[:, 2:K-1]) > 10
    c = 1200*np.log2(np.maximum(f0, 1)); g = np.arange(t[0], t[-1], .01); cg = np.interp(g, t, c); s = lambda z, n: np.convolve(np.pad(z, n//2, "edge"), np.hanning(n+2)[1:-1]/np.hanning(n+2).sum(), "valid")[:len(z)]; d = cg-s(cg, 31); sway = np.interp(t, g, np.sqrt(s(d**2, 51))*2**.5)          # how far the pitch swings, cents to one side
    bad = np.r_[0, np.cumsum(~(v))]; pick = np.zeros(len(t), bool); pick[np.unique(np.searchsorted(t, np.arange(t[0], t[-1], .012)).clip(0, len(t)-1))] = True; out = []
    for i in np.flatnonzero(ok & pick):
        ls = [min(np.searchsorted(t, t[i]+q), len(t)-1) for q in LAG]; go = [ok[l] and abs(c[l]-c[i]) < 50 and t[l]-t[i] > .8*q and (n == 0 or bad[l]-bad[i] == 0) for n, (l, q) in enumerate(zip(ls, LAG))]
        for r, (lo, hi) in enumerate(REG):
            m = np.flatnonzero((fk[i] >= lo) & (fk[i] < hi) & np.isfinite(j[i]))
            if len(m): out.append(np.c_[np.full(len(m), r), np.full(len(m), f0[i]), np.full(len(m), sway[i]), j[i, m], clear[i, m], *[np.c_[j[l, m], clear[l, m]] if q else np.full((len(m), 2), np.nan) for l, q in zip(ls, go)], np.full(len(m), abs(c[ls[0]]-c[i]))])
    q = np.flatnonzero(ok & pick)[::3]; far = np.c_[t[q], f0[q], sway[q], j[q, :60], np.where(clear[q, :60], 1, 0)].astype(np.float16)
    return dict(near=np.concatenate(out).astype(np.float32), far=far) if out else None
def sets(n):
    Z = R_+"/vocalset/VocalSet11.zip"; T = R_+"/typical-singing"; out = []
    if n.startswith("vocalset"):
        for p in zipfile.ZipFile(Z).namelist():
            m = re.match(r"FULL/(female|male)(\d+)/(long_tones|scales|excerpts)/(forte|pp|straight|vibrato)/[^/]+\.wav$", p)
            if m and {"long_tones": "long", "scales": "scales", "excerpts": "songs"}[m[3]] == n.split("-")[1]: out.append((n[:8]+m[1]+m[2], "woman" if m[1] == "female" else "man", n, Z+"/"+p))
    elif n == "actors": out = [("actor"+p[-7:-5], "man" if int(p[-7:-5]) % 2 else "woman", n, p) for p in sorted(glob.glob(T+"/ravdess-song/*.flac")) if os.path.basename(p)[6:8] in ("01", "02", "03", "05") and os.path.basename(p)[15:17] == "01"]
    elif n == "covox": out = [("covox"+os.path.basename(p)[:3], "woman", n+"-"+k, p) for k in ("pop", "lul", "cl") for p in sorted(glob.glob(f"{R_}/covox/*_{k}_L.wav"))]
    elif n == "ours": out = [(d, "man" if "man" in d else "woman", d, p) for d in ("g-now-warm", "g-nochest-warm", "g-now-man", "g-nochest-man") for p in sorted(glob.glob(f"{G}/../{d}/*.wav"))]
    return out
if __name__ == "__main__" and ARG[0] == "read":
    n, a, b = ARG[1], int(ARG[2]), int(ARG[3]); J = sets(n)[a::b]
    with cf.ProcessPoolExecutor(8) as ex: X = list(ex.map(one, J))
    pickle.dump([(*j[:3], x) for j, x in zip(J, X) if isinstance(x, dict)], open(f"{G}/part/{n}-{a}.pkl", "wb")); print(n, len(J), "recordings", sum(isinstance(x, dict) for x in X), "read", {x for x in X if isinstance(x, str)})
BINS = {"woman": [(180, 260), (260, 370), (370, 520)], "man": [(100, 160), (160, 240), (240, 340)]}
def two(Z, r, lag=0, clear=False, move=None):
    """dB off the neighbours, how much stays"""
    z = Z[Z[:, 0] == r]; z = z[z[:, 4] > 0] if clear else z; u = z[:, 3]; w = z[:, 5+2*lag]; k = np.isfinite(w) & ((z[:, 6+2*lag] > 0) if clear else True)
    if move: k &= (z[:, 11] >= move[0]) & (z[:, 11] < move[1])
    return [np.sqrt(np.median(u**2)/.455) if len(u) > 150 else np.nan, np.corrcoef(u[k], w[k])[0, 1] if k.sum() > 200 else np.nan]
def people():
    D = {}
    for p in sorted(glob.glob(G+"/part/*.pkl")):
        for who, sex, kind, x in pickle.load(open(p, "rb")): D.setdefault((kind, sex), {}).setdefault(who, []).append(x["near"])
    return {k: {w: np.concatenate(v) for w, v in d.items()} for k, d in D.items()}
def pool(V, mine):
    """one vote each; fewer than five people: nothing. Ours are computed: all clips one voice"""
    a = np.array(V, float); a = a[np.isfinite(a)]; return [round(float(a[0]), 2)]+[None, None, 1] if mine and len(a) else None if len(a) < 5 else [round(float(q), 2) for q in np.percentile(a, [50, 25, 75])]+[len(a)]
CUT = {"all": lambda z: np.ones(len(z), bool), "straight": lambda z: z[:, 2] < 12, "vibrato": lambda z: z[:, 2] > 30}
if __name__ == "__main__" and ARG[0] == "show":
    out = {}
    for (kind, sex), d in people().items():
        mine = kind.startswith("g-"); d = {kind: np.concatenate(list(d.values()))} if mine else d
        for bn, (lo, hi) in [("all notes", (0, 9e9))]+[(f"{a}-{b} Hz", (a, b)) for a, b in BINS[sex]]:
            for cn, cf_ in CUT.items():
                for clear in (False, True):
                    S = [z[(z[:, 1] >= lo) & (z[:, 1] < hi) & cf_(z)] for z in d.values()]; row = {}
                    for nm, q in [("off", dict()), ("stays 60 ms", dict()), ("stays 200 ms", dict(lag=1)), ("stays 500 ms", dict(lag=2)), ("stays, pitch within 10 cents", dict(move=(0, 10))), ("stays, pitch 25 to 50 cents away", dict(move=(25, 50)))]:
                        row[nm] = [pool([two(z, r, clear=clear, **q)[nm != "off"] for z in S], mine) for r in range(5)]
                    if any(x for v in row.values() for x in v): out[f"{kind}, {sex}, {bn}, {cn}, {'10 dB over the noise' if clear else 'every harmonic'}"] = row
    json.dump(dict(regions_kHz=[[a/1000, b/1000] for a, b in REG], tables=out), open(G+"/grain.json", "w")); f = lambda x: "    -" if x is None else f"{x[0]:5.2f}"
    for k, r in out.items():
        if "all notes, all" in k or len(ARG) > 1 and re.search(ARG[1], k): print(f"{k:75s}", " | ".join(n[:12]+" "+" ".join(map(f, v)) for n, v in r.items()), max((x[3] for v in r.values() for x in v if x), default=0))
