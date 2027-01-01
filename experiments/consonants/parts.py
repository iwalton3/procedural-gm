"""python3 -I experiments/consonants/parts.py <out.npz> <times.json or folder with .json> <folder with the wavs> [every]   (TAIL=-voice for <clip>-voice.wav) what every consonant of a pile of voices is like, people and ours by the same program, for beside.py. The times say only roughly where a sound is (an aligner for people, the engine for ours); how long it lasts, how it comes and goes and when a stop opens is read from the sound itself.
Of every consonant: how loud it is as an ear hears it (loudness(): sone of a slice of 20 ms), against the loudest moment of the vowels beside it; its sone over 5 kHz; power in thirds of an octave, dB against those vowels; length, rise, fall; of stops: silence before, burst, breath, the voice back.
"""
import sys, os, json, glob, subprocess, warnings; import numpy as np; warnings.filterwarnings("ignore"); import concurrent.futures as cf
from scipy.signal import butter, sosfiltfilt
SR = 24000; HOP = 48; N = 480; NF = 1024; VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split()); HISS = set("S Z SH ZH CH JH F V TH DH HH".split()); STOP = set("P T K B D G".split()); THIRD = 125*2**(np.arange(0, 20)/3); FR = np.arange(NF//2+1)*SR/NF
def load(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(float)
# ---- an ear: power in bands of one Bark, through the ear canal and the threshold, spread upwards, ** .23 (Zwicker; rough, but the same for everybody)
BARK = 13*np.arctan(.00076*FR)+3.5*np.arctan((FR/7500)**2); Zs = np.arange(.5, 24, .5); BANDS = np.array([(abs(BARK-z) <= .5) for z in Zs], float); MID = np.array([FR[b > 0].mean() if b.sum() else 50 for b in BANDS]); kHz = np.maximum(MID, 50)/1000
QUIET = 3.64*kHz**-.8-6.5*np.exp(-.6*(kHz-3.3)**2)+1e-3*kHz**4; CANAL = 6.5*np.exp(-.6*(kHz-3.3)**2)-1e-3*kHz**4*.5; CANAL -= np.clip(3.64*kHz**-.8-4, 0, 40)*.6
SPREAD = np.array([[10**(-(24*(a-b) if a > b else 27*(b-a))/10) for b in Zs] for a in Zs]); SPREAD /= SPREAD.sum(1).max()
HIGH = MID > 5000; SIB = MID > 3500
def spectra(x):
    n = max(1, (len(x)-N)//HOP+1); W = np.hanning(N); return np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(np.pad(x, (N//2, N)), N)[::HOP][:len(x)//HOP]*W, NF))**2/(W**2).sum()/NF*2+1e-9
def sones(P):
    """P: power spectra, already so loud that the vowels lie at 68 dB. Specific loudness in half barks"""
    E = 10*np.log10(P@BANDS.T@SPREAD.T+1e-9)+CANAL; q = 10**(.1*(E-np.maximum(QUIET, 0)-3)); return .046*10**(np.clip(QUIET, 0, 60)*.023)*np.maximum(0, (1+q)**.23-1)/2*1.3
bandpass = lambda x, a, b: sosfiltfilt(butter(4, (a, min(b, 11800)), "band", fs=SR, output="sos"), x)
def env(x, a, b, ms=5): y = bandpass(x, a, b)**2; w = np.hanning(int(ms*SR/1000)|1); w /= w.sum(); return 10*np.log10(np.convolve(y, w, "same")[::HOP]+1e-12)
def look(a):
    clip, T = a; x = load(clip); T = [t for t in T]; L = int((max(t[3] for t in T)+.1)*SR); x = np.pad(x, (0, max(0, L-len(x)))); V = [t for t in T if t[1] in VOW]; mid = lambda t: slice(int((t[2]+.25*(t[3]-t[2]))*SR), int((t[2]+.75*(t[3]-t[2]))*SR)+1); pw = lambda t: 10*np.log10((x[mid(t)]**2).mean()+1e-12); usual = np.median([pw(t) for t in V]); x = x*10**((68-usual)/20)
    S = spectra(x); so = sones(S); so = np.array([np.convolve(c, np.ones(10)/10, "same") for c in so.T]).T; loud, high = so.sum(1), so[:, HIGH].sum(1); hf = env(x, 3500, 11500); mf = env(x, 1800, 11500); lf = env(x, 90, 600); full = env(x, 90, 11500); K = min(len(hf), len(S)); vz = [(t[2], t[3], pw(t), float(np.percentile(loud[int(t[2]*SR/HOP):max(int(t[2]*SR/HOP)+1, int(t[3]*SR/HOP))], 90)), S[int((t[2]+.25*(t[3]-t[2]))*SR/HOP):int((t[2]+.75*(t[3]-t[2]))*SR/HOP)+1].mean(0)) for t in V]; R = []
    ms = HOP/SR*1000; at = lambda s: int(np.clip(s*SR/HOP, 0, K-1))
    hot = lambda a, b: float(high[at(a):at(b)].sum()*HOP/SR); s5 = 10*np.log10(np.convolve(x**2, np.ones(120)/120, "same")[::HOP]+1e-12)
    for t in T:                                                  # where the sone over 5 kHz of a voice comes from, sone x seconds: vowels, and what is heard between phrases (breath)
        if t[1] in VOW and t[0] >= 0: R.append(dict(p="vowel", secs=t[3]-t[2], hot=hot(t[2], t[3]), mean=hot(t[2], t[3])/max(.01, t[3]-t[2])))
    E_ = sorted((t[2], t[3]) for t in T if t[0] >= 0); [R.append(dict(p="rest", secs=c-b, hot=hot(b, c), mean=hot(b, c)/(c-b))) for (_, b), (c, _) in zip(E_, E_[1:]) if c-b > .15]
    for i, (w, p, a, b, *more) in enumerate(T):
        if p in VOW or w < 0 or b-a < .012 or p == "DX": continue
        near = lambda j: T[j] if 0 <= j < len(T) else None; pv, nx = near(i-1), near(i+1); pv = pv if pv and pv[0] >= 0 and a-pv[3] < .03 else None; nx = nx if nx and nx[0] >= 0 and nx[2]-b < .03 else None; after = [v for v in vz if -.02 < v[0]-b < .16]; before = [v for v in vz if -.02 < a-v[1] < .16]; v = (after[:1] or before[-1:]); 
        if not v: continue
        v = v[0]; first = not (near(i-1) and near(i-1)[0] == w); last = not (near(i+1) and near(i+1)[0] == w); place = "start" if first else "end" if last else "middle"; beside = [q[1] for q in (pv, nx) if q and q[1] not in VOW]; cluster = bool(beside)
        j0, j1 = at(a), max(at(a)+2, at(b)); q0, q1 = at(a+.25*(b-a)), max(at(a+.25*(b-a))+1, at(a+.75*(b-a))); r = dict(p=p, prev=pv[1] if pv else "SIL", next=nx[1] if nx else "SIL", place=place, cluster=cluster, len=b-a, vowel=v[2]-68, hot=hot(a, b), secs=b-a, top5=float(s5[at(a):max(at(a)+1, at(b))].max()-(v[2])))
        if p in STOP or p in ("CH", "JH"):                       # when does it open? the steepest rise over 1.8 kHz after a quiet moment
            z0, z1 = max(0, at(a-.02)), min(K-8, at(b+.02)); d = mf[z0+2:z1+2]-mf[z0:z1]
            if len(d) < 6: continue
            lo = np.minimum.accumulate(mf[z0:z1+2])[:len(d)]; g = np.where((d > 3) & (mf[z0+2:z1+2]-lo > 8))[0]
            if len(g):
                best = max(g, key=lambda k: mf[z0+k+1:z0+k+5].max()-mf[max(0, z0+k-4):z0+k+1].min()-.02*k); o = z0+best+1; lim = v[2]; down = o-1
                while down > 0 and o-down < 90 and mf[down] < mf[o:o+6].max()-9: down -= 1
                r.update(open=(o*ms/1000-a), silent=(o-down)*ms, burst=float(full[o:o+5].max()-lim), bursthigh=float(hf[o:o+5].max()-lim), puff=float(full[min(K-1, o+10):o+20].max()-lim) if o+20 < K else np.nan)
                if nx and nx[1] in VOW|set("R L W Y M N".split()): back = next((m for m in range(o+1, min(o+100, K-5)) if (lf[m:m+5] > lim-13).all()), None); r["vot"] = (back-o)*ms if back else np.nan
                j0, j1 = o, max(o+4, min(at(b)+1, o+20) if p in STOP else at(b)+1); q0, q1 = j0, j1
            else: r.update(open=np.nan, silent=np.nan, burst=np.nan)
        if p in ("S", "Z", "SH", "ZH", "CH", "JH", "F", "TH"):  # length, rise and fall of the hiss itself
            e = hf if p in ("S", "Z", "F", "TH") else mf; c0, c1 = at(a), max(at(a)+3, at(b)); r["hftop"] = float(e[c0:c1].max()-v[2]); r["hfmid"] = float(10*np.log10((10**(e[q0:q1]/10)).mean())-v[2]); k = c0+int(np.argmax(np.convolve(e[c0:c1], np.ones(5)/5, "same"))); top = np.percentile(e[c0:c1], 80); l = k
            while l > 0 and e[l] > top-10 and k-l < 150: l -= 1
            h = k
            while h < K-1 and e[h] > top-10 and h-k < 150: h += 1
            r["hiss"] = (h-l)*ms; l3 = l
            while l3 < k and e[l3] < top-3: l3 += 1
            l20 = l
            while l20 > 0 and e[l20] > top-18 and l-l20 < 60: l20 -= 1
            h3 = h
            while h3 > k and e[h3] < top-3: h3 -= 1
            h20 = h
            while h20 < K-1 and e[h20] > top-18 and h20-h < 60: h20 += 1
            r["rise"], r["fall"] = (l3-l20)*ms, (h20-h3)*ms
            if p in ("S", "Z", "SH") and nx and nx[1] in STOP: z = at(nx[3]); d = [m for m in range(h, z) if full[m] < v[2]-28]; r["gap"] = len(d)*ms
        P = S[q0:q1].mean(0) if q1 > q0 else S[q0]; Pn = S[j0:j1]; th = [10*np.log10(P[(FR >= f*2**(-1/6)) & (FR < f*2**(1/6))].sum()+1e-9) if ((FR >= f*2**(-1/6)) & (FR < f*2**(1/6))).any() else np.nan for f in THIRD]; ref = 10*np.log10(v[4][FR > 90].sum()); tot = lambda lo: 10*np.log10(P[FR > lo].sum()+1e-9)-ref; r.update(level=tot(90), over4=tot(4000), over6=tot(6000), over8=tot(8000), sone=float(loud[j0:j1].max()/max(v[3], .1)), sone_abs=float(loud[j0:j1].max()), high=float(high[j0:j1].max()), vowelsone=v[3], vowelhigh=float(np.median(high[at(v[0]):max(at(v[0])+1, at(v[1]))])), dip=float(np.median(lf[q0:q1])-(v[2])), third=[t-ref for t in th])
        band = (FR > 1500) & (FR < 11500); c = P[band]; r["centre"] = float((c*FR[band]).sum()/c.sum()); r["peak"] = float(THIRD[8+int(np.nanargmax(th[8:]))]); so_p = so[j0:j1].mean(0); r["spec"] = so_p.astype(np.float32).tolist(); R.append(r)
    return os.path.basename(clip), R, float(np.median(loud[[at((t[2]+t[3])/2) for t in V]])), [float(np.median(high[at(t[2]):max(at(t[2])+1, at(t[3]))])) for t in V]
def times(src, wavs):
    if os.path.isdir(src):
        for f in sorted(glob.glob(src+"/*.json")):
            w = wavs+"/"+os.path.basename(f)[:-5]+os.environ.get("TAIL", "")+".wav"
            if os.path.exists(w): yield w, json.load(open(f))
    else:
        for part in src.split(","):
            for n, P in json.load(open(part)).items(): yield f"{wavs}/{n}", [[w, s.replace("AX", "AH"), a/100, b/100] for w, s, a, b in P]
if __name__ == "__main__":
    out, src, wavs = sys.argv[1:4]; every = int(sys.argv[4]) if len(sys.argv) > 4 else 1; J = list(times(src, wavs))[::every]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: R = list(ex.map(look, J, chunksize=2))
    rows = [{**r, "who": n} for n, L, *_ in R for r in L]; json.dump(rows, open(out, "w")); print(os.path.basename(out), len(R), "clips", len(rows), "consonants; the voice over 5 kHz in vowels, sone:", round(float(np.median([h for r in R for h in r[3]])), 2), "of", round(float(np.median([r[2] for r in R])), 1))
