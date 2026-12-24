"""python3 tools/realsolo.py [instrument...] [+ours]
How held notes on solo instruments behave: harmonic levels, noise between them, vibrato, how each harmonic wavers, and what arrives first.
Real notes come from refs/iowa/orch. '+ours' adds our own from out/pno_<instrument>_<key>_<vel>.wav (tools/notes.mjs), measured the same way, and prints real>ours (-v for every note)."""
import sys, os, re, warnings; os.environ.setdefault("OMP_NUM_THREADS", "1"); warnings.simplefilter("ignore")
from common import *; from concurrent.futures import ProcessPoolExecutor
hz = lambda k: 440*2**((k-69)/12); N2 = {n: i for i, n in enumerate("C Db D Eb E F Gb G Ab A Bb B".split())}; HOP = 220
def key(n): m = re.match(r"([A-G]b?)(\d)", n); return N2[m[1]]+12*(int(m[2])+1)
PRE = {"violin": "Violin.arco.ff", "cello": "Cello.arco.ff", "flute": "Flute.vib.ff", "oboe": "Oboe.ff", "clarinet": "BbClarinet.ff", "trumpet": "Trumpet.vib.ff", "horn": "Horn.ff",
       "viola": "Viola.arco.ff", "bass": "Bass.arco.ff", "bassoon": "Bassoon.ff", "trombone": "TenorTrombone.ff"}
SOFT = {"violin": [("Violin.arco.pp.sulA.C5A5", 72), ("Violin.arco.mf.sulA.C5C6", 72)], "cello": [("Cello.arco.pp.sulD.D3B3", 50), ("Cello.arco.mf.sulD.D3B3", 50)], "flute": [("Flute.vib.pp.C5B5", 72), ("Flute.vib.mf.C5B5", 72)], "oboe": [("Oboe.pp.C5B5", 72), ("Oboe.mf.C5B5", 72)],
        "clarinet": [("BbClar.pp.C4B4", 60), ("BbClar.mf.C4B4", 60)], "trumpet": [("Trumpet.vib.pp.C4B4", 60), ("Trumpet.vib.mf.C4B4", 60)], "horn": [("Horn.pp.C4B4", 60), ("Horn.mf.C4B4", 60)],
        "viola": [("Viola.arco.sulD.pp.D4B4", 62), ("Viola.arco.sulD.mf.D4B4", 62), ("Viola.arco.sulC.pp.C3B3", 48), ("Viola.arco.sulC.mf.C3B3", 48)], "bass": [("Bass.arco.pp.sulA.C2B2", 36), ("Bass.arco.mf.sulA.C2B2", 36), ("Bass.arco.pp.sulG.C3B3", 48), ("Bass.arco.mf.sulG.C3B3", 48)],
        "bassoon": [("Bassoon.pp.C3B3", 48), ("Bassoon.mf.C3B3", 48), ("Bassoon.pp.C4B4", 60), ("Bassoon.mf.C4B4", 60)], "trombone": [("TenorTrombone.pp.C3B3", 48), ("TenorTrombone.mf.C3B3", 48), ("TenorTrombone.pp.C4B4", 60), ("TenorTrombone.mf.C4B4", 60)]}
def track(x, k):
    """phase-vocoder pitch near the expected key, every 5 ms: demodulate the strongest of the first harmonics and read its phase"""
    f0 = hz(k); t = np.arange(len(x))/SR; W = int(min(.035, max(.012, 5/f0))*SR)|1; w = np.hanning(W); w /= w.sum(); best = None
    for h in (1, 2, 3):
        z = np.convolve(x*np.exp(-2j*np.pi*h*f0*t), w, "same"); p = np.abs(z)
        if best is None or p.mean() > 1.3*best[0]: best = (p.mean(), z, h)
    _, z, h = best; d = np.angle(z[1:]*np.conj(z[:-1])); d = np.convolve(d, np.ones(HOP)/HOP, "same")[::HOP]; f = f0+d*SR/2/np.pi/h; return np.clip(f, f0*.92, f0*1.08)
