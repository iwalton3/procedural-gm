"""python3 tools/kitcheck.py: the acoustic kit beside the real one. Bands are dB against the hit's own total in its first 60 ms, then seconds to fall 30 dB."""
import io, contextlib
with contextlib.redirect_stdout(io.StringIO()): from realdrums import *
P=[(36,"kick","kick_snon",{60:"vl2_rr1",127:"vl4_rr1"}),(38,"snare","snare_center",{60:"vl12",127:"vl36"}),(45,"low tom","ltom_center",{60:"vl5",127:"vl16"}),(50,"high tom","htom_center",{60:"vl5",127:"vl16"}),(42,"closed hat","hh_closed",{60:"vl2_rr1",127:"vl4_rr1"}),(46,"open hat","hh_open",{60:"vl1_rr1",127:"vl3_rr1"}),(51,"ride","ride_ride",{60:"vl2_rr1",127:"vl3_rr1"}),(53,"bell","ride_bell",{127:"vl3_rr1"}),(49,"crash","crash_crash",{60:"vl2_rr1",127:"vl3_rr1"})]
print("bands up to Hz          "+" ".join(f"{b:4d}" for _,b in BE)); tot=[]
for k,name,real,V in P:
    for v,l in V.items():
        x=raw(f"oh_{real}_{l}"); 
        if real=="kick_snon": y=raw(f"kickmic_{real}_{l}"); m=min(len(x),len(y)); x=x[:m]+y[:m]*.5      # a mix engineer would blend these two
        A,TA,_=scan(x); B,TB,_=scan(load(ROOT/f"out/kit/{k}_{v}.wav").mean(axis=1)); n=lambda L:L-10*np.log10((10**(L/10)).sum()); a,b=n(A),n(B); use=np.maximum(a,b)>-45; d=np.abs(a-b)[use].mean(); td=np.abs(np.log2(np.clip(TB,.03,2.2)/np.clip(TA,.03,2.2)))[use].mean(); tot.append((d,td))
        print(f"{name:10s} v{v:<3d} real  {f(a,4)}  {' '.join(f'{min(t,9.9):4.2f}' for t in TA)}\n{'':10s}      ours  {f(b,4)}  {' '.join(f'{min(t,9.9):4.2f}' for t in TB)}   off by {d:.1f} dB, decay x{2**td:.1f}")
print("average: %.1f dB, decay within a factor of %.2f"%(np.mean([t[0] for t in tot]),2**np.mean([t[1] for t in tot])))
