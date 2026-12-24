"""python3 tools/realstruck.py [upright] [vibes] [+ours] [-v]
How plucked and struck notes behave: level and fall of every partial, how fast they come up, and the knock, which is whatever sounds between them. Real notes come from
refs/iowa/orch. '+ours' renders the same keys (tools/notes.mjs) and prints real>ours."""
import sys, os, re, subprocess, warnings; os.environ.setdefault("OMP_NUM_THREADS", "1"); warnings.simplefilter("ignore")
from common import *; from concurrent.futures import ProcessPoolExecutor
hz = lambda k: 440*2**((k-69)/12); N2 = {n: i for i, n in enumerate("C Db D Eb E F Gb G Ab A Bb B".split())}; HOP = 220
def key(n): m = re.match(r"([A-G]b?)(\d)", n); return N2[m[1]]+12*(int(m[2])+1)
REAL = {"upright": ("Bass.pizz.ff.*stereo.aif", [("Bass.pizz.mf.sulA.C2B2.aiff", "mf", 36, 5), ("Bass.pizz.mf.sulG.C3B3.aiff", "mf", 48, 5), ("Bass.pizz.pp.sulA.C2B2.aiff", "pp", 36, 5)]),
        "vibes": ("Vibraphone.sustain.ff.*stereo.aif", [("Vibraphone.sustain.mf.C4B4.aif", "mf", 60, 7), ("Vibraphone.sustain.mf.C5B5.aif", "mf", 72, 7), ("Vibraphone.sustain.pp.C4B4.aif", "pp", 60, 7)])}   # file, strength, first key, how many keys up
