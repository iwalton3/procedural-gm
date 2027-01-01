"""python3 -I experiments/reader/levels.py <data.npz> <folder of DUMP=1 mouth-rules.mjs>   how loud every consonant is by what stands beside it, ours minus people, dB in five regions: of a stop the loudest 30 ms, of the others the middle half; for stops also how deep the silence is and when the loudest moment comes. left_right: V vowel, 1 heavy, 0 light, N, L (L R W Y), S, C others, - a pause"""
import sys,glob,json,numpy as np; Z=np.load(sys.argv[1]); Z={k:Z[k] for k in ('sounds','n','ne','X','a','d','E')}; N=[str(x) for x in Z['sounds']]; V=set("AA AE AH AO AY EH ER EY IH IY OW UH UW".split()); MID=90*(11500/90)**(np.arange(1,41)/41); B=[(80,350),(350,1000),(1000,2500),(2500,5000),(5000,12000)]; bi=[(MID>=a)&(MID<b) for a,b in B]; FR=set("IY IH EY Y".split()); BK=set("AA AO OW".split()); RO=set("UW UH".split())
def ctx(l,c,r,h):
    left='S' if l in('S','Z') else 'V' if l in V else 'N' if l in('N','M','NG') else '-' if l=='' else 'L' if l in 'LRWY' else 'C'
    right=('V'+('1' if h else '0')) if r in V else r if r in('R','L','W','Y') else '-' if r=='' else 'S' if r in('S','SH') else 'N' if r in('N','M') else 'C'
    if c in 'P T K B D G'.split(): return f'{c}: {left}_{right}'
    return f'{c}: {"V" if r in V else "." }{"" if l in V else "  after "+left}'
def go(S,E,frm,out):
    for i,(c,a,b,h) in enumerate(S):
        if c in V or b-a<.03: continue
        p,n=S[i-1] if i else None,S[i+1] if i+1<len(S) else None; l=p[0] if p and a-p[2]<.012 else ''; r=n[0] if n and n[1]-b<.012 else ''; q0,q1=(a-frm)*100,(b-frm)*100; i0,i1=int(np.ceil(q0)),int(q1)
        if i0<0 or i1+1>=len(E) or i1-i0<2: continue
        X=E[i0:i1+1]; lev=10*np.log10((10**(X[:,MID>1000]/10)).mean(1))
        if c in 'PTKBDG':
            k=int(np.argmax(lev[1:]))+1; e=X[max(1,k-1):k+2]; dip=lev[:k+1].min() if k else lev.min(); at=1000*((i0+k)*.01-(a-frm))
        else: m=len(X)//4; e=X[m:len(X)-m] if len(X)>4 else X; dip,at=0,0
        y=[10*np.log10((10**(np.maximum(e[:,j],-55)/10)).mean()) for j in bi]; out.setdefault(ctx(l,c,r,n[3] if n else 0),[]).append([*y,dip,at,1000*(b-a)])
P,O,Q={},{},{}
for f in glob.glob(sys.argv[2]+'/*.json'):
    J=json.load(open(f)); go(J['S'],np.fromfile(f[:-5]+'.own',np.float32).reshape(-1,40),J['from'],O); go(J['S'],np.fromfile(f[:-5]+'.net',np.float32).reshape(-1,40),J['from'],Q)
n=np.cumsum([0,*Z['n']]); ne=np.cumsum([0,*Z['ne']]); X,A,D,EE=Z['X'],Z['a'],Z['d'],Z['E']
for c in range(0,len(Z['n']),4):
    q=slice(n[c],n[c+1]); go([(N[p],a,a+d,h) for p,h,a,d in zip(X[q,0],X[q,1],A[q],D[q])],EE[ne[c]:ne[c+1]].astype(np.float32),0,P)
print('what: people, ours | people: five regions, dip, ms of the loudest | ours minus people'); R=[]
for k in O:
    if len(O[k])<12 or len(P.get(k,[]))<15: continue
    p,o=np.median(P[k],0),np.median(O[k],0); R.append((k,len(P[k]),len(O[k]),p,o-p))
for k,a,b,p,d in sorted(R,key=lambda r:r[0]): print(f'{k:16}{a:5}{b:4} | '+' '.join(f'{x:4.0f}' for x in p[:7])+' | '+' '.join(f'{x:+4.0f}' for x in d[:7]))
