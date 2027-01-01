# python3 experiments/singing/perword.py words.json a.mp3 b.mp3 ...   where two clips differ, word by word: rest dB (what is left when one is taken from the other) and colour dB. words.json comes from clip-words.mjs
import sys, json, subprocess, numpy as np
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout,dtype=np.float32)
W=json.load(open(sys.argv[1])); X=[rd(f) for f in sys.argv[2:]]; n=min(map(len,X)); X=[x[:n] for x in X]
def spec(x):
    H=441; N=1024; w=np.hanning(N); F=[np.abs(np.fft.rfft(x[i:i+N]*w))**2 for i in range(0,len(x)-N,H)]; F=np.array(F); f=np.fft.rfftfreq(N,1/44100)
    e=np.geomspace(200,9000,25); return 10*np.log10(np.array([[fr[(f>=a)&(f<b)].sum() for a,b in zip(e,e[1:])] for fr in F])+1e-6)
Z=[spec(x) for x in X]; names=[f[-5].upper() for f in sys.argv[2:]]
prs=[(i,j) for i in range(len(X)) for j in range(i+1,len(X))]
print('word'.ljust(10),'ph'.ljust(12),'at     len ', *[f'{names[i]}-{names[j]} rest dB / colour dB'.ljust(26) for i,j in prs])
for q,w in enumerate(W):
    a=max(0,w['t']-.12); b=w['t']+w['d']; ia,ib=int(a*44100),int(b*44100)
    if ib>n: break
    out=[]
    for i,j in prs:
        r=X[i][ia:ib]-X[j][ia:ib]; ref=X[i][ia:ib]; k=slice(int(a*100),max(int(a*100)+1,int(b*100)-1)); lo=np.maximum(Z[i][k],Z[j][k]); m=lo>lo.max()-35
        out.append(f"{10*np.log10((r@r+1e-12)/(ref@ref+1e-12)):7.1f} / {np.abs(Z[i][k]-Z[j][k])[m].mean():4.1f}".ljust(26))
    print(w['text'].ljust(10),w['ph'].ljust(12),f"{w['t']:6.2f} {w['d']:4.2f}",*out)
