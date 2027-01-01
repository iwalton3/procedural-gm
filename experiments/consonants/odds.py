"""python3 experiments/consonants/odds.py name=<folder of twincheck.py or humsay.mjs>[,<folder>] ...   N against M (or any pair of twins.json: WHAT="N M") by the recogniser of tools/hear.py: for every clip the odds of its own line against the other one of the pair (nats). right: percent of N and of M clips on their own side; apart: mean odds of both together, which takes out that it likes some words more; by kind of voice, and word by word with WORDS=1. LIST=places.json: all pairs of that list, by what they differ in"""
import sys, os, glob, json, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+'/../../tools'); A = sys.argv[1:]; sys.argv = ['']; import re, numpy as np, torch, soundfile as sf; from scipy.signal import resample_poly; from hear import net, SYM, C
dev = 'cuda' if torch.cuda.is_available() else 'cpu'; net.to(dev); T = {t[1]: t for t in json.load(open(HERE+'/'+os.environ.get('LIST', 'twins.json'))) if 'LIST' in os.environ or t[0] == os.environ.get('WHAT', 'N M')}; norm = lambda t: re.sub("[^a-z' ]", '', t.lower()).strip()
for a in A:
    n, D = a.split('=', 1); R = collections.defaultdict(list)
    for f in [f for d in D.split(',') for f in sorted(glob.glob(d+'/*-[ab].wav'))]:
        b = os.path.basename(f)[:-4].split('-')
        if b[0] not in T: continue
        x, sr = sf.read(f, dtype='float32'); x = x if x.ndim == 1 else x.mean(1); x = resample_poly(x, 160, 441) if sr == 44100 else resample_poly(x, 2, 3); x = np.pad(x, 1600).astype(np.float32); x = (x-x.mean())/(x.std()+1e-7)
        with torch.no_grad(): lp = net(torch.tensor(x)[None].to(dev)).logits.float().log_softmax(-1)
        like = lambda t: -float(torch.nn.functional.ctc_loss(lp.transpose(0, 1), torch.tensor([[SYM.index(c) for c in t.replace(' ', SYM[C.word_delimiter_token_id] if hasattr(C, 'word_delimiter_token_id') else ' ')]]).to(dev), torch.tensor([lp.shape[1]]), torch.tensor([len(t)]), blank=C.pad_token_id, reduction='sum'))
        o = like(norm(T[b[0]][2]))-like(norm(T[b[0]][3])); o = o if b[2] == 'a' else -o; kind = next(k for k in ('man', 'warm', 'high') if b[1].startswith(k))
        for k in ('all', kind, *([b[0]] if os.environ.get('WORDS') else []), *([T[b[0]][0], T[b[0]][0][:2]] if 'LIST' in os.environ else [])): R[k, b[2]].append(o)
    print(n.ljust(9), ' | '.join(f"{k} N {100*np.mean(np.array(R[k, 'a']) > 0):.0f}% M {100*np.mean(np.array(R[k, 'b']) > 0):.0f}% apart {np.mean(R[k, 'a'])+np.mean(R[k, 'b']):+.1f}" for k in dict.fromkeys(k for k, _ in R) if (k, 'a') in R and (k, 'b') in R), f"({len(R['all', 'a'])}+{len(R['all', 'b'])})", flush=True)
