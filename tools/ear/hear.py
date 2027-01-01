"""What a stretch of music does to a listener, as numbers that a mixer or composer can act on. hear(x) -> dict; FEATURES says what each number means.
Nothing above 14 kHz is used, because mp3 cuts there. All but the first two numbers are taken after making everything equally loud."""
import subprocess
import numpy as np
from scipy.ndimage import maximum_filter1d, median_filter
from scipy.signal import find_peaks, lfilter, resample_poly
SR = 44100

# key: (unit, what a difference worth talking about is, belongs to: level | tone | space | touch | rhythm | notes | form, what it says, where it comes from)
FEATURES = {
    'loud': ('LUFS', 1, 'level', 'loudness of the file. Mastering, not music', 'ITU-R BS.1770'),
    'crest': ('dB', 1, 'level', 'peaks above the loudness around them. Low: squashed by a limiter, or distorted', 'peak to short-term loudness ratio'),
    'sub': ('dB', 1.5, 'tone', '30 to 60 Hz against the whole', 'long-term spectrum'),
    'bass': ('dB', 1.5, 'tone', '60 to 150 Hz against the whole', 'long-term spectrum'),
    'warm': ('dB', 1.5, 'tone', '150 to 400 Hz: warmth, mud when too much', 'long-term spectrum'),
    'body': ('dB', 1.5, 'tone', '400 to 1200 Hz', 'long-term spectrum'),
    'bite': ('dB', 1.5, 'tone', '1.2 to 3.5 kHz: what brings an instrument forward, muffled without it', 'long-term spectrum'),
    'sheen': ('dB', 1.5, 'tone', '3.5 to 8 kHz: snares, consonants, picks', 'long-term spectrum'),
    'air': ('dB', 2, 'tone', '8 to 14 kHz: hats and hiss. Tape and old samplers have none', 'long-term spectrum'),
    'sharp': ('acum', .08, 'tone', 'sharpness: where the centre of loudness lies. Dull below 1, shrill above 2', 'Zwicker and Fastl; DIN 45692'),
    'rough': ('asper', .03, 'touch', 'roughness: beating and distortion at 30 to 150 Hz, felt as grit', 'Daniel and Weber 1997, simplified'),
    'fluct': ('', .05, 'touch', 'slow throbbing near 4 Hz, as deep as heard: ducking, tremolo, strokes', 'Fastl; Pampalk 2006'),
    'sparse': ('', .05, 'touch', 'how much the sound comes in separate events (high) or as one carpet (low)', 'McDermott and Simoncelli 2011: spread of the envelopes'),
    'together': ('', .04, 'touch', 'how alike distant bands move: 1 = everything hits at once, 0 = layers with lives of their own', 'McDermott and Simoncelli 2011: correlation of envelopes'),
    'noisy': ('dB', 1, 'touch', 'noise against tones, 1 to 8 kHz: 0 = pure noise, -20 = pure tones', 'spectral flatness, MPEG-7'),
    'flicker': ('dB', 1.5, 'touch', 'how much the treble (1.5 to 9 kHz) trembles at 8 to 64 Hz: alive. Too smooth sounds like metal or a buzzer', 'McDermott and Simoncelli 2011: modulation bands'),
    'floor': ('dB', 2, 'touch', 'how far the sound falls in its gaps, below its median. Near 0: a wall', 'percentiles of loudness'),
    'hiss': ('dB', 3, 'touch', '5 to 12 kHz in the quietest moments, against the whole: tape, vinyl, air', 'percentiles of loudness'),
    'wow': ('cents', 2, 'touch', 'how much all pitches waver together, slower than 4 Hz: tape, tremolo arm', 'after IEC 60386'),
    'wide_low': ('dB', 3, 'space', 'sides against middle below 150 Hz', 'side/mid energy'),
    'wide_mid': ('dB', 1.5, 'space', 'sides against middle, 200 Hz to 2.5 kHz. 0 = as much around as in front', 'side/mid energy'),
    'wide_high': ('dB', 1.5, 'space', 'sides against middle, 2.5 to 12 kHz', 'side/mid energy'),
    'hang': ('ms', 25, 'space', 'how long a hit takes to fall by 10 dB, 0.5 to 5 kHz: room, release, held notes', 'after Ratnam 2003'),
    'drums': ('dB', 1.5, 'rhythm', 'strokes against tones', 'median filters, Fitzgerald 2010'),
    'kick': ('dB', 1.5, 'rhythm', 'peaks of the low hits (40 to 120 Hz) against the loudness of the whole', 'percentiles of loudness'),
    'crack': ('dB', 1.5, 'rhythm', 'how far hits at 1.5 to 6 kHz stand above what lies between them: snare, clap, pick', 'percentiles of loudness'),
    'hits': ('per s', .5, 'rhythm', 'new sounds a second', 'spectral flux, Böck 2013'),
    'pulse': ('', .05, 'rhythm', 'how clearly one feels the beat. Needs a minute: on short clips it jumps', 'pulse clarity, Lartillot 2008'),
    'tempo': ('bpm', 5, 'rhythm', 'beats a minute; may be half or double', 'phase of the onsets'),
    'swing': ('%', 1.5, 'rhythm', 'where the off-beat sixteenth lies between its neighbours: 50 straight, 67 a triplet', 'phase of the onsets'),
    'loose': ('ms', 3, 'rhythm', 'how far hits lie from the (swung) grid', 'phase of the onsets'),
    'chords': ('per 10 s', .4, 'notes', 'how often the harmony changes', 'chroma templates with memory, Sheh and Ellis 2003'),
    'key': ('', .05, 'notes', 'how clearly one key rules', 'Krumhansl and Kessler 1982'),
    'colours': ('', .04, 'notes', 'how evenly the twelve notes are used at any time: triads low, ninths and clusters high', 'entropy of the chroma'),
    'loop': ('', .05, 'form', 'how exactly the sound itself comes back after one loop: 1 = copied', 'autocorrelation of colour and chroma'),
    'loop_s': ('s', 3, 'form', 'length of that loop', 'autocorrelation of colour and chroma'),
    'when': ('', .1, 'form', 'where in the song its loudest 15 s lie, 0 to 1', 'loudness of whole song'),
    'repeat': ('', .04, 'form', 'how exactly harmony comes back later in the song', 'self-similarity, Foote 1999'),
    'climb': ('dB', 2, 'form', 'loudest 15 s of the song against its quietest', 'loudness of whole song'),
    'contrast': ('dB', .7, 'form', 'how differently the parts of the song are coloured: movement of five bands', 'loudness of whole song'),
}
ZONES = {'sub': (30, 60), 'bass': (60, 150), 'warm': (150, 400), 'body': (400, 1200), 'bite': (1200, 3500), 'sheen': (3500, 8000), 'air': (8000, 14000)}
db = lambda p: 10 * np.log10(np.maximum(p, 1e-12))


