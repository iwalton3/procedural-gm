import os
import sys; src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../made-up/prosody.py')).read(); i=src.index('def feat(x)'); exec(src[:i])
WH={'what','where','who','why','how','which','when','whose'}; q=lambda a: '/'.join(f'{x:+.1f}' for x in np.percentile(a,[25,50,75])) if len(a) else '-'
E=collections.defaultdict(list); G=collections.defaultdict(list); H=collections.defaultdict(list); Lx=collections.defaultdict(list)
for t,d,m,pl in C:
    p=12*np.log2(np.maximum(m[:,:5],40)); v=[i for i,x in enumerate(pl) if x['vow']]; md=np.median(p[v,2])
    for l in range(len(T[t])):
        I=[i for i in v if pl[i]['q']==l]; 
        if len(I)<2: continue
        e=T[t][l]['end']; w=T[t][l]['words'][0]['w'].lower(); k={'?':'wh?' if w in WH else 'yes?'}.get(e,e); y=p[I]-md; last=I[-1]
        nuc=max([j for j,i in enumerate(I) if pl[i]['strong']] or [len(I)-1]); E[k].append((*y[-1,[0,2,4]],y[nuc,2],y[nuc].max(),y[:-1,2].mean(),y[0,2],y[:,1:4].max(),len(I)-1-nuc))
        J=[i for i,x in enumerate(pl) if x['q']==l]; z=J[-1]
        if z+1<len(pl): G[k].append(m[z+1,10]<.02 and 1 or 0)
        Lx[k].append(np.log(d[J]).mean())
for k,a in E.items():
    a=np.array(a); print(f'{k:5} n {len(a):4} last syllable early {q(a[:,0])} mid {q(a[:,1])} late {q(a[:,2])} | nuclear mid {q(a[:,3])} top {q(a[:,4])} | rest mean {q(a[:,5])} first {q(a[:,6])} highest {q(a[:,7])} | new breath after {np.mean(G[k]) if G[k] else 0:.2f} | tempo {np.mean(Lx[k]):.2f}')
