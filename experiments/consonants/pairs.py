"""python3 -I experiments/consonants/pairs.py <folder of pairs.mjs> ...   percent of the first and of the second sound that arrive, and how far the two lie apart (sum of the mean log odds, which takes out that the recogniser likes some words more). WORDS="N M": word by word. CPU=1: without the graphics card"""
import json,sys,pathlib,collections; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[2]/'tools')); D=sys.argv[1:]; sys.argv=['']; import numpy as np,torch; from hear import net,SYM,C; from scipy.signal import resample_poly; dev='cuda' if torch.cuda.is_available() and 'CPU' not in __import__('os').environ else 'cpu'; net.to(dev); T={}
for d in D:
    R=collections.defaultdict(list)
    for w in json.load(open(d+'/list.json')):
        x=resample_poly(np.fromfile(w['f'],np.float32),160,441).astype(np.float32); x=(x-x.mean())/(x.std()+1e-7)
        with torch.no_grad(): lp=net(torch.tensor(x)[None].float().to(dev)).logits.float().log_softmax(-1)
        def like(t): t=[SYM.index(c) for c in t]; return -float(torch.nn.functional.ctc_loss(lp.transpose(0,1),torch.tensor([t]).to(dev),torch.tensor([lp.shape[1]]),torch.tensor([len(t)]),blank=C.pad_token_id,reduction='sum'))
        R[w['what'],w['sung']].append(like(w['sung'])-like(w['other']))
    T[d]=R
for d,R in T.items():
    G=collections.defaultdict(lambda:[[],[]]); L=json.load(open(d+'/list.json')); seen=[]
    for w in L:
        if (w['what'],w['sung']) in seen: continue
        seen.append((w['what'],w['sung']))
    pairs=collections.defaultdict(list)
    for w in L: pairs[w['what'],tuple(sorted((w['sung'],w['other'])))].append(w['sung'])
    for (what,p),s in pairs.items():
        a=s[0]; b=[q for q in p if q!=a][0]; G[what][0]+=R[what,a]; G[what][1]+=R[what,b]
    # taste taken out: how far the two piles lie apart
    import os
    if os.environ.get('WORDS'): print('   ',' | '.join(f"{k[1]} {np.mean(np.array(v)>0)*len(v):.0f}/{len(v)} {np.mean(v):+.0f}" for k,v in R.items() if os.environ['WORDS'] in k[0]))
    print(d.split('/')[-1].ljust(12),' '.join(f"{k}: {100*np.mean(np.array(a)>0):3.0f}/{100*np.mean(np.array(b)>0):3.0f}% apart {np.mean(a)+np.mean(b):+5.1f}" for k,(a,b) in G.items()))
