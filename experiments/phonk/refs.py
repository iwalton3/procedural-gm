#!/usr/bin/env python3
"""python3 experiments/phonk/refs.py [folder]   how wide recordings are, by band: side against middle in dB (0 all around, -20 a point), in their loudest and in their quietest third.
Also: how much quieter the quiet third is, tone by band against the whole, and crest (peak against loud passages). Defaults to refs/genres/phonk."""
import concurrent.futures as cf, pathlib, subprocess, sys, os
os.environ.setdefault('OMP_NUM_THREADS', '1')
import numpy as np
CUT = [30, 120, 300, 1000, 3000, 9000, 16000]; HERE = pathlib.Path(__file__).resolve().parents[2]
def one(p):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '2', '-ar', '44100', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2); N = 8192; w = np.hanning(N); f = np.fft.rfftfreq(N, 1 / 44100); b = [(f >= a) & (f < c) for a, c in zip(CUT, CUT[1:])]; M, S = [], []
    for a in range(0, len(x) - N, N): m, s = np.abs(np.fft.rfft((x[a:a+N, 0] + x[a:a+N, 1]) * w)) ** 2, np.abs(np.fft.rfft((x[a:a+N, 0] - x[a:a+N, 1]) * w)) ** 2; M.append([m[q].sum() for q in b]); S.append([s[q].sum() for q in b])
    M, S = np.array(M), np.array(S); e = (M + S)[:, 1:].sum(1); o = np.argsort(e); o = o[e[o] > e.max() * 1e-5]; k = len(o) // 3; db = lambda v: 10 * np.log10(v + 1e-12); side = lambda i: db(S[i].sum(0)) - db(M[i].sum(0)); T = (M + S).sum(0)
    return p.stem, side(o[-k:]), side(o[:k]), db(e[o[:k]].mean()) - db(e[o[-k:]].mean()), db(T / T.sum()), 20 * np.log10(np.abs(x).max() / np.sqrt(np.quantile((x ** 2).mean(1)[: len(x) // 4410 * 4410].reshape(-1, 4410).mean(1), .9)))
if __name__ == '__main__':
    d = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / 'refs/genres/phonk'; F = sorted(p for p in d.iterdir() if p.suffix in ('.flac', '.wav', '.mp3'))
    with cf.ProcessPoolExecutor(4) as ex: R = list(ex.map(one, F))
    print(' ' * 24, 'loud third, side to', *[f'{c:>5}' for c in CUT[1:]], ' quiet third       ', *[f'{c:>5}' for c in CUT[1:]], '  quieter by   tone', *[f'{c:>5}' for c in CUT[1:]], ' crest')
    row = lambda n, a, b, q, t, c: print(f'{n[:24]:24s}', ' ' * 19, *[f'{v:5.0f}' for v in a], ' ' * 19, *[f'{v:5.0f}' for v in b], f'{q:10.0f}', ' ' * 8, *[f'{v:5.0f}' for v in t], f'{c:6.1f}')
    for r in R: row(*r)
    row('median', *[np.median(np.array([r[i] for r in R]), 0) for i in range(1, 6)])
