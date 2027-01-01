"""python3 experiments/singing/reach.py <folder of many.mjs> [who] [guide: 0]: the emulator (settings -> partials and noise, a small network trained on thousands of our own voices), how well it does on voices it has not seen, and the settings whose sound comes closest to the middle of people (women-and-men.json, pooled). Prints the settings as JSON for many.mjs settings()."""
import json, sys, glob, pathlib, numpy as np, warnings; warnings.filterwarnings('ignore')
from sklearn.neural_network import MLPRegressor; from sklearn.preprocessing import StandardScaler; from scipy.optimize import differential_evolution
folder, who = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'pop women'); ROOT = pathlib.Path(__file__).resolve().parents[2]
KEYS = dict(size=(1, 1.5, 1), larynx=(.85, 1.35, 1), even=(-.2, 2), thick=(.8, 4, 1), step=(-6, 9), fall=(2, 19), later=(0, 13), rise=(-.6, .3), wide1=(.7, 3, 1), wide2=(.7, 2.4, 1), veiled=(.0006, .09, 1), bright=(-.8, 1.4), air=(-16, 8), calm=(0, 1.3), jaw=(1.03, 1.6))
L = [json.loads(l) for f in glob.glob(folder+'/*.jsonl') for l in open(f)]; T = np.array([x['t'] for x in L]); Y = np.array([x['y'] for x in L], float).reshape(len(L), 5, 7, 16)
U = np.array([[(np.log(t/a)/np.log(b/a)) if r else (t-a)/(b-a) for t, (a, b, r) in zip(row, [(k+(0,))[:3] for k in KEYS.values()])] for row in T])
# two notes make a band of the pooled table: G#3-C#4 (57, 60), D4-G4 (63, 66), G#4-C#5 (69)
B = np.stack([Y[:, :, 1:3].mean(2), Y[:, :, 3:5].mean(2)], 2).reshape(len(L), -1); B = np.clip(B, -60, 60); n = len(L)*9//10; S = StandardScaler().fit(B[:n]); net = MLPRegressor(hidden_layer_sizes=(160, 160), max_iter=400, early_stopping=True, alpha=1e-4, random_state=1).fit(U[:n], S.transform(B[:n]))
P = S.inverse_transform(net.predict(U[n:])); e = np.abs(P-B[n:]).reshape(-1, 5, 2, 16); print('voices', len(L), 'the emulator misses by, dB (partials 1 to 12, noise in 4 bands):', np.round(np.median(e, (0, 1, 2)), 1))
J = ROOT/'docs/research/women-and-men.json'; J = J if J.exists() else ROOT.parent/'measure-women/docs/research/women-and-men.json'; D = json.load(open(J)); G = {(x['what'], x['note'], x['vowel']): x for x in D if x['part'] == 'balance' and x['who'] == who}
W = np.full((5, 2, 16), np.nan); Q = W.copy()
for i, v in enumerate(('ee', 'eh', 'ah', 'oh', 'oo')):
    for j, b in enumerate(('G#3-C#4', 'D4-G4')):
        for k in range(12):
            x = G.get((f'partial {k+1} of all', b, v))
            if x: W[i, j, k] = x['median']; Q[i, j, k] = max(1.5, (x['q3']-x['q1'])/1.35)
N = {x['what']: x for x in D if x['part'] == 'ours' and x['who'] == ('covox women' if 'women' in who else who)}
for k, name in ((13, '1-2'), (14, '2-4')):
    x = N.get(f'voice over noise {name} kHz, dB')
    if x: W[:, :, k] = x['median']; Q[:, :, k] = 4
def cost(U): R = (S.inverse_transform(net.predict(np.atleast_2d(U))).reshape(-1, 5, 2, 16)-W)/Q; return np.nanmean(np.minimum(np.abs(R), 4)**1.5, (1, 2, 3))
# What was measured directly keeps the search among throats and folds that exist: the partials alone cannot tell a small mouth from a high larynx. [middle, spread] of women who sing pop: size and vowels from resonances 1 to 3, the larynx even (docs/research/larynx-height.md), resonances 4 and 5, the first resonance twice as wide (docs/research/female-voice.md), and the folds with the mouth taken off
KNOWN = dict(size=(1.3, .05), larynx=(1, .03), even=(.5, .3), thick=(1.2, .4), wide1=(1.9, .35), wide2=(1.3, .3), calm=(1, .12), jaw=(1.25, .12)); FOLDS = [(8.7, 2.7), (12.7, 3.8), (17.5, 3.7), (21.8, 7)]; HOW = float(sys.argv[3]) if len(sys.argv) > 3 else 0
def real(U):
    U = np.atleast_2d(U); V = {k: (a*(b/a)**U[:, q] if r else a+(b-a)*U[:, q]) for q, (k, (a, b, r)) in enumerate([(k, (v+(0,))[:3]) for k, v in KEYS.items()])}; c = sum(((V[k]-m)/s)**2 for k, (m, s) in KNOWN.items())/len(KNOWN); f = [V['step']+V['fall'], V['step']+1.585*V['fall'], V['step']+2*V['fall'], V['step']+2*V['fall']+V['later']]; return c+sum(((x-m)/s)**2 for x, (m, s) in zip(f, FOLDS))/4
sound = cost; cost = lambda U: sound(U)+HOW*real(U)
res = differential_evolution(lambda X: cost(X.T), [(0, 1)]*len(KEYS), popsize=30, maxiter=250, seed=3, vectorized=True, updating='deferred', tol=1e-8); u = res.x
val = lambda u: {k: float(a*(b/a)**z if r else a+(b-a)*z) for z, (k, (a, b, r)) in zip(u, [(k, (v+(0,))[:3]) for k, v in KEYS.items()])}; print('cost', round(res.fun, 3), 'of it sound', round(float(sound(res.x)[0]), 3), 'measured throat and folds', round(float(real(res.x)[0]), 2)); print('SETTINGS', json.dumps({k: round(x, 4) for k, x in val(u).items()}))
R = S.inverse_transform(net.predict([u])).reshape(5, 2, 16)
for i, v in enumerate(('ee', 'eh', 'ah', 'oh', 'oo')):
    for j in range(2): print(v, ('low ', 'high')[j], 'people', ' '.join(f'{x:6.1f}' for x in W[i, j, :12])); print('        ours  ', ' '.join(f'{x:6.1f}' for x in R[i, j, :12]))
# how sharply each setting is held by the sound: how far it can move before the cost rises by a tenth
for q, k in enumerate(KEYS):
    c = [cost(np.r_[u[:q], z, u[q+1:]])[0] for z in np.linspace(0, 1, 41)]; ok = np.linspace(0, 1, 41)[np.array(c) < res.fun*1.1]; lo, hi = val(np.r_[u[:q], ok.min(), u[q+1:]])[k], val(np.r_[u[:q], ok.max(), u[q+1:]])[k]; print(f'{k:8} {val(u)[k]:7.3f}   about as good from {lo:.3f} to {hi:.3f}')