def analyse(a):
    path, k, first = a; x = load(path).mean(axis=1)
    if first is not None:                                    # a scale with gaps: take the note at that position
        h = 2205; e = np.sqrt((x[:len(x)//h*h].reshape(-1, h)**2).mean(axis=1)); on = e > .06*e.max(); ed = np.flatnonzero(np.diff(np.r_[0, on, 0])); seg = [(p*h, q*h) for p, q in zip(ed[::2], ed[1::2]) if (q-p)*h > .8*SR]; p, q = seg[min(first, len(seg)-1)]; x = x[max(0, p-4410):q+4410]
    e = np.sqrt(np.convolve(x**2, np.ones(441)/441, "same")); s = int(np.argmax(e > .03*e.max())); x = x[max(0, s-220):]; e = e[max(0, s-220):]; end = len(e)-int(np.argmax(e[::-1] > .25*e.max())); f = track(x, k)[:len(x)//HOP]; body = slice(int(.35*SR/HOP), max(int(.6*SR/HOP), min(int(end/HOP)-30, int(4*SR/HOP))))
    fi = np.interp(np.arange(len(x))/HOP, np.arange(len(f)), f); ph = 2*np.pi*np.cumsum(fi)/SR; f0 = np.exp(np.log(f[body]).mean()); W = int(min(.05, max(.015, 4/f0))*SR)|1; w = np.hanning(W); w /= w.sum(); H, G = [], []
    for h in range(1, 61):
        if h*f0 > 15000: break
        H.append(2*np.abs(np.convolve(x*np.exp(-1j*h*ph), w, "same")[::HOP])); G.append(2*np.abs(np.convolve(x*np.exp(-1j*(h+.5)*ph), w, "same")[::HOP]))
    H, G = np.array(H), np.array(G); n = min(H.shape[1], len(f)); H, G, f = H[:, :n], G[:, :n], f[:n]; P = (H[:, body]**2).mean(axis=1); top = P.max(); L = 10*np.log10(P/top+1e-9); Nz = 10*np.log10((G[:, body]**2).mean(axis=1)/top+1e-9)
    c = 1200*np.log2(f/f0); cb = c[body]; q = np.arange(len(cb)); d = cb-np.polyval(np.polyfit(q, cb, 3), q); S = np.abs(np.fft.rfft(d*np.hanning(len(d)), 8192)); fq = np.arange(len(S))*SR/HOP/8192; m = (fq > 3.5) & (fq < 8.5); i = int(np.argmax(S*m)); rate, vib = fq[i], 2*S[i]/np.hanning(len(d)).sum()
    env = np.convolve(np.abs(np.convolve((c-np.convolve(c, np.ones(45)/45, "same")), np.exp(-2j*np.pi*rate*np.arange(41)*HOP/SR)*np.hanning(41)/10, "same")), np.ones(20)/20, "same"); late = np.argmax(env > .6*max(env[body].max(), 1e-9))*HOP/SR
    lev = 20*np.log10(H+1e-7); lb = lev[:, body]; mv = [float((v-np.convolve(np.pad(v, 60, "edge"), np.ones(121)/121, "valid")).std()) for v in lb]; tot = 10*np.log10((H**2).sum(axis=0)+1e-12); tb = tot[body]; r = [float(np.corrcoef(v-np.convolve(np.pad(v, 30, "edge"), np.ones(61)/61, "valid"), d)[0, 1]) for v in lb[:12]]
    ref = lb.mean(axis=1); arr = []
    for lo, hi in ((0, 1), (1, 4), (4, 10), (10, 25)):
        if hi <= len(H)+3 and lo < len(H): g = 10*np.log10((H[lo:hi]**2).sum(axis=0)+1e-12); arr.append(float(np.argmax(g > g[body].mean()-4)*HOP/SR*1000))
    return dict(f0=f0, tune=1200*np.log2(f0/hz(k)), L=L, N=Nz, rate=rate, vib=vib, late=late, move=mv, loud=float((tb-np.convolve(np.pad(tb, 100, "edge"), np.ones(201)/201, "valid")).std()), swell=float(np.ptp(np.convolve(tb, np.ones(40)/40, "valid"))), follow=r, arrive=arr, scoop=float(np.median(c[4:10])-np.median(c[20:50])), db=float(10*np.log10((x[body.start*HOP:body.stop*HOP]**2).mean())))
def jobs(want, ours):
    for i in want:
        fs = sorted((ROOT/"refs/iowa/orch").glob(PRE[i]+".*stereo.aif"), key=lambda p: key(p.name.split(".")[-3]))
        for p in fs: yield i, "ff", key(p.name.split(".")[-3]), "real", (p, key(p.name.split(".")[-3]), None)
        for n, k in SOFT[i]: yield i, "pp" if ".pp." in n else "mf", k, "real", (ROOT/f"refs/iowa/orch/{n}.aiff", k, 0)
        if ours:
            for p in sorted((ROOT/"out").glob(f"pno_{i}_*.wav")): _, _, k, v = p.stem.split("_"); yield i, {"118": "ff", "70": "mf", "35": "pp"}.get(v, v), int(k), "ours", (p, int(k), None)
if __name__ == "__main__":
    ours = "+ours" in sys.argv; want = [a for a in sys.argv[1:] if a in PRE] or list(PRE); J = list(jobs(want, ours))
    with ProcessPoolExecutor(16) as ex: R = list(ex.map(analyse, [j[4] for j in J]))
    rows = sorted(zip(J, R), key=lambda q: (want.index(q[0][0]), {"ff": 0, "mf": 1, "pp": 2}.get(q[0][1], 3), q[0][2], q[0][3] != "real")); last = None
    for i in want if ours else []:
        G = {(d, k, who): r for (n, d, k, who, _), r in rows if n == i}; P = [(G[d, k, "real"], G[d, k, "ours"]) for d, k, w in G if w == "real" and (d, k, "ours") in G]; m = lambda f: np.nanmean([f(a, b) for a, b in P])
        def lev(a, b): n = min(len(a["L"]), len(b["L"]), 20); u = (a["L"][:n] > -45) | (b["L"][:n] > -45); return np.abs(a["L"][:n]-b["L"][:n])[u].mean()
        q = lambda r, *f: np.mean([r["N"][max(1, round(z/r["f0"]))-1] for z in f if max(1, round(z/r["f0"])) <= len(r["N"])])
        print(f"{i:9s} harmonics off by {m(lev):.1f} dB | noise 1-2 kHz {m(lambda a, b: q(a, 1000, 2000)):.0f}>{m(lambda a, b: q(b, 1000, 2000)):.0f}, 4-8 kHz {m(lambda a, b: q(a, 4000, 8000)):.0f}>{m(lambda a, b: q(b, 4000, 8000)):.0f} | waver h1 {m(lambda a, b: a['move'][0]):.1f}>{m(lambda a, b: b['move'][0]):.1f}, h5 {m(lambda a, b: a['move'][4]):.1f}>{m(lambda a, b: b['move'][4]):.1f} | arrive h1 {m(lambda a, b: a['arrive'][0]):.0f}>{m(lambda a, b: b['arrive'][0]):.0f}, h5-10 {m(lambda a, b: a['arrive'][2]):.0f}>{m(lambda a, b: b['arrive'][2]):.0f} ms | {len(P)} notes")
    for (i, d, k, who, _), r in rows if "-v" in sys.argv or not ours else []:
        if i != last: print(f"\n== {i}: harmonic levels dB | between them (at 1 2 4 8 16 kHz-ish harmonics) | vibrato Hz cents from ms | waver of h1 2 3 5 8 12 dB | loudness waver, swell dB | arrive h1, 2-4, 5-10, 11-25 ms | first pitch"); last = i
        L, N = r["L"], r["N"]; idx = [h for h in (1,2,3,4,5,6,7,8,9,10,12,14,17,20,25,30,40,50) if h <= len(L)]; nz = [h for h in (max(1, round(z/r["f0"])) for z in (500, 1000, 2000, 4000, 8000)) if h <= len(N)]
        print(f"{who} {d} k{k:3d} "+" ".join(f"{L[h-1]:.0f}" for h in idx)+" | "+" ".join(f"{N[h-1]:.0f}" for h in nz)+f" | {r['rate']:.1f} {r['vib']:.0f} {1000*r['late']:.0f} | "+" ".join(f"{r['move'][h-1]:.1f}" for h in (1,2,3,5,8,12) if h <= len(r['move']))+f" | {r['loud']:.1f} {r['swell']:.0f} | "+" ".join(f"{v:.0f}" for v in r["arrive"])+f" | {r['scoop']:+.0f} | {r['db']:.0f}")
