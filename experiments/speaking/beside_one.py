"""TTS=<scratch folder> python3 -I experiments/speaking/beside_one.py <folder of reading.py> <clips of the made-up people: warm=.. man=.. high=..> [paths: pwarm=.. pman=..] <name>=<folder> ...   our voice laid on ONE reading at a time, sound by sound, with other people who read the same text as the measure of what is usual. For every folder, middle over the readings:
move   how far the shape of the sound follows that of the reading from moment to moment (correlation of 24 bands over the voiced frames, their mean taken off), and how far it moves (spread, ours by theirs)
fast   movement of the bands at 2-4, 4-8, 8-16 and 16-32 a second, dB against the reading
noise  harmonics over noise at .5-1.5, 1.5-3 and 3-5 kHz in the vowels, dB against the reading
turn   how unlike one turn of the folds is to the next: strength (dB) and length (%), against the reading
last: per kind of sound, how far the shape lies apart, dB, middle of the bands"""
import sys, os, json, glob, subprocess; HERE = os.path.dirname(os.path.abspath(__file__)); import numpy as np; import concurrent.futures as cf
SR = 24000; HOP = 120; N = 600; RD = sys.argv[1]; A = dict(a.split("=", 1) for a in sys.argv[2:] if "=" in a); C = {k: A.pop(k) for k in ("warm", "man", "high") if k in A}; PT = {k[1:]: A.pop(k) for k in ("pwarm", "pman") if k in A}
VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split()); CLASS = dict(vowel=VOW, nasal={"M", "N", "NG"}, glide={"L", "R", "W", "Y"}, voiced={"B", "D", "G", "V", "DH", "Z", "JH", "ZH"}, stop={"P", "T", "K", "CH"}, hiss={"S", "SH", "F", "TH", "HH"})
def load(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(float)
F = np.fft.rfftfreq(1024, 1/SR); ED = np.array([150*(8500/150)**(i/25) for i in range(26)]); MEL = np.array([np.clip(np.minimum((F-a)/(b-a), (c-F)/(c-b)), 0, None) for a, b, c in zip(ED, ED[1:], ED[2:])])
def bands(x):
    x = np.pad(x, N); n = (len(x)-2*N)//HOP; W = np.hanning(N); X = np.stack([x[N+i*HOP-N//2:N+i*HOP+N//2] for i in range(n)])*W; return 10*np.log10(np.abs(np.fft.rfft(X, 1024))**2@MEL.T+1e-8)
def warp(E, t0, t1, n):
    """frames of E, whose sounds lie at t1, brought to the times t0"""
    g = np.interp(np.arange(n)*HOP/SR, t0, t1)*SR/HOP; g = np.clip(g, 0, len(E)-1.001); k = g.astype(int); u = (g-k)[:, None]; return E[k]*(1-u)+E[k+1]*u
def border(P): return np.array([v for a, b in P for v in (a, b-.0005)])
def hnr(x, f, vowels):
    """harmonics over noise in three regions, and how unlike neighbouring turns are"""
    out, sh, ji = [], [], []
    for a, b in vowels:
        for t in np.arange(a+.02, b-.02, .015):
            i = int(t*SR); g = np.interp(t, np.arange(len(f))*.005, f)
            if g < 60: continue
            L = int(round(3.2*SR/g)); s = x[max(0, i-L//2):i-L//2+L]
            if len(s) < L or (s**2).mean() < 1e-7: continue
            W = np.hanning(L); P = np.abs(np.fft.rfft(s*W, 8192))**2; fr = np.arange(len(P))*SR/8192; best = max(np.linspace(.97, 1.03, 13), key=lambda q: sum(P[int(round(h*g*q*8192/SR))] for h in range(1, 7))); g *= best; h = np.arange(1, int(5000/g)); on = np.array([P[int((k-.12)*g*8192/SR):int((k+.12)*g*8192/SR)+1].mean() for k in h]); off = np.array([P[int((k+.42)*g*8192/SR):int((k+.58)*g*8192/SR)+1].mean() for k in h]); r = []
            for lo, hi in ((500, 1500), (1500, 3000), (3000, 5000)): m = (h*g >= lo) & (h*g < hi); r.append(10*np.log10(on[m].sum()/(off[m].sum()+1e-12)) if m.any() else np.nan)
            out.append(r); p = SR/g; q = [np.sqrt((x[int(i+k*p):int(i+(k+1)*p)]**2).mean()) for k in range(-2, 3) if i+(k+1)*p < len(x) and i+k*p > 0]
            if len(q) == 5 and min(q) > 0: sh.append(np.abs(np.diff(20*np.log10(q), 2)).mean())
    return np.nanmedian(np.array(out), 0) if out else np.full(3, np.nan), np.median(sh) if sh else np.nan
def modul(E, ok):
    """strength of movement by speed, over all bands, dB"""
    D = E-E.mean(1, keepdims=True); D = np.where(ok[:, None], D, np.nan); D = D-np.nanmean(D, 0); D = np.nan_to_num(D); P = (np.abs(np.fft.rfft(D*np.hanning(len(D))[:, None], 4096, axis=0))**2).sum(1); f = np.arange(len(P))*SR/HOP/4096; return np.array([10*np.log10(P[(f >= a) & (f < b)].mean()/ok.sum()+1e-9) for a, b in ((2, 4), (4, 8), (8, 16), (16, 32))])
def one(r):
    R = json.load(open(r)); b = os.path.basename(r)[:-5]; k, clip = b.split("-", 1); v, t = clip.split("-")[:2]; x = load(f"{C[k]}/{clip}.wav"); E = bands(x); n = len(E); T0 = border([(a, z) for _, a, z in R["phones"]]); f0 = 440*2**((np.array(R["key5"])-69)/12); vo = np.array(R["voiced"]) > 0; own = np.zeros(n, bool); lab = np.array([""]*n, dtype=object)
    for p, a, z in R["phones"]: lab[int(a*200):int(z*200)] = p
    ok = np.array([lab[i] != "" and lab[i] not in CLASS["stop"] | CLASS["hiss"] and vo[min(len(vo)-1, i)] for i in range(n)]); vw = [(a, z) for p, a, z in R["phones"] if p in VOW and z-a > .06]; H0, S0 = hnr(x, f0, vw); M0 = modul(E, ok); res = {}; mid = lambda D: D-D.mean(1, keepdims=True); Z = mid(E); Zc = Z-Z[ok].mean(0)
    def judge(E1, y, fy, vy, same):
        Y = mid(E1); m = min(len(Y), n); o = ok[:m]; Yc = Y[:m]-Y[:m][o].mean(0); c = np.nanmean([np.corrcoef(Yc[o, q], Zc[:m][o, q])[0, 1] for q in range(24)]); g = np.mean(np.std(Yc[o], 0))/np.mean(np.std(Zc[:m][o], 0)); h, s = hnr(y, fy, vy); per = {}
        for q, S_ in CLASS.items():
            w = np.array([lab[i] in S_ for i in range(m)]); per[q] = float(np.sqrt(((Yc[w]-Zc[:m][w])**2).mean())) if w.sum() > 5 else np.nan
        return dict(r=float(c), g=float(g), mod=(modul(E1[:m], o)-modul(E[:m], o)).tolist(), hnr=(h-H0).tolist(), shim=float(s-S0), per=per)
    for name, d in A.items():
        q = f"{d}/{b}.wav"
        if os.path.exists(q): y = load(q); res[name] = judge(bands(y), y, f0, vw, True)
    if k in PT:
        L = []
        for w in range(8):
            if f"v{w}" == v: continue
            p = f"{PT[k]}/v{w}-{t}-60.json"
            if not os.path.exists(p): continue
            J = json.load(open(p)); q = [(a, z) for i, s, a, z in J["path"] if i >= 0]; s_ = [s for i, s, a, z in J["path"] if i >= 0]
            if [s.replace("NG", "N") for s in s_] != [s.replace("NG", "N") for s, _, _ in R["phones"]]: continue
            y = load(f"{C[k]}/v{w}-{t}-60.wav"); L.append(judge(warp(bands(y), T0, border(q), n), y, np.array(J["f0"]), [(a, z) for (a, z), s in zip(q, s_) if s in VOW and z-a > .06], False))
        if L: res["people"] = {a: (np.nanmean([z[a] for z in L], 0).tolist() if a != "per" else {c: float(np.nanmean([z["per"][c] for z in L])) for c in CLASS}) for a in L[0]}
    return b, res
if __name__ == "__main__":
    with cf.ProcessPoolExecutor(4) as ex: R = dict(ex.map(one, sorted(glob.glob(RD+"/*.json"))))
    if os.environ.get("OUT"): json.dump(R, open(os.environ["OUT"], "w"))
    for kind in ("women", "men"):
        print(kind); K = [r for b, r in R.items() if (b[:3] == "man") == (kind == "men")]; print(f"{'':12} follows  moves | 2-4   4-8  8-16 16-32 | harmonics/noise low mid high | turns | "+" ".join(f"{c:>6}" for c in CLASS))
        for name in ["people", *A]:
            L = [r[name] for r in K if name in r]
            if not L: continue
            m = lambda f: np.nanmean([f(z) for z in L], 0); print(f"{name:12} {m(lambda z: z['r']):6.2f} {m(lambda z: z['g']):6.2f} | "+" ".join(f"{q:+5.1f}" for q in m(lambda z: np.array(z['mod'])))+" | "+" ".join(f"{q:+5.1f}" for q in m(lambda z: np.array(z['hnr'])))+f" | {m(lambda z: z['shim']):+.2f} | "+" ".join(f"{m(lambda z: z['per'][c]):6.1f}" for c in CLASS), len(L))
