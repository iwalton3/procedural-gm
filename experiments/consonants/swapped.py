"""python3 experiments/consonants/swapped.py name=<folder of twincheck.py or humsay.mjs>[,<folder>] ...   where does N against M sit? The N line and the M line of one person are cut where the mouth closes and where it opens, and the three parts (up to there, the hum, from there on) put together in all eight ways, 6 ms of overlap. Then the odds of the recogniser (odds.py) for N against M: how many nats each part moves them, by itself. Beginnings (net, met) and ends (sun, sum) apart. WHAT="N NG": those pairs"""
import sys, os, glob, json, re, collections, itertools; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE+'/../../tools', HERE]; A = sys.argv[1:]; sys.argv = ['']; import numpy as np, torch; from scipy.signal import resample_poly; from hear import net, SYM, C; from moment import Clip, SR, butter, sosfiltfilt
dev = 'cuda' if torch.cuda.is_available() else 'cpu'; net.to(dev); LISTED = 'LIST' in os.environ; T = {t[1]: t for t in json.load(open(HERE+'/'+os.environ.get('LIST', 'twins.json'))) if LISTED or t[0] == os.environ.get('WHAT', 'N M')}; norm = lambda t: re.sub("[^a-z' ]", '', t.lower()).strip(); HP = butter(4, (800, 4000), 'bandpass', fs=SR, output='sos')
def cut(f, word, p, last=False):
    c = Clip(f); w = c.words.index(word); L = [i for i, q in enumerate(c.T) if q[0] == w and q[1] == p]; i = (L[-1] if last else L[0]) if L else None
    if i is None or not i or i+1 >= len(c.T): return None
    q = c.T[i]; E = np.cumsum(np.r_[0, sosfiltfilt(HP, c.x)**2])
    def step(z, sign): t = np.arange(z-.04, z+.04, .001); y = sign*(c.lev(E, t+.005, .008)-c.lev(E, t-.005, .008)); return t[int(np.argmax(y-.05*abs(t-z)*1000/4))]
    a, z = step(q[2], -1), step(q[3], 1); return (c.x, a, z) if z-a > .025 else None
def join(parts, lap=int(.006*SR)):
    o = parts[0]
    for p in parts[1:]: w = np.linspace(0, 1, lap); o = np.r_[o[:-lap], o[-lap:]*np.cos(w*np.pi/2)**2+p[:lap]*np.sin(w*np.pi/2)**2, p[lap:]]
    return o
def odds(x, t):
    x = np.pad(resample_poly(x, 2, 3), 1600).astype(np.float32); x = (x-x.mean())/(x.std()+1e-7)
    with torch.no_grad(): lp = net(torch.tensor(x)[None].to(dev)).logits.float().log_softmax(-1)
    def like(s): return -float(torch.nn.functional.ctc_loss(lp.transpose(0, 1), torch.tensor([[SYM.index(c) for c in s]]).to(dev), torch.tensor([lp.shape[1]]), torch.tensor([len(s)]), blank=C.pad_token_id, reduction='sum'))
    return like(norm(t[2]))-like(norm(t[3]))
H = 3
for arg in A:
    n, D = arg.split('=', 1); R = collections.defaultdict(list)
    for fa in [f for d in D.split(',') for f in sorted(glob.glob(d+'/*-a.wav'))]:
        b = os.path.basename(fa)[:-4].split('-'); fb = fa[:-5]+'b.wav'
        if b[0] not in T or b[0] == 'new' or not os.path.exists(fb): continue
        t = T[b[0]]; pa, pb = t[0].split()[-2:]; ca, cb = cut(fa, t[4], pa, t[0][:2] == 'co'), cut(fb, t[5], pb, t[0][:2] == 'co')
        if not ca or not cb: continue
        P = []
        for x, a, z in (ca, cb): i, j = int(a*SR), int(z*SR); P.append((x[:i+H*48], x[i-H*24:j+H*24], x[j-H*48:]))
        y = {}
        for k in itertools.product((0, 1), repeat=3):
            y[k] = odds(join([P[k[0]][0], P[k[1]][1], P[k[2]][2]]), t)
        place = t[0] if LISTED else 'end' if t[0] == 'N NG' or b[0] in ('sun', 'line', 'cone', 'run', 'tin') else 'beginning'; R[place].append([np.mean([v for k, v in y.items() if k[q] == 0])-np.mean([v for k, v in y.items() if k[q] == 1]) for q in range(3)]+[y[0, 0, 0]-y[1, 1, 1]])
    for place, L in R.items(): m, e = np.mean(L, 0), np.std(L, 0)/np.sqrt(len(L)); print(f"{n:9s}{place:10s} before the hum {m[0]:+5.1f}, the hum itself {m[1]:+5.1f}, behind it {m[2]:+5.1f}; whole {m[3]:+5.1f} nats (error {e[:3].max():.1f}, {len(L)} pairs)", flush=True)
