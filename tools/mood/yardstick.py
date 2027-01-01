"""How much of a mood belongs to the artist, the album and the song in real music?

python3 -I tools/mood/yardstick.py refs/mood      (published tables only, no recordings; sources in docs/research/try-mood.md)

Shares from pairs of songs: half the mean squared difference of two songs of one album is what a song adds,
of two albums of one artist song + album, of two artists everything. Unbiased for groups of any size; every artist counts once.
"""
import csv, sys, math, random
from collections import defaultdict
from pathlib import Path
import numpy as np

csv.field_size_limit(10**9)
R = Path(sys.argv[1]); rng = np.random.default_rng(1)

def shares(rows, strata=False):
    """rows: (artist, album or None, stratum, value). Returns sd and shares song/album/artist (and genre, if strata)."""
    by = defaultdict(lambda: defaultdict(list)); st = {}
    for a, b, g, v in rows: by[a][b].append(v); st[a] = g
    same, other = [], []
    for a, bs in by.items():
        d = [np.subtract.outer(x, x)[np.triu_indices(len(x), 1)] for x in map(np.array, bs.values()) if len(x) > 1]
        if d: same.append(np.mean(np.concatenate(d) ** 2) / 2)
        L = [np.array(x) for x in bs.values()]
        if len(L) > 1: other.append(np.mean([np.mean(np.subtract.outer(L[i], L[j]) ** 2) / 2 for i in range(len(L)) for j in range(i)]))
    names = list(by); pick = lambda a: rng.choice(rng.choice(np.array(list(by[a].values()), dtype=object)) if len(by[a]) > 1 else next(iter(by[a].values())))
    groups = defaultdict(list)
    for a in names: groups[st[a]].append(a)
    far = lambda pool: np.mean([(pick(a) - pick(b)) ** 2 / 2 for a, b in (rng.choice(pool, 2, replace=False) for _ in range(6000))])
    total = far(names); s = np.mean(same); al = np.mean(other) if other else s
    if strata:
        big = [g for g in groups if len(groups[g]) >= 15]; w = np.array([len(groups[g]) for g in big], float); w /= w.sum()
        inside = np.mean([(pick(a) - pick(b)) ** 2 / 2 for a, b in (rng.choice(groups[big[rng.choice(len(big), p=w)]], 2, replace=False) for _ in range(6000))])
    else: inside = total
    return dict(sd=math.sqrt(total), song=s / total, album=(al - s) / total, artist=(inside - al) / total, genre=(total - inside) / total, artists=len(names), pairs=len(other), inside=(s / inside, (al - s) / inside, (inside - al) / inside))

def show(name, r): 
    i = r['inside']
    print(f"{name:14} sd {r['sd']:.2f} | song {100*r['song']:3.0f}% album {100*r['album']:3.0f}% artist {100*r['artist']:3.0f}% genre {100*r['genre']:3.0f}%  | inside one genre: song {100*i[0]:3.0f}% album {100*i[1]:3.0f}% artist {100*i[2]:3.0f}%  ({r['artists']} artists, {r['pairs']} with several albums)")

# FMA: album, artist and genre of every track; Echo Nest's estimates for 13,129 of them
T = {}
with open(R / 'fma/tracks.csv', newline='') as f:
    q = csv.reader(f); h1 = next(q); h2 = next(q); next(q); H = {(a, b): i for i, (a, b) in enumerate(zip(h1, h2))}
    for r in q: T[r[0]] = (r[H['artist', 'id']], r[H['album', 'id']], r[H['track', 'genre_top']], r[H['album', 'type']], r[H['album', 'date_released']][:10], r[H['track', 'number']])
E = {}
with open(R / 'fma/echonest.csv', newline='') as f:
    q = csv.reader(f); next(q); next(q); h = next(q); next(q)
    for r in q: E[r[0]] = {k: float(r[h.index(k)]) for k in ('valence', 'energy', 'acousticness', 'danceability', 'tempo')}
people = defaultdict(set)
for a, b, *_ in T.values(): people[b].add(a)
ok = [t for t in E if t in T and T[t][3] in ('Album', '') and len(people[T[t][1]]) == 1 and T[t][1]]
print(f'FMA with Echo Nest: {len(ok)} songs on albums by one artist')
for k in ('valence', 'energy', 'acousticness', 'danceability', 'tempo'):
    show(k, shares([(T[t][0], T[t][1], T[t][2] or '?', E[t][k]) for t in ok], True))

