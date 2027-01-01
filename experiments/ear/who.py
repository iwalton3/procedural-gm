#!/usr/bin/env python3
"""python3 experiments/ear/who.py <folder of who.mjs>   for every part: its share of the energy in each of the seven bands, and what it adds to the other numbers. Medians over the seeds."""
import concurrent.futures as cf, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'tools/ear'))
import ear
import numpy as np
from hear import FEATURES, SR, ZONES, hear, load


def job(p): x = load(p).astype(float); X = (np.abs(np.fft.rfft(x, axis=0)) ** 2).sum(1); f = np.fft.rfftfreq(len(x), 1 / SR); return tuple(p.stem.split('~')), hear(x)[0], {k: X[(f >= a) & (f < b)].sum() for k, (a, b) in ZONES.items()}


if __name__ == '__main__':
    with cf.ProcessPoolExecutor(7) as ex: R = {k: (f, z) for k, f, z in ex.map(job, sorted(pathlib.Path(sys.argv[1]).glob('*~*.wav')))}
    skip = set(ZONES) | {'loud', 'tempo', 'loop_s'}
    for g in dict.fromkeys(k[0] for k in R):
        print(g)
        for p in dict.fromkeys(k[2] for k in R if k[0] == g and k[2] != '-'):
            S = [k[1] for k in R if k[0] == g and k[2] == p]; share = {z: np.median([1 - R[g, s, p][1][z] / R[g, s, '-'][1][z] for s in S]) for z in ZONES}; adds = {k: np.median([R[g, s, '-'][0][k] - R[g, s, p][0][k] for s in S]) for k in FEATURES if k not in skip}
            print(f'  {p:7s}' + ' '.join(f'{z} {100 * v:.0f}%' for z, v in share.items() if v > .15) + '   ' + ' '.join(f'{k} {v:+.2f}' for k, v in adds.items() if abs(v) > 1.5 * FEATURES[k][1]))
