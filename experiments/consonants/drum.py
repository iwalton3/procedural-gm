"""OMP_NUM_THREADS=1 python3 -I experiments/consonants/drum.py <what> [sounds, D] [only=pause,vowel ...] name=<folder>[,<folder>] ...   what a D (or B G T ..) is made of around its opening, people first, ours behind (clips and times as humsay.mjs and twins.py write them; docs/research/drums.md). Everything laid on the moment when the sound over 1.5 kHz jumps, medians over clips of one person, then over persons
  parts   dB against the loudest 20 ms of the vowel beside it, by region and by time from the opening; then voice: how periodic the sound is (0 to 1) and its first partials
  drum    what makes it a drum: stands: how far the first 10 ms stand over the 12 ms before them, by region (dB), and over the 40 to 70 ms behind; knock: 100 to 400 Hz in the first 10 ms over the louder of before and behind; bumps: how far resonances stand out of the sound 4 to 45 ms after the opening, .8 to 5.5 kHz, dB (0: smooth noise); alike: whether these are those of the vowel; voiced: how many have voice again 15 to 60 ms after it
  tempo   every kind of place by the time from vowel to vowel (TEMPI): how deep the voice falls in it (hole: 100 to 400 Hz, softest 8 ms), how often it does not fall by 15 dB (touch), how often and how loud something opens over 2.6 kHz (burst: 10 dB over the softest moment before it), ms from the end of the sound before to there, and the distance to the first folder (rms dB, 60 ms round the border to the next sound)
  far     how far each folder lies from the first one, rms in dB over 60 ms around the opening, by region
SLOW=1: only people who half sing, 0: only those who talk. WEIGHTS=<json of weights.mjs>: into and inside also by the weight of the vowel behind, and every case with the time from vowel to vowel (gap, ms); GAP=150,230: only those. NEXT=1: before and behind one by one, by the sound that stands there. Places: pause (last, before a silence), before (last, before a consonant), into (last, before a vowel), vowel (first, behind a vowel), first (behind a silence), behind (first, behind a consonant), nose (behind M N); inside a word: by what stands before it"""
import sys, os, glob, json, collections, warnings, concurrent.futures as cf; warnings.filterwarnings("ignore"); import numpy as np, soundfile as sf; from scipy.signal import butter, sosfiltfilt, resample_poly
SR = 24000; VOW = set("IY IH EH AE AA AO AH UH UW ER EY AY OW AW OY".split()); REG = [(60, 200), (200, 400), (400, 800), (800, 1500), (1500, 2600), (2600, 4000), (4000, 6500), (6500, 11000)]; SOS = [butter(3, r, "band", fs=SR, output="sos") for r in REG]; HI = butter(3, (1500, 11000), "band", fs=SR, output="sos"); LOW = butter(4, 900, fs=SR, output="sos"); HP = butter(2, 50, "high", fs=SR, output="sos"); KNOCK = butter(3, (100, 400), "band", fs=SR, output="sos")
TREBLE = butter(3, (2600, 11000), "band", fs=SR, output="sos"); BORDER = [(-70, -50), (-50, -35), (-35, -22), (-22, -12), (-12, -4), (-4, 4), (4, 12), (12, 22), (22, 35), (35, 50)]
T = [(-40, -25), (-25, -12), (-12, -2), (0, 3), (3, 7), (7, 13), (13, 22), (22, 35), (35, 50), (50, 70), (70, 100)]; KIND = ("man", "warm", "high")
def smooth(d, n): k = np.hanning(n+2)[1:-1]; k /= k.sum(); return np.convolve(np.pad(d, n//2, mode="edge"), k, "valid")
TEMPI = [(60, 150), (150, 220), (220, 300), (300, 450), (450, 800), (800, 2500)]; QUIET, GLIDE, HARD = set("B D T M N L NG CH JH DH".split()), set("W R Y".split()), set("P K G".split())
def bumps(y):
    """dB every 47 Hz of a short piece, by three tapers, less their mean over 1.5 kHz; .8 to 5.5 kHz"""
    n = len(y); t = np.arange(1, n+1)/(n+1); P = sum(np.abs(np.fft.rfft(y*np.sin(np.pi*k*t), 2048))**2 for k in (1, 2, 3)); d = 10*np.log10(smooth(P, 13)+1e-14); d = d[::4]; d = d-smooth(d, 33); return d[17:118]
def periodic(x, t, lo=70, hi=500):
    n = int(.018*SR); L = np.arange(int(SR/hi), int(SR/lo)); c = int(t*SR); r = []
    for l in L: a = c-(n+l)//2; u, v = x[a:a+n], x[a+l:a+l+n]; r.append((u@v)/np.sqrt((u@u)*(v@v)+1e-12) if a >= 0 and len(v) == n else 0)
    return float(max(r))
WEIGH = json.load(open(os.environ["WEIGHTS"])) if os.environ.get("WEIGHTS") else {}; GAP = [float(x) for x in os.environ["GAP"].split(",")] if os.environ.get("GAP") else None
def one(a):
    f, sounds = a; J = json.load(open(f[:-4]+".json")); x, sr = sf.read(f); x = x if x.ndim == 1 else x[:, 0]
    if sr != SR: x = resample_poly(x, 80, 147)
    x = sosfiltfilt(HP, np.r_[np.zeros(4800), x, np.zeros(4800)]); J = [[w, p, a+.2, b+.2] for w, p, a, b, *_ in J]; low = sosfiltfilt(LOW, x); e = np.convolve(sosfiltfilt(HI, x)**2, np.ones(24)/24, "same"); Y = None; o = []; b_ = os.path.basename(f)[:-4].split("-"); vs = [i for i, q in enumerate(J) if q[1] in VOW]; H = WEIGH.get(open(f[:-4]+".txt").read().strip().lower().rstrip("."), []) if WEIGH else []; heavy = dict(zip(vs, H)) if len(H) == len(vs) else {}
    for i, (w, p, a, b) in enumerate(J):
        if p not in sounds: continue
        nose_ = J[i-1][1] in ("M", "N") if i else False
        pv, nx = J[i-1] if i else None, J[i+1] if i+1 < len(J) else None; sil = lambda q, d: q is None or q[1] == "SIL" or d > .05; ps, ns = sil(pv, a-pv[3] if pv else 9), sil(nx, nx[2]-b if nx else 9); first, last = pv is None or pv[0] != w, nx is None or nx[0] != w
        if last and not first: place = "pause" if ns else "into" if nx[1] in VOW else "before"
        elif first and not last: place = "first" if ps else "vowel" if pv[1] in VOW else "nose" if pv[1] in ("M", "N", "NG") else "behind"
        elif not first and not last: place = "inside behind "+("a vowel" if pv[1] in VOW else "N" if pv[1] in ("M", "N") else "others")
        else: continue
        v0, v1 = next((k for k in vs[::-1] if k < i), None), next((k for k in vs if k > i), None); gap = 1000*(J[v1][2]-J[v0][2]) if v0 is not None and v1 is not None else 9999
        if WEIGH and (place == "into" or place.startswith("inside")): place += " light" if heavy.get(v1) == 0 else " heavy" if heavy.get(v1) else " ?"
        if GAP and not GAP[0] <= gap < GAP[1]: continue
        if last and pv[1] not in VOW: place = ("nose end" if pv[1] in ("M", "N") else "cluster")+(" pause" if ns else "")
        near = [q for q in ((pv if last else nx), (nx if last else pv)) if q and q[1] in VOW]
        if not near: near = [q for q in J[i:i+4] if q[1] in VOW][:1]
        if not near: continue
        v = near[0]; al = np.cumsum(np.r_[0, x*x]); lev = lambda C, s, t: 10*np.log10(max(1e-12, (C[int(t*SR)]-C[int(s*SR)])/max(1, int(t*SR)-int(s*SR)))+1e-12); ref = max(lev(al, s, s+.02) for s in np.arange(v[2], max(v[2]+.005, v[3]-.02), .005))
        i0, i1 = int((a-.01)*SR), int((b+(.01 if not last else .05))*SR); E = np.log10(e[i0:i1]+1e-10); k0 = int(np.argmin(E[:max(1, len(E)*2//3)])) if last else 0; d = E[48:]-E[:-48]
        if len(d)-k0 < 50: continue
        k = k0+int(np.argmax(d[k0:])); t = (i0+k+30)/SR; jump = float(d[k]); hit = 10*np.log10(e[int(t*SR):int(t*SR)+240].max()+1e-12)-ref
        q0, q1 = max(.06, a-.01), min(len(x)/SR-.1, (nx[2] if nx else b)+.02); z = np.arange(q0, q1, .002); HK = sosfiltfilt(KNOCK, x[int((q0-.06)*SR):int((q1+.08)*SR)])**2; HT = sosfiltfilt(TREBLE, x[int((q0-.06)*SR):int((q1+.08)*SR)])**2; hk = np.cumsum(np.r_[0, HK]); ht = np.cumsum(np.r_[0, HT]); g = lambda C, s, w: np.array([10*np.log10(max(1e-12, (C[int((u-q0+.06+w/2)*SR)]-C[int((u-q0+.06-w/2)*SR)])/(w*SR))+1e-12) for u in s])-ref; lo_, hi_ = g(hk, z, .008), g(ht, z, .005); m_ = np.minimum.accumulate(hi_); up = hi_-m_; k_ = int(np.argmax(np.where(hi_ > -50, up, -99)))
        after = "V" if nx and nx[1] in VOW and not ns else "pause" if ns else "quiet" if nx[1] in QUIET else "W R Y" if nx[1] in GLIDE else "P K G" if nx[1] in HARD else "hiss"; before_ = "V" if pv and pv[1] in VOW else "N" if nose_ else "other"
        extra = dict(kind_of=("in" if not first and not last else "last" if last else "first")+" "+before_+"_"+after, hole=float(lo_.min()), burst=float(hi_[k_]), opens_=bool(up[k_] > 10), from_=1000*(z[k_]-a), B=(b if nx is None else nx[2]))
        r = dict(**extra, p=p, place=place+(" "+nx[1] if os.environ.get("NEXT") and place in ("before", "nose end") and not ns else " "+pv[1] if os.environ.get("NEXT") and place == "behind" else ""), who=b_[1], kind=next((q for q in KIND if b_[1].startswith(q)), "?"), f=b_[0]+b_[2], gap=gap, own=heavy.get(v0), jump=jump, open=jump > .8 and hit > -55, t=t-.2, shut=1000*(t-a))
        if t+.12 > len(x)/SR: continue
        if Y is None: Y = [np.cumsum(np.r_[0, sosfiltfilt(s, x)**2]) for s in SOS]; KN = np.cumsum(np.r_[0, sosfiltfilt(KNOCK, x)**2])
        r["M"] = np.array([[lev(C, t+s/1000, t+u/1000)-ref for s, u in T] for C in Y]); B_ = min(r["B"], len(x)/SR-.12); r["B"] = np.array([[lev(C, B_+s/1000, B_+u/1000)-ref for s, u in BORDER] for C in Y]); r["V"] = np.array([lev(C, v[2]+.3*(v[3]-v[2]), v[3]-.3*(v[3]-v[2]))-ref for C in Y]); r["knock"] = lev(KN, t, t+.01)-max(lev(KN, t-.03, t-.008), lev(KN, t+.025, t+.05)); r["per"] = [periodic(low, t+q/1000) for q in (-30, -15, 12, 25, 40, 60)]; r["full"] = [lev(al, t+s/1000, t+u/1000)-ref for s, u in ((-15, -3), (0, 10), (40, 70))]
        r["b"] = bumps(x[int((t+.004)*SR):int((t+.045)*SR)]); m = int(((v[2]+v[3])/2 if not last else v[3]-.03)*SR); r["vb"] = bumps(x[m-500:m+500]); o.append(r)
    return o
def med(R, get):
    """median of a person, then of the persons of a kind, then mean of kinds"""
    K = collections.defaultdict(lambda: collections.defaultdict(list)); [K[r["kind"]][r["who"]].append(get(r)) for r in R]; return np.nanmean([np.nanmedian([np.nanmedian(v, 0) for v in P.values()], 0) for P in K.values()], 0)
if __name__ == "__main__":
    what, *A = sys.argv[1:]; sounds = ["D"]; only = None; S = []
    for a in A:
        if a.startswith("only="): only = a[5:].split(",")
        elif a.startswith("kind="): KIND = tuple(a[5:].split(","))
        elif "=" in a: S.append(a.split("=", 1))
        else: sounds = a.split(",")
    D = {}
    with cf.ProcessPoolExecutor(6) as ex:
        for n, d in S: D[n] = [r for q in ex.map(one, [(f, sounds) for g in d.split(",") for f in sorted(glob.glob(g+"/*.wav"))], chunksize=16) for r in q if r["kind"] in KIND and (os.environ.get("SLOW") is None or n != S[0][0] or ("slow" in r["who"]) == (os.environ["SLOW"] == "1"))]
    if what == "tempo":
        OWN = os.environ.get("OWN"); key = lambda r: r["kind_of"]+((" light" if r["own"] == 0 else " heavy" if r["own"] else " ?") if OWN else ""); first_ = S[0][0]
        for p in sounds:
            for c in sorted({key(r) for R in D.values() for r in R if r["p"] == p}):
                if only and not any(c.startswith(o) for o in only): continue
                print(f"\n{p} {c}")
                for g in TEMPI:
                    Q = {n: [r for r in R if r["p"] == p and key(r) == c and g[0] <= r["gap"] < g[1]] for n, R in D.items()}; base = np.median([np.clip(r["B"], -55, 9) for r in Q[first_]], 0) if len(Q[first_]) > 5 else None
                    for n, q in Q.items():
                        if len(q) < 4: continue
                        f = np.sqrt(((np.median([np.clip(r["B"], -55, 9) for r in q], 0)-base)**2).mean()) if base is not None and n != first_ else np.nan; h = [r["hole"] for r in q]; o = [r for r in q if r["opens_"]]; print(f"  {g[0]:4d}-{g[1]:<4d} {n:8s} {len(q):4d} of {len({r['who'] for r in q}):3d} | hole {np.percentile(h, 25):4.0f} {np.median(h):4.0f} {np.percentile(h, 75):4.0f} touch {100*np.mean(np.array(h) > -15-0):3.0f} % | opens {100*len(o)/len(q):3.0f} % at {np.median([r['burst'] for r in o]) if o else np.nan:4.0f} dB, {np.median([r['from_'] for r in o]) if o else np.nan:3.0f} ms"+("" if np.isnan(f) else f" | far {f:4.1f}"))
        sys.exit()
    rg = np.random.default_rng(1); floor = np.mean([np.var(bumps(rg.normal(size=int(.041*SR)))) for _ in range(300)])
    for p in sounds:
        for place in only or sorted({r["place"] for R in D.values() for r in R}):
            Q = {n: [r for r in R if r["p"] == p and r["place"] == place] for n, R in D.items()}
            if any(len(q) < 6 for q in Q.values()): continue
            print(f"\n{p} {place}")
            if what == "parts": print(f"{'':20s}"+"".join(f"{f'{a}..{b}':>9s}" for a, b in T)+"   vowel")
            base = None
            for n, q in Q.items():
                op = [r for r in q if r["open"]]; U = op if len(op) > 5 else q; M = med(U, lambda r: r["M"]); V = med(U, lambda r: r["V"]); print(f" {n}: {len(q)} clips, opens in {100*len(op)/len(q):.0f} %, shut for {med(U, lambda r: r['shut']):.0f} ms")
                if what == "parts":
                    for (lo, hi), m, v in zip(REG, M, V): print(f"  {lo:5d}-{hi:<6d} Hz    "+"".join(f"{y:9.0f}" for y in m)+f"{v:8.0f}")
                    print("  periodic at -30 -15 12 25 40 60 ms: "+" ".join(f"{v:.2f}" for v in med(U, lambda r: r["per"])))
                if what == "drum":
                    st = med(U, lambda r: 10*np.log10((10**(r["M"][:, 3]/10)*3+10**(r["M"][:, 4]/10)*4)/7)-r["M"][:, 2]); be = med(U, lambda r: 10*np.log10((10**(r["M"][:, 3]/10)*3+10**(r["M"][:, 4]/10)*4)/7)-r["M"][:, 9]); fu = med(U, lambda r: r["full"]); bb = max(0, np.mean([np.var(r["b"]) for r in U])-floor)**.5; by = collections.defaultdict(list); [by[r["who"]].append(r) for r in U]; cc = lambda a, b: np.corrcoef(a, b)[0, 1]; own = np.mean([cc(r["b"], r["vb"]) for r in U]); oth = np.mean([cc(r["b"], U[rg.integers(len(U))]["vb"]) for r in U for _ in range(3)])
                    print("  stands over before: "+" ".join(f"{v:4.0f}" for v in st)+"   over 50..70 ms behind: "+" ".join(f"{v:4.0f}" for v in be)+f"\n  whole sound before, first 10 ms, 40..70 ms: {fu[0]:.0f} {fu[1]:.0f} {fu[2]:.0f} dB   knock {med(U, lambda r: r['knock']):+.0f} dB   bumps {bb:.1f} dB, alike {own:+.2f} (other vowels {oth:+.2f})   voiced again {100*np.mean([max(r['per'][3:]) > .8 for r in U]):.0f} %, before it {100*np.mean([r['per'][1] > .8 for r in U]):.0f} %")
                if what == "far":
                    if base is None: base = M; continue
                    d = np.clip(M, -60, 9)-np.clip(base, -60, 9); w = d[:, 1:9]; print(f"  {n}: {np.sqrt((w**2).mean()):.1f} dB | by region "+" ".join(f"{np.sqrt((r**2).mean()):.0f}" for r in w)+" | by time "+" ".join(f"{np.sqrt((r**2).mean()):.0f}" for r in w.T))
