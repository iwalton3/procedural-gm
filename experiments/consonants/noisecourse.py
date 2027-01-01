"""python3 -I experiments/consonants/noisecourse.py <folder of people> <folder of ours>   how the noise of every consonant runs over time, single voices, middle and quarters: does ours lie among people? Clips and .json of times as twins.py, humsay.mjs and LIST=map.json make them (-a: the sound begins a word, -b: it ends one). Noise is what lies over 1.5 kHz (P over .7; hisses higher, where the vowel has little: S Z 4.5, SH 3, F TH V 5), dB against the loudest 20 ms of the vowel beside it.
Stops, CH and JH from the moment they open, at 2 5 10 20 30 45 60 80 ms; hisses at 5 15 30 50 70 85 95 % between their edges (12 dB under their loudest), their length, and how many ms they take from -12 to -3 dB and back (in, out). sag: a in L(t) = top - a t^2, t in 10 ms from the loudest moment on, which is how pressure runs out when nothing refills it; straight: how much better a straight line fits (over 0: straighter than that). * outside the middle half of people, ** by over 4 dB. JSON=file: all of it"""
import sys, os, glob, json, collections, warnings, concurrent.futures as cf; warnings.filterwarnings('ignore'); import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, resample_poly
SR = 24000; STOPS = set('P T K CH JH'.split()); HISS = set('S SH F TH HH Z V'.split()); VOW = set('IY IH EH AE AA AO AH UH UW ER EY AY OW AW OY'.split()); LOW = dict(P=700, S=4500, Z=4500, SH=3000, F=5000, TH=5000, V=5000, HH=1500); AT = [2, 5, 10, 20, 30, 45, 60, 80]; U = [.05, .15, .3, .5, .7, .85, .95]
def band(x, lo, ms): y = sosfiltfilt(butter(4, [lo, 11000], 'band', fs=SR, output='sos'), x); n = max(3, int(SR * ms / 1000)); w = np.hanning(n + 2)[1:-1]; return 10 * np.log10(np.convolve(y * y, w / w.sum(), 'same') + 1e-12)
def pieces(f):
    J = json.load(open(f[:-4] + '.json')); x, sr = sf.read(f); x = x if x.ndim == 1 else x.mean(1); x = resample_poly(x, 80, 147) if sr == 44100 else x; side = os.path.basename(f)[-5]; al = band(x, 80, 20); cache = {}
    for i, (w, p, a, b) in enumerate(J):
        if p not in STOPS | HISS or w < 0: continue
        nx = J[i + 1] if i + 1 < len(J) else None; pv = J[i - 1] if i else None; first = nx and nx[1] in VOW and nx[0] == w and not (pv and pv[0] == w); last = pv and pv[1] in VOW and pv[0] == w and (not nx or nx[0] != w)
        if side == 'a' and not first or side == 'b' and not last: continue
        v = nx if first else pv; A, B = int(v[2] * SR), int(v[3] * SR)
        if B - A < 480: continue
        ref = al[A:B].max(); lo = LOW.get(p, 1500); H = cache.setdefault(lo, band(x, lo, 4)) - ref; i0 = max(0, int((a - .03) * SR)); i1 = min(len(x), int((b + (.09 if last else .02)) * SR)); h = H[i0:i1]
        if len(h) < 960: continue
        if p in STOPS:
            m = int(.12 * SR) if first else len(h); d = h[96:] - h[:-96]; end = len(d) if last else min(len(d), int((b + .01) * SR) - i0); end = max(end, 200)
            if last: low = int(np.argmin(h[:max(200, int((b - a + .03) * SR))])); op = low + int(np.argmax(d[low:])) + 48 if low < len(d) - 50 else None
            else: op = int(np.argmax(d[:end])) + 48
            if op is None or h[min(len(h) - 1, op + 96)] < -50: continue
            L = [h[op + int(t * SR / 1000)] if op + int(t * SR / 1000) < len(h) and (last or op + int(t * SR / 1000) < int((b + .005) * SR) - i0) else np.nan for t in AT]; run = h[op:op + int(.08 * SR)] if last else h[op:max(op + 200, min(op + int(.08 * SR), int(b * SR) - i0))]; yield p, 'last' if last else 'first', L, sag(run), None
        else:
            core = h[max(0, int((a - .02) * SR) - i0):int((b + .03) * SR) - i0]
            if len(core) < 400: continue
            sm = np.convolve(core, np.ones(48) / 48, 'same'); pk = int(np.argmax(sm[60:-60])) + 60; top = sm[pk]; l = pk
            while l > 0 and sm[l] > top - 12: l -= 1
            r = pk
            while r < len(sm) - 1 and sm[r] > top - 12: r += 1
            if (r - l) / SR < .025: continue
            near = np.flatnonzero(sm[l:r + 1] > top - 3); edge = [near[0] / SR * 1000, (r - l - near[-1]) / SR * 1000]
            L = [sm[min(r, l + int(u * (r - l)))] for u in U]; yield p, 'last' if last else 'first', L, sag(sm[pk:r]), [(r - l) / SR * 1000] + edge
