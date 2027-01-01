"""python3 experiments/consonants/twinheard.py <folder of vowelends.mjs, or of people> [more folders]   does the recogniser find "say niece again, say niece" likelier than the same line with "knees" in the first or in the last place? WORDS=1: word by word as well. BREATHS=1: at the end the mean over the breaths (SEEDS of vowelends.mjs) with its error, and the difference to the first folder, paired by breath. By kind of consonant and note length: how often right, voiceless and voiced apart, and by how many nats. The two together count: a voice that always sounds like "knees" has all the voiced ones right"""
import os, sys, glob, re, json, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+'/../../tools'); ARG = sys.argv[1:]; sys.argv = ['']; import numpy as np, torch, soundfile as sf; from scipy.signal import resample_poly; from hear import net, SYM, C
dev = 'cuda' if torch.cuda.is_available() else 'cpu'; net.to(dev); PAIRS = "niece/knees price/prize loose/lose wrote/rode seat/seed height/hide rope/robe cap/cab back/bag pick/pig safe/save leaf/leave".split(); TWIN = {}; KIND = {}; ALL = {}; WORDS_ = [w for p in PAIRS for w in p.split('/')]
for p, k in zip(PAIRS, "SSSTTTPPKKFF"): a, b = p.split('/'); TWIN[a], TWIN[b] = (b, 0), (a, 1); KIND[a] = KIND[b] = {'S': 'S/Z', 'T': 'T/D', 'P': 'P/B', 'K': 'K/G', 'F': 'F/V'}[k]
for D in ARG:
    R = []
    for f in sorted(glob.glob(D+'/*.wav')):
        w = re.sub("[^a-z ]", " ", open(f[:-4]+'.txt').read().lower()).split(); at = [i for i, x in enumerate(w) if x in TWIN]; x, sr = sf.read(f, dtype='float32'); x = x if x.ndim == 1 else x[:, 0]; x = np.pad(resample_poly(x, 16000//100, sr//100), 3200).astype(np.float32); x = (x-x.mean())/(x.std()+1e-7)
        with torch.no_grad(): lp = net(torch.tensor(x)[None].to(dev)).logits.float().log_softmax(-1).cpu()
        T = [' '.join(w)]+[' '.join(w[:i]+[TWIN[w[i]][0]]+w[i+1:]) for i in at]; L = [-float(torch.nn.functional.ctc_loss(lp.transpose(0, 1), torch.tensor([[SYM.index(c) for c in t]]), torch.tensor([lp.shape[1]]), torch.tensor([len(t)]), blank=C.pad_token_id, reduction='sum')) for t in T]; m = re.search(r'(\d{3,4})-', os.path.basename(f))
        for place, d in zip(('before a vowel', 'before a rest'), (L[0]-q for q in L[1:])): R.append((KIND[w[at[0]]], TWIN[w[at[0]]][1], int(m[1]) if m else 0, place, d, w[at[0]], (re.search(r'-(\d+)\.wav$', f) or [0, '0'])[1]))
    for r in R: ALL.setdefault((r[3], r[0], 'voiced' if r[1] else 'voiceless'), {}).setdefault(D.rstrip('/').split('/')[-1], {}).setdefault(r[6], []).append(r[4] > 0)
    def say(Q): a, b = [[r[4] for r in Q if r[1] == v] for v in (0, 1)]; return ' '.join(f"{np.mean([x > 0 for x in y])*100:3.0f}" for y in (a, b) if y)+' '+' '.join(f"{np.median(y):+5.1f}" for y in (a, b) if y)
    print(f"{D.rstrip('/').split('/')[-1]}: {len(R)} words, right {100*np.mean([r[4] > 0 for r in R]):.1f} %; each: voiceless %, voiced %, nats of both")
    if os.environ.get('WORDS'): print('  last word, right % and nats: '+', '.join(f"{v} {100*np.mean([q > 0 for q in Q]):.0f} {np.median(Q):+.1f}" for v in WORDS_ for Q in [[r[4] for r in R if r[5] == v and r[3] == 'before a rest']] if Q))
    for place in ('before a vowel', 'before a rest'):
        print(f"  {place:15s} all {say([r for r in R if r[3] == place])} | "+' | '.join(f"{k} {say([r for r in R if r[3] == place and r[0] == k])}" for k in ('S/Z', 'T/D', 'P/B', 'K/G', 'F/V')))
        if len({r[2] for r in R}) > 1: print('      '+' | '.join(f"{n} ms {say([r for r in R if r[3] == place and r[2] == n])}" for n in sorted({r[2] for r in R})))
if os.environ.get('BREATHS'):
    e = lambda x: x.std(ddof=1)/len(x)**.5 if len(x) > 1 else float('nan')
    for k, W in ALL.items():
        first = None; out = []
        for n, B in W.items(): x = np.array([100*np.mean(B[b]) for b in sorted(B)]); first = x if first is None else first; out.append(f"{n} {x.mean():.0f} ± {e(x):.0f}"+('' if first is x else f" ({(x-first).mean():+.0f} ± {e(x-first):.0f})"))
        print('  '.join([f"{k[0]:15s} {k[1]} {k[2]:9s}", *out]))
