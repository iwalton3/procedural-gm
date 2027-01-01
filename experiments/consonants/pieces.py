"""python3 experiments/consonants/pieces.py <out.json> name=<folder of twincheck.py or humsay.mjs> ...   which piece of the sound tells two twins apart (places.json; LIST=firsts.json), finer than swapped.py: everything before the consonant; its closure or hiss; its burst, from the opening until the voice is there (stops only); 0 to 20, 20 to 40 and 40 to 80 ms behind that; the rest. Line A turns into line B piece by piece, once from the left and once from the right, and every step is what that piece brings, nats of the recogniser between the two texts; the mean of both ways adds up to the whole. MOST=9: so many voices of every pair. For pieces-table.py"""
import sys, os, glob, json, re, collections, warnings; warnings.filterwarnings("ignore"); HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE+'/../../tools', HERE]; OUT, *A = sys.argv[1:] or ['']; sys.argv = ['']; import numpy as np, concurrent.futures as cf, multiprocessing as mp; from moment import Clip, SR, VOW, butter, sosfiltfilt
T = {t[1]: t for t in json.load(open(HERE+'/'+os.environ.get('LIST', 'places.json')))}; norm = lambda t: re.sub("[^a-z' ]", '', t.lower()).strip(); HP = butter(4, (800, 4000), 'bandpass', fs=SR, output='sos'); TOP = butter(3, (1500, 11000), 'bandpass', fs=SR, output='sos'); LOW = butter(3, (80, 900), 'bandpass', fs=SR, output='sos'); STOPS = set('P T K B D G'.split()); LAP = int(.006*SR)
def cut(f, word, p, last):
    """the clip and its seven borders, seconds: closing, opening, voice, +20, +40, +80 ms"""
    try: c = Clip(f)
    except Exception: return None
    w = c.words.index(word); L = [i for i, q in enumerate(c.T) if q[0] == w and q[1] == p]
    if not L: return None
    i = L[-1] if last else L[0]
    if not i: return None
    q = c.T[i]; E, H, V = (np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (HP, TOP, LOW))
    def step(z, sign): t = np.arange(z-.04, z+.04, .001); y = sign*(c.lev(E, t+.005, .008)-c.lev(E, t-.005, .008)); return t[int(np.argmax(y-.05*abs(t-z)*1000/4))]
    a = step(q[2], -1); nx = next((r for r in c.T[i+1:] if r[1] in VOW and r[2]-q[3] < .25), None) if i+1 < len(c.T) and c.T[i+1][1] != 'SIL' else None
    if p in STOPS:
        t = np.arange(a+.015, max(a+.03, min(q[3]+.02, len(c.x)/SR-.03)), .001); y = c.lev(H, t+.003, .005)-c.lev(H, t-.004, .005); m = y.max(); rel = float(t[int(np.argmax(y > .7*m))])
        if nx: v = np.arange(rel, nx[3], .001); u = c.lev(V, v, .012); vo = float(v[int(np.argmax(u > u.max()-10))])
        else: vo = min(rel+.12, len(c.x)/SR-.02)
        vo = max(rel+.008, vo)
    else: rel = vo = step(q[3], 1)
    if rel-a < .012: return None
    return c.x.astype(np.float32), [a, rel, vo, vo+.02, vo+.04, vo+.08], bool(nx), p
def both(job):
    fa, t = job; pa, pb = (t[0].split()+['', ''])[1:3]; last = t[0][:2] == 'co'; a, b = cut(fa, t[4], pa, last), cut(fa[:-5]+'b.wav', t[5], pb, last); return (fa, t, a, b) if a and b else None
def parts(x, B, stops):
    n = [int(b*SR) for b in B]; E = [0, *n, len(x)]; return [x[max(0, E[k]-(LAP//2 if k else 0)):E[k+1]+(LAP//2 if k < 6 else 0)] for k in range(7)]
def join(P):
    o = P[0]
    for p in P[1:]:
        k = min(LAP, len(o), len(p))
        if len(p) <= LAP: continue
        w = np.linspace(0, np.pi/2, k); o = np.r_[o[:-k], o[-k:]*np.cos(w)**2+p[:k]*np.sin(w)**2, p[k:]]
    return o
if __name__ == '__main__':
    import torch; from scipy.signal import resample_poly; from hear import net, SYM, C; dev = 'cuda' if torch.cuda.is_available() else 'cpu'; net.to(dev); most = int(os.environ.get('MOST', 99)); R = {}
    def odds(X, t):
        X = [np.pad(resample_poly(x, 2, 3), 1600).astype(np.float32) for x in X]; X = [(x-x.mean())/(x.std()+1e-7) for x in X]; o = []
        for x in X:
            with torch.no_grad(): lp = net(torch.tensor(x)[None].to(dev)).logits.float().log_softmax(-1).cpu().transpose(0, 1)
            L = [-float(torch.nn.functional.ctc_loss(lp, torch.tensor([[SYM.index(c) for c in norm(s)]]), torch.tensor([lp.shape[0]]), torch.tensor([len(norm(s))]), blank=C.pad_token_id, reduction='sum')) for s in t[2:4]]; o.append(L[0]-L[1])
        return o
    with cf.ProcessPoolExecutor(3, mp_context=mp.get_context('spawn')) as EX:
        for arg in A:
            n, D = arg.split('=', 1); J = []; seen = collections.Counter()
            for fa in sorted(glob.glob(D+'/*-a.wav')):
                t = T.get(os.path.basename(fa).split('-')[0])
                if not t or not os.path.exists(fa[:-5]+'b.wav') or seen[t[1]] >= most: continue
                seen[t[1]] += 1; J.append((fa, t))
            R[n] = []
            for r in EX.map(both, J, chunksize=8):
                if not r: continue
                fa, t, a, b = r; 
                if '0' in t[0]: continue
                PA, PB = parts(*a[:3]), parts(*b[:3]); one = odds([join(PA[:k]+PB[k:]) for k in range(8)], t); two = odds([join(PB[:k]+PA[k:]) for k in range(1, 7)], t); two = [one[7], *two, one[0]]; left, right = [one[k+1]-one[k] for k in range(7)], [two[k]-two[k+1] for k in range(7)]
                R[n].append(dict(id=t[1], what=t[0], who=os.path.basename(fa).split('-')[1], a=one[7], b=-one[0], left=left, right=right, ms=[[round(1000*(B[1]-B[0])), round(1000*(B[2]-B[1]))] for B in (a[1], b[1])], joined=a[2]))
            print(n, len(J), 'pairs,', len(R[n]), 'cut; whole', round(float(np.mean([r['a']+r['b'] for r in R[n]])), 1), 'nats', flush=True)
    json.dump(R, open(OUT, 'w'))
