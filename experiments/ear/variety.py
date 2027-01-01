#!/usr/bin/env python3
"""python3 experiments/ear/variety.py <folder> [<folder> ...]   how much songs differ: which share of the differences the genre alone explains, how far songs of one genre vary against real ones, the mean gap to real ones,
and where in a song its loudest 15 seconds lie. Folders of ours.py (genre folders inside); the real recordings are always the first line."""
import pathlib, sys, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'tools/ear')); import ear
G = 'lofi postrock shoegaze breakcore phonk house sovietwave ambient synthpop trance'.split(); R = {g: ear.real(g) for g in G}; K = ear.COUNT
def explained(S):
    out = []
    for i in K:
        x = [s[np.isfinite(s[:, i]), i] for s in S.values()]; a = np.concatenate(x); m = a.mean(); t = ((a - m) ** 2).sum(); out.append(sum(len(v) * (v.mean() - m) ** 2 for v in x if len(v)) / t if t > 1e-9 else np.nan)
    return np.nanmedian(out)
def peaks(d, g):
    out = []
    for p in sorted(pathlib.Path(d, g).glob('*.arc.npz')):
        a = dict(np.load(p)); k = next((k for k in a if a[k].ndim == 1 and len(a[k]) > 10), None)
        if k: v = a[k]; out.append(100 * (np.argmax(np.convolve(v, np.ones(3) / 3, 'same')) + .5) / len(v))
    return out
sets = [('real', R, ear.REFS)] + [(d, {g: ear.folder(pathlib.Path(d) / g)[1] for g in G}, d) for d in sys.argv[1:]]
print(f'{"":14s}genre explains   ' + ' '.join(f'{g[:9]:>9s}' for g in G))
for name, S, d in sets:
    print(f'{pathlib.Path(name).name:14s}{100 * explained(S):8.0f} %')
    if name != 'real':
        print(f'{"  varies, real 1":30s} ' + ' '.join(f'{np.nanmedian((ear.iqr(S[g]) / np.maximum(ear.iqr(R[g]), 1e-6))[K]):9.2f}' for g in G)); print(f'{"  mean gap to real":30s} ' + ' '.join(f'{np.nanmean(np.abs(ear.gaps(S[g], R[g], turns=2)[2][K])):9.2f}' for g in G))
    P = {g: peaks(d, g) for g in G}; print(f'{"  loudest at %, quartiles":30s} ' + ' '.join(f'{"-".join(str(round(v)) for v in np.percentile(P[g], [25, 75])) if P[g] else "":>9s}' for g in G))
