"""python3 -I tools/typical/ear.py <folder of ours-now.mjs, or wavs> [more folders] [--json]: twelve numbers that a listener's ear may be going by, for our own voices, against what women do. Needs neither recordings nor refs/: the people are in docs/research/hearing-voices.json, pooled.
For each number: the middle of the voices in a folder, then how many spreads they lie outside of the nearest of three groups of women (pop, CoVox, trained); 0: inside, or the groups lie on both sides. Any dry solo voice of 30 s will do; about half a minute of computing for each voice, eight at a time (PROCS=4: four).
`check`: how wrong the numbers are, on made-up voices of which everything is known."""
import sys, os; ARGS = sys.argv[1:]; sys.argv = sys.argv[:1]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hear import *; import picture, cycles, pulse, effort, courses, moves
FILE = ROOT/"docs/research/hearing-voices.json"
# (part of voices.py, name there, what it says)
TWELVE = [("note", "place of partial 1, turns", "where the 1st partial lies in the cycle: 0 a plain tube, -.5 folds that open very slowly"), ("note", "place of partial 2, turns", "the same for the 2nd partial"), ("held", "loudness, dB | drift", "how much a held vowel swells or fades from end to end"), ("held", "2-4 kHz, dB | 50 ms", "how much 2 to 4 kHz flicker within 50 ms"), ("held", "4-7 kHz, dB | 50 ms", "how much 4 to 7 kHz flicker within 50 ms"), ("ear", "rate x scale | 16 a second, whole", "share of quick changes that hit the whole spectrum at once"), ("borders", "ends: 1-2 kHz after 0.08-1, ms", "at the end of a vowel 1 to 2 kHz go before the low sound does"), ("phrase, course", "loudness, dB | 10", "loudness of the last tenth of a phrase against its middle"), ("high against low", "partial 1 of all, dB", "the 1st partial, high notes against low ones"), ("high against low", "4-7 kHz of all, dB", "4 to 7 kHz, high notes against low ones"), ("note", "noise best quarter 4-7", "how much of the breath at 4 to 7 kHz falls into a quarter of the cycle"), ("note", "partials 2-4 wander, dB", "how far partials 2 to 4 wander within 1/5 to 1 s")]
def voice_(p):
    """{(part, name): number} of one voice"""
    J = json.loads(FILE.read_text())["ten"] if FILE.exists() else []; S = {(t["part"], t["name"]): (t.get("per_semitone", 0), t.get("base", 64)) for t in J}; out = {}; mid = lambda part, q, X: float(np.median([v-S.get((part, q), (0, 64))[0]*(k-S.get((part, q), (0, 64))[1]) for k, v in X])) if len(X) >= 3 else np.nan
    r = cycles.job(p); N = [n for n in r["notes"] if 52 <= n["key"] < 77] if r else []; P = pulse.job(("", str(p), "", r, 0)) if N else []; L = [("", "", "middle", n["key"], 0, 0, {**effort.numbers(n, 10300), **{k: v for k, v in q.items() if k not in ("key", "lev", "steady")}}) for n, q in zip(N, P)]; C_ = effort.climb(L)
    c = courses.job(p, resonances=False); m = moves.one(c) if c else dict(held=[], bord=[], ph=[]); E = picture.job(p) or []
    for part, q, _ in TWELVE:
        if part == "note": X = [(a[3], a[-1][q]) for a in L if 55 <= a[3] <= 72 and np.isfinite(a[-1].get(q, np.nan))]; out[part, q] = mid(part, q, X)
        elif part in ("held", "borders"): X = [(k, d[q]) for k, d in m["held" if part == "held" else "bord"] if np.isfinite(d.get(q, np.nan))]; out[part, q] = mid(part, q, X)
        elif part == "ear": X = [(x["key"], float(x["s"]["rate x scale"][list(picture.RATES[2:7]).index(16), 0])) for x in E]; out[part, q] = mid(part, q, X)
        elif part.startswith("phrase"): out[part, q] = float(np.nanmedian(m["ph"][:, moves.TRACKS.index("loudness, dB"), 9])) if len(m["ph"]) >= 3 else np.nan
        else: v = C_.get(q, {}).get("", {}); out[part, q] = v.get("", np.nan)
    return out
def outside(x, t):
    """spreads outside of the nearest group, 0 if the groups lie on both sides"""
    d = [(x-m)/max((q3-q1)/1.349, 1e-6) for m, q1, q3, n in (t["people"][g] for g in PEOPLE)]; return 0. if min(d)*max(d) <= 0 else float(np.sign(d[0])*min(map(abs, d)))
