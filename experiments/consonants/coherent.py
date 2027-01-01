"""OMP_NUM_THREADS=1 python3 -I experiments/consonants/coherent.py <what> name=<folder>[-] ...   where a voice has a fixed WAVEFORM, not only a fixed spectrum (docs/research/coherent-phase.md). Clips and .json of times as twins.py and humsay.mjs with LIST=map.json make them; two or more folders, people first. A minus behind a folder: turn its sound upside down first (our singers until that is mended, see `folds`). only=p,b first: just the files that begin so.
  releases   P T K B D G CH JH, first and last, laid on top of each other where the sound over 1.5 kHz jumps, so the phases below had no say in it. alike: length of the mean of the unit vectors of all clips (1 the same phase every time), by bands; under it what 95 of 100 scrambled sets stay below (the same spectra, random phases). out: how often the first swing goes outward (50 is chance). fixed: what is left in the middle of all clips, against the loudest rms of the vowel. first swing: of those that go outward, middle
  folds      which way up a voice is, and its first partials. The phases of the partials less those of a tube with the same levels (minimum phase) and less the best delay: what remains of partials 3 to 4 kHz is a turn that all share: 0 right way up, .5 upside down. How far phases and levels move within 48 ms
  gusts      how deep the noise in Z V DH H and in vowels goes up and down with the turns of the folds: first partial of its power over a turn (0 to about 1.3), of one turn what its two neighbours do not have. Of what is really there it finds .7 at 120 Hz, .6 at 220, .5 at 350 (`python3 -I coherent.py made`)
  borders    the first turns of the voice after a stop or a pause, the last before a P T K, dB against the middle of the vowel; whether the first swing has a fixed side; the zero line; whether the 2nd partial of a hum keeps its phase to the 1st"""
import sys, os, glob, json, collections, warnings, concurrent.futures as cf; warnings.filterwarnings('ignore'); import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, resample_poly, lfilter, medfilt
SR = 24000; VOW = set('IY IH EH AE AA AO AH UH UW ER EY AY OW AW OY'.split()); LIM = dict(man=(70, 300), warm=(120, 480), high=(150, 700)); TURN = 2 * np.pi; rg = np.random.default_rng(1)
def band(x, a, b, o=3): return sosfiltfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)      # both ways: turns no phase
def mean(x, n): return np.convolve(x, np.ones(n) / n, 'same')
def load(f, up): J = json.load(open(f[:-4] + '.json')); x, sr = sf.read(f); x = x if x.ndim == 1 else x[:, 0]; return (resample_poly(x, 80, 147) if sr == 44100 else x) * up, J
def who(f): return os.path.basename(f).split('-')[1]
def kind(f): return next(k for k in LIM if who(f).startswith(k))
def dB(x): return 10 * np.log10(np.asarray(x) + 1e-12)
def pitch(y, t, lo, hi):
    n = int(SR / lo * 1.6); a = y[t - n:t + n]
    if t < n or len(a) < 2 * n: return 0, 0
    r = np.array([a[l:] @ a[:-l] / np.sqrt((a[l:] @ a[l:]) * (a[:-l] @ a[:-l]) + 1e-12) for l in range(int(SR / hi), int(SR / lo))]); pk = [k for k in range(1, len(r) - 1) if r[k] >= r[k - 1] and r[k] >= r[k + 1] and r[k] > r.max() - .06]
    if not pk: return 0, 0
    k = pk[0]; return SR / (int(SR / hi) + k + (r[k - 1] - r[k + 1]) / 2 / (r[k - 1] - 2 * r[k] + r[k + 1] - 1e-12)), r[k]
def partials(x, t, f0, most=15):
    n = int(SR / f0 * 1.5); k = np.arange(-n, n + 1); w = np.cos(np.pi * k / (2 * n + 2)); h = min(most, int(9000 / f0)); best = None
    for f in f0 * np.array([.98, .99, 1, 1.01, 1.02]):
        E = np.exp(1j * TURN * np.outer(k / SR, np.arange(1, h + 1) * f)); B = np.hstack([E.real, -E.imag]) * w[:, None]; y = x[t - n:t + n + 1] * w; c = np.linalg.lstsq(B, y, rcond=None)[0]; e = ((y - B @ c) ** 2).sum()
        if best is None or e < best[0]: best = e, c[:h] + 1j * c[h:], f
    return best[1], best[2]

