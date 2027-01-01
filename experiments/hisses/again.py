"""OMP_NUM_THREADS=1 python3 -I experiments/hisses/again.py <people: .wav .json as residual.py unpack writes them> <ours.json: the hiss table of radio/v2/people.js> <out> [step ...]   the same reading with every S SH F TH Z V DH CH JH made again as noise, everything else as it was, in steps from our picture to theirs (docs/research/hiss-filter.md): <out>/<step>/<clip>.wav, and spots.json with the hisses that were changed
  theirs     nothing changed. shifted: nothing but 37 ms later and a tenth softer, so that a judge shows what it makes of nothing
  ours       our 13 regions for the sound and kind of voice, with the small dice of ownPeaks(); plain: without them
  r13 r13m   the 13 regions of this very hiss, standing still / moving (12 ms); b40 b40m: 40 bands; fine: every 94 Hz, still; finem: every 190 Hz, moving; finest: every 5 ms and 190 Hz
  two three  r13, going straight from its first third to its last / over its middle; slow quick: r13m with 40 ms and with 5; six: 6 regions moving; lent: our picture with their movement (what of it is the same in r13 taken off); mags: every single number of their picture, only the phases are new
  block      fine, but coming and going as a block with soft edges of 15 ms; oursblock: that with our picture
  pulse      finem, and in Z V DH going up and down with the folds as this very hiss does
  rule...    RULE=<out.pkl of rule.py>: painted from the sounds and the size of the mouth alone, by a rule that never heard this voice; rulestill: only its middle; rulesame: beginning and end the same whatever stands beside; rulefew: out of the few numbers of twonoises.py; rulemix: rulelevel for S SH CH JH Z and rule for F TH V DH, what moved.py finds best; rulelevel, rulelevelsame: the picture hangs on how far the hiss is under its middle, not on the time; rule...-mine: the middle of this very hiss, moved by the rule; rulestill-lent: the middle by the rule, moved as this very hiss moves; -own: with what this voice has in all its hisses of the sound, out of other sentences; -dice: with the dice of dice.py, plaindice: ours with these; ending in -course: how loud it is from moment to moment comes from the rule too
  otherown otherkind   DONORS=<out of donors.py>: the moving picture of another hiss, with the same kind of neighbours where there is one, stretched to this length; its middle only: -still. Clips whose voice has no other are left out
Level and course (8 ms) are theirs in all but the blocks, and so is everything under 700 Hz, where the vowels beside a hiss reach into it. What stands still is the mean of the middle six tenths. The noise of a voiced hiss is what is left when the voice is taken out turn by turn (Turns of experiments/shape/bench.py)"""
import sys, os, json, glob, zlib; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE+"/../speaking", HERE+"/../shape", HERE+"/../reader"]; import numpy as np, soundfile as sf
SR, N, HOP = 24000, 256, 64; WIN = np.sqrt(np.hanning(N+1)[:N]); F = np.fft.rfftfreq(N, 1/SR); HISS = "S SH F TH Z V DH CH JH".split(); REG = np.array([173, 424, 775, 1225, 1775, 2425, 3175, 4025, 5020, 6261, 7714, 9220, 10863]); WIDE = np.array([200, 300, 400, 500, 600, 700, 800, 900, 1100, 1400, 1500, 1500, 1800]); ED40 = np.array([90*(11500/90)**(i/41) for i in range(42)])
HIGH = np.clip(np.log2(np.maximum(F, 1)/500)/np.log2(900/500), 0, 1); UP = F > 900
RULE = [None]
STEPS = "theirs shifted ours plain r13 r13m b40 b40m fine finem finest block oursblock pulse two three slow quick six lent mags".split()
def stft(x): n = 1+(len(x)-N)//HOP; return np.fft.rfft(x[np.arange(n)[:, None]*HOP+np.arange(N)]*WIN, axis=1)
def back(X, n):
    y, w = np.zeros(n), np.zeros(n)
    for i, f in enumerate(np.fft.irfft(X, N, axis=1)): y[i*HOP:i*HOP+N] += f*WIN; w[i*HOP:i*HOP+N] += WIN*WIN
    return y/np.maximum(w, .1)
