"""python3 tools/figure.py -> out/real_vs_ours.png: the same held vowels from a real singer and from our voices."""
from realsing import *; import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
R=[r for r in json.load(open(ROOT/"out/realsing.json")) if r["style"]=="scales_vibrato"]; who=max({r["who"] for r in R},key=lambda w:len({r["v"] for r in R if r["who"]==w})*100+sum(r["who"]==w for r in R)); D=1.0; cols=[]
def grab(p,near):
    x=load(p).mean(axis=1); f,N=notes(x,.6); N=sorted(N,key=lambda n:(round(abs(np.log2(np.median(f[n[0]:n[1]])/near))*12), -(n[1]-n[0]))); i,j=N[0]; m=max(i+10,int((i+j)/2-D*SR/HOP/2)); s=x[m*HOP:m*HOP+int(D*SR)]; return s/np.sqrt((s**2).mean()),f[m:m+int(D*SR/HOP)]
fig,ax=plt.subplots(5,4,figsize=(15,15),gridspec_kw={"width_ratios":[1,1,1,1.15]}); C={"real singer":"#111","pop (page)":"#ff8a1f","natural (test)":"#c4161c"}
for r,v in enumerate("aeiou"):
    src=[("real singer",ROOT/f"refs/vocalset/{who}_scales_vibrato_{v}.wav"),("pop (page)",ROOT/f"out/vow_pop_{v}.wav"),("natural (test)",ROOT/f"out/vow_natural_{v}.wav")]; near=440
    for c,(n,p) in enumerate(src):
        s,f=grab(p,near); 
        if c==0: near=np.median(f[f>0])
        A=ax[r][c]; A.specgram(s,NFFT=1400,noverlap=1250,Fs=SR,pad_to=4096,cmap="magma",vmin=-105,vmax=-25); A.set_ylim(0,11000); A.set_title(f"{n}   “{v}”  {np.median(f[f>0]):.0f} Hz",fontsize=10); A.set_yticks([0,2000,4000,6000,8000,10000],["0","2k","4k","6k","8k","10k"]); A.set_xticks([0,.5,1])
        P=np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(s,2048)[::512]*np.hanning(2048)))**2; q=np.arange(1025)*SR/2048; l=10*np.log10(np.array([P[:,(q>=k/2**.17)&(q<k*2**.17)].sum(axis=1).mean() for k in 200*2**(np.arange(0,5.9,.2))])+1e-9); ax[r][3].plot(200*2**(np.arange(0,5.9,.2)),l-l.max(),color=C[n],lw=2,label=n)
    B=ax[r][3]; B.set_xscale("log"); B.set_xlim(200,11000); B.set_ylim(-65,3); B.set_xticks([250,500,1000,2000,4000,8000],["250","500","1k","2k","4k","8k"]); B.minorticks_off(); B.grid(alpha=.25); B.set_title(f"average level, dB   “{v}”",fontsize=10)
ax[0][3].legend(fontsize=9,loc="lower left"); fig.text(.01,.004,f"Real singer: VocalSet {who} (Wilkins, Seetharaman, Wahl & Pardo 2018, CC BY 4.0).",fontsize=9); fig.tight_layout(rect=(0,.012,1,1)); fig.savefig(ROOT/"out/real_vs_ours.png",dpi=80); print(who)
