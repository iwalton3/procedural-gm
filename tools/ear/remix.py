#!/usr/bin/env python3
"""How much of the distance could the mix alone close?  python3 tools/ear/remix.py <folder> <genre>

Gives all our songs in a folder the same equaliser (7 bands, at most 6 dB), the same width (3 bands, at most 6 dB) and as much limiting as brings them to the medians of the real
recordings, listens again, and says what is left: that part belongs to the instruments and the notes. A thought experiment, not a recipe: ears decide what sounds better."""
import concurrent.futures as cf, pathlib, sys
import ear
import numpy as np
from ear import KEYS, FEATURES
from hear import SR, ZONES, db, hear, load, loudness
Z = list(ZONES); MID = np.log([np.sqrt(a * b) for a, b in ZONES.values()]); W = ['wide_low', 'wide_mid', 'wide_high']; WMID = np.log([80, 700, 5500]); at = [KEYS.index(k) for k in Z]; wat = [KEYS.index(k) for k in W]


def mixed(job):
    p, eq, wide, crest = job; x = load(p).astype(float); f = np.log(np.maximum(np.fft.rfftfreq(len(x), 1 / SR), 20)); g = 10 ** (np.interp(f, MID, eq) / 20); w = 10 ** (np.interp(f, WMID, wide) / 20)
    M, S = np.fft.rfft(x.mean(1)) * g, np.fft.rfft((x[:, 0] - x[:, 1]) / 2) * g * w; m, s = np.fft.irfft(M, len(x)), np.fft.irfft(S, len(x)); y = np.stack([m + s, m - s], 1); y *= 10 ** ((-20 - loudness(y)[0]) / 20)
    if crest is not None:
        c = lambda y: (lambda t: np.median([20 * np.log10(np.abs(y[i * SR:(i + 3) * SR]).max() + 1e-9) - v for i, v in enumerate(t)]))(loudness(y)[1])
        for _ in range(6):
            over = c(y) - crest
            if over < .3: break
            top = np.percentile(np.abs(y), 99.99) * 10 ** (-over / 20 * .9); y = top * np.tanh(y / top); y *= 10 ** ((-20 - loudness(y)[0]) / 20)
    a = p.with_suffix('.arc.npz'); r = hear(y, dict(np.load(a)) if a.exists() else None)[0]; return [r[k] for k in KEYS]


if __name__ == '__main__':
    path, genre = pathlib.Path(sys.argv[1]), sys.argv[2]; names, O, _ = ear.folder(path); R = ear.real(genre); r = np.nanmedian(R, 0); eq, wide = np.zeros(7), np.zeros(3); files = [path / (n + '.flac') for n in names]; B = O
    with cf.ProcessPoolExecutor(7) as ex:
        for turn in range(2): b = np.nanmedian(B, 0); eq = np.clip(eq + r[at] - b[at], -6, 6); wide = np.clip(wide + r[wat] - b[wat], -6, 6); B = np.array(list(ex.map(mixed, [(p, eq, wide, r[KEYS.index('crest')] if turn else None) for p in files])), float)
    a, c = ear.gaps(O, R)[2], ear.gaps(B, R); use = ear.COUNT
    print(f'{genre}: equaliser ' + ', '.join(f'{k} {g:+.0f}' for k, g in zip(Z, eq)) + ' dB; sides ' + ', '.join(f'{k[5:]} {g:+.0f}' for k, g in zip(W, wide)) + f' dB; mean gap {np.nanmean(np.abs(a[use])):.2f} -> {np.nanmean(np.abs(c[2][use])):.2f}\n  left: ' + ', '.join(f'{KEYS[i]} {c[2][i]:+.1f}' for i in sorted(use, key=lambda i: -abs(np.nan_to_num(c[2][i]))) if abs(c[2][i]) > .8 and c[3][i] * c[4][i] > 0))