# ---- releases
STOPS = 'P T K CH B D G JH'.split(); FR = dict(zip(['.1-.16', '.3-.4', '.6-1', '1.5-2.5'], [[100, 130, 160], [300, 350, 400], [600, 800, 1000], [1500, 2000, 2500]]))
def releases(q):
    x, J = load(*q); e = mean(band(x, 1500, 11000) ** 2, 24); al = mean(x * x, 480); low = band(x, 60, 900); under = mean(band(x, 60, 400) ** 2, 96); o = []
    for i in range(1, len(J) - 1):
        (pw, pp, pa, pb), (w, p, a, b), (nw, np_, na, nb) = J[i - 1:i + 2]; first = np_ in VOW and nw == w and pw != w; last = pp in VOW and pw == w and nw != w
        if p not in STOPS or not (first or last): continue
        i0 = max(0, int((a - .01) * SR)); L = np.log10(e[i0:int((b + (.01 if first else .04)) * SR)] + 1e-9)
        if len(L) < 300: continue
        k0 = int(np.argmin(L[:len(L) * 2 // 3])) if last else 0; d = L[48:] - L[:-48]; t = i0 + k0 + int(np.argmax(d[k0:])) + 36; v = (na, nb) if first else (pa, pb); ref = np.sqrt(al[int(v[0] * SR):int(v[1] * SR)].max() + 1e-12)
        if t < 480 or t + 480 > len(x) or d[k0:].max() < .5 or p in ('P', 'T', 'K', 'CH') and under[t - 190:t - 60].max() > ref ** 2 * 10 ** -2.5: continue      # no jump, or put into the voice by mistake
        o.append(((('first ' if first else 'last ') + p), who(q[0]), x[t - 24:t + 264] / ref, low[t - 24:t + 264] / ref))
    return o
WIN = np.interp(np.arange(288), [0, 24, 240, 287], [0, 1, 1, 0]); ALL = np.concatenate(list(FR.values())); TO = np.exp(-1j * TURN * np.outer(np.arange(288) / SR, ALL))
def same(M): F = (M * WIN) @ TO; r = abs((F / abs(F)).mean(0)); return np.array([r[j:j + 3].mean() for j in range(0, len(ALL), 3)])
def scramble(M): F = np.fft.rfft(M, axis=1); return np.fft.irfft(abs(F) * np.exp(1j * TURN * rg.random(F.shape)), 288, axis=1)
def out(L): return np.mean([a[np.flatnonzero(abs(a) > .35 * abs(a).max())[0]] > 0 for a in L[:, 12:108]]) * 100
def swings(L):       # of those that go outward first: ms outward, ms inward, peak, dip
    o = []
    for l in L:
        a = l[12:200]; z = np.flatnonzero(abs(a) > .35 * abs(a[:96]).max())[0]
        if a[z] < 0: o.append([np.nan] * 4); continue
        s = z
        while s > 0 and a[s - 1] > 0: s -= 1
        while z < 186 and a[z] > 0: z += 1
        e = z
        while e < 187 and a[e] < 0: e += 1
        o.append([(z - s) / 24, (e - z) / 24, a[s:z].max(), a[z:e + 1].min()])
    return np.array(o)
def tell_releases(R):
    print('kHz'.ljust(29) + '  '.join(s.rjust(7) for s in FR))
    for side in ('first ', 'last '):
        for p in STOPS:
            for name, r in R.items():
                Q = [t for t in r if t[0] == side + p]
                if len(Q) < 30: continue
                M, L = np.array([t[2] for t in Q]), np.array([t[3] for t in Q]); s = np.percentile([same(scramble(M)) for _ in range(40)], 95, 0); m = np.median(L, 0); k = int(np.argmax(abs(m[12:108]))) + 12; lev = dB((L[:, 12:264] ** 2).mean(1)); P = collections.defaultdict(list); [P[t[1]].append(l) for t, l in zip(Q, L)]; one = np.array([out(np.array(v)) for v in P.values() if len(v) > 2]); w = np.nanmedian(swings(L), 0); own = np.nanmedian([np.nanstd(2 * dB(swings(v)[:, 2])) for v in P.values() if len(v) > 3])
                print(f'{side + p:9s} {name:7s} n {len(Q):4d}  ' + '  '.join(f'{a:.2f}/{b:.2f}'[:9].rjust(7) for a, b in zip(same(M), s)) + f' | out {out(L):3.0f}% ({(one > 50).sum()} of {len(one)} people over half) | under .9 kHz {np.median(lev):4.0f} dB, quarters {np.subtract(*np.percentile(lev, [75, 25])):3.1f} apart | fixed {dB((m[12:264] ** 2).mean()):4.0f} dB, {m[k]:+.3f} at {(k - 24) / 24:.1f} ms | first swing {w[0]:.1f} ms out, {w[1]:.1f} in, {w[2]:.2f} and {w[3]:.2f} of the vowel, from time to time {own:.0f} dB')

# ---- folds
GRID = np.arange(2049) * SR / 4096; DELAY = np.linspace(0, TURN, 240, endpoint=False)
def tube(a, f0):      # phases that a minimum-phase tube with these levels has
    f = f0 * np.arange(1, len(a) + 1); la = np.log(abs(a) + 1e-9); g = np.maximum(GRID, 1); L = np.interp(np.log(g), np.log(f), la); hi, lo = g > f[-1], g < f[0]; L[hi] = np.median(la[-3:]) - 2 * np.log(g[hi] / f[-1]); L[lo] = la[0] + np.log(g[lo] / f[0]); c = np.fft.irfft(L); c[1:2048] *= 2; c[2049:] = 0; return np.interp(f, GRID, np.fft.rfft(c).imag)
def turned(c, f0):    # the turn that partials from the 3rd to 4 kHz share, how well one turn and one delay fit them, and partials 1 to 3 against it
    c = c[:int(4000 / f0)]; h = np.arange(1, len(c) + 1); u = np.exp(1j * (np.angle(c) - tube(c, f0))); s = (np.exp(1j * np.outer(DELAY, h)) * u * (h > 2)).sum(1) / (h > 2).sum(); k = int(np.argmax(abs(s))); z = s[k] / abs(s[k]); return np.r_[z, abs(s[k]), (u * np.exp(1j * DELAY[k] * h) / z)[:3]]
MOVES = [(80, 300), (300, 600), (600, 1000), (1000, 1600), (1600, 2500), (2500, 4000)]
def folds(q):
    x, J = load(*q); y, low, o = band(x, 40, 11500, 2), band(x, 50, 1200, 2), []
    for w, p, a, b in J:
        if p not in VOW or b - a < .08: continue
        C, F = [], []
        for t in np.arange(a + .2 * (b - a), b - .2 * (b - a), .004):
            t = int(t * SR); f, r = pitch(low, t, *LIM[kind(q[0])])
            if r > .8 and 900 < t < len(x) - 900: c, f = partials(y, t, f); C.append(np.pad(c, (0, 15 - len(c)), constant_values=np.nan)); F.append(f)
        if len(C) < 8 or np.std(F) > .15 * np.mean(F): continue
        C, F = np.array(C), np.array(F); h = min(int(np.isfinite(C).sum(1).min()), int(4000 / F.max()))
        T = np.array([turned(c[np.isfinite(c)], f) for c, f in zip(C[::3], F[::3])]) if h > 6 else None
        if h < 6: continue
        C = C[:, :h]; n = np.arange(1, h + 1); wt = (abs(C).mean(0) / abs(C).mean(0).max()) ** .3; u = np.angle(C); ref = u[len(u) // 2]
        for _ in range(4):    # every frame may come at its own time: take that away, keep the shape
            s = (np.exp(1j * (u - ref)) * wt) @ np.exp(1j * np.outer(DELAY, n)).T; r = np.angle(np.exp(1j * (u - ref + DELAY[np.argmax(s.real, 1)][:, None] * n))); r -= ((r * wt * n).sum(1) / (wt * n * n).sum())[:, None] * n; ref = np.angle(np.exp(1j * (r + ref)).mean(0))
        L, hz, V = 2 * dB(abs(C)), np.median(F) * n, []; ok = L.mean(0) > L.mean(0).max() - 40
        for lo, hi in MOVES: k = (hz >= lo) & (hz < hi) & ok; V += [np.mean(1 - np.cos(r[12:, k] - r[:-12, k])), np.mean(abs(L[12:, k] - L[:-12, k]))] if len(r) > 14 and k.any() else [np.nan] * 2
        o.append((kind(q[0]), who(q[0]), T.mean(0) if T is not None else None, np.array(V), np.median(F)))
    return o
def tell_folds(R):
    t = lambda z: np.angle(z) / TURN
    for name, r in R.items():
        for k in LIM:
            P, V = collections.defaultdict(list), collections.defaultdict(list); [(P[w].append(T) if T is not None else 0, V[w].append(v)) for kk, w, T, v, f in r if kk == k]; Q = {w: np.array(v) for w, v in P.items() if len(v) > 4}
            if not Q: continue
            z = np.array([(v[:, 0] / abs(v[:, 0])).mean() for v in Q.values()]); f = np.array([(v[:, 2:] / abs(v[:, 2:])).mean(0) for v in Q.values()]); m = np.nanmedian([np.nanmedian(v, 0) for v in V.values()], 0)
            print(f'{name:7s} {k:4s} {np.median([q[4] for q in r if q[0] == k]):3.0f} Hz | upper partials turned by', ' '.join(f'{v:+.2f}' for v in np.sort(t(z))), f'(kept from vowel to vowel {np.median(abs(z)):.2f}, fit {np.median([abs(v[:, 1]).mean() for v in Q.values()]):.2f}) | partials 1 to 3 against them', ' '.join(f'{v:+.2f}' for v in t((f / abs(f)).mean(0))), 'alike in vowels', ' '.join(f'{v:.2f}' for v in np.median(abs(f), 0)), 'in people', ' '.join(f'{v:.2f}' for v in abs((f / abs(f)).mean(0))))
            print(' ' * 13 + 'after 48 ms, by', ' '.join(f'{lo}-{hi} Hz {np.degrees(np.sqrt(-2 * np.log(1 - min(m[2 * j], .999)))):.0f} deg {m[2 * j + 1]:.1f} dB |' for j, (lo, hi) in enumerate(MOVES) if np.isfinite(m[2 * j])))

# ---- gusts
AIR = [(1500, 3000), (3000, 5000), (5000, 8000), (8000, 11500)]; NB = 24; ROUND = np.exp(1j * TURN * (np.arange(NB) + .5) / NB)
def follow(low, lim, a, b):      # phase of the folds at every sample, 0 where the 1st partial is furthest out
    T, F, P = [], [], []
    for t in np.arange(a, b, .003):
        t = int(t * SR); f, r = pitch(low, t, *lim) if 900 < t < len(low) - 900 else (0, 0)
        if r > .7: n = int(SR / f * .75); k = np.arange(-n, n + 1); T.append(t); F.append(f); P.append(np.angle((low[t - n:t + n + 1] * np.cos(np.pi * k / (2 * n + 2)) ** 2 * np.exp(-1j * TURN * f * k / SR)).sum()))
    if len(T) < 4 or np.median(abs(np.diff(np.log(F)))) > .04: return None
    T = np.array(T); F = medfilt(np.pad(F, 2, 'edge'), 5)[2:-2]; tt = np.arange(T[0], T[-1] + 1); ph = TURN * np.cumsum(np.interp(tt, T, F)) / SR; z = np.exp(1j * (np.array(P) - ph[T - T[0]])); return tt, ph + np.interp(tt, T, np.unwrap(np.angle(np.convolve(np.pad(z, 2, 'edge'), np.ones(5) / 5, 'valid'))))
def turns(y, tt, ph):            # y four times as fine. Power of the noise in 24 steps of every turn, and all of it
    m = np.interp(TURN * np.arange(np.ceil(ph[0] / TURN), np.floor(ph[-1] / TURN) + 1), ph, tt) * 4; o = []
    for j in range(1, len(m) - 2):
        T = m[j + 1] - m[j]; n = NB * max(2, round(T / NB)); at = T * np.arange(n) / n; a = y[np.round(m[j] + at).astype(int)]; S = []; reach = np.arange(-int(.05 * T), int(.05 * T) + 1)
        for q in (m[j - 1], m[j + 1]): s = y[np.clip(np.round(q + at).astype(int) + reach[:, None], 0, len(y) - 1)]; S.append(s[np.argmax(s @ a / np.sqrt((s * s).sum(1) + 1e-15))])
        r = (S[0] + S[1]) / 2; d = a - max(0, r @ a / (r @ r + 1e-15)) * r; o.append(np.r_[(d * d).reshape(NB, -1).mean(1), (a * a).mean()])
    return np.array(o)
def deep(C): e = C[:, :NB] / (C[:, :NB].mean(1, keepdims=True) + 1e-15); return 2 * e @ ROUND / NB
def gusts(q):
    x, J = load(*q); low = band(x, 60, 900, 2); al = mean(x * x, 480); Y = [resample_poly(band(x, *b, 4), 4, 1) for b in AIR]; o = []
    for i, (w, p, a, b) in enumerate(J):
        if p in VOW and b - a > .09: name, a0, b0 = 'vowel', a + .25 * (b - a), b - .2 * (b - a)
        elif p in ('Z', 'V', 'DH', 'HH') and b - a > .03: name, a0, b0 = p, a, b
        else: continue
        tr = follow(low, LIM[kind(q[0])], a0, b0); ref = al[max(0, int((a - .15) * SR)):int((b + .15) * SR)].max()
        if tr: o += [(name, kind(q[0]), who(q[0]), j, C / ref) for j, y in enumerate(Y) for C in [turns(y, *tr)] if len(C) > 2]
    return o
def tell_gusts(R):
    print('depth of the noise in one turn (by chance), its loudest moment in turns after the crest of the 1st partial, its level against the vowel; kHz', *(f'{a / 1000:g}-{b / 1000:g}' for a, b in AIR))
    for p in ('V', 'Z', 'DH', 'HH', 'vowel'):
        for k in LIM:
            for name, r in R.items():
                c = []
                for j in range(4):
                    P = collections.defaultdict(list); [P[w].append(C) for n, kk, w, b, C in r if (n, kk, b) == (p, k, j)]; P = [np.concatenate(v) for v in P.values()]; P = [v for v in P if len(v) > 14]
                    if len(P) < 3: continue
                    Z = [deep(v) for v in P]; z = np.array([v.mean() for v in Z]); no = [abs((v * np.exp(1j * TURN * rg.random(len(v)))).mean()) for v in Z]; c.append(f'{np.median(abs(z)):.2f} ({np.median(no):.2f}) at {np.angle(z.mean()) / TURN % 1:.2f} {np.median([dB(np.median(v[:, :NB].mean(1))) for v in P]):4.0f} dB')
                print(f'{p:5s} {k:4s} {name:7s}', ' | '.join(c))
def made():      # pulses through a tube, with air whose depth is known
    sr = 96000; tube_ = [(600, 80), (1200, 100), (2500, 150), (3500, 200), (4500, 300), (5500, 400), (6500, 500), (7500, 600), (8500, 700), (9500, 900)]
    for f0 in (120, 220, 350):
        for m in (0, .4, .8):
            t, x, ph = 0, np.zeros(2 * sr), np.zeros(2 * sr)
            while t < 2 * sr - 2000: n = int(sr / f0 / (1 + .005 * rg.normal()) / (1 + .03 * np.sin(TURN * 5 * t / sr))); u = np.arange(n) / n; flow = np.where(u < .45, .5 - .5 * np.cos(np.pi * u / .45), np.where(u < .7, np.cos(np.pi / 2 * (u - .45) / .25), 0)); x[t:t + n] = np.gradient(flow) * n * (1 + .03 * rg.normal()); ph[t:t + n] = u; t += n
            x = lfilter([1 - np.exp(-1 / 9.6)], [1, -np.exp(-1 / 9.6)], x)
            for f, w in tube_: r = np.exp(-np.pi * w / sr); c = 2 * r * np.cos(TURN * f / sr); x = lfilter([1 - c + r * r], [1, -c, r * r], x)
            air = sosfiltfilt(butter(3, [1500, 11500], 'band', fs=sr, output='sos'), rg.normal(size=2 * sr)) * np.sqrt(1 + m * np.cos(TURN * (ph - .5))); y = resample_poly(x / x.std() + air / air.std() * 10 ** -1.5, 1, 4); tr = follow(band(y, 60, 900, 2), (80, 600), .1, 1.8); c = partials(y, 12000, pitch(band(y, 60, 900, 2), 12000, 80, 600)[0]); z = turned(*c)
            print(f'{f0} Hz, made {m}: found', ' '.join(f'{abs(deep(turns(resample_poly(band(y, *b, 4), 4, 1), *tr)).mean()):.2f}' for b in AIR), f'| a voice the right way up, turned by {np.angle(z[0]) / TURN:+.2f}, fit {abs(z[1]):.2f}')

# ---- borders
def borders(q):
    x, J = load(*q); lim = LIM[kind(q[0])]; y = band(x, 60, 1200, 2); al = mean(x * x, 480); e5 = mean(y * y, 120); slow = sosfiltfilt(butter(3, 25, 'low', fs=SR, output='sos'), x); o = []; me = kind(q[0]), who(q[0])
    for i, (w, p, a, b) in enumerate(J):
        pv, nx = J[i - 1] if i else [None, 'SIL', a - 1, a], J[i + 1] if i + 1 < len(J) else [None, '', 0, 0]
        if p in VOW and b - a > .08:
            o.append(('zero line in vowels', *me, [slow[int((a + b) / 2 * SR)] / np.sqrt(al[int(a * SR):int(b * SR)].max())])); of = lambda s: next((n for n in ('PTK', 'BDG', 'MN') if s[1] in n and s[1] and s[0] == w), None)
            if pv[1] == 'SIL' and pv[3] - pv[2] > .05:
                ref = np.median(e5[int((a + .05) * SR):int(b * SR)]); s = max(200, int((a - .12) * SR)); k = np.flatnonzero(e5[s:int((a + .12) * SR)] > ref * 10 ** -2.5)
                if len(k) and k[0] > 120: t = s + k[0]; z = y[t - 48:t + 360]; o.append(('after a pause: 5 10 15 20 30 40 ms after -25 dB', *me, [*dB([e5[min(len(x) - 1, t + 24 * m)] / ref for m in (5, 10, 15, 20, 30, 40)]), 100. * (z[np.flatnonzero(abs(z) > .3 * abs(z).max())[0]] > 0)]))
            for n, g, d in ((of(pv), a, 1), (of(nx), b, -1)):
                t = int((g + d * .05) * SR); f, r = pitch(y, t, *lim) if n and 1500 < t < len(x) - 1500 else (0, 0)
                if r < .8 or d < 0 and n != 'PTK': continue
                T = SR / f; E = dB(mean(y * y, int(T))); ref = np.median(E[int((a + .35 * (b - a)) * SR):int((a + .65 * (b - a)) * SR)]); s = np.arange(int((g - .045) * SR), int((g + .045) * SR)); s = s[(s > T) & (s < len(x) - T - 1)]; k = s[np.argmax(d * (E[(s + T / 2).astype(int)] - E[(s - T / 2).astype(int)]))]
                o.append((f'{"first turns after" if d > 0 else "last turns before"} {n}, from the edge inwards', *me, [E[int(np.clip(k + d * T * j, 0, len(x) - 1))] - ref for j in (.5, 1.5, 2.5, 3.5, 4.5, 6.5)]))
        elif p in ('B', 'D', 'G', 'M', 'N') and b - a > .035:
            for t in np.arange(a + .008, b - .012, .006):
                t = int(t * SR); f, r = pitch(y, t, *lim) if 900 < t < len(x) - 900 else (0, 0)
                if r > .8: c, f = partials(x, t, f, 4); o.append((f'hum of {"BDG" if p in "BDG" else "MN"}', *me, [c[1] * np.conj(c[0]) ** 2 / abs(c[1] * c[0] ** 2)]))
    return o
def tell_borders(R):
    for what in sorted({t[0] for r in R.values() for t in r}):
        print(what)
        for name, r in R.items():
            P = collections.defaultdict(list); [P[w].append(v) for n, k, w, v in r if n == what]; P = [np.array(v) for v in P.values() if len(v) > 3]
            if len(P) < 5: continue
            if what.startswith('hum'): z = np.array([v.mean() for v in P]); print(f'   {name:7s} the 2nd partial keeps its phase to the 1st: in one person {np.median(abs(z)):.2f} (by chance {np.median([len(v) ** -.5 for v in P]):.2f}), between people {abs((z / abs(z)).mean()):.2f} ({len(z) ** -.5:.2f})'); continue
            m = np.median([np.median(v, 0) for v in P], 0); swing = f' | first swing outward {np.mean(np.concatenate(P)[:, 6]):.0f}%' if len(m) > 6 else ''; print(f'   {name:7s} n {sum(map(len, P)):4d} ', ' '.join(f'{v:+.3f}' if len(m) == 1 else f'{v:5.1f}' for v in m[:6]), swing)
def tried(a):
    fn, q = a
    try: return globals()[fn](q)
    except (FileNotFoundError, IndexError, ValueError): return []
if __name__ == '__main__':
    what = sys.argv[1]
    if what == 'made': made(); sys.exit()
    R, only = {}, None
    for a in sys.argv[2:]:
        n, d = a.split('=', 1)
        if n == 'only': only = d.split(','); continue
        F = [f for f in sorted(glob.glob(d.rstrip('-') + '/*.wav')) if not only or os.path.basename(f).split('-')[0] in only]
        with cf.ProcessPoolExecutor(4) as pool: R[n] = [t for o in pool.map(tried, [(what, (f, -1 if d.endswith('-') else 1)) for f in F], chunksize=8) for t in o]
    globals()['tell_' + what](R)
