import os
import sys; src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../made-up/prosody.py')).read(); i=src.index('def feat(x)'); exec(src[:i])
q=lambda a: np.percentile(a,[10,25,50,75,90]).round(1)
PR={'head':[], 'mid':[], 'nuc':[], 'weak':[]}; peak=[]; fall=[]; rise=[]; base=[]; ends=[]; per=[]
for t,d,m,pl in C:
    p=12*np.log2(np.maximum(m[:,:5],40)); v=[i for i,x in enumerate(pl) if x['vow']]; y=p[v]; s=[pl[i] for i in v]; md=np.median(y[:,2]); pr=[]
    for k in range(1,len(v)-1):
        if s[k-1]['q']!=s[k]['q'] or s[k+1]['q']!=s[k]['q']: continue
        top=y[k,1:4].max(); o=top-(y[k-1,2]+y[k+1,2])/2
        kind='weak' if not s[k]['strong'] else 'nuc' if s[k]['nucleus'] else 'head' if s[k]['head'] else 'mid'; PR[kind].append(o)
        if s[k]['strong']: pr.append(o); peak.append(int(np.argmax(np.r_[y[k],y[k+1,2]]))) if o>2 else 0; rise.append(y[k].max()-y[k-1,2]); fall.append(y[k].max()-y[k+1,2])
    per.append(np.mean(pr)); 
    for a in range(len(v)):
        if s[a]['end']: ends.append((y[a,0]-md,y[a,2]-md,y[a,4]-md,s[a]['strong']))
        if s[a]['k']==0: base.append(y[a,2]-md)
for k,a in PR.items(): print(k,len(a),'prominence over neighbours 10 25 50 75 90%:',q(a))
print('peak at 10 30 50 70 90% of the vowel or in the next:',np.bincount(peak,minlength=6)/len(peak)); print('rise into',q(rise),'fall after',q(fall)); E=np.array(ends); print('end strong 10/50/90%',np.median(E[E[:,3]==1],0).round(1),'weak',np.median(E[E[:,3]==0],0).round(1),'end late spread',q(E[:,2])); print('first syllable',q(base)); print('per person mean prominence',q(per))
# how alike neighbours are
r=[]; 
for t,d,m,pl in C:
    p=12*np.log2(np.maximum(m[:,2],40)); v=[i for i,x in enumerate(pl) if x['vow']]; y=p[v]-np.median(p[v]); qs=[pl[i]['q'] for i in v]; r+= [(y[i],y[i+1]) for i in range(len(v)-1) if qs[i]==qs[i+1]]
r=np.array(r); print('neighbouring syllables: correlation',np.corrcoef(r.T)[0,1].round(2),'step',q(abs(r[:,0]-r[:,1])))
