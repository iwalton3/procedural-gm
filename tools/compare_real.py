"""python3 tools/compare_real.py [voice...]: our voices beside the real singers measured by realsing.py. Medians, with the middle half of the real notes in brackets."""
import json, sys, collections; from common import *
R=[r for r in json.load(open(ROOT/"out/realsing.json")) if 240<r["f0"]<640]; real=[r for r in R if r["style"]!="ours"]; V=sys.argv[1:] or ["high","pop"]
print("real notes:",len(real),dict(collections.Counter(r["who"] for r in real)),dict(collections.Counter(r["style"] for r in real)),dict(collections.Counter(r["v"] for r in real)))
q=lambda a: "%6.1f [%5.1f %5.1f]"%tuple(np.percentile(a,[50,25,75])) if len(a) else "   -"
def row(n,fn,sel=lambda r:True):
    a=[fn(r) for r in real if sel(r)]; print(f"{n:34s} real {q([x for x in a if x is not None])}  "+"  ".join(f"{v} {np.median([x for r in R if r['who']==v and (x:=fn(r)) is not None]):6.1f}" for v in V))
band=lambda k,a,b: lambda r:(lambda z:10*np.log10(sum(z)) if z else None)([10**(l/10) for i,l in enumerate(r[k]) if a<=(i+1)*r["f0"]<b])
print("\nharmonics, dB of total")
for a,b in ((0,700),(700,1500),(1500,2500),(2500,4000),(4000,6000),(6000,9000),(9000,14000)): row(f"  {a}-{b} Hz",band("L",a,b))
print("breath between harmonics, dB relative to the harmonics in the same band")
for a,b in ((0,1500),(1500,3000),(3000,5000),(5000,8000),(8000,14000)): row(f"  {a}-{b} Hz",lambda r:(lambda n,l:n-l if n is not None and l is not None else None)(band("N",a,b)(r),band("L",a,b)(r)))
print("movement"); vib=lambda r:r["style"] in("scales_vibrato",)
row("  vibrato depth, cents (vibrato)",lambda r:r["vib"],vib); row("  vibrato rate, Hz (vibrato)",lambda r:r["rate"],vib); row("  vibrato depth, cents (straight)",lambda r:r["vib"],lambda r:not vib(r)); row("  slow pitch drift, cents",lambda r:r["drift"]); row("  fast pitch flutter, cents",lambda r:r["flutter"]); row("  loudness wobble, dB",lambda r:r["loud"])
for h in (1,2,3,5,8,11): row(f"  harmonic {h} level wobble, dB",lambda r:r["move"][h-1] if len(r["move"])>=h else None)
print("\nby vowel: H1..H10 median dB of total, 300-520 Hz")
for v in "aeiou":
    for n,S in [("real",real)]+[(k,[r for r in R if r["who"]==k]) for k in V]:
        s=[r["L"][:10] for r in S if r["v"]==v and 300<r["f0"]<520 and len(r["L"])>=10]
        if s: print(f"  {v} {n:5s}({len(s):2d}) "+" ".join(f"{x:5.0f}" for x in np.median(s,axis=0)))
