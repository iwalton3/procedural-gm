"""The shape of a whole song: one line of numbers per second. Small enough to keep when the song itself is thrown away."""
import numpy as np
from scipy.signal import resample_poly
EDGES = [30, 120, 400, 1500, 5000, 11000]


def arc(x, sr=44100):
    """x: samples by 2. level: dB of every second in five bands; chroma: energy of the 12 pitch classes, 55 to 2000 Hz; loud: dB after a K-like weighting."""
    m = resample_poly(x.mean(1), 1, 2).astype(np.float32); sr //= 2; n = 8192; hop = sr // 4; w = np.hanning(n)
    f = np.fft.rfftfreq(n, 1 / sr); k = (1 / (1 + (38 / np.maximum(f, 1)) ** 4)) * (1 + 1.5 / (1 + (1500 / np.maximum(f, 1)) ** 4))
    pc = (np.round(12 * np.log2(np.maximum(f, 1) / 440)) + 9).astype(int) % 12; use = (f > 55) & (f < 2000); band = [(f >= a) & (f < b) for a, b in zip(EDGES, EDGES[1:])]
    T = max(1, (len(m) - n) // hop // 4); L, C, K = np.zeros((T, 5)), np.zeros((T, 12)), np.zeros(T)
    for t in range(T):
        P = np.mean([np.abs(np.fft.rfft(w * m[(4 * t + j) * hop:(4 * t + j) * hop + n])) ** 2 for j in range(4)], 0)
        L[t] = [P[b].sum() for b in band]; K[t] = (P * k).sum(); C[t] = np.bincount(pc[use], np.sqrt(P[use]), 12)
    db = lambda a: 10 * np.log10(a + 1e-9)
    return {'level': db(L).astype(np.float32), 'loud': db(K).astype(np.float32), 'chroma': C.astype(np.float32)}
