"""python3 -I experiments/consonants/seen.py <name>=<folder of wav + json, or a glob> ... [kind=women|men]   how often what was seen in the spectrograms (docs/research/consonants-read.md) is there, in ours and in people, by the same program. json: [[word, sound, from, to, ..], ..] or { sounds: the same with the word second to last }. Quartiles, dB against the loudest moment of the vowel before (or after), ms."""
import sys, os, glob, json, collections, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from look import SR, HOP, FR, load, spec, dB, pitch, mouth; import concurrent.futures as cf
VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW AX".split()); BACK = set("UH UW OW AO AA AH".split())
def one(f):
    J = json.load(open(f[:-4]+".json")); T = J["sounds"] if isinstance(J, dict) else J; T = [t for t in T if t[0] >= 0 and t[2] > .1]; T = [t for i, t in enumerate(T)]; end = max(t[3] for t in T)+.35; x = load(f, 0, end); P = spec(x, 4); full = dB(P.mean(1)); hi = dB(P[:, FR > 4000].mean(1)); low = dB(P[:, (FR > 90) & (FR < 700)].mean(1)); mid = dB(P[:, (FR > 1500) & (FR < 3200)].mean(1)); n = len(full); at = lambda s: int(np.clip(s*1000, 0, n-1)); f0, per = pitch(x); R = collections.defaultdict(list); man = "man" in os.path.basename(f) or isinstance(J, dict) and J.get("kind") == "man"
    ax = np.abs(x)
    for i, t in enumerate(T):
        w, p, a, b = t[:4]; pv = T[i-1] if i and a-T[i-1][3] < .03 else None; nx = T[i+1] if i+1 < len(T) and T[i+1][2]-b < .03 else None
        if not pv or pv[1] not in VOW or at(pv[3])-at(pv[2]) < 40: 
            if not (nx and nx[1] in VOW and p == "G"): continue
        if p == "G" and nx and nx[1] in BACK and nx[3]-nx[2] > .08:        # the way of the second resonance after a G
            j0, j1 = at(b-.03), at(b+.05); o = j0+int(np.argmax(mid[j0+4:j1+4]-mid[j0-4:j1-4])); E, *_ = mouth(x[max(0, (o-30)*HOP):(o+130)*HOP]); B = (FR > 1000) & (FR < 2700); q = lambda ms: FR[B][dB(E[30+ms-4:30+ms+5]).mean(0)[B].argmax()] if len(E) > 40+ms else np.nan; R["G + back vowel: F2 12 ms after it opens"].append(q(12)); R["G + back vowel: F2 80 ms later"].append(q(90)); v = full[at(nx[2]):at(nx[3])+1].max(); R["G + back vowel: loudest of the 12 ms after it opens, 1.5-3.2 kHz"].append(mid[o:o+12].max()-v)
        if not pv or pv[1] not in VOW: continue
        v = full[at(pv[2]):at(pv[3])+1].max()
        if p in "PTK" or p == "CH":                                        # does the voice bounce when the mouth shuts?
            T0 = max(3, int(1000/max(75, np.median(f0[at(pv[2]):at(pv[3])]) or 200))+1); j0, j1 = max(0, at(pv[3])-60), min(n-1, at(pv[3])+40); e = np.array([20*np.log10(ax[max(0, (k-T0//2)*HOP):(k+T0//2+1)*HOP].max()+1e-9) for k in range(j0, j1)]); top = e.max(); e = e[int(e.argmax()):]; dn = np.where(e < top-30)[0]; e = e[:dn[0]] if len(dn) else e; low_ = np.minimum.accumulate(e); up = (e-low_); k = int(up.argmax()); R["voice bounces as it shuts for P T K, dB"].append(float(up.max()) if low_[k] < top-6 else 0.)
        if p in "PTK" and nx and nx[1] == "S" and nx[0] == w:              # cups
            j0, j1 = at(a), at(nx[3])+1; s = hi[j0:j1]; top = np.percentile(s, 90); q = np.where(s > top-25)[0]; q = [k for k in q if k > 8 and s[max(0, k-12):k].min() < top-35] or list(q)
            if len(q): o = q[0]; r = np.where(s[o:] > top-3)[0]; R["P T K + S: ms from its opening until S is there"].append(int(r[0])); R["P T K + S: S, over 4 kHz"].append(top-v)
        if p == "T" and (not nx) and (i+1 == len(T) or T[i+1][2]-b > .12): # seat.
            j0, j1 = at(a+.02), min(n-1, at(b)+60); k = j0+int(np.argmax(hi[j0:j1])); s = hi[j0:j1]; R["last T before a pause: its release over 4 kHz"].append(s.max()-v); R["last T before a pause: ms of release within 15 dB of its top"].append(int((s > s.max()-15).sum()) if s.max() > v-45 else 0)
        if p == "D" and nx and nx[1] == "DH" and i+2 < len(T) and T[i+2][1] in VOW:   # stood there
            v2 = low[at(T[i+2][2]):at(T[i+2][3])+1].max(); j0, j1 = at(a+.015), at(T[i+2][2])+30; g = hi[j0:j1]; o = np.where(g > v-32)[0]; back = np.where(low[j0:j1] > v2-9)[0]; back = [k for k in back if k > (o[0] if len(o) else 0)]; R["D + TH: ms of hiss before the voice is back"].append(max(0, (back[0] if len(back) else len(g))-(o[0] if len(o) else 10**6))); R["D + TH: that hiss over 4 kHz"].append(g[:back[0]+1].max()-v if len(back) else np.nan)
        if p == "T" and nx and nx[1] in ("N", "W", "M") and nx[0] != w:    # got new, it went
            j0, j1 = at(a+.01), at(b+.03); g = hi[j0:j1]; R["T + N M W: release over 4 kHz"].append(g.max()-v); R["T + N M W: ms from the vowel to the end of N M W"].append((nx[3]-a)*1000)
        if p in "PTK" and pv: R["P T K after a vowel: quietest moment"].append(full[at(a):at(b)+1].min()-v)
    return man, R
if __name__ == "__main__":
    A = dict(a.split("=", 1) for a in sys.argv[1:]); who = A.pop("kind", None); D = {}
    with cf.ProcessPoolExecutor(8) as ex:
        for name, g in A.items():
            F = [f for k in g.split(",") for f in sorted(glob.glob(k if "*" in k else k+"/*.wav")) if os.path.exists(f[:-4]+".json")]; D[name] = collections.defaultdict(list)
            for man, R in ex.map(one, F, chunksize=4):
                if who and man != (who == "men"): continue
                for k, v in R.items(): D[name][k] += v
    for k in sorted({k for d in D.values() for k in d}):
        print(k)
        for name, d in D.items(): v = [q for q in d[k] if np.isfinite(q)]; print("   ", name.ljust(12), f"n {len(v):4d}   " + ("  ".join(f"{q:6.0f}" for q in np.percentile(v, [10, 25, 50, 75, 90])) if v else "-"))
