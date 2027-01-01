#!/usr/bin/env python3
"""An ear for a project where nobody working on the code can hear. How far to trust it: docs/research/ear.md.

  python3 tools/ear/ear.py explain                      what every number means
  python3 tools/ear/ear.py pair before.wav after.wav    two versions of one passage: what changed, and whether it is enough to notice
  python3 tools/ear/ear.py set <folder> <genre>         our songs in a folder against real recordings of a genre: the largest gaps
  python3 tools/ear/ear.py keep                         writes the numbers of the recordings to real.json, for people without them
  python3 tools/ear/ear.py both <folder> <folder> <genre>   did a change bring our songs closer to the real ones?
Folders hold wav, flac or mp3, best made by ours.py. Genres are the folders in refs/genres/; without them the numbers in real.json are used."""
import concurrent.futures as cf, hashlib, json, os, pathlib, sys
os.environ.setdefault('OMP_NUM_THREADS', '1'); os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import numpy as np
import warnings
HERE = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
from hear import CENTRE, FEATURES, hear, load
REFS, REAL, KEYS = HERE.parents[1] / 'refs/genres', HERE / 'real.json', list(FEATURES)
warnings.filterwarnings('ignore', 'All-NaN')
VERSION = hashlib.sha1((HERE / 'hear.py').read_text().split('\nZONES', 1)[1].encode()).hexdigest()[:12]      # of the computing part only
flat = lambda T: np.concatenate([T['mean'] - T['mean'].max(), T['spread'], T['lean'], T['speed'].ravel(), T['corr'][np.triu_indices(len(CENTRE), 1)]]).astype(np.float32)
COUNT = [i for i, k in enumerate(KEYS) if k not in ('loud', 'tempo', 'loop_s')]      # what goes into a mean
iqr = lambda F: np.subtract(*np.nanpercentile(F, [75, 25], axis=0))
BLOCKS = np.repeat(np.arange(5), [30, 30, 30, 240, 435])     # the five kinds of numbers in a texture


def one(p):
    p = pathlib.Path(p); a = p.with_suffix('.arc.npz'); f, T = hear(load(p), dict(np.load(a)) if a.exists() else None); return [f[k] for k in KEYS], flat(T)


def folder(path, files=None):
    """(names, features, textures) of every sound in a folder, computed once"""
    path = pathlib.Path(path); files = files or sorted(p for p in path.iterdir() if p.suffix in ('.wav', '.flac', '.mp3')); C = path / 'heard.npz'; known = {}
    if C.exists():
        d = np.load(C); known = {n: (f, x) for n, f, x in zip(d['names'], d['F'], d['X'])} if str(d['version']) == VERSION else {}
    todo = [p for p in files if p.name not in known]
    if todo:
        os.nice(5)
        with cf.ProcessPoolExecutor(7) as ex: known.update({p.name: r for p, r in zip(todo, ex.map(one, todo))})
        np.savez(C, version=VERSION, names=np.array(list(known)), F=np.array([v[0] for v in known.values()], np.float32), X=np.array([v[1] for v in known.values()], np.float32))
    return [p.stem for p in files], np.array([known[p.name][0] for p in files], float), np.array([known[p.name][1] for p in files], float)


def real(genre):
    return folder(REFS / genre)[1] if (REFS / genre).is_dir() else np.array(json.loads(REAL.read_text())[genre], float)


def spread(F): q = np.nanpercentile(F, [25, 75], axis=0); return np.maximum((q[1] - q[0]) / 1.349, .5 * np.array([FEATURES[k][1] for k in KEYS]))


def gaps(A, R, turns=400, seed=1):
    """for every feature: medians, gap in units of how much real ones vary, a 90 % interval of that gap, and how often one of ours lies above one of theirs (.5 = no difference)"""
    r = np.random.default_rng(seed); s = spread(R); med = lambda F: np.nanmedian(F, 0); d = (med(A) - med(R)) / s
    B = np.array([(med(A[r.integers(0, len(A), len(A))]) - med(R[r.integers(0, len(R), len(R))])) / s for _ in range(turns)]); lo, hi = np.nanpercentile(B, [5, 95], axis=0)
    over = np.array([np.nanmean((A[:, None, i] > R[None, :, i]) + .5 * (A[:, None, i] == R[None, :, i])) for i in range(len(KEYS))]); return med(A), med(R), d, lo, hi, over


