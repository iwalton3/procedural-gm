"""python3 tools/weight.py: how real singers' harmonics change between soft and full voice on the same note."""
from realsing import *
J=[(p,m[1],m[2],m[3]) for p in sorted((ROOT/"refs/vocalset").glob("*_long_*.wav")) if (m:=re.match(r"(f\d+)_long_(pp|forte)_([aeo])",p.name))]
if __name__=="__main__":
    with cf.ProcessPoolExecutor(8) as ex: R=sum(ex.map(job,J),[])
    D=[]; print(len(R),"notes"); print("soft minus full voice, dB, harmonic level relative to the fundamental")
    for w in sorted({r["who"] for r in R}):
        for v in "aeo":
            a=[r for r in R if (r["who"],r["v"],r["style"])==(w,v,"pp")]; b=[r for r in R if (r["who"],r["v"],r["style"])==(w,v,"forte")]
            if not a or not b: continue
            a,b=min(((p,q) for p in a for q in b),key=lambda z:abs(np.log2(z[0]['f0']/z[1]['f0']))); n=min(12,len(a["L"]),len(b["L"])); d=[(a["L"][i]-a["L"][0])-(b["L"][i]-b["L"][0]) for i in range(n)]
            if abs(1200*np.log2(a["f0"]/b["f0"]))<350: D.append(d+[np.nan]*(12-n)); print(f"  {w} {v} {a['f0']:4.0f} Hz "+" ".join(f"{x:5.0f}" for x in d))
    m=np.nanmedian(np.array(D),axis=0); print("  median        "+" ".join(f"{x:5.0f}" for x in m)); o=np.log2(np.arange(1,13)); print(f"  slope over the first four harmonics: {np.polyfit(o[:4],m[:4],1)[0]:.1f} dB per octave")