def made(path, drift=2., flicker=0., lag=.015, swing=.4, sharp=2, seed=1):
    """a made-up singer: 9 phrases of 6 vowels; every vowel fades by `drift` dB, 1 to 4.5 kHz end `lag` seconds before the rest, partials over 2 kHz go up and down by `flicker` dB (rms, all of a region together, 8 to 14 a second), the all-pass of the engine by `swing`, breath whose power goes with (1+cos)^sharp of the cycle"""
    from pulse import turned; r = np.random.default_rng(seed); out = [np.zeros(SR//2)]; n = int(.5*SR); t = np.arange(n)/SR; h = np.arange(1, 25)
    for _ in range(9):
        for _ in range(6):
            f0 = 440*2**((r.integers(60, 70)-69)/12)*2**(.15*np.sin(2*np.pi*5.5*t)/12); ph = 2*np.pi*np.cumsum(f0)/SR; f = f0.mean()*h; s = 2j*np.pi*f; H = np.ones(24, complex)
            for c, b in ((r.uniform(500, 800), 90), (r.uniform(1200, 2100), 130), (3000, 180), (4200, 260), (5400, 400)): p = -np.pi*b+2j*np.pi*c; H *= abs(p)**2/((s-p)*(s-np.conj(p)))
            H = H/(1+s/(2*np.pi*250))*np.exp(1j*swing*turned(h, 1.25, 1.1)); z = r.normal(size=n); Z = np.fft.rfft(z); q = np.fft.rfftfreq(n, 1/SR); Z[(q < 8) | (q > 14)] = 0; z = np.fft.irfft(Z, n); z *= flicker/z.std(); env = lambda e: np.clip(t/.02, 0, 1)*np.clip((.42-e-t)/.02, 0, 1)*10**(-drift*(t/.42-.5)/20)
            y = sum(np.abs(H[k])*np.cos((k+1)*ph+np.angle(H[k]))*env(lag if 1000 < f[k] < 4500 else 0)*(10**(z/20) if f[k] > 2000 else 1) for k in range(24) if f[k] < 9000); w = r.normal(size=n)*(1+np.cos(ph))**(sharp/2); W = np.fft.rfft(w); W[q < 1000] = 0; out.append(y/np.abs(y).max()*.5+np.fft.irfft(W, n)*.0004*env(0))
        out.append(np.zeros(int(.4*SR)))
    x = np.concatenate(out); import wave; w = wave.open(str(path), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x/np.abs(x).max()*.8*32767).astype(np.int16).tobytes()); w.close()
def check():
    import tempfile; D = pathlib.Path(tempfile.mkdtemp()); jobs = [(f"drift {d} dB, flicker {f} dB, treble gone {int(l*1000)} ms before, swing {s}, breath (1+cos)^{k}", dict(drift=d, flicker=f, lag=l, swing=s, sharp=k)) for d, f, l, s, k in ((0, 0, 0, 0, 0), (2, 0, .015, .25, 1), (4, 1, .03, .5, 2), (1, 2, 0, .7, 4))]
    for i, (nm, a) in enumerate(jobs): made(D/f"{i}.wav", **a)
    with cf.ProcessPoolExecutor(4) as ex: R = list(ex.map(voice_, [str(D/f"{i}.wav") for i in range(len(jobs))]))
    th = np.arange(4096)/4096*2*np.pi
    for (nm, a), v in zip(jobs, R): e = (1+np.cos(th))**a["sharp"]; q = max(np.roll(e, i)[:1024].sum() for i in range(0, 4096, 16))/e.sum(); print(nm+": "+"; ".join(f"{k} {v['held' if '|' in k else 'borders' if 'ends' in k else 'note', k]:.2f} (is {w})" for k, w in (("loudness, dB | drift", f"{a['drift']*.75:.1f} over the part that is read"), ("2-4 kHz, dB | 50 ms", f"about {a['flicker']*1.2:.1f} more than without"), ("ends: 1-2 kHz after 0.08-1, ms", f"{-1000*a['lag']:.0f}"), ("place of partial 1, turns", f"{-.06-.55*a['swing']:.2f}"), ("noise best quarter 4-7", f"{q:.2f}"))))
if __name__ == "__main__":
    if ARGS == ["check"]: check(); sys.exit()
    quiet = "--json" in ARGS; T = {(t["part"], t["name"]): t for t in json.loads(FILE.read_text())["ten"]}; D = [pathlib.Path(a) for a in ARGS if not a.startswith("--")]; F = [(d.name, p) for d in D for p in (sorted(d.glob("*.wav")) if d.is_dir() else [d])]
    with cf.ProcessPoolExecutor(PROCS) as ex: R = list(ex.map(voice_, [str(p) for _, p in F]))
    if quiet: [print(json.dumps(dict(voice=p.stem, folder=d, numbers={q: round(v, 3) for (_, q), v in r.items() if np.isfinite(v)}, outside={k[1]: round(outside(r[k], T[k]), 2) for k in T if np.isfinite(r[k])}))) for (d, p), r in zip(F, R)]; sys.exit()
    N = list(dict.fromkeys(d for d, _ in F)); print("number".ljust(82)+"pop / CoVox / trained women".ljust(28)+"".join(d[:16].rjust(17) for d in N)+"     (spreads outside of all three)"); far = {d: [] for d in N}
    for k, t in T.items():
        c = []
        for d in N: v = [r[k] for (e, _), r in zip(F, R) if e == d and np.isfinite(r[k])]; m = float(np.median(v)) if v else np.nan; o = outside(m, t) if v else np.nan; far[d].append(abs(o)); c.append(f"{m:9.2f} ({o:+.1f})")
        print(f"{t['says']}"[:80].ljust(82)+" / ".join(f"{t['people'][g][0]:.2f}" for g in PEOPLE).ljust(28)+"".join(x.rjust(17) for x in c))
    print("middle distance".ljust(110)+"".join(f"{np.nanmean(far[d]):.2f}".rjust(17) for d in N))
