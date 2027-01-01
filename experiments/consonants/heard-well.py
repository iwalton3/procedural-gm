"""python3 experiments/consonants/heard-well.py <folder> [reference way, or T:S for each: ways that begin with T against T, with S against S]   how well the recogniser gets the lines of singerly.mjs, <way>@<line>@<seed>.wav: content words written down, and how unlikely it finds the true text (nats for every letter: a finer measure, no word has to flip). Differences line by line against the reference, with their error over lines. JSON=file: all of it"""
import os, sys, glob, re, json, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+'/../../tools'); D = sys.argv[1]; REF = sys.argv[2] if len(sys.argv) > 2 else None; sys.argv = ['']; import numpy as np, torch, soundfile as sf; from scipy.signal import resample_poly; from hear import net, decode, SYM, C, ed
dev = 'cuda' if torch.cuda.is_available() else 'cpu'; net.to(dev); T = json.load(open(D+'/words.json')); SMALL = set('the a can will may could with to would for in has should'.split()); W = collections.defaultdict(set)
for l in open(HERE+'/../../refs/cmudict/cmudict.dict'): w, *ph = l.split('#')[0].split(); W[re.sub(r'\(\d\)', '', w)].add(' '.join(re.sub(r'\d', '', q) for q in ph))
R = collections.defaultdict(dict); files = sorted(glob.glob(D+'/*@*.wav'))
for f in files:
    way, name, seed = os.path.basename(f)[:-4].split('@'); x, sr = sf.read(f, dtype='float32'); x = x if x.ndim == 1 else x.mean(1); x = np.pad(resample_poly(x, 160, 441) if sr == 44100 else resample_poly(x, 2, 3), 3200).astype(np.float32); x = (x-x.mean())/(x.std()+1e-7)
    with torch.no_grad(): lp = net(torch.tensor(x)[None].to(dev)).logits.float().log_softmax(-1)
    got = re.sub("[^a-z' ]", '', decode(lp[0].argmax(-1).tolist()).lower()).split(); text = T[name]; ids = [SYM.index(c) for c in text]; nll = float(torch.nn.functional.ctc_loss(lp.transpose(0, 1).cpu(), torch.tensor([ids]), torch.tensor([lp.shape[1]]), torch.tensor([len(ids)]), blank=C.pad_token_id, reduction='sum'))/len(ids)
    con = [w for w in text.lower().split() if w not in SMALL]; ok = sum(any(g == w or W[g] & W[w] for g in got) for w in con); R[way][name, seed] = (ok, len(con), nll, ' '.join(got))
def against(a, b):
    L = collections.defaultdict(lambda: [0, 0, 0, 0])
    for k in R[a]:
        if k in R[b]: q = L[k[0]]; q[0] += R[a][k][0]-R[b][k][0]; q[1] += R[a][k][1]; q[2] += R[a][k][2]-R[b][k][2]; q[3] += 1
    w = np.array([100*q[0]/q[1] for q in L.values()]); n = np.array([q[2]/q[3] for q in L.values()]); e = lambda x: x.std(ddof=1)/np.sqrt(len(x)); return f'{w.mean():+5.1f} ± {e(w):3.1f}   {n.mean():+5.2f} ± {e(n):4.2f}'
refs = lambda way: None if not REF else (next((r for r in REF.split(':') if way[0] == r[0]), None) if ':' in REF else REF)
print(f'{"":18s}   words          nats   against the reference: words, points      nats'); 
for way in sorted(R): v = list(R[way].values()); r = refs(way); print(f'{way:18s} {sum(q[0] for q in v):4d} of {sum(q[1] for q in v):4d} = {100*sum(q[0] for q in v)/sum(q[1] for q in v):3.0f} %  {np.mean([q[2] for q in v]):4.2f}   {against(way, r) if r in R and r != way else ""}')
if os.environ.get('JSON'): json.dump({w: {'@'.join(k): v for k, v in d.items()} for w, d in R.items()}, open(os.environ['JSON'], 'w'))
