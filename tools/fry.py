"""python3 tools/fry.py [wav...]: vocal fry and roughness: how unevenly the voice pulses from cycle to cycle. Real singers (JSUT-song, VocalSet with words) beside ours (voice alone, dry).
rough: dB of level change at 25-90 per second, between slow expression and the pitch itself. first: the same in the first 0.12 s of a voiced stretch, where singers creak. dip: how far the pitch falls below the note there, cents.
spike: the peak of each cycle against its average, 1.4 for a sine. High on low notes is heard as fry. lean: how lopsided the wave is, 1 = even."""
import sys, concurrent.futures as cf; from common import *; from realsing import f0track, HOP
from scipy.signal import butter, sosfiltfilt
FR = SR/HOP
def runs(m): d = np.flatnonzero(np.diff(np.r_[0, m.astype(int), 0])); return list(zip(d[::2], d[1::2]))
def job(p):
    x = load(p).mean(axis=1); f = f0track(x, lo=120); v = f > 0; y = sosfiltfilt(butter(4, [400, 5000], "band", fs=SR, output="sos"), x); out = dict(low=[], high=[], first=[], dip=[], spike=[], spikehigh=[], lean=[])
    for a, b in runs(v):
        if b-a < .16*FR: continue
        fs = f[a:b]; s = y[a*HOP:b*HOP]; per = SR/np.interp(np.arange(len(s))/HOP, np.arange(b-a), fs); t = [0.]
        while t[-1]+per[int(t[-1])] < len(s)-1: t.append(t[-1]+per[int(t[-1])])
        c = np.r_[0, np.cumsum(s**2)]; t = np.array(t); e = np.diff(np.interp(t, np.arange(len(c)), c))/np.diff(t); L = 10*np.log10(e+1e-12); tm = (t[:-1]+t[1:])/2/SR   # one level for each cycle of the folds
        w = x[a*HOP:b*HOP]; I = t.astype(int); C = [(np.abs(w[i:j]).max()/np.sqrt((w[i:j]**2).mean()+1e-20), w[i:j].max()/(-w[i:j].min()+1e-9)) for i, j in zip(I, I[1:]) if j > i+20]; M = float(np.median([c[0] for c in C])); out["spike" if np.median(fs) < 300 else "spikehigh"].append(M); out["lean"].append(float(np.median([max(c[1], 1/c[1]) for c in C])))
        u = np.arange(tm[0], tm[-1], 1/400); 
        if len(u) < 60: continue
        z = np.interp(u, tm, L); g = sosfiltfilt(butter(2, [25, 90], "band", fs=400, output="sos"), z); k = np.median(fs); out["low" if k < 300 else "high"].append(float(g[8:-8].std())); out["first"].append(float(g[:48].std())); out["dip"].append(float(1200*np.log2(fs[2:int(.12*FR)].min()/np.median(fs[int(.1*FR):int(.25*FR)]))))
    return out
if __name__ == "__main__":
    ja = sorted((ROOT/"refs/jsut-song").rglob("*.wav")); nine = sorted((ROOT/"refs/vocalset").glob("f*_row_straight.wav"))+sorted((ROOT/"refs/vocalset").glob("f*_dona_straight.wav")); ours = [pathlib.Path(p) for p in sys.argv[1:]]
    with cf.ProcessPoolExecutor(12) as ex: R = list(ex.map(job, ja+nine+ours))
    J = lambda rs: {k: sum((r[k] for r in rs), []) for k in rs[0]}; n, m = len(ja), len(ja)+len(nine); q = lambda a: f"{np.median(a):6.2f} [{np.percentile(a, 25):6.2f} {np.percentile(a, 90):6.2f}]" if len(a) else "     -                 "
    print(f"{'':14s}{'rough under 300 Hz':>24s}{'rough above':>24s}{'first moment':>24s}{'dip, cents':>24s}{'spike under 300':>24s}{'spike above':>24s}{'lean':>24s}   median [25% 90%]")
    for name, r in [("Japanese", J(R[:n])), ("nine singers", J(R[n:m]))]+[(p.stem[-13:], r) for p, r in zip(ours, R[m:])]: print(f"{name:14s}", *(q(r[k]) for k in ("low", "high", "first", "dip", "spike", "spikehigh", "lean")))
