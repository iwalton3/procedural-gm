# python3 experiments/scenes/alike.py <folder> ...   how alike the songs of one ambient artist are against songs of different ones, by what tools/ear hears (tone, touch, space, rhythm, notes). See render.mjs.
# alike: how often two songs by one artist, from different albums, are closer than two by different artists; 50% is chance. nearest: how often the closest song from another album is by the same artist.
import pathlib, sys, json, numpy as np; from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'tools/ear')); from hear import hear, load, FEATURES
SKIP = ('loud', 'loop_s', 'when', 'repeat', 'climb', 'contrast', 'tempo', 'loop'); K = [k for k in FEATURES if k not in SKIP]
def one(p): f, T = hear(load(p), None); return [f[k] for k in K] + list(T['mean'] - T['mean'].max())
def judge(names, X, key, within=None):
    good = np.isfinite(X).mean(0) > .8; n = int(good[:len(K)].sum()); X = X[:, good]; X = np.where(np.isfinite(X), X, np.nanmedian(X, 0)); Z = (X - X.mean(0)) / (X.std(0) + 1e-6); Z = np.concatenate([Z[:, :n] / np.sqrt(n), Z[:, n:] / np.sqrt(Z.shape[1] - n)], 1); D = np.sqrt(((Z[:, None] - Z[None]) ** 2).sum(-1)); who = [key(x) for x in names]; art = [x.split('-')[0] for x in names]; disc = [x.rsplit('-', 1)[0] for x in names]; same, other, near = [], [], []
    for i in range(len(names)):
        c = [j for j in range(len(names)) if disc[j] != disc[i]]; j = min(c, key=lambda j: D[i, j]); near.append(who[j] == who[i])
        for j in range(i):
            if disc[i] != disc[j] and (within is None or within(names[i]) == within(names[j])): (same if who[i] == who[j] else other).append(D[i, j])
    s, o = np.array(same), np.array(other); return (s[:, None] < o[None]).mean(), np.mean(near), np.mean([sum(who[j] == who[i] and disc[j] != disc[i] for j in range(len(names))) / sum(disc[j] != disc[i] for j in range(len(names))) for i in range(len(names))]), s.mean(), o.mean()
if __name__ == '__main__':
    for d in sys.argv[1:]:
        F = sorted(pathlib.Path(d).glob('*.wav'))
        with ProcessPoolExecutor(6) as E: X = np.array(list(E.map(one, F)))
        N = [f.stem for f in F]; I = {f.stem: json.loads(f.with_suffix('.json').read_text()) for f in F}
        for label, key in [('artist', lambda x: x.split('-')[0]), ('kind', lambda x: I[x]['kind']), ('scene', lambda x: (I[x].get('scene') or {}).get('name', '-'))]:
            if len({key(x) for x in N}) < 2: continue
            a, n, c, s, o = judge(N, X, key); w = judge(N, X, key, lambda x: I[x]['kind'])[0] if label != 'kind' else float('nan'); print(f'{d.split("/")[-1]:10} {len(N)} songs, by {label:7} alike {100 * a:4.0f}%  nearest {100 * n:4.0f}% (chance {100 * c:3.0f}%)  distance {s:.2f} against {o:.2f}, alike among songs of one kind {100 * w:.0f}%')