def sag(run):
    n = len(run) // 60
    if n < 6: return np.nan, np.nan
    y = np.array([run[k * 60:(k + 1) * 60].mean() for k in range(n)]); k = int(np.argmax(y)); y = y[k:]
    if len(y) < 6: return np.nan, np.nan
    t = np.arange(len(y)) * .25; q = np.polyfit(t * t, y, 1); s = np.polyfit(t, y, 1); return -q[0], float(np.std(y - np.polyval(q, t * t)) - np.std(y - np.polyval(s, t)))
def tried(f):
    try: return list(pieces(f))
    except (FileNotFoundError, IndexError, ValueError): return []
def gather(d):
    R = collections.defaultdict(lambda: collections.defaultdict(list)); F = sorted(glob.glob(d + '/*.wav'))
    with cf.ProcessPoolExecutor(6) as pool: every = list(pool.map(tried, F, chunksize=16))
    for f, got in zip(F, every):
        who = os.path.basename(f).split('-')[1]
        for p, side, L, s, ms in got: R[p, side][who].append(L + [s[0], s[1]] + (ms or [np.nan] * 3))
    return {k: np.array([np.nanmedian(np.array(v), 0) for v in w.values()]) for k, w in R.items()}
A, B = gather(sys.argv[1]), gather(sys.argv[2]); out = {}
for k in sorted(A, key=lambda k: (k[0] not in STOPS, k[1], k[0])):
    if k not in B or len(A[k]) < 4: continue
    lo, mid, hi = np.nanpercentile(A[k], [25, 50, 75], 0); us = np.nanmedian(B[k], 0); head = AT if k[0] in STOPS else U; cells = []
    for j in range(len(head)):
        off = us[j] - hi[j] if us[j] > hi[j] else us[j] - lo[j] if us[j] < lo[j] else 0; cells.append('%4.0f/%-4.0f%s' % (mid[j], us[j], '**' if abs(off) > 4 else '* ' if off else '  '))
    n = len(head); print('%-2s %-5s %2d/%2d ' % (*k, len(A[k]), len(B[k])), ' '.join(cells), '| sag %.2f/%.2f straight %+.1f/%+.1f' % (mid[n], us[n], mid[n + 1], us[n + 1]), '' if k[0] in STOPS else '| %d/%d ms, in %.0f/%.0f out %.0f/%.0f' % (mid[n + 2], us[n + 2], mid[n + 3], us[n + 3], mid[n + 4], us[n + 4])); out[' '.join(k)] = dict(people=mid.tolist(), quarters=[lo.tolist(), hi.tolist()], ours=us.tolist())
if os.environ.get('JSON'): json.dump(out, open(os.environ['JSON'], 'w'))
