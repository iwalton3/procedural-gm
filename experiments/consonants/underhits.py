"""python3 -I experiments/consonants/underhits.py <out-*.json of underhits.mjs> ...   how many last Ts and Ds lie under a hit, and how far under the band"""
import sys, json, numpy as np
R = [r for f in sys.argv[1:] for r in json.load(open(f))]; print(len(R), 'last T and D in', len({(r['who'], r['no']) for r in R}), 'songs')
for p in 'TD':
    Q = [r for r in R if r['p'] == p]; h = [r for r in Q if r['hit']]; print(f"{p}: {len(Q)}, a hit from 40 ms before to 25 after {len(h)} = {100*len(h)/max(1, len(Q)):.0f} %, a snare or clap {100*np.mean([r['snare'] for r in Q]):.0f} %")
    for n, f in (('no hit', lambda r: not r['hit']), ('hat or shaker', lambda r: r['hit'] and not r['snare']), ('snare or clap', lambda r: r['snare'])):
        M = [r for r in Q if 'T' in r and f(r)]
        if len(M) > 3: d = np.array([r['T']-r['band'] for r in M]); print(f"   {n:14s} {len(M):4d} measured: against the band {np.median(d):+5.1f} dB (quarters {np.percentile(d, 25):+.0f} {np.percentile(d, 75):+.0f}), under it {100*np.mean(d < 0):3.0f} %, by over 6 {100*np.mean(d < -6):3.0f} %; the hit is {np.median([r['band']-r['around'] for r in M]):+.0f} over what is around it, 20 ms earlier the band is {np.median([r['earlier']-r['band'] for r in M]):+.0f}; room to the loudest hiss {np.median([r['top']-r['T'] for r in M]):.0f}")
