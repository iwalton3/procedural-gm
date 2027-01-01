"""python3 -I tools/typical/row.py: the row of the partials against the smoothest mouth that could have made it (six resonances, one hole, one slope, as in throat.py): what is left for each partial, dB. From cycles.pkl into work/ear/row.pkl, one entry a note. `check`: on made-up rows whose dips are known."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hear import *; from throat import model, PATTERN, B0, BS, KC, KB; from source import solve, above; from cycles import HM
TOPH = 6200; LONGS = json.loads((EAR/"longs.json").read_text()) if (EAR/"longs.json").exists() else {}
def rows(notes, long, top=TOPH):
    """notes: [(f0, L dB, S dB over noise)] -> resonances, left: partial by partial (nan where nothing is known)"""
    B = len(notes); M = 40; h = np.arange(1, M+1); F = np.array([n[0] for n in notes])[:, None]*h; L = np.array([n[1][:M] for n in notes]); S = np.array([n[2][:M] for n in notes]); A = np.where(S > 8, 1., .25)*np.where(h == 1, .35, 1)*(F < top)*(F > 100); L = L-above(F, long); G = np.where(A > 0, 0, -1); m = int((A > 0).sum(1).max()); F, L, A, G = F[:, :m], L[:, :m], A[:, :m], G[:, :m]; mu = np.tile(np.r_[PATTERN+np.log(long), B0, -5.], (B, 1)); cs = np.array([.35, .3, .08, .05, .07, .07, .07]); K = np.linalg.inv(np.block([[np.diag(cs**2)+.03**2, np.zeros((KC, KB+1))], [np.zeros((KB+1, KC)), np.diag(np.r_[BS, 3.]**2)]]))*1.5**2; K2 = np.tile(K, (B, 1, 1)); best = np.full(B, 1e18); keep = mu.copy()
    for r1 in (400, 700):
        for r2 in (1000, 1500, 2200): T0 = mu.copy(); T0[:, 0], T0[:, 1] = np.log(r1), np.log(r2); T, c = solve(F, L, A, G, mu, K2, T0, 14); u = c < best; best[u] = c[u]; keep[u] = T[u]
    Y = model(keep, F); e = L-Y; e -= (e*A**2).sum(1, keepdims=True)/(A**2).sum(1, keepdims=True); e[A < .3] = np.nan; e = np.where((np.arange(1, m+1) == 1) & (A > 0), L-Y-((L-Y)*A**2).sum(1, keepdims=True)/(A**2).sum(1, keepdims=True), e); out = np.full((B, M), np.nan, np.float32); out[:, :m] = e; return np.exp(keep[:, :5]), out
def job(a):
    g, w, how, r, long = a; N = [n for n in r["notes"] if 52 <= n["key"] < 77]
    if not N: return []
    Q = []
    for n in N: P = db((np.abs(n["X"])**2).mean(0)); Q.append((float(np.median(n["f0"])), P, P-db(n["N"].mean(0))))
    top = min(TOPH, 7000); c, e = rows(Q, long, top); return [dict(key=n["key"], lev=n["lev"], f0=q[0], R=c[i].tolist(), left=e[i], L=q[1][:40].astype(np.float32), S=q[2][:40].astype(np.float32)) for i, (n, q) in enumerate(zip(N, Q))]
if __name__ == "__main__":
    if sys.argv[1:] == ["check"]:
        r = np.random.default_rng(3); h = np.arange(1, 41)
        for dip, scatter in ((0, 0), (0, 2), (8, 0), (8, 2)):
            Q, where = [], []
            for _ in range(120):
                f0 = r.uniform(230, 400); T = np.r_[np.log([r.uniform(380, 850), r.uniform(1100, 2300)])+0, (PATTERN[2:]+r.normal(0, .04, KC-2)), B0+r.normal(0, .25, KB), r.normal(-7, 1.5)]; L = model(T[None], (f0*h)[None])[0]+above(f0*h[None], 1.)[0]+r.normal(0, scatter, 40); z = r.uniform(1200, 4000); L -= dip*np.exp(-(((f0*h-z)/150)**2)); Q.append((f0, L, np.full(40, 30.))); where.append(z)
            _, e = rows(Q, 1.); near = [np.nanmin(e[i, np.argsort(np.abs(f0h-where[i]))[:2]]) for i, f0h in enumerate(np.array([q[0]*h for q in Q]))]; print(f"a dip of {dip} dB, {scatter} dB of scatter: left over partials 2-15 {np.nanmedian(np.sqrt(np.nanmean(e[:, 1:15]**2, 1))):.2f} dB; at the dip {np.median(near):.1f}; dips over 5 dB a note {np.nanmean((e[:, 1:20] < -5).sum(1)):.2f}")
        sys.exit()
    LS = json.loads((HERE/"lengths.json").read_text()); ln = lambda g, w: LS.get(w if "/" in w else f"{'covox' if g == 'covox' else 'vocalset'}/{w}", [LONGS.get(g.split()[0], 1.)])[0]; R = pickle.load(open(EAR/"cycles.pkl", "rb"))
    with cf.ProcessPoolExecutor(PROCS) as ex: Q = list(ex.map(job, [(g, w, how, r, ln(g, w)) for g, w, how, r in R], chunksize=2))
    pickle.dump([(g, w, how, q) for (g, w, how, _), q in zip(R, Q)], open(EAR/"row.pkl", "wb")); print(sum(map(len, Q)), "notes")
