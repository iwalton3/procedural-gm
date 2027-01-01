"""python3 experiments/consonants/pieces-lent.py <out.json> <part/of> <people>[,<people>] <ours>[,<ours>]   is it the consonant, or the line around it? Pairs of places.json and firsts.json: the consonant from its closing to 80 ms behind the voice, taken out of one line and put into the same line of another voice of the same kind, as loud against its vowel as it was: a person's into another person's line, ours into another of ours (what the cutting costs), a person's into ours, ours into a person's. Nats between the two texts, both lines of the pair added. VOICES=6: of every pair"""
import sys, os, glob, json, re, collections, warnings; warnings.filterwarnings('ignore'); HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); ARG = sys.argv[1:]; sys.argv = ['', '']; import numpy as np, concurrent.futures as cf; import pieces as P; from moment import SR
T = {t[1]: t for l in ('places.json', 'firsts.json') for t in json.load(open(HERE+'/'+l)) if '0' not in t[0]}; kd = lambda w: next(k for k in ('man', 'warm', 'high') if w.startswith(k))
def load(a):
    f, w, p, last = a; r = P.cut(f, w, p, last)
    if not r: return None
    x, B, _, _ = r; n = [int(B[0]*SR), min(len(x), int(B[5]*SR))]; e = x**2; top = np.sqrt(np.convolve(e[max(0, n[0]-int(.25*SR)):n[1]+int(.25*SR)], np.ones(480)/480, 'valid').max()); return x, n, top
def lend(line, cons):
    x, n, t = line; y, m, u = cons; h = P.LAP//2; return P.join([x[:n[0]+h], y[max(0, m[0]-h):m[1]+h]*t/u, x[max(0, n[1]-h):]])
if __name__ == '__main__':
    import torch; from scipy.signal import resample_poly; from hear import net, SYM, C; dev = 'cuda' if torch.cuda.is_available() else 'cpu'; net.to(dev); OUT, part, PD, OD = ARG; p, of = map(int, part.split('/')); V = int(os.environ.get('VOICES', 6)); R = []
    def odds(x, t):
        x = np.pad(resample_poly(x, 2, 3), 1600).astype(np.float32); x = (x-x.mean())/(x.std()+1e-7)
        with torch.no_grad(): lp = net(torch.tensor(x)[None].to(dev)).logits.float().log_softmax(-1).cpu().transpose(0, 1)
        L = [-float(torch.nn.functional.ctc_loss(lp, torch.tensor([[SYM.index(c) for c in P.norm(s)]]), torch.tensor([lp.shape[0]]), torch.tensor([len(P.norm(s))]), blank=C.pad_token_id, reduction='sum')) for s in t[2:4]]; return L[0]-L[1]
    with cf.ProcessPoolExecutor(2, mp_context=P.mp.get_context('spawn')) as EX:
        for q, (i, t) in enumerate(T.items()):
            if q % of != p: continue
            s = t[0].split(); last = s[0] == 'co'; F = {}
            for side, DD in (('P', PD), ('O', OD)):
                fs = [f for D in DD.split(',') for f in sorted(glob.glob(f'{D}/{i}-*-a.wav')) if os.path.exists(f[:-5]+'b.wav')]; G = collections.defaultdict(list); [G[kd(os.path.basename(f).split('-')[1])].append(f) for f in fs]
                fs = [f for k in ('man', 'warm', 'high') for f in G[k][:max(2, V//3+1)]]; A = list(EX.map(load, [(f, t[4], s[1], last) for f in fs], chunksize=2)); B = list(EX.map(load, [(f[:-5]+'b.wav', t[5], s[2], last) for f in fs], chunksize=2)); F[side] = {k: [(a, b) for f, a, b in zip(fs, A, B) if a and b and kd(os.path.basename(f).split('-')[1]) == k] for k in ('man', 'warm', 'high')}
            for k in ('man', 'warm', 'high'):
                X, Y = F['P'][k], F['O'][k]
                for j in range(min(V//3, len(X)-1, len(Y)-1)):
                    x, x2, y, y2 = X[j], X[j+1], Y[j], Y[j+1]; w = lambda L, K: odds(lend(L[0], K[0]), t)-odds(lend(L[1], K[1]), t); R.append(dict(id=i, what=t[0], kind=k, PP=w(x, x), Pp=w(x, x2), OO=w(y, y), Oo=w(y, y2), OP=w(y, x), PO=w(x, y)))
    json.dump(R, open(OUT, 'w')); print(len(R), {k: round(float(np.mean([r[k] for r in R])), 1) for k in ('PP', 'Pp', 'PO', 'OP', 'Oo', 'OO')}, flush=True)
