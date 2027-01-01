#!/usr/bin/env python3
"""How whole songs are arranged, from the arcs that tools/ear keeps (one line of numbers a second): python3 arcs.py <folder> [folder ...]
A folder holds *.arc.npz. Numbers per song, then medians and the middle half. Low: 30 to 120 Hz, where kick and bass are. High: 5 to 11 kHz, where the hats are."""
import pathlib, sys
import numpy as np

COLS = ['secs', 'low from', 'high from', 'breaks', 'longest', 'no low %', 'changes/min', 'by', 'top at %', 'rise dB', 'last 15 s', 'bright', 'chords', 'same 8 s']
SAYS = {'low from': 'when kick or bass are first there, s', 'high from': 'the same for hats', 'breaks': 'stretches of 4 s or more without lows, after they came', 'changes/min': 'places where a band changes by over 4 dB for good', 'by': 'how many of 5 bands change there',
        'top at %': 'where the loudest 20 s are', 'rise dB': 'those against the first 20 s', 'last 15 s': 'against the song, dB', 'bright': 'how much 1.5 to 11 kHz wander against the rest, dB', 'chords': 'distance of the harmony from 2 s before, 0 to 1', 'same 8 s': 'how alike the harmony is to 8 bars before'}


def smooth(x, n): return np.convolve(np.pad(x, (n // 2, n - 1 - n // 2), mode='edge'), np.ones(n) / n, 'valid')


def song(p):
    d = np.load(p); L, K, C = d['level'].astype(float), d['loud'].astype(float), d['chroma'].astype(float); T = len(K); on = K > np.median(K) - 30; end = np.flatnonzero(on)[-1] + 1; L, K, C = L[:end], K[:end], C[:end]; T = len(K)
    ref = np.percentile(L, 70, axis=0); has = L > ref - 12; first = lambda b: int(np.flatnonzero(smooth(has[:, b].astype(float), 5) > .6)[0]) if has[:, b].any() else T
    low = smooth(has[:, 0].astype(float), 3) > .5; a = first(0); runs, n = [], 0
    for x in low[a:]:
        if x: runs.append(n); n = 0
        else: n += 1
    runs = [r for r in runs if r >= 4]
    # a change for good: the medians of the 6 s before and after differ
    w = 6; D = np.array([np.abs(np.median(L[t:t + w], 0) - np.median(L[t - w:t], 0)) for t in range(w, T - w)]) if T > 2 * w else np.zeros((1, 5)); big = (D > 4).sum(1); S = np.where(D.max(1) > 4, np.minimum(D, 15).sum(1), 0); spots = [t for t in range(len(S)) if S[t] > 0 and S[t] == S[max(0, t - 5):t + 6].max()]
    k20 = np.array([np.mean(10 ** (K[t:t + 20] / 10)) for t in range(max(1, T - 20))]); q = C / (np.linalg.norm(C, axis=1, keepdims=True) + 1e-9); c2 = (q[2:] * q[:-2]).sum(1); br = 10 * np.log10((10 ** (L[:, 3:] / 10)).sum(1) / (10 ** (L / 10)).sum(1)); lag = 16
    return [T, a, first(4), len(runs), max(runs, default=0), 100 * np.mean(~low[a:]), 60 * len(spots) / T, np.mean(big[spots]) if spots else 0, 100 * np.argmax(k20) / max(1, len(k20)), 10 * np.log10(k20.max() / k20[0]), 10 * np.log10(np.mean(10 ** (K[-15:] / 10)) / np.mean(10 ** (K / 10))), np.std(smooth(br, 5)), 1 - np.mean(c2), np.mean((q[lag:] * q[:-lag]).sum(1)) if T > lag else 1]


if __name__ == '__main__':
    print(*(f'{k}: {v}' for k, v in SAYS.items()), sep='\n')
    for f in sys.argv[1:]:
        P = sorted(pathlib.Path(f).glob('*.arc.npz')); R = np.array([song(p) for p in P]); print(f'\n{f}, {len(P)} songs\n' + ' ' * 22 + ''.join(c.rjust(12) for c in COLS))
        if '-v' in sys.argv or len(sys.argv) < 4:
            for p, r in zip(P, R): print(p.name[:20].ljust(22) + ''.join(f'{x:12.2f}' if abs(x) < 10 else f'{x:12.0f}' for x in r))
        for n, q in (('median', 50), ('a quarter below', 25), ('a quarter above', 75)): print(n.ljust(22) + ''.join(f'{x:12.2f}' if abs(x) < 10 else f'{x:12.0f}' for x in np.percentile(R, q, axis=0)))
