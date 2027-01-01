"""python3 experiments/consonants/trunks.py <folder of trunks.mjs, or of made-up people>   which of two words that differ in one sound the recogniser finds likelier: trunk or drunk, plunk or flunk (nats for the whole line, the other word put in its place; no writing needed), and what it writes"""
import os, sys, glob, re, json, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+'/../../tools'); D = sys.argv[1]; sys.argv = ['']; import numpy as np, torch, soundfile as sf; from scipy.signal import resample_poly; from hear import net, decode, SYM, C
dev = 'cuda' if torch.cuda.is_available() else 'cpu'; net.to(dev); T = json.load(open(D+'/words.json')); SWAP = {'tr': 'dr', 'dr': 'tr', 'pl': 'fl', 'fl': 'pl'}; ODD = {'please': 'fleas', 'fleas': 'please', 'plow': 'flow', 'flow': 'plow'}; PAIR = dict(p.split('/') for p in 'ice/eyes rice/rise peace/peas loose/lose niece/knees dose/doze safe/save leaf/leave proof/prove strife/strive half/halve grief/grieve'.split()); PAIR.update({b: a for a, b in PAIR.items()}); R = collections.defaultdict(list); O = collections.defaultdict(collections.Counter)
for f in sorted(glob.glob(D+'/*.wav')):
    way, i = os.path.basename(f)[:-4].rsplit('-', 1); k = i[:2]; w = T[i].lower().split(); at = [1, len(w)-1]; x, sr = sf.read(f, dtype='float32'); x = x if x.ndim == 1 else x[:, 0]; x = np.pad(resample_poly(x, 160, 441), 3200).astype(np.float32); x = (x-x.mean())/(x.std()+1e-7)
    with torch.no_grad(): lp = net(torch.tensor(x)[None].to(dev)).logits.float().log_softmax(-1).cpu()
    like = lambda t: -float(torch.nn.functional.ctc_loss(lp.transpose(0, 1), torch.tensor([[SYM.index(c) for c in t]]), torch.tensor([lp.shape[1]]), torch.tensor([len(t)]), blank=C.pad_token_id, reduction='sum')); true = like(' '.join(w)); got = re.sub("[^a-z ]", '', decode(lp[0].argmax(-1).tolist()).lower()).split()
    if k[1] == ':':
        for g in ([got[1], got[-1]] if len(got) > 1 else []): O[way, k][{'sh': 'S', 'th': 'T', 'ch': 'C'}.get(g[:2], {'g': 'j', 'c': 's' if g[1:2] in ('e', 'i') else 'k', 'p': 'f' if g[:2] == 'ph' else 'p'}.get(g[0], g[0]))] += 1
        R[way, k].append(0); continue
    if k[1] == ';':
        R[way, k].append(true-like(' '.join(w[:-1]+[PAIR[w[-1]]]))); O[way, k][got[-1] if got else '-'] += 1; continue
    if k[1] == '.':
        if len(got) > 1: g = re.sub('e$', '', got[-1])[-1:] or '-'; O[way, k][g] += 1; R[way, k].append(0)
        continue
    if k[1] == '_':
        for g in ([got[1][0], got[-1][0]] if len(got) > 1 else []): O[way, k][{'c': 'k', 'q': 'k'}.get(g, g)] += 1
        R[way, k].append(0); continue
    for q in at: v = list(w); v[q] = ODD.get(w[q], SWAP[k]+w[q][2:]); d = true-like(' '.join(v)); R[way, k].append(d)
    if len(got) >= 2: O[way, k][got[1][:2]] += 1; O[way, k][got[-1][:2]] += 1
for (way, k), v in sorted(R.items(), key=lambda q: (q[0][1], q[0][0])): v = np.array(v); print(f'{k} {way:14s} that letter right {100*O[way, k][k[0]]/max(1, sum(O[way, k].values())):3.0f} % of {sum(O[way, k].values())}   {O[way, k].most_common(6)}' if k[1] in '_.:' else f'{k} {way:14s} right {100*(v > 0).mean():3.0f} % of {len(v)}, by {np.median(v):+5.1f} nats   written: {O[way, k].most_common(5)}')
