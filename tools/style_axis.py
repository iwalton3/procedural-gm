"""python3 tools/style_axis.py out/style.json [more.json]: a line from pop to opera, learnt from 22 women who sang the same two tunes both ways (CoVox), and where everybody else lies on it. 0 = pop, 1 = opera."""
import json, sys, re, numpy as np; from style import KEYS
G = json.load(open(sys.argv[1])); G.update(json.load(open(sys.argv[2])) if len(sys.argv) > 2 else {})
USE = [k for k in KEYS if k not in ('vib','rate','wait','silent','attack','release','hiss','fall','scoop')]
def mat(R, U): return np.array([[r[k] if r.get(k) is not None and np.isfinite(r[k]) else np.nan for k in U] for r in R])
def pair():
    A = {re.sub('_cl_L.wav','',r['p']): r for r in G['opera']}; B = {re.sub('_pop_L.wav','',r['p']): r for r in G['pop']}; ks = sorted(set(A)&set(B)); print(len(ks), 'pairs: opera minus pop, same woman, same tune'); D = mat([A[k] for k in ks], KEYS)-mat([B[k] for k in ks], KEYS)
    rows = []
    for i, k in enumerate(KEYS): d = D[:, i]; d = d[~np.isnan(d)]; rows.append((np.mean(d)/(np.std(d)+1e-9), k, np.median(d), np.mean(np.sign(d) == np.sign(np.median(d)))))
    for e, k, m, c in sorted(rows, key=lambda x: -abs(x[0])): print(f"  {KEYS[k]:44s} {m:+8.2f}  effect {e:+5.2f}  same direction in {c*100:3.0f}%")
def fit(U, lam=1.):
    X = np.r_[mat(G['pop'], U), mat(G['opera'], U)]; y = np.r_[np.zeros(len(G['pop'])), np.ones(len(G['opera']))]; who = np.array([r['p'][:3] for r in G['pop']+G['opera']]); mu, sd = np.nanmean(X, 0), np.nanstd(X, 0)+1e-9; Z = lambda M: np.clip(np.nan_to_num((M-mu)/sd), -2.5, 2.5)
    def w(tr): 
        A, B = Z(X[tr & (y == 0)]), Z(X[tr & (y == 1)]); C = (np.cov(A.T)+np.cov(B.T))/2+lam*np.eye(len(U)); v = np.linalg.solve(C, B.mean(0)-A.mean(0)); a, b = (A@v).mean(), (B@v).mean(); return v/(b-a), a/(b-a)
    ok = 0
    for s in set(who): v, a = w(who != s); p = Z(X[who == s])@v-a; ok += ((p > .5) == (y[who == s] == 1)).sum()
    v, a = w(np.ones(len(y), bool)); return ok/len(y), lambda R: Z(mat(R, U))@v-a, dict(zip(U, v))
if __name__ == '__main__':
    pair()
    for name, U in (('everything', USE), ('without the pitch', [k for k in USE if k != 'pitch']), ('without vibrato and pitch', [k for k in USE if k not in ('pitch','vibnotes','vibtime','swell','spread')])):
        acc, f, w = fit(U); print(f"\n{name}: a singer it has not heard is placed right in {acc*100:.0f}%"); print('  '.join(f"{n} {np.median(f(R)):.2f} [{np.percentile(f(R),25):.2f} {np.percentile(f(R),75):.2f}]" for n, R in G.items()))
        print('   weighs most:', ', '.join(f"{k} {x:+.2f}" for k, x in sorted(w.items(), key=lambda q: -abs(q[1]))[:7]))