def show_set(A, R, most=99):
    a, r, d, lo, hi, over = gaps(A, R); print(f'{len(A)} of ours, {len(R)} real. gap = how many times the usual spread among real ones; sure = large enough to notice, and the 90 % interval keeps away from 0\n{"":10s}{"ours":>8s}{"real":>8s}  {"unit":8s}{"gap":>6s}  90 %            what')
    for i in sorted(range(len(KEYS)), key=lambda i: -abs(np.nan_to_num(d[i])))[:most]:
        if not np.isfinite(d[i]): continue
        k = KEYS[i]; f = FEATURES[k]; print(f'{k:10s}{a[i]:8.2f}{r[i]:8.2f}  {f[0]:8s}{d[i]:+6.1f}  {lo[i]:+5.1f} to {hi[i]:+5.1f}{" sure" if lo[i] * hi[i] > 0 and abs(d[i]) > .8 and abs(a[i] - r[i]) > f[1] else "     "}  {f[3]}')
    print(f'\nmean size of the gaps: {np.nanmean(np.abs(d[COUNT])):.2f} (two halves of the real ones: about .5). Not a mark for quality, see ear.md\nours vary {np.nanmedian((iqr(A) / np.maximum(iqr(R), 1e-6))[COUNT]):.2f} times as much from song to song as real ones')


def pair(p, q):
    (f, x), (g, y) = one(p), one(q); print(f'{"":10s}{"first":>9s}{"second":>9s}{"change":>9s}  {"unit":8s} times what is worth talking about'); L = [(abs(b - a) / FEATURES[k][1], k, a, b) for k, a, b in zip(KEYS, f, g) if np.isfinite(a) and np.isfinite(b)]
    for t, k, a, b in sorted(L, reverse=True):
        if t > .5: print(f'{k:10s}{a:9.2f}{b:9.2f}{b - a:+9.2f}  {FEATURES[k][0]:8s}{t:5.1f}  {FEATURES[k][3]}')
    m = (x - y)[:30]; print('\ncolour, second against first, dB:', '  '.join(f'{c:.0f} Hz {-v:+.1f}' for c, v in list(zip(CENTRE, m - m.mean()))[1::3])); print(f'texture: {texture_gap(x, y):.2f} (mp3 alone .02, another guitar in the same passage .1, a violin from metallic to approved .2)')


def texture_gap(x, y):
    """distance of two textures: each kind of statistic counts the same (10 dB, or 1 in the unit of the statistic, is 1)"""
    u = np.array([10, .3, 1.5, 10, .5])[BLOCKS]; d = ((x - y) / u) ** 2; return float(np.sqrt(np.mean([d[BLOCKS == b].mean() for b in range(5)])))


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['explain']:
        for k, (u, w, g, s, src) in FEATURES.items(): print(f'{k:10s}{u:10s}{g:8s}{s}  [{src}]')
    elif a[:1] == ['pair'] and len(a) == 3: pair(*a[1:])
    elif a[:1] == ['keep']: REAL.write_text(json.dumps({g.name: [[None if not np.isfinite(v) else round(float(v), 3) for v in f] for f in real(g.name)] for g in sorted(REFS.iterdir()) if g.is_dir()}))      # after a change of hear.py or of the recordings
    elif a[:1] == ['set'] and len(a) == 3: show_set(folder(a[1])[1], real(a[2]))
    elif a[:1] == ['both'] and len(a) == 4:
        A, B, R = folder(a[1])[1], folder(a[2])[1], real(a[3]); da, db = gaps(A, R)[2], gaps(B, R)[2]; print(f'mean size of the gaps: first {np.nanmean(np.abs(da[COUNT])):.2f}, second {np.nanmean(np.abs(db[COUNT])):.2f}\n{"":10s} first second')
        for i in sorted(range(len(KEYS)), key=lambda i: abs(np.nan_to_num(db[i])) - abs(np.nan_to_num(da[i]))): print(f'{KEYS[i]:10s}{da[i]:+6.1f} {db[i]:+6.1f}  {FEATURES[KEYS[i]][3]}')
    else: sys.exit(__doc__)