RATIO = {"upright": list(range(1, 25)), "vibes": [1, 4, 10]}; VEL = {"ff": 118, "mf": 70, "pp": 35}; BANDS = [(40, 120), (120, 300), (300, 700), (700, 1500), (1500, 3000), (3000, 6000), (6000, 12000)]
def pick(x, k):
    """one note out of a scale whose notes ring into each other: where its own pitch rises most"""
    h = 441; m = x[:len(x)//h*h]*np.exp(-2j*np.pi*hz(k)*np.arange(len(x)//h*h)/SR); e = 20*np.log10(np.abs(np.convolve(m.reshape(-1, h).mean(axis=1), np.hanning(20)/9.5, "same"))+1e-7); e = np.maximum(e, e.max()-45); i = int(np.argmax((e[12:]-e[:-12])*(e[12:] > e.max()-8)))
    a = max(0, i*h-2205); n = x[a:a+2205*4]; p = np.abs(n[:len(n)//88*88]).reshape(-1, 88).max(axis=1); q = p[:12].max(); a += int(np.argmax(p > max(3*q, .1*p.max())))*88; return x[max(0, a-200):a+9*SR]
def analyse(a):
    inst, path, k, nth = a; x = load(path).mean(axis=1)
    if nth is not None: x = pick(x, k)
    x = x[max(0, onset(x[:, None])-100):][:12*SR]; f0 = f0_near(x[int(.03*SR):], hz(k), 60); t = np.arange(len(x))/SR; P = []; near = []
    for r in RATIO[inst]:
        f = f0*r
        if f > 14000: break
        if r > 1:                                       # stiffness and bar shape move the partials: look for the strongest line nearby
            n = min(len(x), SR//2); S = np.abs(np.fft.rfft(x[200:200+n]*np.hanning(len(x[200:200+n])), 1 << 18)); q = np.arange(len(S))*SR/(1 << 18); w = (.12 if inst == "vibes" else min(.03, .4/r))*f; m = (q > f-w) & (q < f+w); f = q[m][np.argmax(S[m])]
        W = int(min(.09, max(.012, 3.5/f0))*SR)|1; h = np.hanning(W); h /= h.sum(); e = 2*np.abs(np.convolve(x*np.exp(-2j*np.pi*f*t), h, "same")[::HOP]); d = 20*np.log10(e+1e-7); i = int(np.argmax(d[:int(.4*SR/HOP)])); fl = np.median(d[-60:])+5; T = np.arange(len(d))*HOP/SR
        def fall(lo, hi):
            u = np.zeros(len(d), bool); s = i+int(lo*SR/HOP); z = i+int(hi*SR/HOP); u[s:z] = d[s:z] > fl; z = np.argmin(u[s:z]) if not u[s:z].all() else z-s; u[s+z:] = False; return -60/min(-.3, np.polyfit(T[u], d[u], 1)[0]) if u.sum()*HOP/SR > .08 else np.nan
        P.append((f/f0, d[i], 1000*T[int(np.argmax(d > d[i]-3))], fall(.02, .25), fall(.3, 1.6))); near.append(f)
        if r == 1: u = slice(i+int(.3*SR/HOP), i+int(2.5*SR/HOP)); v = d[u]; tt = np.arange(len(v)); v = v-np.polyval(np.polyfit(tt, v, 4), tt); S1 = np.abs(np.fft.rfft(v*np.hanning(len(v)), 8192)); fq = np.arange(len(S1))*SR/HOP/8192; m = (fq > 1.5) & (fq < 9); j = np.argmax(S1*m); trem = (fq[j], 2*S1[j]/np.hanning(len(v)).sum())
    top = max(p[1] for p in P); N = 2048; w = np.hanning(N); q = np.arange(N+1)*SR/N/2; far = np.min(np.abs(q[:, None]-np.array(near)[None]), axis=1) > min(60, .4*f0); K = []
    for at in (0, .05, .2): F = np.abs(np.fft.rfft(x[int(at*SR):int(at*SR)+N]*w, N*2))**2/w.sum()**2*4; K.append([10*np.log10(F[far & (q >= lo) & (q < hi)].sum()/1.5+1e-12)-top if (far & (q >= lo) & (q < hi)).any() else np.nan for lo, hi in BANDS])
    e = np.convolve(x**2, np.ones(1764)/1764, "same"); L = 10*np.log10(e/e.max()+1e-9); return dict(f0=f0, P=[(a, b-top, c, d, g) for a, b, c, d, g in P], K=K, trem=trem, env=[L[min(len(L)-1, int((s)*SR))] for s in (.05, .1, .2, .4, .8, 1.6, 3)])
def jobs(i, ours):
    for p in sorted((ROOT/"refs/iowa/orch").glob(REAL[i][0]), key=lambda p: key(p.name.split(".")[-3])): yield "ff", key(p.name.split(".")[-3]), "real", (i, p, key(p.name.split(".")[-3]), None)
    for n, d, k, count in REAL[i][1]:
        for q in range(0, count, 2): yield d, k+q, "real", (i, ROOT/f"refs/iowa/orch/{n}", k+q, q)
if __name__ == "__main__":
    ours = "+ours" in sys.argv
    for i in [a for a in sys.argv[1:] if a in REAL] or list(REAL):
        J = list(jobs(i, ours))
        if ours:
            for d in VEL: subprocess.run(["node", str(ROOT/"tools/notes.mjs"), i, ",".join(str(k) for e, k, *_ in J if e == d), str(VEL[d])], check=True, stdout=subprocess.DEVNULL)
            J += [(d, k, "ours", (i, ROOT/f"out/pno_{i}_{k}_{VEL[d]}.wav", k, None)) for d, k, *_ in J]
        with ProcessPoolExecutor(14) as ex: R = {j[:3]: r for j, r in zip(J, ex.map(analyse, [j[3] for j in J]))}
        f = lambda v, p=0: f"{v:.{p}f}" if np.isfinite(v) else "-"; who = ["real", "ours"] if ours else ["real"]
        if ours:
            G = [(R[d, k, "real"], R[d, k, "ours"]) for d, k, w in R if w == "real"]; m = lambda g: np.nanmean([v for a, b in G for v in np.ravel(g(a, b))]); use = lambda a, b: [(p, o) for p, o in zip(a["P"], b["P"]) if max(p[1], o[1]) > -45]
            print(f"{i}: partials off by {m(lambda a, b: [abs(p[1]-o[1]) for p, o in use(a, b)]):.1f} dB | fall off by a factor {2**m(lambda a, b: [abs(np.log2(p[3]/o[3])) for p, o in use(a, b)]):.2f} early (ours/real {2**m(lambda a, b: [np.log2(o[3]/p[3]) for p, o in use(a, b)]):.2f}), {2**m(lambda a, b: [abs(np.log2(p[4]/o[4])) for p, o in use(a, b)]):.2f} late ({2**m(lambda a, b: [np.log2(o[4]/p[4]) for p, o in use(a, b)]):.2f}) | knock off by {m(lambda a, b: np.abs(np.array(a['K'])-np.array(b['K']))[:2]):.1f} dB (ours {m(lambda a, b: (np.array(b['K'])-np.array(a['K']))[:2]):+.1f}) | loudness shape off by {m(lambda a, b: np.abs(np.maximum(a['env'], -45)-np.maximum(b['env'], -45))):.1f} dB | {len(G)} notes")
        if "-v" in sys.argv or not ours:
            for d, k in dict.fromkeys(j[:2] for j in J):
                r = [R[d, k, w] for w in who if (d, k, w) in R]; print(f"{d} k{k}")
                for w, x in zip(who, r): c = 14; print(f"  {w} level "+" ".join(f(p[1]) for p in x["P"][:20])+" | early T60 "+" ".join(f(p[3], 1) for p in x["P"][:c])+" | late "+" ".join(f(p[4], 1) for p in x["P"][:8])+" | up ms "+" ".join(f(p[2]) for p in x["P"][:6])+f" | tremolo {x['trem'][0]:.1f} Hz {x['trem'][1]:.1f} dB | knock "+" / ".join(" ".join(f(v) for v in q) for q in x["K"])+" | loudness at .05 .1 .2 .4 .8 1.6 3 s "+" ".join(f(v) for v in x["env"])+(" | ratios "+" ".join(f(p[0], 2) for p in x["P"]) if i == "vibes" else f" | ratio 10 {x['P'][min(9, len(x['P'])-1)][0]:.2f}"))