def load(path, a=0, d=None):
    cut = ['-ss', str(a)] * bool(a) + ['-t', str(d)] * bool(d)
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', *cut, '-i', str(path), '-map', '0:a:0', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


# ---- loudness

def weigh(x):
    """K weighting at 44.1 kHz"""
    def shelf(f, g, q): A = 10 ** (g / 40); w = 2 * np.pi * f / SR; c, s = np.cos(w), np.sin(w) / 2 / q * 2 * np.sqrt(A); return [A * (A + 1 + (A - 1) * c + s), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - s)], [A + 1 - (A - 1) * c + s, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - s]
    def high(f, q): w = 2 * np.pi * f / SR; c, s = np.cos(w), np.sin(w) / 2 / q; return [(1 + c) / 2, -1 - c, (1 + c) / 2], [1 + s, -2 * c, 1 - s]
    for b, a in (shelf(1681.97, 3.99984, .7071752), high(38.1355, .5003270)): x = lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)
    return x


def loudness(x):
    """(integrated LUFS, level of every 3 s in steps of 1 s)"""
    e = (weigh(x) ** 2).sum(1); c = np.concatenate([[0], np.cumsum(e)])
    win = lambda w, h: np.array([(c[i + w] - c[i]) / w for i in range(0, max(1, len(e) - w + 1), h)]) if len(e) >= w else np.array([e.mean()])
    b = win(int(.4 * SR), int(.1 * SR)); g = b[db(b) - .691 > -70]; g = b if not len(g) else g; g = g[db(g) > db(g.mean()) - 10]; s = win(3 * SR, SR)
    return float(db(g.mean()) - .691), db(s) - .691


