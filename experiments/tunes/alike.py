"""python3 -I experiments/tunes/alike.py <folder> [quick]      what our songs do more often, more evenly or more alike than old scores do, and than each other. alike.mjs writes the folder and calls this.
Times and lengths are in sixteenths. Every tune counts the same, however long. quick: without the classifiers (40 s). docs/research/what-we-overdo.md"""
import collections, glob, json, math, os, sys
import numpy as np
C = collections.Counter; DIR = sys.argv[1]; pct = lambda v, q=(10, 50, 90): '/'.join(f'{x:.3g}' for x in np.percentile(v, q)); head = lambda t: print(f'\n== {t}')

# ---- reading
def tune(x):
    """One line: the singer where somebody sings, else the highest note of whoever has the tune."""
    V, b = x['parts'].get('voice', []), x['bar']; busy = {u // b for t, d, _ in V for u in range(t, t + d)}; N = {t: (t, d, k) for t, d, k in V}
    for t, d, k in x['parts'].get('tune', []):
        if t // b not in busy and (t not in N or N[t][2] < k): N[t] = (t, d, k)
    L = sorted(N.values()); return [(t, min(d, L[i + 1][0] - t) if i + 1 < len(L) else d, k) for i, (t, d, k) in enumerate(L)]
def body(x): R = [(f * x['bar'], (f + b) * x['bar']) for r, b, f, _ in x['sections'] if r in ('a', 'c', 'x', 'l', 'b')]; return [n for n in x['tune'] if any(a <= n[0] < z for a, z in R)]
OURS = [json.loads(l) for f in sorted(glob.glob(os.path.join(DIR, 'ours.*.jsonl'))) for l in open(f)]
for x in OURS: x['tune'] = tune(x); x['body'] = body(x)
SCORES = [json.loads(l) for l in open(os.path.join(DIR, 'scores.jsonl'))] if os.path.exists(os.path.join(DIR, 'scores.jsonl')) else []
for x in SCORES:
    N = []
    for t, d, k in sorted(x['notes']):
        if d > 0 and (not N or t * 4 > N[-1][0] + .01): N.append((t * 4, d * 4, k))
    x['body'] = x['tune'] = N; x['bar'] = x['bar'] * 4
FM, Q = [[x for x in OURS if x['set'] == s] for s in ('fm', 'q')]; FOUR = [x for x in OURS if x['bar'] == 16]; EVEN = [x for x in SCORES if x['meter'] in ('4/4', '2/4')]
SETS = {'ours, an hour of 84 stations': [x for x in FM if x['bar'] == 16], 'ours, q0 to q1499': [x for x in Q if x['bar'] == 16], 'scores: songs, hymns, dances': [x for x in EVEN if x['kind'] != 'solo'], 'scores: one instrument': [x for x in EVEN if x['kind'] == 'solo']}
def clock(x, t): i = max(i for i, s in enumerate(x['sections']) if s[2] * x['bar'] <= t); s = x['t0'][i] + (t / x['bar'] - x['sections'][i][2]) * 240 / x['bpm'] * x['bar'] / 16; return f'{int(s // 60)}:{int(s % 60):02d}'
ends = lambda N, far=8, rest=4: [i for i, (a, b) in enumerate(zip(N, N[1:])) if b[0] - a[0] >= far or b[0] - a[0] - a[1] >= rest]
def breaths(N): E = ends(N); return [b - a for a, b in zip([-1] + E, E + [len(N) - 1])]
def eights(x):
    """Every eight bars of verse and chorus, or of a score from its first bar on: (bar they begin with, notes). Two-four time is stretched."""
    N, b = x['tune'], x['bar']; f = 16 / b; E = [(r[2] + i) for r in x['sections'] if r[0] in 'ac' and r[1] >= 8 for i in range(0, r[1] - 7, 8)] if 'sections' in x else range(int(N[0][0] // b), int(N[-1][0] // b) + 1, 8); out = []
    for e in E:
        W = [((t - e * b) * f, d * f, k) for t, d, k in N if e * b <= t < (e + 8) * b]
        if len(W) >= 8: out.append((e, W))
    return out
lands = lambda W: any(abs(t - 112) < .2 and d >= 9 for t, d, _ in W)
def longest(W): m = max(W, key=lambda n: (n[1], n[0])); return int(m[0] // 16), int(m[0] % 16)
def changes(x): c = x['chords']; return [u for i, u in enumerate(c) if not i or u[1:] != c[i - 1][1:]]
def zigzag(x):
    """Bars of the arpeggio with eight notes and more, and those that go up, down, up, down all the way."""
    B = collections.defaultdict(dict); n = []; z = []
    for t, _, k in x['parts'].get('arp', []): W = B[t // x['bar']]; W[t % x['bar']] = max(k, W.get(t % x['bar'], 0))
    for i, W in sorted(B.items()):
        if len(W) < 8: continue
        s = np.sign(np.diff([W[t] for t in sorted(W)])); n.append(i); z += [i] if all(a * b < 0 for a, b in zip(s, s[1:])) else []
    return n, z
steps = lambda N: [abs(b[2] - a[2]) for a, b in zip(N, N[1:])]

# ---- what a tune is like, in numbers
def features(N, bar):
    F = {}; io = [min(b[0] - a[0], 32) for a, b in zip(N, N[1:])]; iv = [b[2] - a[2] for a, b in zip(N, N[1:])]; gap = [b[0] - a[0] - a[1] for a, b in zip(N, N[1:])]; n = len(io); m = lambda L: float(np.mean(L)) if len(L) else 0.; mv = [v for v in iv if v]; a = [abs(v) for v in iv]; bars = max(1, (N[-1][0] - N[0][0]) / bar)
    for l in (1, 2, 3, 4, 6, 8, 12): F[f'notes {l} sixteenths apart'] = m([abs(v - l) < .01 for v in io])
    F['next to a note of the same length'] = m([p == q for p, q in zip(io, io[1:])]); F['three of the same length in a row'] = m([p == q == r for p, q, r in zip(io, io[1:], io[2:])]); c = np.array(list(C(round(v, 2) for v in io).values())) / n; F['different lengths (entropy)'] = float(-(c * np.log2(c)).sum())
    F['notes a bar'] = len(N) / bars; F['rests a bar'] = sum(g >= 2 for g in gap) / bars; E = ends(N, 8, 3); F['notes in one breath'] = float(np.median(breaths(N)))
    F['on the beat'] = m([t % 4 == 0 for t, _, _ in N]); F['on the half beat'] = m([t % 4 == 2 for t, _, _ in N]); F['held over the next beat'] = m([t % 4 != 0 and t % 4 + d > 4.5 for t, d, _ in N]); F['phrases begin in the last beat'] = m([N[i + 1][0] % bar >= bar - 4 for i in E]); F['phrases begin on beat 1'] = m([N[i + 1][0] % bar == 0 for i in E]); F['phrases end on beat 1'] = m([N[i][0] % bar == 0 for i in E]); F['phrases end beside the beat'] = m([N[i][0] % 4 != 0 for i in E])
    F['the same note again'] = m([v == 0 for v in a]); F['half steps'] = m([v == 1 for v in a]); F['whole steps'] = m([v == 2 for v in a]); F['thirds'] = m([v in (3, 4) for v in a]); F['fourths'] = m([v == 5 for v in a]); F['fifths and wider'] = m([v > 6 for v in a]); F['two steps the same way'] = m([p * q > 0 and abs(p) < 3 and abs(q) < 3 for p, q in zip(mv, mv[1:])]); F['there and back'] = m([p == -q for p, q in zip(mv, mv[1:])]); F['leap after leap'] = m([abs(p) > 2 and abs(q) > 2 for p, q in zip(mv, mv[1:])])
    W = collections.defaultdict(list); B = collections.defaultdict(list)
    for t, _, k in N: W[int(t // (8 * bar))].append(k); B[int(t // bar)].append((t % bar, k))
    F['range of eight bars'] = float(np.median([max(k) - min(k) for k in W.values() if len(k) > 5] or [12])); R = {i: tuple(t for t, _ in v) for i, v in B.items()}; F['rhythm of a bar was there two bars before'] = m([R.get(i - 2) == R[i] for i in R]); seen = set(); again = []
    for i in sorted(B): again.append(tuple(B[i]) in seen); seen.add(tuple(B[i]))
    F['a bar was there before, note for note'] = m(again); return F
def cut(x, n=96): N = x['body']; i = next((i for i, q in enumerate(N) if q[0] % x['bar'] == 0), 0); return N[i:i + n] if len(N) - i >= n else None

print(f"{len(FM)} songs of {len({x['station'] for x in FM})} stations ({sum(x['secs'] for x in FM) / 3600:.0f} hours), {len(Q)} of q0 .., {len(SCORES)} tunes of scores: {dict(C(x['kind'] for x in SCORES))}, {len(EVEN)} of them in 4/4 or 2/4")

head('1. where a tune comes to rest')
for k, L in SETS.items():
    E = [[W for _, W in eights(x)] for x in L]; E = [e for e in E if len(e) >= 3]; same = [C(longest(W) for W in e).most_common(1)[0][1] / len(e) for e in E]
    if E: print(f"{k:30s} {sum(map(len, E)):6d} eights; a long note from the first beat of the eighth bar on in {100 * np.mean([lands(W) for e in E for W in e]):.0f}%; tunes whose longest note is in the same place in three eights of four: {100 * np.mean([s >= .75 for s in same]):.0f}%")
def anywhere(x):
    """The same share for a score, with the eights beginning at whichever of eight bars suits it best: a pickup or a phrase of five bars must not count against it."""
    N, b = x['tune'], x['bar']; f = 16 / b; best = []
    for o in range(8):
        W = collections.defaultdict(list); a = (N[0][0] // b + o) * b
        for t, d, k in N:
            if t >= a: W[(t - a) // (8 * b)].append(((t - a) % (8 * b) * f, d * f, k))
        P = [longest(w) for w in W.values() if len(w) >= 8]; best += [C(P).most_common(1)[0][1] / len(P)] if len(P) >= 3 else []
    return max(best, default=None)
for k, L in list(SETS.items())[2:]:
    S = [s for s in map(anywhere, L) if s]; print(f"{k:30s} the same if the eights may begin anywhere: {100 * np.mean([s >= .75 for s in S] or [0]):.0f}%")
hour = collections.defaultdict(lambda: [0, 0])
for x in FM: hour[x['station']][0] += sum(lands(W) for _, W in eights(x)) if x['bar'] == 16 else 0; hour[x['station']][1] += x['secs'] / 3600
print('an hour of a station:', pct([a / b for a, b in hour.values()]), 'times;  by genre, % of eights:', ', '.join(f'{g} {v:.0f}' for v, g in sorted(((100 * np.mean([lands(W) for x in FOUR if x['genre'] == g for _, W in eights(x)] or [0]), g) for g in {x['genre'] for x in FOUR}), reverse=True)))

def gives(x):
    """Where a note is held over a bar line and then gives way by a step to a note that is held as well: the one move of songs that begin with a chain of chords (voices() in radio/v2/ways.js)."""
    return [u for (t, d, k), (u, e, m) in zip(x['tune'], x['tune'][1:]) if t <= u // 16 * 16 and u % 16 <= 4 and u // 16 * 16 - t <= 8 and 1 <= abs(m - k) <= 2 and e >= 6 and u - t - d <= 1]
def rate(x): T = gives(x); return len(T) / x['secs'] * 60, np.mean([any(8 < u - t < 24 for u in T) for t in T]) if T else 0
head('1b. a note held over the bar line that gives way by a step, over and over')
for s, L in (('ours, an hour of 84 stations', FM), ('ours, q0 to q1499', Q)):
    for w, t in (('voices', 'begin with a chain of chords'), ('', 'begin with a motif')):
        R = [rate(x) for x in L if x['bar'] == 16 and x['way'] == w and len(x['tune']) > 40]; print(f"{s:30s} {len(R)} songs that {t}: {pct([r[0] for r in R])} times a minute, most {max(r[0] for r in R):.0f}; {100 * np.mean([r[1] for r in R if r[0]]):.0f}% of them with another in the next bar; ten a minute and a third in a row: {sum(r[0] >= 10 and r[1] > .33 for r in R)} songs")
V = [x for x in FM if x['way'] == 'voices' and x['bar'] == 16]; print('a minute by genre:', ', '.join(f'{g} {v:.0f}' for v, g in sorted(((np.median([rate(x)[0] for x in V if x['genre'] == g]), g) for g in {x['genre'] for x in V}), reverse=True)), f"; {100 * np.mean([any(x['way'] == 'voices' for x in FM if x['station'] == s and x['place'] <= 18) for s in {x['station'] for x in FM}]):.0f}% of stations have one within an hour")

head('1c. is there another move of two notes (times, up or down, step or leap) that takes a song over?')
cls = lambda v: 'again' if v == 0 else ('up' if v > 0 else 'down') + (' a step' if abs(v) < 3 else ' a third' if abs(v) < 5 else ' wide')
for p in ('tune', 'answer', 'double'):
    R = []
    for x in OURS:
        N = x['tune'] if p == 'tune' else sorted({t: (t, d, k) for t, d, k in sorted(x['parts'].get(p, []), key=lambda n: n[2])}.values())
        if len({t // x['bar'] for t, _, _ in N}) < 16: continue
        c = C((u - t, min(16, e), cls(m - k)) for (t, d, k), (u, e, m) in zip(N, N[1:]) if u - t <= 16)
        if c: k, v = c.most_common(1)[0]; R.append((v / sum(c.values()), v / x['secs'] * 60, k, x['code'], x['genre'], x.get('feel') or ''))
    R.sort(key=lambda r: -r[0]); print(f"{p}: its commonest move is {pct([100 * r[0] for r in R], (50, 90))}% of all, {pct([r[1] for r in R], (50, 90))} a minute (middle/nine tenths); most:", '; '.join(f'{r[3]} {r[4]} {r[5]} {100 * r[0]:.0f}% {r[2]}' for r in R[:6]))

head('2. how long a tune goes on without a rest, and how busy it is')
for k, L in SETS.items():
    L = [x for x in L if len(x['body']) > 40]; B = [breaths(x['body']) for x in L]; R = []; D = [list(C(int(t // x['bar']) for t, _, _ in x['body']).values()) for x in L]
    if not L: continue
    for x in L:
        io = [round(b[0] - a[0], 2) for a, b in zip(x['body'], x['body'][1:])]; r = m = 1
        for a, b in zip(io, io[1:]): r = r + 1 if a == b else 1; m = max(m, r)
        R.append(m + 1)
    print(f"{k:30s} notes in one breath, middle of each tune {pct([np.median(b) for b in B])}; tunes with 8 equal notes in a row somewhere {100 * np.mean([r >= 8 for r in R]):.0f}%; notes in a bar that has any {np.mean([np.mean(d) for d in D]):.1f}, from tune to tune +-{np.std([np.mean(d) for d in D]):.1f}, inside one +-{np.mean([np.std(d) for d in D]):.1f}; bars with 8 and more {100 * np.mean([v >= 8 for d in D for v in d]):.1f}%")
print('by genre, notes in one breath:', ', '.join(f'{g} {v:.0f}' for v, g in sorted(((np.median([np.median(breaths(x['body'])) for x in FM if x['genre'] == g and len(x['body']) > 40]), g) for g in {x['genre'] for x in FM}), reverse=True)))

head('3. steps of a tune')
for k, L in SETS.items():
    S = [np.array(steps(x['body'])) for x in L if len(x['body']) > 40]
    if S: print(f"{k:30s} " + ', '.join(f"{n} {100 * np.mean([np.mean(f(s)) for s in S]):.0f}%" for n, f in (('same', lambda s: s == 0), ('half', lambda s: s == 1), ('whole', lambda s: s == 2), ('third', lambda s: (s > 2) & (s < 5)), ('fourth', lambda s: s == 5), ('wider', lambda s: s > 5))) + f"; two steps the same way {100 * np.mean([features(x['body'], x['bar'])['two steps the same way'] for x in L if len(x['body']) > 40]):.0f}%")

head('4. when chords change (pop songs of three collections: middle length half a bar 18 to 34%, a bar 46 to 53%, two bars 12 to 18%)')
for k, L in list(SETS.items())[:2]:
    M, one, n = C(), [], [];
    for x in L:
        c = changes(x); d = [b[0] - a[0] for a, b in zip(c, c[1:])]
        if d: M[min((.5, 1, 2, 4, 8), key=lambda v: abs(math.log(v * 16 / np.median(d))))] += 1; one.append(np.mean([u[0] % 16 == 0 for u in c])); n.append(len(c) / x['secs'] * 3600)
    print(f"{k:30s} middle length in bars: {', '.join(f'{b} {100 * v / sum(M.values()):.0f}%' for b, v in sorted(M.items()))}; on the first beat {100 * np.mean(one):.0f}% of changes, in {100 * np.mean([o > .95 for o in one]):.0f}% of songs nearly all; {np.median(n):.0f} changes an hour")
P = [(x, {t for t, _, _ in x['parts'].get('pads', [])}) for x in FM]; P = [(x, on) for x, on in P if on]; print(f"pads in {100 * len(P) / len(FM):.0f}% of songs, struck {np.median([len(on) / x['secs'] * 3600 for x, on in P]):.0f} times an hour while they play, {100 * np.median([np.mean([t % x['bar'] == 0 for t in on]) for x, on in P]):.0f}% on the first beat")

head('5. the arpeggio, the drums')
Z = [(x, *zigzag(x)) for x in FM]; A = [z for z in Z if len(z[1]) >= 8]; print(f"{len(A)} songs with eight notes a bar and more; up, down, up, down in more than half of its bars: {sum(len(z) > len(n) / 2 for _, n, z in A)}, {C(x['genre'] for x, n, z in A if len(z) > len(n) / 2).most_common(6)}"); hz = collections.defaultdict(lambda: [0, 0])
for x, n, z in Z: hz[x['station']][0] += len(z) * x['secs'] / x['bars'] / 60; hz[x['station']][1] += x['secs'] / 3600
print('minutes of it an hour', pct([a / b for a, b in hz.values()])); fill = C(); ends8 = [0, 0]; secs = 0
for x in FM:
    D = {k: set(v) for k, v in x['drums'].items() if k in ('37', '38', '39', '40', '41', '43', '45', '47', '48', '50')}
    if not D or x['bar'] != 16: continue
    bar = lambda i, a, b: tuple(sorted((('snare' if k in ('38', '40') else 'clap' if k == '39' else 'rim' if k == '37' else 'tom'), t - i * 16) for k, v in D.items() for t in range(i * 16 + a, i * 16 + b) if t in v)); secs += x['secs']
    for _, b, f, _ in x['sections']:
        for i in range(f + 7, f + b, 8):
            last, before = bar(i, 12, 16), [bar(i - k, 12, 16) for k in (1, 2, 3)]; ends8[1] += 1
            if last and last not in before or bar(i, 8, 12) and bar(i, 8, 12) not in [bar(i - k, 8, 12) for k in (1, 2, 3)]: ends8[0] += 1; fill[last if bar(i, 8, 12) in [bar(i - k, 8, 12) for k in (1, 2, 3)] else 'longer'] += 1
short = [v for k, v in fill.most_common() if k != 'longer']; print(f"eight bars that end with a drum fill: {100 * ends8[0] / ends8[1]:.0f}%, {ends8[0] / secs * 3600:.0f} an hour; the five commonest of one beat: {100 * sum(short[:5]) / sum(short):.0f}% of all short ones, {sum(short[:5]) / secs * 3600:.0f} an hour")

head('6. how different two tunes are (96 notes of each, distance in spreads of all tunes together)')
K = None; rows = {}
for k, L in SETS.items():
    L = [(x, cut(x)) for x in L]; rows[k] = [(x, features(N, x['bar'])) for x, N in L if N]
K = list(rows['ours, an hour of 84 stations'][0][1]); mat = {k: np.array([[f[q] for q in K] for _, f in v]) for k, v in rows.items() if v}; sd = np.concatenate(list(mat.values())).std(0) + 1e-9; rng = np.random.default_rng(0)
def apart(M, n=4000): i, j = rng.integers(0, len(M), (2, n)); i, j = i[i != j], j[i != j]; return np.median(np.sqrt((((M[i] - M[j]) / sd) ** 2).mean(1)))
for k, M in mat.items(): print(f'{k:30s} {len(M):5d} tunes, two of them are {apart(M):.2f} apart')
fm = mat['ours, an hour of 84 stations']; g = np.array([x['genre'] for x, _ in rows['ours, an hour of 84 stations']]); b = np.array([x['band'] for x, _ in rows['ours, an hour of 84 stations']]); pair = lambda same: np.median([np.sqrt((((fm[i] - fm[j]) / sd) ** 2).mean()) for i, j in rng.integers(0, len(fm), (60000, 2)) if i != j and same(i, j)])
print(f"ours: two of one genre {pair(lambda i, j: g[i] == g[j] and b[i] != b[j]):.2f}, of two genres {pair(lambda i, j: g[i] != g[j]):.2f}, of one band {np.median([np.sqrt((((fm[i] - fm[j]) / sd) ** 2).mean()) for u in set(b) for w in [np.where(b == u)[0]] for i in w for j in w if i < j]):.2f}")
if 'scores: songs, hymns, dances' in mat:
    S = np.concatenate([v for k, v in mat.items() if k[:6] == 'scores']); auc = lambda p, q: np.mean(np.argsort(np.argsort(np.concatenate([p, q]), kind='stable'))[:len(p)] > 0) and (np.searchsorted(np.sort(q), p, 'left') + np.searchsorted(np.sort(q), p, 'right')).mean() / 2 / len(q); R = sorted(((auc(fm[:, j], S[:, j]), K[j], fm[:, j], S[:, j]) for j in range(len(K))), key=lambda r: -abs(r[0] - .5))
    print('what tells ours from a score, one number at a time (1 or 0: always, .5: never), 10/50/90% of ours and of theirs, our spread over theirs:')
    for a, k, p, q in R: w = lambda v: np.subtract(*np.percentile(v, (90, 10))); print(f'   {a:.2f}  {k:42s} {pct(p):18s} {pct(q):18s} {w(p) / max(w(q), 1e-3):5.1f}')

if 'quick' not in sys.argv:
    from sklearn.ensemble import RandomForestClassifier; from sklearn.model_selection import GroupKFold, cross_val_predict
    guess = lambda X, y, who: cross_val_predict(RandomForestClassifier(200, n_jobs=4, random_state=0, min_samples_leaf=2, class_weight='balanced'), np.nan_to_num(X), y, groups=who, cv=GroupKFold(5)); right = lambda p, y: 100 * np.mean([np.mean(p[y == k] == k) for k in set(y)]); ids = lambda L: np.unique(L, return_inverse=True)[1]
    head('7. guessing, with nobody in both halves'); L = [x for x in SETS['ours, an hour of 84 stations'] if len(x['body']) > 40]; y = np.array([x['genre'] for x in L]); who = ids([x['band'] for x in L])
    if SCORES: X = np.concatenate([fm, S]); t = np.array([1] * len(fm) + [0] * len(S)); w = np.array(list(ids(list(b))) + [9999 + x['who'] for k, v in rows.items() if k[:6] == 'scores' for x, _ in v]); print(f'ours or a score, by 96 notes of the tune alone: {right(guess(X, t, w), t):.0f}% right (by dice 50)')
    def part(p):
        def f(x): N = x['parts'].get(p, []); on = C(t % 16 for t in {t for t, _, _ in N}); s = sum(on.values()) or 1; return [on[i] / s for i in range(16)] + [s / x['bars'], np.median([n[1] for n in N] or [0]), np.median([n[2] for n in N] or [0])]
        return f
    def drums(x): return [v for k in ('36', '35', '38', '40', '39', '42', '44', '46', '51') for D in [x['drums'].get(k, [])] for on in [C(t % 16 for t in D)] for v in [len(D) / x['bars']] + [on[i] / max(1, len(D)) for i in range(0, 16, 2)]]
    def chords(x): c = x['chords']; n = len(c); r = C(u[1] for u in c); q = C(u[2] for u in c); return [r[i] / n for i in range(12)] + [n / x['bars'], len({tuple(u[1:]) for u in c})] + [q[k] / n for k in ('', 'm', 'm7', 'M7', 'm9', 'M9', 'add9', '7', 'sus')]
    print(f'which of {len(set(y))} genres (by dice {100 / len(set(y)):.0f}%):', ', '.join(f'{n} {right(guess(np.array([f(x) for x in L], float), y, who), y):.0f}%' for n, f in (('the tune', lambda x: list(features(x['body'], 16).values())), ('chords', chords), ('bass', part('bass')), ('who plays chords', part('chords')), ('drums', drums))))

head('8. songs to listen to: much of it, and little (q, singers on)')
T = [x for x in Q if x['bar'] == 16 and len(x['body']) > 60 and x['genre'] not in ('pulse', 'ambient')]; show = lambda x, t, more: print(f"   {x['code']:15s} {x['title']} ({x['genre']}{', sung' if x['sung'] else ''}): {more}; {' '.join(t)}"); first = lambda x: [clock(x, f * 16) for r, _, f, _ in x['sections'] if r in 'ac'][:3]
def both(name, key, tell, n=3): L = sorted(T, key=key); print(name); [show(x, *tell(x)) for x in L[-n:][::-1]]; print('      little:'); [show(x, *tell(x)) for x in L[:n]]
both('gives way at every chord', lambda x: rate(x)[0] if rate(x)[0] > 9 else -99 + (x['way'] == 'voices') * -rate(x)[0], lambda x: ([clock(x, t) for t in gives(x)][:7], f"{rate(x)[0]:.0f} a minute, {100 * rate(x)[1]:.0f}% with another in the next bar, {x['way'] or 'motif'}"))
T = [x for x in T if not x['way']]      # the other ways to begin have a tune of their own kind, seen above
land = {x['code']: [(e, longest(W), lands(W)) for e, W in eights(x)] for x in T}
def fixed(x): L = land[x['code']]; return C(p for _, p, _ in L).most_common(1)[0][1] / len(L) if len(L) > 7 else .7
both('rest in the same place', lambda x: (fixed(x), sum(h for *_, h in land[x['code']]) / x['secs']), lambda x: ([clock(x, (e + p[0]) * 16 + p[1]) for e, p, _ in land[x['code']]][:6], f"the longest note of eight bars in the same place in {100 * fixed(x):.0f}% of {len(land[x['code']])} eights, {sum(h for *_, h in land[x['code']])} on the first beat of the eighth bar"))
few = lambda x: sum(2 < b < 7 for b in breaths(x['body'])) / x['secs'] * 60 - max(0, np.median(breaths(x['body'])) - 9); both('few notes, a hole, few notes', few, lambda x: (first(x), f"{sum(2 < b < 7 for b in breaths(x['body'])) / x['secs'] * 60:.0f} times a minute three to six notes and a stop; middle {np.median(breaths(x['body'])):.0f} notes in a breath"))
st = lambda x: np.mean([v in (1, 2) for v in steps(x['body']) if v]); both('few steps', lambda x: -st(x), lambda x: (first(x), f"{100 * st(x):.0f}% of moves are steps, {100 * np.mean([v == 1 for v in steps(x['body'])]):.0f}% half steps"))
def clockwork(x): c = changes(x); d = C(b[0] - a[0] for a, b in zip(c, c[1:])); return d[16] / sum(d.values()), len(c), -max(d.values()) / sum(d.values())
both('a chord every bar', lambda x: (clockwork(x)[0] > .9, clockwork(x)[0] if clockwork(x)[0] > .9 else -clockwork(x)[2] + (clockwork(x)[1] < 40), clockwork(x)[1]), lambda x: (first(x), f"{clockwork(x)[1]} changes, {100 * clockwork(x)[0]:.0f}% of them after exactly a bar; on the first beat {100 * np.mean([u[0] % 16 == 0 for u in changes(x)]):.0f}%"))
V = [(x, (np.array(list(features(x['body'], 16).values())) - 0) / sd) for x in T if len(x['body']) > 120]; M = np.array([v for _, v in V]); near = sorted((float(np.sqrt(((M[i] - M[j]) ** 2).mean())), i, j) for i in range(len(V)) for j in [int(np.argmin(((M - M[i]) ** 2).mean(1) + 99 * np.array([y['genre'] == V[i][0]['genre'] for y, _ in V])))])
print('two genres, nearly the same way of moving'); [show(V[q][0], first(V[q][0]), f'{d:.2f} apart (two of ours: {apart(mat["ours, q0 to q1499"]):.2f})') for d, i, j in near[:6:2] for q in (i, j)]
zz = {x['code']: zigzag(x) for x in T}; W = [x for x in T if len(zz[x['code']][0]) > 20]; T = W; both('up, down, up, down', lambda x: len(zz[x['code']][1]) * x['secs'] / x['bars'] / (1 if zz[x['code']][1] else 1) - (0 if zz[x['code']][1] else len(zz[x['code']][0]) / 1e3), lambda x: ([clock(x, i * 16) for i in (zz[x['code']][1] or zz[x['code']][0])[::max(1, len(zz[x['code']][1] or zz[x['code']][0]) // 3)]][:3], f"{len(zz[x['code']][1]) * x['secs'] / x['bars']:.0f} s of {x['secs']:.0f}"))