def blur(P, n): k = np.hanning(n+2)[1:-1]; k /= k.sum(); return np.apply_along_axis(lambda v: np.convolve(np.pad(v, n//2, mode="edge"), k, "valid"), 0, P)
def regions(P, lo, hi, mid):
    """power in regions, and between their middles straight lines in dB, as our engine draws them"""
    D = np.stack([10*np.log10(P[:, (F >= a) & (F < b)].mean(1)+1e-14) if ((F >= a) & (F < b)).any() else np.full(len(P), np.nan) for a, b in zip(lo, hi)], 1); ok = np.isfinite(D[0]); x = np.log(np.maximum(F, 60)); return 10**(np.array([np.interp(x, np.log(mid[ok]), d[ok]) for d in D])/10)
def bumps(r):
    def one(step, dB): v = r.normal(size=int(12000/step)+3)*dB; x = F/step; k = x.astype(int); u = x-k; return v[k]+(v[k+1]-v[k])*u*u*(3-2*u)
    draw = lambda: one(420, 2.6)+one(1700, 2.4); same, a, b = draw(), draw(), draw(); return .3*same+.95*a, .3*same+.95*b
def dice(n, r, still=3.3, moving=2.1, wide=840., ms=9.):
    """dB, moments x F: how single hisses differ from the mean one (dice.py): a part that stands still and one that moves, both broad (half as alike after 1.4 kHz), the moving one half as alike after 15 ms"""
    k = np.exp(-.5*((F[:, None]-F[None])/wide)**2); k /= np.sqrt((k**2).sum(1, keepdims=True)); a = k@r.normal(size=len(F)); w = r.normal(size=(n+40, len(F)))@k.T; g = np.exp(-.5*(np.arange(-20, 21)*HOP/24/ms)**2); g /= np.sqrt((g**2).sum()); m = np.apply_along_axis(lambda v: np.convolve(v, g, "valid"), 0, w); return still*a[None]+moving*m
def donor(step, p, near, n, r):
    import rule; prev, nxt, _, _, name = near; J, D, Z = RULE[1:4]; same = step.startswith("otherown"); kd = name.split("-")[0][-1]; C = [j for j, d in enumerate(J) if d["p"] == p and (d["who"] == name if same else d["who"] != name and d["who"].split("-")[0][-1] == kd)]
    if not C: return None
    o = rule.OF; cost = [2*(o.get(J[j]["next"]) != o.get(nxt))+(o.get(J[j]["prev"]) != o.get(prev))+abs(np.log(J[j]["n"]/n))+(0 if same else 8*abs(Z.get(J[j]["who"], 0)-Z.get(name, 0)))+.3*r.random() for j in C]; d = J[C[int(np.argmin(cost))]]; Q = D[d["at"]:d["at"]+d["n"]].astype(float); u = np.linspace(0, len(Q)-1, n); i = np.minimum(u.astype(int), len(Q)-2); return Q[i]*(1-(u-i))[:, None]+Q[i+1]*(u-i)[:, None]
def made(P, step, p, kind, table, r, near=None):
    """the power that noise shall have at every moment and frequency. P: that of the hiss itself"""
    env = blur(P[:, UP].sum(1, keepdims=True), 3); n = len(P); u = np.linspace(0, 1, n)[:, None]
    if step in ("block", "oursblock"): t = np.arange(n)*HOP/SR; e = np.clip(np.minimum(t+.003, t[-1]-t+.003)/.015, 0, 1); env = (np.sin(np.pi/2*e)**2)[:, None]*P[:, UP].sum()/np.sum(np.sin(np.pi/2*e)**2)
    if step.startswith("other"):
        D = donor(step, p, near, n, r)
        if D is None: return None
        S = 10**(D/10); S = np.repeat(S[int(.2*n):max(int(.2*n)+1, int(np.ceil(.8*n)))].mean(0, keepdims=True), n, 0) if step.endswith("-still") else S; return S/S[:, UP].sum(1, keepdims=True)*env
    if step.startswith("rule"):
        from rule import paint; prev, nxt, ta, tb, name = near; R = RULE[0]; how = step.split("-")[0]; u = np.linspace(0, 1, n); L = 10*np.log10(env[:, 0]/env[(u > .2) & (u < .8), 0].mean()+1e-9); mine = R["own"].get((name, p)) if step.endswith("-own") else None
        if step.endswith("-own") and mine is None: return None
        D = paint(R["rules"][R["half"].get(name, 0)], p, prev, nxt, R["size"].get(name, [-.2, .08, .12][kind]), ta, tb, how, L, mine); still = P[int(.2*n):max(int(.2*n)+1, int(np.ceil(.8*n)))].mean(0, keepdims=True)
        if step.endswith("-mine"): D = D-paint(R["rules"][R["half"].get(name, 0)], p, prev, nxt, R["size"].get(name, [-.2, .08, .12][kind]), ta, tb, "rulestill")+10*np.log10(blur(still.T, 3).T+1e-14)
        if step.endswith("-lent"): D = D+10*np.log10(blur(blur(P, 5).T, 3).T+1e-14)-10*np.log10(blur(still.T, 3).T+1e-14)
        if step.endswith("-dice"): D = D+dice(n, r)
        if step.endswith("-dicestill"): D = D+dice(n, r, moving=0)
        if step.endswith("-dicemoving"): D = D+dice(n, r, still=0)
        S = 10**(D/10); return S if step.endswith("-course") else S/S[:, UP].sum(1, keepdims=True)*env
    if step in ("ours", "plain", "oursblock", "plaindice"):
        D = np.interp(np.log(np.maximum(F, 60)), np.log(REG), np.array(table[["man", "warm", "high"][kind]][p])-10*np.log10(WIDE)); D = D-20*(F < 90); a, b = bumps(r) if step in ("ours", "oursblock") else (0, 0); D = D+(dice(n, r) if step == "plaindice" else 0); S = 10**((D+a*(1-u)+b*u)/10); return S/S[:, UP].sum(1, keepdims=True)*env
    still = P[int(.2*n):max(int(.2*n)+1, int(np.ceil(.8*n)))].sum(0, keepdims=True); lo13, hi13 = REG-WIDE/2, REG+WIDE/2; lo40, hi40 = ED40[1:-1]*(ED40[1]/ED40[0])**-.5, ED40[1:-1]*(ED40[1]/ED40[0])**.5; hi40 = np.maximum(hi40, lo40+100)
    R13 = lambda Q: regions(Q, lo13, hi13, REG); part = lambda c, d: P[int(c*n):max(int(c*n)+1, int(np.ceil(d*n)))].mean(0, keepdims=True); along = lambda *K: 10**(sum(np.interp(u[:, 0], [k/(len(K)-1) for k in range(len(K))], np.eye(len(K))[j])[:, None]*10*np.log10(R13(q)+1e-14) for j, q in enumerate(K))/10); e6 = np.array([700, 1400, 2400, 3800, 5600, 8000, 12000]); m6 = np.sqrt(e6[1:]*e6[:-1])
    if step == "lent": D = np.interp(np.log(np.maximum(F, 60)), np.log(REG), np.array(table[["man", "warm", "high"][kind]][p])-10*np.log10(WIDE)); S = 10**(D/10)*R13(blur(P, 5))/R13(still); return S/S[:, UP].sum(1, keepdims=True)*env
    S = {"two": lambda: along(part(0, .33), part(.67, 1)), "three": lambda: along(part(0, .25), part(.35, .65), part(.75, 1)), "slow": lambda: R13(blur(P, min(15, n//2*2-1))), "quick": lambda: R13(blur(P, 1)), "six": lambda: regions(blur(P, 5), e6[:-1], e6[1:], m6), "mags": lambda: P, "r13": lambda: regions(still, lo13, hi13, REG), "r13m": lambda: regions(blur(P, 5), lo13, hi13, REG), "b40": lambda: regions(still, lo40, hi40, ED40[1:-1]), "b40m": lambda: regions(blur(P, 5), lo40, hi40, ED40[1:-1]), "fine": lambda: still, "block": lambda: still, "finem": lambda: blur(blur(P, 5).T, 3).T, "pulse": lambda: blur(blur(P, 5).T, 3).T, "finest": lambda: blur(blur(P, 1).T, 3).T}[step](); return S/S[:, UP].sum(1, keepdims=True)*(env if step not in ("finest", "mags") else P[:, UP].sum(1, keepdims=True))
def one(a):
    if os.environ.get("RULE") and RULE[0] is None: import pickle; sys.path.insert(0, HERE); RULE[0] = pickle.load(open(os.environ["RULE"], "rb"))
    if os.environ.get("DONORS") and len(RULE) == 1: g = os.environ["DONORS"]; sys.path.insert(0, HERE); RULE.extend([json.load(open(g+".json")), np.load(g+".npy", mmap_mode="r"), RULE[0]["size"]])
    f, table, out, steps = a; from bench import Turns; R = json.load(open(f[:-4]+".json")); x, _ = sf.read(f); name = os.path.basename(f)[:-4]; kind = "mwh".index(name.split("-")[0][-1]); k = len(x)//120; f0 = np.resize(440*2**((np.array(R["key5"])-69)/12), k); v = np.resize(np.array(R["voiced"]), k) > 0; T = Turns(x, f0, v); rest = T.rest; phase = 2*np.pi*T.ph; spots = []; Y = {s: x.copy() for s in steps}
    for i, (p, t0, t1) in enumerate(R["phones"]):
        if p not in HISS or t1-t0 < .035: continue
        lo, hi = int((t0-.008)*SR), int((t1+.008)*SR)
        if lo < N or hi+N > len(x): continue
        spots.append([i, p, t0, t1]); a0 = lo-N; seg = rest[a0:hi+N]; P = np.abs(stft(seg))**2; m = len(seg); w = np.clip(np.minimum(np.arange(m)-N, m-N-np.arange(m))/(.012*SR), 0, 1); w = np.sin(np.pi/2*w)**2; inside = np.arange(len(P))*HOP+N/2; q = np.flatnonzero((inside > N-20) & (inside < m-N+20)); r = np.random.default_rng(zlib.crc32(f"{name}{i}".encode()))
        nb = lambda j: R["phones"][j][0] if 0 <= j < len(R["phones"]) and max(R["phones"][j][1]-t1, t0-R["phones"][j][2]) < .05 else "-"; mid = (a0+q*HOP+N/2)/SR; near = (nb(i-1), nb(i+1), (mid-t0)*1000, (t1-mid)*1000, "-".join(name.split("-")[2:]).split("_")[0] if name.count("-t") > 1 else name)
        noise = r.normal(size=m); W = stft(noise); W /= np.sqrt((np.abs(W)**2).mean())
        for s in steps:
            if s in ("theirs", "shifted") or Y[s] is None: continue
            S = P.copy(); new = made(P[q], s, p, kind, table, r, near)
            if new is None: Y[s] = None; continue
            S[q] = new; X0 = stft(seg); y = back(W*np.sqrt(S)*HIGH, m)
            if s == "pulse" and p in ("Z", "V", "DH") and v[int(t0*200):int(t1*200)].mean() > .6:
                e = seg[N:-N]**2; e = e/np.maximum(np.convolve(e, np.hanning(480)/np.hanning(480).sum(), "same"), 1e-12); th = phase[lo:lo+len(e)]; c = 2*np.mean(np.clip(e, 0, 8)*np.exp(-1j*th))/np.mean(np.clip(e, 0, 8)); d = min(.95, abs(c)); g = np.ones(m); g[N:-N] = np.sqrt(np.maximum(.02, 1+d*np.cos(th+np.angle(c)))); y = y*g
            top = back(X0*HIGH, m); y *= np.sqrt((top**2*w).sum()/max(1e-12, (y**2*w).sum())); Y[s][a0:hi+N] += (y+back(-X0*HIGH, m))*w
    for s, y in Y.items():
        if y is None: continue
        if s == "shifted": y = np.r_[np.zeros(int(.037*SR)), y*.9]
        sf.write(f"{out}/{s}/{name}.wav", np.clip(y, -1, 1), SR)
    return name, spots
if __name__ == "__main__":
    import concurrent.futures as cf; PP, TAB, OUT, *S = sys.argv[1:]; S = S or STEPS; table = json.load(open(TAB)); [os.makedirs(f"{OUT}/{s}", exist_ok=True) for s in S]
    with cf.ProcessPoolExecutor(6) as ex: spots = dict(ex.map(one, [(f, table, OUT, S) for f in sorted(glob.glob(PP+"/*.wav"))], chunksize=4))
    json.dump(spots, open(OUT+"/spots.json", "w")); import collections; print(len(spots), "clips,", collections.Counter(q[1] for v in spots.values() for q in v))
