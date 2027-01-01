"""python3 -I experiments/speaking/habit.py <readings to learn from> <our clips of them> <readings to try> <our clips of these> <out folder> warm=.. man=..   what our voice does wrong ALWAYS with a sound, and what it does wrong only here: the shape of the reading less that of ours, middle of many single readings for every sound at six moments (never of the same text), taken off our clips. <out>/h-sound: by sound; h-near: by sound and by what stands before and after it. And on top of that what a sound does only here: own-still, its middle over the whole sound; own-move, the rest; own-half, half of all of it; dice, dice-half: what the same sound did in somebody else's reading of another text, drawn at random; same-text: middle of what the others do at this very sound of this very text (as good as rules could be that know the whole text); one-other: what ONE other reader of this text does all along; text-stops, text-vowels: same-text in stops, voiced ones and hisses alone, and in vowels, L R W Y and M N NG alone. Prints how much of the difference that takes away, by sound."""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); LR, LU, TR, TU, OUT = sys.argv[1:6]; A = dict(a.split("=", 1) for a in sys.argv[6:]); sys.argv = ["", LR, LU, OUT]; import numpy as np, soundfile as sf; from beside_one import load, SR, CLASS; import halves as V; import concurrent.futures as cf; from collections import defaultdict
M = 6; KL = {p: q for q, S in CLASS.items() for p in S}; H = V.H
def apart(a):
    rd, us, r = a; R = json.load(open(r)); b = os.path.basename(r)[:-5]; k, c = b.split("-", 1); u = f"{us}/{b}.wav"
    if k not in A or not os.path.exists(u): return
    x, y = load(f"{A[k]}/{c}.wav"), load(u); n = min(len(x), len(y)); x, y = x[:n], y[:n]; y = y*np.sqrt((x**2).mean()/(y**2).mean()); Ex, Ey = V.env(V.stft(x)), V.env(V.stft(y)); loud = Ex.max(1) > Ex.max()-45; D = Ex-Ey; D = D-D[loud].mean(0); D = np.clip(D, -30, 30); P = R["phones"]; rows = []
    for i, (p, s, z) in enumerate(P):
        a_, b_ = int(s*SR/H), max(int(s*SR/H)+1, int(z*SR/H)); near = lambda j, e: KL.get(P[j][0], "?") if 0 <= j < len(P) and abs(P[j][2 if j < i else 1]-e) < .05 else "quiet"; q = np.linspace(a_, b_-1, M).round().astype(int); q = np.clip(q, 0, len(D)-1); rows.append((p, near(i-1, s), near(i+1, z), a_, b_, D[q]))
    return b, k, c.split("-")[1], rows, len(D)
if __name__ == "__main__":
    with cf.ProcessPoolExecutor(4) as ex: L = [q for q in ex.map(apart, [(LR, LU, r) for r in sorted(glob.glob(LR+"/*.json"))]) if q]; T = [q for q in ex.map(apart, [(TR, TU, r) for r in sorted(glob.glob(TR+"/*.json"))]) if q]
    print(len(L), "readings to learn from,", len(T), "to try"); gone = defaultdict(list); keep = {}; mates = []
    for b, k, t, rows, n in T:
        S1, S2, S3 = defaultdict(list), defaultdict(list), defaultdict(list)
        for b2, k2, t2, r2, _ in L:
            if k2 != k or t2 == t: continue
            for p, u, v, _, _, d in r2: S1[p].append(d); S2[p, u].append(d); S3[p, v].append(d)
        med = lambda X: np.mean(np.sort(np.array(X), 0)[len(X)//5:len(X)-len(X)//5], 0) if len(X) > 4 else np.mean(X, 0); names = ['h-sound', 'h-near', 'own-still', 'own-move', 'own-half', 'dice', 'dice-half', 'dice-still', 'same-text', 'one-other', 'text-stops', 'text-vowels']; E_ = {q: np.zeros((n, len(V.MID))) for q in names}; draw = np.random.default_rng(sum(map(ord, b)))
        T_ = [r2 for b2, k2, t2, r2, _ in L if k2 == k and t2 == t and [z[0] for z in r2] == [z[0] for z in rows]]; mates.append(len(T_))
        for i_, (p, u, v, a_, b_, d) in enumerate(rows):
            if p not in S1: continue
            m = med(S1[p])*len(S1[p])/(len(S1[p])+3); f = lambda X, w: (med(X)-m)*len(X)/(len(X)+6)*w if len(X) else 0; w1, w2 = np.linspace(1, .2, M)[:, None], np.linspace(.2, 1, M)[:, None]; m2 = m+f(S2[p, u], w1)+f(S3[p, v], w2); g = np.linspace(0, M-1, b_-a_); i0 = np.minimum(g.astype(int), M-2); w = (g-i0)[:, None]
            own = d-m2; it = own.mean(0); pool = [z for z in S2[p, u] if any(z is y for y in S3[p, v])] or S2[p, u] or S1[p]; got = pool[draw.integers(len(pool))]-m2; still = got.mean(0)
            for q, mm in zip(names, (m, m2, m2+it, m2+own-it, m2+.5*own, m2+got, m2+.5*got, m2+still, np.mean([z[i_][5] for z in T_], 0) if T_ else m2, T_[0][i_][5] if T_ else m2, *[np.mean([z[i_][5] for z in T_], 0) if T_ and (KL[p] in ('stop', 'voiced', 'hiss')) == s_ else 0*m2 for s_ in (True, False)])): e = E_[q][a_:b_]; e[:] = (mm[i0]*(1-w)+mm[i0+1]*w)[:len(e)]
            gone[k, KL[p]].append([(d**2).mean(), ((d-m)**2).mean(), ((d-m2)**2).mean()])
        keep[b] = E_
    for q, v in sorted(gone.items()): v = np.sqrt(np.mean(v, 0)); print(f"{q[0]:5} {q[1]:7} apart {v[0]:4.1f} dB, less what is always so {v[1]:4.1f}, less neighbours too {v[2]:4.1f}")
    w = np.array([1, 3, 5, 3, 1.])/13; print('others with the same text:', mates)
    for b, E_ in keep.items():
        k, c = b.split("-", 1); y = load(f"{TU}/{b}.wav"); Y = V.stft(y)
        for name, E in E_.items(): E = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 2, "edge"), w, "valid"), 0, E)[:len(Y)]; E = np.pad(E, ((0, max(0, len(Y)-len(E))), (0, 0))); z = V.back(V.shape(Y, E), len(y)); z *= .08/np.sqrt((z**2).mean()); os.makedirs(f"{OUT}/{name}", exist_ok=True); sf.write(f"{OUT}/{name}/{c}.wav", np.clip(z, -1, 1), SR)