# Spread inside an artist: are some narrow and others wide?
def widths(rows, least=8):
    by = defaultdict(list)
    for a, v in rows: by[a].append(v)
    L = [(np.mean(v), np.var(v, ddof=1), len(v)) for v in by.values() if len(v) >= least]
    m, s2, n = map(np.array, zip(*L)); pooled = np.average(s2, weights=n - 1)
    # what the same sd for everybody would give by chance, from reshuffled residuals
    res = np.concatenate([np.array(v) - np.mean(v) for v in by.values() if len(v) >= least]); res *= math.sqrt(pooled / np.mean(res ** 2))
    fake = np.concatenate([[np.var(rng.choice(res, k), ddof=1) for k in n] for _ in range(50)])
    q = lambda x: ' '.join(f'{math.sqrt(v):.2f}' for v in np.quantile(x, [.1, .5, .9]))
    c = np.corrcoef(np.abs(m - np.median(m)), np.sqrt(s2))[0, 1]; all_ = math.sqrt(pooled + np.var(m)); z = np.quantile(m, [.1, .3, .7, .9]); place = [math.sqrt(np.mean(s2[(m >= lo) & (m < hi)])) / all_ for lo, hi in zip([-1e9, *z], [*z, 1e9])]
    print(f'   spread inside an artist (sd; 10%, median, 90%): {q(s2)}   by chance, were all alike: {q(fake)}   ({len(L)} artists; far from the middle against spread r {c:.2f})')
    print(f'   spread by where an artist lives, lowest tenth to highest, all songs = 1: ' + ' '.join(f'{x:.2f}' for x in place) + f'   artist middles: {np.std(m) / all_:.2f}')
for k in ('valence', 'energy'): print(k); widths([(T[t][0], E[t][k]) for t in ok])

# Careers: does the difference of two albums grow with the years between them?
def career(name, rows, bins):
    """rows: artist, year, value; half squared difference by years apart, artists count once per bin."""
    by = defaultdict(list)
    for a, y, v in rows: by[a].append((y, v))
    acc = [[] for _ in bins]
    for L in by.values():
        y = np.array([p[0] for p in L]); v = np.array([p[1] for p in L]); i, j = np.triu_indices(len(L), 1); dy = np.abs(y[i] - y[j]); d = (v[i] - v[j]) ** 2 / 2
        for n, (lo, hi) in enumerate(bins):
            m = (dy >= lo) & (dy <= hi)
            if m.any(): acc[n].append(d[m].mean())
    tot = np.var([v for _, _, v in rows])
    print(f'{name}: ' + ' | '.join(f'{lo:g}-{hi:g} y {np.mean(x)/tot:.2f}±{np.std(x)/math.sqrt(len(x))/tot:.2f} ({len(x)})' for (lo, hi), x in zip(bins, acc) if len(x) > 5) + '   (1 = two strangers)')
albums = defaultdict(list)
for t in ok:
    if T[t][4]: albums[T[t][0], T[t][1], T[t][4]].append(t)
print('\nCareers, FMA, album means')
for k in ('valence', 'energy'):
    career(k, [(a, int(d[:4]) + int(d[5:7]) / 12, np.mean([E[t][k] for t in ts])) for (a, _, d), ts in albums.items() if len(ts) >= 4], [(0, .99), (1, 2), (2.01, 4), (4.01, 8), (8.01, 30)])

# Deezer: valence and arousal from what listeners tagged; no albums, but years from the Million Song Dataset
D = [r for n in ('train', 'validation', 'test') for r in csv.DictReader(open(R / f'deezer/{n}.csv', newline=''))]
print(f'\nDeezer: {len(D)} songs, mood from listeners\' tags')
for k in ('valence', 'arousal'):
    rows = [(r['artist_name'], None, '', float(r[k])) for r in D]; x = shares(rows)
    print(f"{k:14} sd {x['sd']:.2f} | song and album {100*x['song']:3.0f}% artist and genre {100*(1-x['song']):3.0f}%  ({x['artists']} artists)"); widths([(a, v) for a, _, _, v in rows])
by = defaultdict(list)
for r in D: by[r['artist_name']].append((float(r['valence']), float(r['arousal'])))
A = [np.array(v) for v in by.values() if len(v) >= 8]
print(f"valence with arousal: r {np.corrcoef(np.array([a.mean(0) for a in A]).T)[0, 1]:.2f} between artists, {np.corrcoef(np.concatenate([a - a.mean(0) for a in A]).T)[0, 1]:.2f} between the songs of one artist")
Y = {}
p = R / 'msd/tracks_per_year.txt'
if p.exists():
    for line in open(p, errors='replace'):
        q = line.split('<SEP>')
        if len(q) == 4: Y[q[1]] = int(q[0])
    print(f"years for {sum(r['MSD_track_id'] in Y for r in D)} of {len(D)}")
    for k in ('valence', 'arousal'):
        career(k, [(r['artist_name'], Y[r['MSD_track_id']], float(r[k])) for r in D if r['MSD_track_id'] in Y], [(0, 0), (1, 2), (3, 5), (6, 10), (11, 20), (21, 60)])
