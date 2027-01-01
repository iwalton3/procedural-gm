"""python3 -I experiments/consonants/stands.py <folder with .json, -voice.wav and -mix.wav (sing.mjs MIX=1, passages2.mjs)> [people.json of lastones.py]   does the band cover the last consonants of words, or are they too soft by themselves? For every one before a pause, a vowel and a consonant: dB of its noise from the opening on (hisses: all of it), loudest 20 ms, 1.2 to 11 kHz, against the loudest 20 ms of its vowel, all behind the desk; the same for the band at that moment; and in how many of the 21 bands of the ear between them (one ERB each) the singer stands over the band at some moment. With people.json: the same bands if she let go of it as loudly as the middle person of lastones.py does. ONLY=1: every single one, for passages"""
import sys, os, glob, json, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); from scipy.io import wavfile
VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split()); D = sys.argv[1]; P = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None; E = [(10**(e/21.4)-1)/.00437 for e in np.arange(15.5, 37.1, 1)]; N7 = [(80, 400), (400, 900), (900, 1600), (1600, 2600), (2600, 4000), (4000, 6500), (6500, 11000)]
def spec(x, sr, w=.02, hop=.0025):
    n = int(w*sr); h = int(hop*sr); win = np.hanning(n); F = 0
    for c in x.T: F = F+np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(np.pad(c, (n//2, n//2)), n)[::h]*win, axis=1))**2
    f = np.arange(F.shape[1])*sr/n; return np.stack([F[:, (f >= a) & (f < b)].sum(1) for a, b in zip(E[:-1], E[1:])], 1), F.sum(1), [F[:, (f >= a) & (f < b)].sum(1) for a, b in N7]
def run(f):
    b = f[:-5]; sr, v = wavfile.read(b+"-voice.wav"); _, m = wavfile.read(b+"-mix.wav"); s = 32768. if v.dtype == np.int16 else 1.; v, m = v/s, m/s; n = min(len(v), len(m)); v, m = v[:n], m[:n]; g = (v*m).sum()/(v*v).sum(); band = m-v*min(1.2, max(.5, g if .5 < g < 1.2 else 1)); V, VA, _ = spec(v, sr); B, BA, _ = spec(band, sr); T = json.load(open(f)); W = open(b+".txt").read().split(" "); O = []; at = lambda t: int(round(t/.0025)); db = lambda x: 10*np.log10(x+1e-12)
    for i, (w, p, t0, t1, op) in enumerate(T):
        if p in VOW or not i or (i+1 < len(T) and T[i+1][0] == w) or p in ("R", "L", "W", "Y", "M", "N", "NG", "HH"): continue
        nx = T[i+1] if i+1 < len(T) else None; c = "p" if not nx or nx[2]-t1 > .06 else "v" if nx[1] in VOW else "c"; q = next((q for q in T[i-1::-1] if q[1] in VOW), None)
        if not q or q[0] != w: continue
        ref = VA[at(q[2]):at(q[3])+1].max(); hiss = p in ("S", "Z", "SH", "F", "TH", "V", "DH", "ZH"); a = t0 if hiss or op is None else op; e = t1+(.02 if c == "p" else 0); s = slice(at(a), max(at(a)+3, at(e)+1)); v1, b1 = V[s], B[s]
        if len(v1) < 3: continue
        k = v1.sum(1).argmax(); o = dict(song=os.path.basename(b), word=W[w] if 0 <= w < len(W) else "?", p=p, c=c, open=op is not None or hiss, voice=float(db(v1.sum(1).max())-db(ref)), band=float(db(b1.mean(0).sum())-db(ref)), over=int((v1 > b1).any(0).sum()), long=1000*(t1-a))
        if P:
            L = [r for r in P["people"] if r["what"] == p and r["ctx"] == c and any(r.get("S") or [])]; U = [r for r in P["ours"] if r["what"] == p and r["ctx"] == c and any(r.get("S") or [])]
            if len(L) > 5 and U: up = lambda Q: np.array([np.median([max(s_[j] for s_ in r["S"][:5] if s_) for r in Q if any(r["S"][:5])]) for j in range(7)]); d = up(L)-up(U); mid = [(x+y)/2 for x, y in zip(E[:-1], E[1:])]; gain = np.array([d[next((j for j, (x, y) in enumerate(N7) if x <= z < y), 6)] for z in mid]); o["as"] = int((v1*10**(gain/10) > b1).any(0).sum()); o["voice2"] = float(db((v1*10**(gain/10)).sum(1).max())-db(ref))
        O.append(o)
    return O
if __name__ == "__main__":
    F = [f for f in sorted(glob.glob(D+"/*.json")) if os.path.exists(f[:-5]+"-voice.wav")]
    with cf.ProcessPoolExecutor(6) as EX: R = [r for q in EX.map(run, F) for r in q]
    if os.environ.get("ONLY"): [print(f"{r['song']:14s} {r['word']:12s} {r['p']:2s} {r['c']} {r['long']:4.0f} ms {'' if r['open'] else 'NOT LET GO'} voice {r['voice']:4.0f} band {r['band']:4.0f} over it in {r['over']:2d} of 21"+(f"; as people {r['voice2']:4.0f}, {r['as']:2d}" if "as" in r else "")) for r in R if not os.environ["ONLY"] != "1" or r["p"] in os.environ["ONLY"].split(",")]; sys.exit()
    print(len(F), "songs"); med = lambda x: float(np.median(x))
    for p in "JH CH P B K T D G S Z F V TH".split():
        for c in "pvc":
            Q = [r for r in R if r["p"] == p and r["c"] == c]
            if len(Q) < 3: continue
            A = [r for r in Q if "as" in r]; print(f"{p:2s} before {dict(p='a pause', v='a vowel', c='a consonant')[c]:12s} {len(Q):3d}, let go {100*np.mean([r['open'] for r in Q]):3.0f}%, noise {med([r['long'] for r in Q]):3.0f} ms at {med([r['voice'] for r in Q]):4.0f} dB, band {med([r['band'] for r in Q]):4.0f}, over it in {med([r['over'] for r in Q]):2.0f} of 21, in fewer than 3: {100*np.mean([r['over'] < 3 for r in Q]):3.0f}%"+(f"; as people {med([r['voice2'] for r in A]):4.0f} dB, {med([r['as'] for r in A]):2.0f}, {100*np.mean([r['as'] < 3 for r in A]):3.0f}%" if A else ""))
