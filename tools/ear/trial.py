#!/usr/bin/env python3
"""Does the ear deserve trust? <ours> is a folder that ours.py filled, one folder for each genre, songs ear0, ear1, ...

  python3 tools/ear/trial.py genres [ours]   guesses the genre of every real recording from all others (none by the same author among them), then of our own songs
  python3 tools/ear/trial.py truth <ours>    tempo, swing and chord changes of our own songs, which we know, against what the ear hears
  python3 tools/ear/trial.py known <ours>    does something with a known effect to ten songs (mp3, wow, hall, hiss, ...): does the right number move, and do the others stay?
  python3 tools/ear/trial.py halves          the first 40 seconds of real recordings against the next 40: a number that does not agree with itself is worth nothing"""
import concurrent.futures as cf, json, pathlib, subprocess, sys, tempfile
import ear
from hear import SR, hear, load
import numpy as np
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis
from sklearn.preprocessing import RobustScaler
from ear import FEATURES, KEYS, REFS, HERE

SRC = json.loads((HERE / 'sources.json').read_text())


def table(skip=()):
    F, G, A, N = [], [], [], []
    for g in dict.fromkeys(k.split('/')[0] for k in SRC):
        n, f, _ = ear.folder(REFS / g)
        for a, b in zip(n, f):
            if not SRC.get(f'{g}/{a}', {}).get('dropped'): F.append(b); G.append(g); A.append(str(SRC.get(f'{g}/{a}', {}).get('author') or a)); N.append(f'{g}/{a}')
    return np.array(F), np.array(G), np.array(A), N


def clean(F, med=None): med = np.nanmedian(F, 0) if med is None else med; return np.where(np.isfinite(F), F, med), med


def model(X, y): X, m = clean(X); s = RobustScaler().fit(X); c = LinearDiscriminantAnalysis(solver='lsqr', shrinkage='auto').fit(np.clip(s.transform(X), -4, 4), y); return lambda Z: c.predict_proba(np.clip(s.transform(clean(Z, m)[0]), -4, 4)), c.classes_


def guess(F, G, A, cols):
    P = np.zeros((len(F), len(set(G))))
    for i in range(len(F)): t = A != A[i]; p, c = model(F[t][:, cols], G[t]); P[i] = p(F[i:i + 1, cols])
    return c[P.argmax(1)], P, c


def genres(ours=None):
    F, G, A, N = table(); names = list(dict.fromkeys(G)); groups = {k: FEATURES[k][2] for k in KEYS}; all_ = [i for i, k in enumerate(KEYS) if groups[k] != 'level']; base = max(np.mean(G == g) for g in names)
    print(f'{len(F)} recordings, {len(set(A))} authors, {len(names)} genres. Always guessing the commonest genre: {base:.0%}')
    for t, c in [('all but the two about level', all_), *((g, [i for i, k in enumerate(KEYS) if groups[k] == g]) for g in ('level', 'tone', 'touch', 'space', 'rhythm', 'notes', 'form'))]:
        y, P, cl = guess(F, G, A, c); ok = y == G; top2 = np.mean([g in cl[np.argsort(-p)[:2]] for g, p in zip(G, P)]); se = np.sqrt(ok.mean() * (1 - ok.mean()) / len(ok)); print(f'  {t:32s} right {ok.mean():.0%} (+-{1.64 * se:.0%})  among the first two {top2:.0%}')
        if c is all_: keep = y, P, cl
    r = np.random.default_rng(0); null = [np.mean(guess(F, r.permutation(G), A, all_)[0] == G) for _ in range(5)]; print(f'  with the genres shuffled          right {np.mean(null):.0%}')
    y, P, cl = keep; print('\nreal recordings, row = what it is, column = what the ear says\n' + ' ' * 11 + ''.join(n[:6].rjust(7) for n in names))
    for g in names: print(f'{g:11s}' + ''.join(f'{np.sum((G == g) & (y == h)) or ".":>7}' for h in names))
    if ours:
        p, cl = model(F[:, all_], G); print('\nour songs, row = what they are meant to be\n' + ' ' * 11 + ''.join(n[:6].rjust(7) for n in names))
        for g in names: O = ear.folder(f'{ours}/{g}')[1]; q = cl[p(O[:, all_]).argmax(1)]; print(f'{g:11s}' + ''.join(f'{np.sum(q == h) or ".":>7}' for h in names))