# ---- an ear: 30 bands as wide as a cochlea's, their envelopes at 4 kHz

erb = lambda f: 21.4 * np.log10(1 + .00437 * f)
hz = lambda e: (10 ** (e / 21.4) - 1) / .00437
CENTRE = hz(np.linspace(erb(60), erb(12500), 30)); RATE = 4000


def cochlea(y):
    """complex envelopes (bands, time) of one channel"""
    n = len(y); F = np.fft.rfft(y); f = np.arange(len(F)) * SR / n; m = int(n * RATE / SR); step = erb(CENTRE[1]) - erb(CENTRE[0]); Z = np.zeros((len(CENTRE), m), np.complex64)
    for i, c in enumerate(CENTRE):
        lo, hi = hz(erb(c) - step), hz(erb(c) + step); a, b = np.searchsorted(f, [max(lo, 20), min(hi, SR / 2 - 1)]); k = np.arange(a, b); w = np.cos(np.pi / 2 * (erb(f[a:b]) - erb(c)) / step); mid = int(round(c * n / SR))
        S = np.zeros(m, np.complex128); S[(k - mid) % m] = F[a:b] * w; Z[i] = np.fft.ifft(S) * (2 * m / n)
    return Z


def smooth(E, rate, to):
    """means over blocks: envelopes from `rate` to about `to` values a second"""
    k = int(round(rate / to)); n = E.shape[-1] // k * k
    return E[..., :n].reshape(*E.shape[:-1], -1, k).mean(-1), rate / k


def rough_fluct(Z):
    """asper-like roughness and 4 Hz fluctuation of one ear: depth of modulation in every band, weighted by the speed the ear minds most, by its loudness, and by whether neighbours agree"""
    E = np.abs(Z); n = E.shape[1]; F = np.fft.rfft(E, axis=1); f = np.fft.rfftfreq(n, 1 / RATE); mean = E.mean(1) + 1e-9; loud = mean ** .5; share = loud / loud.max()
    r = np.maximum(f, 1e-3) / 70; H = np.where(f < 400, r * np.exp(1 - r), 0); g = np.maximum(f, 1e-3) / 4; G = np.where((f > .3) & (f < 30), 1 / (.5 * (g + 1 / g)), 0)
    R = np.fft.irfft(F * H, n, axis=1); K = np.array([(R[i] * R[i + 1]).mean() / np.sqrt((R[i] ** 2).mean() * (R[i + 1] ** 2).mean() + 1e-20) for i in range(len(E) - 1)]); K = np.clip((np.concatenate([[K[0]], K]) + np.concatenate([K, [K[-1]]])) / 2, 0, 1)
    # in blocks of a quarter second, so that a pause is not a modulation
    w = RATE // 4; b = n // w; rms = np.sqrt((R[:, :b * w].reshape(len(E), b, w) ** 2).mean(2)); mb = E[:, :b * w].reshape(len(E), b, w).mean(2); on = mb > .1 * mean[:, None]
    depth = np.where(on, np.minimum(rms / (mb + 1e-9), 1), 0).sum(1) / np.maximum(on.sum(1), 1)
    slow = np.minimum(np.sqrt((np.fft.irfft(F * G, n, axis=1) ** 2).mean(1)) / mean, 1.5)
    return float(((depth * share) ** 2 * (.3 + .7 * K)).sum() * .3), float((slow * share).sum() / share.sum())


def texture(E, rate=400):
    """The statistics of McDermott and Simoncelli: envelopes squeezed as in the ear; per band mean, spread, lean, and speed of movement; and how bands move together."""
    e, r = smooth(E, RATE, rate); e = e ** .3; m = e.mean(1); d = e - m[:, None]; s = d.std(1) + 1e-9; f = np.fft.rfftfreq(e.shape[1], 1 / r); P = np.abs(np.fft.rfft(d * np.hanning(e.shape[1]), axis=1)) ** 2
    edge = [.5, 1, 2, 4, 8, 16, 32, 64, 128]; M = np.array([P[:, (f >= a) & (f < b)].sum(1) for a, b in zip(edge, edge[1:])]).T; M = db(M / P[:, f >= .5].sum(1, keepdims=True))
    return {'mean': 20 / .3 * np.log10(m + 1e-9), 'spread': s / m, 'lean': (d ** 3).mean(1) / s ** 3, 'speed': M, 'corr': np.corrcoef(d)}


