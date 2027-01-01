"""python3 tools/style.py <out.json> <set>=<wav,wav,...or glob> ...   how somebody sings, in numbers that do not need the score: the same yardstick for opera, choir, pop and ours. One voice alone, dry."""
import sys, json, glob, pathlib, concurrent.futures as cf
from common import *; from realsing import f0track, HOP
from scipy.signal import butter, sosfiltfilt
FR = SR/HOP; db = lambda e: 10*np.log10(np.maximum(e, 1e-13)); NF = 4096
def runs(m): d = np.flatnonzero(np.diff(np.r_[0, m.astype(int), 0])); return list(zip(d[::2], d[1::2]))
def rms(x, lo, hi, W=441): y = sosfiltfilt(butter(4, [lo, hi], "band", fs=SR, output="sos"), x)**2; return db(np.convolve(y, np.ones(W)/W, "same")[::HOP])
def med(a): a = [v for v in a if v is not None and np.isfinite(v)]; return float(np.median(a)) if len(a) else None
def job(p):
    x = load(p).mean(axis=1); x = x[:int(60*SR)]; x = x/(np.abs(x).max()+1e-9); f = f0track(x, 130, 1000); n = len(f); f = f.copy()
    v = f > 0
    for a, b in runs(v):                                   # specks are not singing
        if b-a < 8: v[a:b] = False
    if v.sum() < 200: return None
    E = rms(x, 80, 15000)[:n]; ref = np.percentile(E[v], 75); v &= E > ref-25; c = np.where(v, 1200*np.log2(np.maximum(f, 1)/440), np.nan); r = dict(p=pathlib.Path(p).name)
    r["pitch"] = float(np.exp(np.log(f[v]).mean()))
    # ---- spectrum of the voiced sound, harmonics read off at 25 ms
    idx = np.flatnonzero(v & (E > ref-12))[::4]; w = np.hanning(2048); L = np.zeros(NF//2+1); H = []
    for i in idx:
        a = i*HOP-1024
        if a < 0 or a+2048 > len(x): continue
        s = np.abs(np.fft.rfft(x[a:a+2048]*w, NF))**2; L += s/s.sum(); q = lambda h: s[max(0, int((h-.3)*f[i]*NF/SR)):int((h+.3)*f[i]*NF/SR)+2].max(); H.append((db(q(1))-db(q(2)), db(q(1))-db(s.sum()/1.5), f[i], float(db(s[int(5000*NF/SR):int(10000*NF/SR)].sum())-db(s[:int(2000*NF/SR)].sum()))))
    F0 = np.array([h[2] for h in H]); hiq = np.array([h[3] for h in H]); h12 = np.array([h[0] for h in H]); m = np.abs(12*np.log2(F0/np.median(F0))) < 5; r["tilts"] = float(np.std(hiq[m])) if m.sum() > 20 else None
    r["at"] = {str(k): [med([h[c] for h in H if lo <= h[2] < hi]) for c in (0, 1, 3)] for k, lo, hi in ((290, 250, 330), (375, 330, 420), (470, 420, 525), (590, 525, 660)) if sum(lo <= h[2] < hi for h in H) > 12}
    r["flute"] = float(np.mean([h[0] > 20 for h in H])) if len(H) > 20 else None; hh = [h[0] > 20 for h in H if h[2] > 415]; r["flutehigh"] = float(np.mean(hh)) if len(hh) > 20 else None
    fr = np.arange(len(L))*SR/NF; B = lambda a, b: float(db(L[(fr >= a) & (fr < b)].sum())); r["h1h2"] = med([h[0] for h in H]); r["h1"] = med([h[1] for h in H]); r["alpha"] = B(1000, 5000)-B(50, 1000); r["mid"] = B(1000, 2300)-B(50, 1000); r["ring"] = B(2400, 3800)-B(50, 2000); r["bump"] = B(2400, 3800)-(B(1300, 2300)+B(4400, 6000))/2; r["high"] = B(5000, 10000)-B(50, 2000)
    third = [100*2**(k/3) for k in range(21)]; r["ltas"] = [B(a/2**(1/6), a*2**(1/6)) for a in third]
    # ---- breath: periodic against not, by the height of the autocorrelation, in 1.5 to 5 kHz
    y = sosfiltfilt(butter(4, [1500, 5000], "band", fs=SR, output="sos"), x); A = []
    for i in idx[::2]:
        T = SR/f[i]; m = int(4*T); a = i*HOP-m//2
        if a < 0 or a+m+T+2 > len(y): continue
        s = y[a:a+m]; best = max(float(np.dot(s, y[a+k:a+k+m])/np.sqrt(np.dot(s, s)*np.dot(y[a+k:a+k+m], y[a+k:a+k+m])+1e-15)) for k in range(int(T)-2, int(T)+4)); A.append(10*np.log10(max(best, .01)/max(1-best, .001)))
    r["hnr"] = med(A)
    # ---- phrases: joined stretches of sound
    J = []; son = E > ref-22
    for a, b in runs(son):
        if J and a-J[-1][1] < .18*FR: J[-1][1] = b
        elif b-a > .15*FR: J.append([a, b])
    J = [j for j in J if j[1]-j[0] > .5*FR]; r["silent"] = float(1-sum(b-a for a, b in J)/max(1, J[-1][1]-J[0][0])) if J else None; r["voiced"] = float(np.mean([v[a:b].mean() for a, b in J])) if J else None
    r["spread"] = med([E[a:b][v[a:b]].std() for a, b in J if v[a:b].sum() > 20])
    hi = rms(x, 5000, 14000)[:n]; un = np.zeros(n, bool)
    for a, b in J: un[a:b] = ~v[a:b]
    r["hiss"] = float(np.percentile(hi[un], 80)-ref) if un.sum() > 20 else None
    r["attack"] = med([np.argmax(E[a:a+int(.6*FR)] > np.median(E[a+int(.1*FR):a+int(.5*FR)])-3)/FR*1000 for a, b in J if b-a > .6*FR]); 
    r["release"] = med([(lambda s: (np.argmax(s[::-1] > s.max()-6))/FR*1000)(E[max(a, b-int(.6*FR)):b]) for a, b in J])
    # ---- notes: the pitch without its vibrato stays within 60 cents
    N = []
    for a, b in runs(v):
        z = c[a:b]; k = int(.19*FR); s = np.convolve(np.pad(z, k//2, "edge"), np.ones(k)/k, "valid")[:len(z)] if len(z) > k else z; i = 0
        while i < len(z):
            j = i; m = s[i]
            while j < len(z) and abs(s[j]-m) < 65: m += (s[j]-m)*.06; j += 1
            if j-i > .12*FR: N.append((a+i, a+j, float(np.median(z[i:j])), a, b)); i = j
            else: i += 1
    r["notes"] = len(N)/max(1e-3, sum(b-a for a, b in J)/FR) if J else None; r["len"] = med([(b-a)/FR for a, b, *_ in N])
    on = [e-ref for e in E[v]]; tune = np.angle(np.exp(2j*np.pi*np.array([m for *_, m, _, _ in N])/100).sum())/2/np.pi*100 if N else 0; r["sit"] = float(np.std([((m-tune+50) % 100)-50 for *_, m, _, _ in N])) if len(N) > 3 else None
    scoop, fall, vib, rate, wait, share, swell, peak, slope = [], [], [], [], [], [], [], [], []
    for a, b, m, ra, rb in N:
        if a-ra < 6 and b-a > .16*FR: scoop.append(np.nanmedian(c[ra+1:ra+7])-np.nanmedian(c[a+int(.1*FR):min(b, a+int(.3*FR))]))
        if rb-b < 6 and b-a > .2*FR and (rb+int(.12*FR) >= n or not v[rb:rb+int(.12*FR)].any()): fall.append(np.nanmedian(c[rb-6:rb])-np.nanmedian(c[a:b]))
        if b-a > .3*FR:
            g = E[a+int(.05*FR):b-int(.05*FR)]; q = np.convolve(np.pad(g, 10, "edge"), np.ones(21)/21, "valid"); t = np.linspace(0, 1, len(g)); swell.append(q.max()-q.min()); peak.append(float(np.argmax(q)/len(q))); slope.append(float(np.polyfit(t, g, 1)[0]))
        if b-a > .45*FR:
            z = c[a:b]; W = int(.36*FR); hop = 4; D = []          # vibrato in windows of .36 s: how deep, how fast, and from when
            for i in range(0, len(z)-W, hop):
                s = z[i:i+W]; t = np.arange(W); s = s-np.polyval(np.polyfit(t, s, 2), t); S = np.abs(np.fft.rfft(s*np.hanning(W), 1024)); q = np.arange(len(S))*FR/1024; k = (q > 4) & (q < 8.5); pk = np.argmax(S*k); D.append((2*S[pk]/np.hanning(W).sum(), q[pk], S[pk]**2/((S[q < 20]**2).max()+1e-9)))
            if not D: continue
            D = np.array(D); yes = (D[:, 0] > 14) & (D[:, 2] > .8); share.append(yes.mean()); 
            if yes.mean() > .25: vib.append(np.percentile(D[yes, 0], 75)*2); rate.append(np.median(D[yes, 1])); wait.append(np.argmax(yes)*hop/FR)
    r.update(scoop=med(scoop), fall=med(fall), scooped=float(np.mean([s < -50 for s in scoop])) if scoop else None, fell=float(np.mean([s < -60 for s in fall])) if fall else None, vib=med(vib), rate=med(rate), wait=med(wait), long=len(share), vibnotes=float(np.mean([s > .25 for s in share])) if share else None, vibtime=float(np.mean(share)) if share else None, swell=med(swell), peak=med(peak), slope=med(slope))
    # ---- from one note to the next
    dip, slide, step, over = [], [], [], []
    for (a0, b0, m0, *_), (a, b, m, *_) in zip(N, N[1:]):
        if a-b0 > .3*FR: continue
        e0, e1 = np.median(E[a0:b0]), np.median(E[a:b]); dip.append(min(e0, e1)-E[max(a0, b0-8):a+8].min()); step.append(abs(e1-e0)); s = m-m0
        if 90 < abs(s) < 900 and v[b0-2:a+2].all():
            u = (c[max(a0, b0-30):min(b, a+30)]-m0)/s; i9 = np.argmax(u > .85); i1 = i9-np.argmax(u[:i9][::-1] < .15) if i9 else 0
            if i9 > i1 > 0: slide.append((i9-i1)/FR*1000)
            if b-a > .2*FR: z = (c[a:a+int(.16*FR)]-np.median(c[a+int(.1*FR):b]))*np.sign(s); over.append(float(np.max(z)))      # how far past the note it shoots in its first 160 ms
    r.update(dip=med(dip), slide=med(slide), step=med(step), over=med(over), overs=float(np.mean([o > 60 for o in over])) if len(over) > 3 else None); return r
KEYS = dict(pitch="middle of the voice, Hz", h1h2="1st harmonic over the 2nd, dB", h1="1st harmonic against everything, dB", flute="time with 2nd harmonic 20 dB down, share", flutehigh="the same above 415 Hz, share", alpha="1-5k against 50-1k, dB", ring="2.4-3.8k against 0-2k, dB", bump="2.4-3.8k above its neighbours, dB", high="5-10k against 0-2k, dB", hnr="voice over breath at 1.5-5k, dB", vibnotes="long notes with vibrato, share", vibtime="time of long notes with vibrato, share", vib="vibrato from top to bottom, cents", rate="vibrato, Hz", wait="vibrato begins after, s", scoop="first 30 ms against the note, cents", scooped="notes scooped by 50 cents, share", fall="last 30 ms against the note, cents", fell="notes that fall 60 cents, share", slide="slide between joined notes, ms", over="past the note after a slide, cents", overs="slides that go 60 cents too far, share", sit="notes off their place, cents", len="length of a note, s", silent="silence between phrases, share", voiced="voiced share of a phrase", dip="dip between notes, dB", step="loudness step between notes, dB", spread="loudness spread in a phrase, dB", swell="loudness range in a note, dB", peak="loudest moment of a note, 0 to 1", slope="loudness from start to end of a note, dB", attack="start of a phrase until -3 dB, ms", release="last 6 dB of a phrase, ms", tilts="how much 5-10k changes over time, dB", hiss="S and T at 5-14k against the voice, dB")
def table(G, keys=KEYS):
    print(" "*42+"".join(f"{k[:19]:>20s}" for k in G)); print(" "*42+"".join(f"{len(R):>20d}" for R in G.values()))
    for k in keys:
        s = f"{KEYS[k]:42s}"
        for R in G.values(): a = [r[k] for r in R if r.get(k) is not None]; s += f"{np.median(a):8.2f} [{np.percentile(a, 25):4.3g} {np.percentile(a, 75):4.3g}]".rjust(20)[:20] if a else " "*17+"-  "
        print(s)
if __name__ == "__main__":
    out, sets = sys.argv[1], [a.split("=", 1) for a in sys.argv[2:]]; F = [(k, p) for k, g in sets for q in g.split(",") for p in sorted(glob.glob(q))]
    with cf.ProcessPoolExecutor(6) as ex: R = list(ex.map(job, [p for _, p in F], chunksize=2))
    G = {}
    for (k, _), r in zip(F, R):
        if r: G.setdefault(k, []).append(r)
    old = json.loads(pathlib.Path(out).read_text()) if pathlib.Path(out).exists() else {}; old.update(G); pathlib.Path(out).write_text(json.dumps(old)); table(G)