def truth(ours):
    G = [p.name for p in sorted(pathlib.Path(ours).iterdir()) if p.is_dir()]; T = json.loads(subprocess.run(['node', HERE / 'truth.mjs', ','.join(G), '12'], capture_output=True, text=True, check=True).stdout); R = {}
    for g in G: n, F, _ = ear.folder(f'{ours}/{g}'); R.update({f'{g}/{a}': dict(zip(KEYS, f)) for a, f in zip(n, F)})
    K = [k for k in T if k in R]; B = [k for k in K if np.isfinite(R[k]['tempo']) and not k.startswith('ambient')]; near = lambda k, f: abs(R[k]['tempo'] / T[k]['bpm'] / f - 1) < .02
    print(f"tempo right {sum(near(k, 1) for k in B)}, double or half {sum(near(k, 2) or near(k, .5) for k in B)}, of {len(B)}"); S = [k for k in B if T[k]['swing16'] and np.isfinite(R[k]['swing'])]
    d = np.array([R[k]['swing'] - T[k]['swing16'] for k in S]); print(f'swing within 2 %: {np.sum(np.abs(d) <= 2)} of {len(S)}'); a, b = (np.array([q[k]['chords'] for k in K]) for q in (T, R)); r = np.corrcoef(a.argsort().argsort(), b.argsort().argsort())[0, 1]; print(f'chord changes per 10 s: usual error {np.median(np.abs(a - b)):.1f}, rank correlation {r:.2f}')
    for g in G: k = [i for i, q in enumerate(K) if q.startswith(g + '/')]; print(f'  {g:11s} true {np.median(a[k]):.1f}  heard {np.median(b[k]):.1f}')


def ff(x, *args):
    import soundfile as sf
    with tempfile.TemporaryDirectory() as T: sf.write(T + '/a.wav', np.clip(x, -1, 1), SR); subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', T + '/a.wav', *args, T + '/b.mp3'], check=True); return load(T + '/b.mp3').astype(float)


def wow(x, cents=10, f=.8): t = np.arange(len(x)) / SR; d = cents / 1200 * np.log(2) / (2 * np.pi * f) * np.sin(2 * np.pi * f * t) * 2 ** .5; return np.stack([np.interp(t + d, t, x[:, i]) for i in (0, 1)], 1)


def hall(x, level=-6, secs=2.5):
    from scipy.signal import fftconvolve
    n = int(secs * SR); h = np.random.default_rng(1).standard_normal((n, 2)) * 10 ** (-3 * np.arange(n) / n)[:, None]; w = np.stack([fftconvolve(x.mean(1), h[:, i])[:len(x)] for i in (0, 1)], 1); return x + w * 10 ** (level / 20) * np.sqrt((x ** 2).mean() / (w ** 2).mean())


def dull(x):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(1, 3000, fs=SR, output='sos'), x, axis=0)


DO = {'as it is': lambda x: x, 'mp3 128': lambda x: ff(x, '-b:a', '128k'), 'mp3 192': lambda x: ff(x, '-b:a', '192k'), '8 dB down': lambda x: x * .4, 'clipped': lambda x: np.tanh(x * 3) * .8, 'wow 10 c': wow, 'hall': hall, 'hiss -45': lambda x: x + np.random.default_rng(2).standard_normal(x.shape) * .0056,
      'sides +4': lambda x: x.mean(1, keepdims=True) + (x - x.mean(1, keepdims=True)) * 1.585, 'dull 3k': dull}


def done(job): p, n = job; f = hear(DO[n](load(p).astype(float)))[0]; return [f[k] for k in KEYS]


def known(ours):
    P = [p / 'ear3.flac' for p in sorted(pathlib.Path(ours).iterdir()) if p.is_dir()]
    with cf.ProcessPoolExecutor(7) as ex: F = np.array(list(ex.map(done, [(p, n) for n in DO for p in P])), float).reshape(len(DO), len(P), -1)
    d = (F[1:] - F[0]) / np.array([FEATURES[k][1] for k in KEYS]); print('median change, in units of what is worth talking about\n' + ' ' * 10 + ''.join(n.rjust(10) for n in list(DO)[1:]))
    for i, k in enumerate(KEYS):
        if np.isfinite(d[:, :, i]).any(): print(f'{k:10s}' + ''.join(f'{v:10.1f}' if abs(v) >= .3 else '         .' for v in np.nanmedian(d[:, :, i], 1)))


def two(p): x = load(p); n = len(x) // 2; return [[f[k] for k in KEYS] for f in (hear(x[:n])[0], hear(x[n:])[0])]


def halves():
    from scipy.stats import spearmanr
    with cf.ProcessPoolExecutor(7) as ex: R = np.array(list(ex.map(two, sorted(REFS.glob('*/*.flac'))[::2])), float)
    print(' '.join(f'{k} {spearmanr(R[:, 0, i], R[:, 1, i], nan_policy="omit")[0]:.2f}' for i, k in enumerate(KEYS) if np.isfinite(R[:, 0, i]).sum() > 20))


if __name__ == '__main__':
    todo = {'genres': genres, 'truth': truth, 'known': known, 'halves': halves}.get((sys.argv + [''])[1])
    todo(*sys.argv[2:]) if todo else sys.exit(__doc__)