# ---- time

def flux(x, lo=30, hi=14000, hop=256):
    """how much louder every moment is than the one before, in dB, over 24 bands"""
    y = np.pad(x, 512); w = np.hanning(1024); T = (len(y) - 1024) // hop; S = np.empty((T, 513), np.float32)
    for a in range(0, T, 4096): i = np.arange(a, min(T, a + 4096)); S[i] = np.abs(np.fft.rfft(y[i[:, None] * hop + np.arange(1024)] * w, axis=1)) ** 2
    f = np.arange(513) * SR / 1024; e = np.unique(np.searchsorted(f, hz(np.linspace(erb(lo), erb(hi), 25)))); L = np.stack([S[:, a:max(b, a + 1)].mean(1) for a, b in zip(e, e[1:])], 1); L = db(L + L.mean(0) * 1e-3 + 1e-9)
    D = L[2:] - maximum_filter1d(L, 3, axis=1)[:-2]; return np.maximum(D, 0).mean(1), SR / hop


def onsets(x, lo=30, hi=14000, least=2.):
    o, r = flux(x, lo, hi); base = median_filter(o, int(r * .5) | 1); p, _ = find_peaks(o, distance=int(r * .045)); p = p[o[p] > base[p] + least]; p = p[(p > 0) & (p < len(o) - 1)]
    a, b, c = o[p - 1], o[p], o[p + 1]; return (p + .5 * (a - c) / np.minimum(a - 2 * b + c, -1e-6) + 1) / r, b - base[p], o, r


def beat(t, w, secs):
    """tempo and (swung) grid from the phases of the onsets, in stretches of 12 s so that a band may drift"""
    none = dict(tempo=np.nan, swing=np.nan, loose=np.nan, pulse=0.)
    if len(t) < 16: return none
    w = np.minimum(w, np.percentile(w, 90)); B = np.exp(np.arange(np.log(.3), np.log(1.05), .0015)); H = lambda t, w, T: np.abs((w * np.exp(2j * np.pi * t / np.atleast_1d(T)[:, None])).sum(1)) / w.sum()
    W = [(t[k], w[k]) for a in np.arange(0, max(1, secs - 8), 6.) if (k := (t >= a) & (t < a + 12)).sum() > 7]
    if not W: return none
    S = np.mean([H(*q, B) * .8 + H(*q, B / 2) + .6 * H(*q, B / 4) for q in W], 0) * np.exp(-.5 * (np.log2(60 / B / 105) / .5) ** 2); T = B[np.argmax(S)]
    def grid(U):
        """phases of all onsets within a pair of steps U seconds long, after finding the pair's exact length and start in every stretch"""
        out, clear = [], []
        for tt, ww in W:
            Q = U * np.exp(np.linspace(-.02, .02, 81)); s = H(tt, ww, Q) + .5 * H(tt, ww, Q / 2); q = Q[np.argmax(s)]; clear.append(max(H(tt, ww, q)[0], H(tt, ww, q / 2)[0])); p = (tt / q) % 1; g = np.linspace(0, 1, 60, endpoint=False)
            z = g[np.argmax([(ww * np.exp(-.5 * (((p - c + .5) % 1 - .5) * q / .012) ** 2)).sum() for c in g])]; p = (p - z + .5) % 1 - .5; n = p[np.abs(p) < .12]; out.append(np.stack([(p - np.median(n)) % 1 if len(n) else p % 1, ww, np.full(len(p), q)]))
        return np.concatenate(out, 1), float(np.mean(clear))
    best, swung = None, []
    for U in (T, T / 2, T / 4):                               # which steps are swung is not known: eighths in jazz, sixteenths in hip-hop
        if not .21 < U < .56: continue
        (p, v, q), clear = grid(U); off = (p > .4) & (p < .74); g = np.linspace(.42, .72, 121); sw = np.nan
        if off.sum() >= 10 and v[off].sum() > .07 * v.sum(): sw = g[np.argmax([(v[off] * np.exp(-.5 * ((p[off] - c) * q[off] / .009) ** 2)).sum() for c in g])]
        s = .5 if np.isnan(sw) else sw; d = np.min([np.abs(p), np.abs(p - 1), np.abs(p - s)], 0) * q * 1000; raw = np.average(np.exp(-.5 * (d / 12) ** 2), weights=v); fit = raw + (0 if np.isnan(sw) else .02) - .25 * (U < .27); d = d[d < 45]
        if raw > .7 and sw > .52: swung.append((raw, sw * 100, float(np.sqrt((d ** 2).mean()))))
        if best is None or fit > best[0]: best = fit, dict(tempo=60 / T, swing=sw * 100, loose=float(np.sqrt((d ** 2).mean())) if len(d) else np.nan, pulse=clear)
    if swung and best and not best[1]['swing'] > 52: _, best[1]['swing'], best[1]['loose'] = max(swung)
    return best[1] if best else none


