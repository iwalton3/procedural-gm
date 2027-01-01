"""python3 tools/phrases.py [wav...]: how whole phrases are sung, real singers (VocalSet's songs with words, straight tone) beside ours (wav files, voice alone).
Breaths, slides between notes, how a phrase begins and ends, how even the loudness is, and how brightness follows it. Medians, middle half in brackets."""
import sys, re, concurrent.futures as cf; from common import *; from realsing import f0track, HOP
from scipy.signal import butter, sosfiltfilt
db = lambda e: 10*np.log10(e+1e-12); FR = SR/HOP
def rms(x, lo, hi, W=882): y = sosfiltfilt(butter(4, [lo, hi], "band", fs=SR, output="sos"), x)**2; return db(np.convolve(y, np.ones(W)/W, "same")[::HOP])
def runs(m):
    d = np.flatnonzero(np.diff(np.r_[0, m.astype(int), 0])); return list(zip(d[::2], d[1::2]))
def job(p):
    x = load(p).mean(axis=1); f = f0track(x); n = len(f); E = rms(x, 80, 15000)[:n]; lo = rms(x, 150, 1500)[:n]; mid = rms(x, 2000, 5000)[:n]; hi = rms(x, 5000, 12000)[:n]; v = f > 0; ref = np.median(E[v]); on = v & (E > ref-22); r = {k: [] for k in KEYS}
    V = [(a, b) for a, b in runs(on) if b-a > 8]; c = np.where(v, 1200*np.log2(np.maximum(f, 1)/440), np.nan); r["even"].append(float(E[on].std())); r["floor"].append(float(np.percentile(E, 2)-ref))
    # joined stretches: the silence before each, if it is long enough to breathe in
    J = [];
    for a, b in V:
        if J and a-J[-1][1] < .22*FR: J[-1][1] = b
        else: J.append([a, b])
    for (a0, b0), (a, b) in zip(J, J[1:]):
        g = slice(b0+int(.06*FR), a-int(.04*FR)); gap = (a-b0)/FR
        if gap > 2.5 or g.stop-g.start < 20: continue
        e = E[g]; pk = e.max(); r["breath"].append(pk-ref); m = e > max(pk-10, np.percentile(E, 2)+4); r["breath_s"].append(m.sum()/FR); i = g.start+int(np.argmax(e)); r["breath_hi"].append(float(hi[i]-lo[i])); r["breath_to"].append((a-i)/FR)
    for a, b in J:
        if b-a < .5*FR: continue
        k = int(.12*FR); seg = E[a:b]; r["attack"].append(float(np.argmax(seg > np.median(seg[:int(.4*FR)])-3)/FR)); q = c[a:b]; q = q[~np.isnan(q)]
        if len(q) > .3*FR: r["scoop"].append(float(np.median(q[2:8])-np.median(q[int(.12*FR):int(.2*FR)])))
        tail = E[b-int(.25*FR):b]; r["fade"].append(float(tail[:10].mean()-tail[-6:].mean())); r["arc"].append(float(np.polyfit(np.linspace(0, 1, b-a), np.clip(E[a:b], ref-15, None), 1)[0]))
    # plateaus of pitch, then what happens between two neighbours
    P = []; i = 0
    while i < n:
        if np.isnan(c[i]): i += 1; continue
        j = i; m = c[i]
        while j < n and not np.isnan(c[j]) and abs(c[j]-m) < 70: m += (c[j]-m)*.08; j += 1
        if j-i > .09*FR: P.append((i, j, float(np.median(c[i+4:j-2])), float(np.median(E[i:j])))); i = j
        else: i += 1
    for (a0, b0, p0, e0), (a, b, p, e) in zip(P, P[1:]):
        step = p-p0
        if a-b0 < .16*FR: r["level_step"].append(abs(e-e0))
        if not 90 < abs(step) < 900 or a-b0 > .14*FR or np.isnan(c[b0:a]).any(): continue
        w = c[a0:b]; u = (w-p0)/step; s = b0-a0; z = u[max(0, s-24):s+40]; i10 = np.argmax(z > .1); i90 = np.argmax(z > .9)
        if i90 > i10: r["slide_ms"].append((i90-i10)/FR*1000)
        r["over"].append(float((np.nanmax(u[s:s+36])-1)*abs(step)) if s < len(u) else 0.)
    for a, b, p, e in P:
        if b-a < .3*FR: continue
        z = c[a+12:b-8]; k = np.convolve(np.nan_to_num(z, nan=p), np.ones(5)/5, "valid"); r["wander"].append(float(k.std())); r["swell"].append(float(E[a+8:b-8].max()-E[a+8:b-8].min()))
    q = on & (E > ref-12); r["bright_by_level"].append(float(np.polyfit(lo[q], mid[q]-lo[q], 1)[0])); r["air"].append(float(np.median(hi[q]-lo[q]))); r["sing_hi"].append(float(np.median(mid[q]-lo[q]))); r["fine"].append(float(np.abs(np.diff(E[q])).mean())); return r
KEYS = dict(even="loudness spread over all voiced sound, dB", level_step="loudness step between neighbouring notes, dB", swell="loudness range within a held note, dB", fine="loudness flutter from 5 ms to 5 ms, dB", arc="loudness from start to end of a phrase, dB", breath="loudest moment of a breath, dB against the voice", breath_s="length of a breath, s", breath_to="from its peak to the voice, s", breath_hi="its treble (5-12k) against 150-1500, dB", floor="silence, dB against the voice",
    attack="start of a phrase until -3 dB, s", scoop="first 40 ms against the note, cents", fade="fall in the last quarter second, dB", slide_ms="slide between notes, 10 to 90%, ms", over="overshoot after a slide, cents", wander="pitch movement within a note, cents", bright_by_level="2-5k gained per dB of loudness", sing_hi="2-5k against 150-1500, dB", air="5-12k against 150-1500, dB")
def table(sets):
    print(" "*52+"".join(f"{n:>24s}" for n, _ in sets))
    for k, t in KEYS.items(): print(f"{t:52s}"+"".join((lambda a: f"{np.median(a):9.2f} [{np.percentile(a, 25):6.1f} {np.percentile(a, 75):5.1f}]" if len(a) else "        -               ")(sum((r[k] for r in R), [])) for _, R in sets))
if __name__ == "__main__":
    real = sorted((ROOT/"refs/vocalset").glob("f*_row_straight.wav"))+sorted((ROOT/"refs/vocalset").glob("f*_dona_straight.wav")); ours = [pathlib.Path(p) for p in sys.argv[1:]]; ja = sorted((ROOT/"refs/jsut-song").rglob("*.wav"))
    with cf.ProcessPoolExecutor(12) as ex: R = list(ex.map(job, real+ja+ours))
    n, m = len(real), len(real)+len(ja); table([("nine singers", R[:n])]+([("Japanese songs", R[n:m])] if ja else [])+[(p.stem[-22:], [r]) for p, r in zip(ours, R[m:])])
