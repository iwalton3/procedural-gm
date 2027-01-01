"""python3 -I experiments/consonants/hissweigh.py <people.json> <ours.json>   the gaps of hissgap.py in one list: how far our middle is from people's, in units of their own spread, times how often the sound occurs in our songs (W: per 1,000 sounds, 70 songs). Voice under -28 dB counts as none"""
import sys, json, numpy as np
A, B = [json.load(open(f)) for f in sys.argv[1:3]]
W=dict(S=46,SH=5,F=16,TH=3,HH=13,Z=15,V=11,DH=35,CH=3,JH=2)   # per 1000 sounds in 70 songs
kd=lambda r: next((k for k in ('man','warm','high') if r['who'].startswith(k)),'?')
F={'level dB':lambda r:r['all'][1],'start dB':lambda r:r['all'][0]-r['all'][1],'end dB':lambda r:r['all'][2]-r['all'][1],'kHz middle':lambda r:r['mid'][2],'kHz end-middle':lambda r:r['mid'][4]-r['mid'][2],'edge kHz':lambda r:r['low']/1000,'voice start':lambda r:max(-28,r['hum'][0]),'voice middle':lambda r:max(-28,r['hum'][2]),'voice end':lambda r:max(-28,r['hum'][4]),'ms (log)':lambda r:np.log(max(5,r['long']))}
out=[]
for p in W:
  for n,f in F.items():
    d=[];g=[]
    for k in ('man','warm','high'):
      P=[f(r) for r in A if r['p']==p and kd(r)==k]; U=[f(r) for r in B if r['p']==p and kd(r)==k]
      if len(P)<8 or len(U)<4: continue
      sd=(np.percentile(P,75)-np.percentile(P,25))/1.35; sd=max(sd,{"dB":2,"ce":4}.get(n[-2:],.2) if not n.startswith("voice") else 4); g.append(np.median(U)-np.median(P)); d.append(g[-1]/sd)
    if d: out.append((W[p]*abs(np.mean(d)),p,n,np.mean(g),np.mean(d)))
out.sort(reverse=True)
for w,p,n,g,d in out[:26]: print(f"{p:3s} {n:15s} ours minus people {g:6.2f}  = {d:5.2f} of people's spread  x {W[p]:2d} permille = {w:5.1f}")