# ---- harmony

def chroma(m, sr=22050, n=8192, hop=2756):
    """(time in steps of 1/8 s, 12), from the peaks between 55 and 1800 Hz"""
    m = np.pad(m, n // 2); T = (len(m) - n) // hop; w = np.hanning(n); f = np.fft.rfftfreq(n, 1 / sr); k = np.flatnonzero((f > 55) & (f < 1800)); C = np.zeros((T, 12))
    for t in range(T):
        S = np.abs(np.fft.rfft(w * m[t * hop:t * hop + n])); a, b, c = S[k - 1], S[k], S[k + 1]; p = (b > a) & (b >= c) & (b > .003 * S.max()); q = k[p]; d = .5 * (a[p] - c[p]) / (a[p] - 2 * b[p] + c[p] - 1e-12); F = (q + d) * sr / n
        C[t] = np.bincount((np.round(12 * np.log2(F / 440)).astype(int) + 9) % 12, b[p] ** .6 / np.maximum(F / 300, 1) ** .5, 12)
    return C


MAJOR, MINOR = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]), np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])


def harmony(C, stay=5):
    s = np.stack([np.convolve(c, np.ones(5) / 5, 'same') for c in C.T], 1); s = s / (np.linalg.norm(s, axis=1, keepdims=True) + 1e-9)
    tri = lambda third: np.array([1, 0, 0, third == 3, third == 4, 0, 0, .9, 0, 0, 0, 0], float); D = np.array([np.roll(tri(q), k) / np.linalg.norm(tri(q)) for q in (4, 3) for k in range(12)])
    L = (s @ D.T) * 12; A = L[0]; back = []
    for l in L[1:]: b = A.max() - stay; i = int(A.argmax()); back.append(np.where(A >= b, np.arange(24), i)); A = np.maximum(A, b) + l
    path = [int(A.argmax())]
    for b in reversed(back): path.append(int(b[path[-1]]))
    path = np.array(path[::-1]); c = np.nanmean(s, 0); z = lambda v: (v - v.mean()) / (v.std() + 1e-9); r = lambda P: max(float((z(c) * z(np.roll(P, k))).mean()) for k in range(12)); p = s[s.sum(1) > .5] ** 2; p = p / p.sum(1, keepdims=True); H = -(p * np.log(p + 1e-12)).sum(1) / np.log(12)
    return dict(chords=float((np.diff(path) != 0).sum() / (len(path) / 80)), key=max(r(MAJOR), r(MINOR)), colours=float(np.median(H)) if len(H) else np.nan), path


