"""python3 -I experiments/reader/contours.py <data.npz> <folder of DUMP=1 mouth-rules.mjs or mouth-swap.mjs> "S T *" "A K A" ...   one sound in its exact surroundings (the one before, itself, the one behind; * any, A a vowel, C a consonant, S|Z either), median of people, ours and the network from 60 ms before its beginning to 120 ms after: dB against one's own vowels in five regions"""
import sys,glob,json,numpy as np; Z=np.load(sys.argv[1]); Z={k:Z[k] for k in ('sounds','n','ne','X','a','d','E')}; N=[str(x) for x in Z['sounds']]; V=set("AA AE AH AO AY EH ER EY IH IY OW UH UW".split()); MID=90*(11500/90)**(np.arange(1,41)/41); B=[(80,350),(350,1000),(1000,2500),(2500,5000),(5000,12000)]; bi=[(MID>=a)&(MID<b) for a,b in B]; AT=np.arange(-6,13); D=sys.argv[2]+'/'
W=[w.split() for w in sys.argv[3:]]; ok=lambda p,s: p=='*' or p=='A' and s in V or s in p.split('|') or p=='C' and s not in V
def runs(S,E,frm,out):
    for (l,_,e0,_),(c,a,b,h),(r,a2,_,_) in zip(S[:-2],S[1:-1],S[2:]):
        for k,w in enumerate(W):
            if not(ok(w[1],c) and ok(w[0],l) and ok(w[2],r)) or a-e0>.012 or a2-b>.012: continue
            q=(a-frm)*100+AT; i=np.floor(q).astype(int)
            if i[0]<0 or i[-1]+1>=len(E): continue
            u=(q-i)[:,None]; out.setdefault(k,[]).append((1000*(b-a),E[i]*(1-u)+E[i+1]*u))
P,O,Q={},{},{}
for f in glob.glob(D+'*.json'):
    J=json.load(open(f)); S=J['S']; runs(S,np.fromfile(f[:-5]+'.own',np.float32).reshape(-1,40),J['from'],O); runs(S,np.fromfile(f[:-5]+'.net',np.float32).reshape(-1,40),J['from'],Q)
n=np.cumsum([0,*Z['n']]); ne=np.cumsum([0,*Z['ne']]); X,A,DD,EE=Z['X'],Z['a'],Z['d'],Z['E']
for c in range(0,len(Z['n']),3):
    q=slice(n[c],n[c+1]); S=[(N[p],a,a+d,h) for p,h,a,d in zip(X[q,0],X[q,1],A[q],DD[q])]; runs(S,EE[ne[c]:ne[c+1]].astype(np.float32),0,P)
for k,w in enumerate(W):
    if k not in O or k not in P: print(w,'too few'); continue
    print(f'\n{" ".join(w)}: people {len(P[k])}, ours {len(O[k])}; the middle one lasts {np.median([x[0] for x in P[k]]):.0f} / {np.median([x[0] for x in O[k]]):.0f} ms.   '.ljust(62)+' '.join(f'{x*10:4d}' for x in AT))
    for i,(a,b) in zip(bi,B):
        for nm,R in (('people',P),('ours',O),('net',Q)): print(f'{a if nm=="people" else "":>5} {nm:7}'.ljust(61)+' '.join(f'{x:4.0f}' for x in np.median([10*np.log10((10**(np.maximum(e,-55)[:,i]/10)).mean(1)) for d,e in R[k]],0)))
