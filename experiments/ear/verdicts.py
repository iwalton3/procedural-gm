#!/usr/bin/env python3
"""python3 experiments/ear/verdicts.py <folder of render.sh> <main checkout>   does the ear agree with what Izzie said about sounds they heard? Clips one by one, then whole genres before and after"""
import concurrent.futures as cf, pathlib, sys
H = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(H / 'tools/ear'))
import ear
import numpy as np
from ear import FEATURES, KEYS
from hear import hear, load
S, M = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); g = lambda d, q: sorted(d.glob(q))
CLIPS = {**{f'gaze {n}': [M / f'listening/gaze/audio/{n}.mp3'] for n in ('both', 'arm', 'longer', 'old', 'all', 'tuned')},
    **{f'{i} {n}': g(S / f'wt-{w}/out', f'{q}*') for i, q in (('violin', 'held_x_violin'), ('cello', 'held_x_cello'), ('natural', 'vow_natural'), ('idol', 'vow_idol')) for n, w in (('before', 'body0'), ('after', 'body1'))},
    'violin real': g(M / 'refs/vsco', 'LLVln*'), 'singers real': g(M / 'refs/vocalset', 'f*_long_*')[:20], 'vocoder before': [S / 'idol-now.wav'], 'vocoder after': [S / 'idol-drift.wav'],
    **{f'{k} {n}': [M / f'listening/round3/audio/hiss-{n}.mp3'] if k == 'hiss' else [S / f'wt-cast0/listening/round4/audio/fry-{n}.mp3'] for k in ('hiss', 'creak') for n in ('before', 'after')}}


def clip(k): return k, dict(hear(np.concatenate([load(p) for p in CLIPS[k]]))[0])


def distance(A, R, cols, r=np.random.default_rng(0)):
    def one(a, q): return np.nanmean(np.abs((np.nanmedian(a, 0) - np.nanmedian(q, 0)) / ear.spread(q))[cols])
    return one


if __name__ == '__main__':
    with cf.ProcessPoolExecutor(7) as ex: C = dict(ex.map(clip, CLIPS))
    R = ear.real('shoegaze'); m, s = np.nanmedian(R, 0), ear.spread(R); sound = [i for i, k in enumerate(KEYS) if FEATURES[k][2] in ('level', 'tone', 'space', 'touch') or k in ('drums', 'kick', 'crack')]
    print('Shoegaze guitars. Izzie: arm and longer very good, both good; old good; all strange, maybe muffled; tuned muffled, a choir'); use = [i for i in sound if FEATURES[KEYS[i]][2] != 'level']
    for n in ('both', 'arm', 'longer', 'old', 'all', 'tuned'): f = C[f'gaze {n}']; print(f"  {n:7s} bite {f['bite']:6.1f} dB   distance from real shoegaze {np.nanmean(np.abs((np.array([f[k] for k in KEYS]) - m) / s)[use]):.2f}")
    print('Single voices, flicker of the treble (dB). Izzie: violins metallic, singers buzzy before; approved after'); show = lambda *n: print('  ' + '   '.join(f"{x} {C[x]['flicker']:.1f}" for x in n))
    show('violin before', 'violin after', 'violin real'); show('cello before', 'cello after'); show('natural before', 'natural after', 'idol before', 'idol after', 'singers real'); w = np.array([FEATURES[k][1] for k in KEYS])
    for a, t in (('vocoder', 'vocoder vibes; after: chosen'), ('hiss', 'air leaking out of a small tube; after: chosen'), ('creak', 'creaks in low notes; after: chosen')):
        f, h = (np.array([C[f'{a} {n}'][k] for k in KEYS]) for n in ('before', 'after')); d = (h - f) / w; o = [i for i in np.argsort(-np.abs(np.nan_to_num(d))) if abs(np.nan_to_num(d[i])) > .8 and KEYS[i] not in ('sub', 'bass', 'kick', 'loose', 'swing', 'tempo')]; print(f'{a}: {t}. The ear: ' + (', '.join(f'{KEYS[i]} {f[i]:.2f} -> {h[i]:.2f}' for i in o) or 'no difference'))
    print('Whole genres before and after the new instruments and mixes, 12 songs each, same notes: mean distance of the sound from real recordings'); r = np.random.default_rng(0)
    for n, said in (('phonk', '"Yes! It\'s more encompassing now"'), ('breakcore', '"it is better now"'), ('shoegaze', '"close to ideal now"'), ('sovietwave', '"The synths are so much better"'), ('postrock', '"Yes, I think it\'s better now"')):
        A, B, R = ear.folder(S / 'before' / n)[1], ear.folder(S / 'ours' / n)[1], ear.real(n); far = distance(A, R, sound); t = [far(B[j], q) - far(A[j], q) for _ in range(300) for j, q in [(r.integers(0, len(A), len(A)), R[r.integers(0, len(R), len(R))])]]; print(f'  {n:11s}{far(A, R):.2f} -> {far(B, R):.2f}   change {np.mean(t):+.2f} [{np.percentile(t, 5):+.2f} {np.percentile(t, 95):+.2f}]   {said}')
    A, B, R = ear.folder(S / 'drums0/breakcore')[1], ear.folder(S / 'ours/breakcore')[1], ear.real('breakcore'); print('Breakcore drums, asked to be louder: ' + ', '.join(f'{k} {np.median(A[:, i]):.1f} -> {np.median(B[:, i]):.1f} (up in {np.sum(B[:, i] > A[:, i])} of {len(A)}, real {np.median(R[:, i]):.1f})' for k in ('drums', 'crack', 'kick') for i in [KEYS.index(k)]))