def wow(m, sr=22050, n=4096, hop=220):
    """cents that all partials move together: the median step of the strongest peaks from one moment to the next, added up, without anything slower than 2.5 s"""
    T = (len(m) - n - 1) // hop; w = np.hanning(n); f0 = np.arange(n // 2 + 1) * sr / n; lo, hi = np.searchsorted(f0, [150, 3000]); step = np.zeros(T); last = None
    for t in range(T):
        s = m[t * hop:t * hop + n + 1]; A, B = np.fft.rfft(w * s[:n]), np.fft.rfft(w * s[1:n + 1]); M = np.abs(A); k = np.arange(lo, hi); p = k[(M[k] > M[k - 1]) & (M[k] >= M[k + 1])]
        if not len(p): last = None; continue
        p = np.sort(p[np.argsort(-M[p])[:24]]); f = np.angle(B[p] * np.conj(A[p])) / 2 / np.pi * sr; f = np.maximum(f, 20)
        if last is not None:
            i = np.clip(np.searchsorted(last[0], f), 1, len(last[0]) - 1) if len(last[0]) > 1 else np.zeros(len(f), int); g = last[0]; j = np.where(np.abs(g[i] - f) < np.abs(g[i - 1] - f), i, i - 1); c = 1200 * np.log2(f / g[j]); ok = np.abs(c) < 12
            if ok.sum() > 3: o = np.argsort(c[ok]); W = np.cumsum((M[p][ok] ** .5)[o]); step[t] = c[ok][o][np.searchsorted(W, W[-1] / 2)]
        last = (f, M[p])
    r = sr / hop; y = np.cumsum(step); k = int(2.5 * r); y = y - np.convolve(np.pad(y, k // 2, 'edge'), np.ones(k) / k, 'same')[k // 2:k // 2 + len(y)]; y = np.convolve(y, np.ones(9) / 9, 'same'); b = int(2 * r)
    e = [y[a:a + b].std() for a in range(0, len(y) - b, b)]; return float(np.percentile(e, 40)) if e else np.nan


# ---- all together

def hear(x, whole=None, only=None):
    """x: samples by 2 at 44.1 kHz, at least 8 s. whole: what arc() says about the entire song."""
    x = np.asarray(x, np.float64); x = x - x.mean(0); out = {}; L, st = loudness(x); out['loud'] = L
    pk = np.array([np.abs(x[i * SR:(i + 3) * SR]).max() for i in range(len(st))]); out['crest'] = float(np.median(20 * np.log10(pk + 1e-9) - st)); x = x * 10 ** ((-20 - L) / 20); mid, side = x.mean(1), (x[:, 0] - x[:, 1]) / 2; secs = len(x) / SR
    # tone and width from one long spectrum
    n = 8192; w = np.hanning(n); M = S = 0; f = np.fft.rfftfreq(n, 1 / SR); flat = []
    for a in range(0, len(x) - n, n // 2): p, q = np.abs(np.fft.rfft(w * mid[a:a + n])) ** 2, np.abs(np.fft.rfft(w * side[a:a + n])) ** 2; M, S = M + p, S + q; z = (p + q)[(f > 1000) & (f < 8000)]; flat.append(z[:len(z) // 32 * 32].reshape(-1, 32) + 1e-12)
    k = len(range(0, len(x) - n, n // 2)) * (w ** 2).sum() * n / 2; part = lambda P, a, b: P[(f >= a) & (f < b)].sum() / k
    for z, (a, b) in ZONES.items(): out[z] = float(db(2 * (part(M, a, b) + part(S, a, b))) + 20)
    for z, a, b in (('low', 30, 150), ('mid', 200, 2500), ('high', 2500, 12000)): out['wide_' + z] = float(max(-40, db(part(S, a, b) / part(M, a, b))))
    F = np.array(flat); e = F.mean(2); out['noisy'] = float(np.average(db(np.exp(np.log(F).mean(2)) / e), weights=np.sqrt(e)))
    ears = [cochlea(x[:, 0]), cochlea(x[:, 1])]; rf = np.array([rough_fluct(Z) for Z in ears]).mean(0); out['rough'], out['fluct'] = float(rf[0]), float(rf[1])
    E = np.sqrt((np.abs(ears[0]) ** 2 + np.abs(ears[1]) ** 2) / 2); T = texture(E); use = (CENTRE > 150) & (CENTRE < 9000); out['sparse'] = float(T['spread'][use].mean()); c = T['corr'][np.ix_(use, use)]; i, j = np.triu_indices(len(c), 5); out['together'] = float(c[i, j].mean()); out['flicker'] = float(db((10 ** (T['speed'][(CENTRE > 1500) & use][:, 4:7] / 10)).sum(1)).mean())
    # sharpness: loudness per critical band, weighted towards the treble
    N = ((E ** 2).mean(1) + 1e-9) ** .23; bark = 13 * np.arctan(.00076 * CENTRE) + 3.5 * np.arctan((CENTRE / 7500) ** 2); g = np.where(bark > 15.8, .15 * np.exp(.42 * (bark - 15.8)) + .85, 1); dz = np.gradient(bark); out['sharp'] = float(.11 * (N * g * bark * dz).sum() / (N * dz).sum() * 1.0)
    e, r = smooth(E ** 2, RATE, 50); band = lambda a, b: db(e[(CENTRE >= a) & (CENTRE < b)].sum(0)); q = band(200, 10000); out['floor'] = float(np.percentile(q, 5) - np.median(q)); quiet = q <= np.percentile(q, 10); out['hiss'] = float(db((10 ** (band(5000, 12600)[quiet] / 10)).mean()) + 20)
    low, mids, high = band(40, 125), band(500, 5000), band(1500, 6000); out['kick'] = float(np.percentile(low, 95) + 20); out['crack'] = float(np.percentile(high, 95) - np.percentile(high, 40))
    p, _ = find_peaks(mids, prominence=6, distance=5); fall = []
    for a in p: s = mids[a:a + 100]; h = np.flatnonzero(s < s[0] - 10); fall.append(h[0] * 1000 / r if len(h) else 2000.)
    out['hang'] = float(np.median(fall)) if len(fall) > 5 else 2000.
    t, s, _, _ = onsets(mid); out['hits'] = len(t) / secs; out.update(beat(t, s, secs))
    m = resample_poly(mid, 1, 2); out['wow'] = wow(m); C = chroma(m); h, _ = harmony(C); out.update(h); out.update(loops(E, C))
    n = 2048; hop = 1024; w = np.hanning(n); A = np.array([np.abs(np.fft.rfft(w * m[a:a + n]))[:750] for a in range(0, len(m) - n, hop // 2)], np.float32); H, Q = median_filter(A, (31, 1)), median_filter(A, (1, 31)); hp = Q ** 2 / (H ** 2 + Q ** 2 + 1e-12); out['drums'] = float(db((A ** 2 * hp).sum() / (A ** 2 * (1 - hp)).sum()))
    if whole is not None: out.update(form(whole))
    return ({k: float(out.get(k, np.nan)) for k in FEATURES}, T)


def loops(E, C):
    """how alike the music is to itself one loop later, and how long that loop is: 10 colours and 12 pitch classes, 8 times a second"""
    c = np.sqrt(C / (C.sum(1, keepdims=True) + 1e-9)); e = db(smooth(E ** 2, RATE, 8)[0]); e = np.stack([e[i:i + 3].mean(0) for i in range(0, 30, 3)], 1); n = min(len(c), len(e)); X = np.concatenate([(e[:n] - e[:n].mean(0)) / (e[:n].std() + 1e-9), (c[:n] - c[:n].mean(0)) / (c[:n].std() + 1e-9)], 1)
    X = np.stack([np.convolve(v, np.ones(3) / 3, 'same') for v in X.T], 1); v = (X ** 2).sum(1).mean(); lag = np.arange(16, min(260, n - 80)); r = np.array([(X[:-k] * X[k:]).sum(1).mean() / v for k in lag]) if len(lag) > 3 else np.array([np.nan]); k, _ = find_peaks(r)
    if not len(k) or not r[k].max() > 0: return {}
    k = k[r[k] >= .93 * r[k].max()]; return dict(loop=float(r[k].max()), loop_s=float(lag[k[0]] / 8))


def form(a):
    """from arc(): the shape of the whole song"""
    K, C, L = a['loud'], a['chroma'], a['level']; on = np.flatnonzero(K > np.percentile(K, 90) - 35)
    if len(on) < 40: return {}
    K, C, L = K[on[0]:on[-1] + 1], C[on[0]:on[-1] + 1], L[on[0]:on[-1] + 1]; run = lambda v, n: np.stack([np.convolve(c, np.ones(n) / n, 'valid') for c in v.reshape(len(v), -1).T], 1); p = db(run(10 ** (K / 10), 15))[4:-4, 0] if len(K) > 60 else db(run(10 ** (K / 10), 15))[:, 0]
    s = run(L - K[:, None], 8)[::4]; c = C ** .5; c = c / (np.linalg.norm(c, axis=1, keepdims=True) + 1e-9); c = c - c.mean(0); c = c / (np.linalg.norm(c, axis=1, keepdims=True) + 1e-9); G = c @ c.T; n = len(G); best = []
    for i in range(0, n - 8, 4):
        far = [np.trace(G[i:i + 8, j:j + 8]) / 8 for j in range(0, n - 8) if abs(i - j) >= 12]
        if far: best.append(max(far))
    return dict(when=float(np.argmax(p) / max(1, len(p) - 1)), climb=float(p.max() - p.min()), contrast=float(np.sqrt(((s - s.mean(0)) ** 2).mean())), repeat=float(np.median(best)) if best else np.nan)
