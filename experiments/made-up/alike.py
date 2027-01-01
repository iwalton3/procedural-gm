"""python3 -I experiments/made-up/alike.py <clip of voices.py> <high, warm or man> <out folder> [rounds] [start.json]   one of our singers says what a made-up person said: the same sounds at the same times, the same pitch and loudness (alike.mjs), first with the settings of the radio, then with those a search finds for this one clip. For listening side by side: where does ours sound wrong? The person does not exist, and no singer of the radio gets these settings.
Writes a.wav (the made-up person), b.wav (ours, fitted), c.wav (ours, as in the radio), all equally loud, and as.json. The words are those of voices.py (t0, t1 in the name of the clip)."""
import sys, os, json, subprocess, threading, time, wave; import concurrent.futures as cf; import numpy as np; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]
clip_, KIND, OUT = sys.argv[1:4] if __name__ == "__main__" else (None, os.environ["KIND"], None); rounds = int(sys.argv[4]) if len(sys.argv) > 4 and __name__ == "__main__" else 12
os.environ.setdefault("BINS", {"high": "255-330 330-415 415-540", "warm": "150-195 195-250 250-320", "man": "105-145 145-195 195-260"}[KIND]); import beside as B
TEXT = json.load(open(os.environ.get("TEXTS") or os.path.join(HERE, "sentences.json")))
VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split()); STEP = .01; SR = B.SR; node = lambda *a, **k: subprocess.Popen(["node", os.path.join(HERE, "alike.mjs"), *a], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, **k)
def heard(clip_, M=None):
    """[(word, sound, from, to)] in steps of 10 ms, word -1 = silence, and the syllables"""
    from phones import Model, lay
    text = TEXT[int(os.path.basename(clip_).split("-t")[1].split("-")[0])]; lines = json.loads(subprocess.run(["node", os.path.join(HERE, "alike.mjs"), "words", text], capture_output=True, text=True, check=True).stdout); syl = [s for l in lines for s in l]; words = []
    for s in syl: words.append([]) if s["text"] or not words else None; words[-1] += s["ph"]
    M = M or Model(); best = None
    for slow in {"man": (1,), "warm": (1, 1.12), "high": (1.12, 1.25)}[KIND]:          # the model has hardly heard voices this high: played slower they are lower and have a larger throat
        x16 = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", clip_, "-ac", "1", "-ar", str(int(16000*slow)), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(float); e = np.array([np.sqrt((x16[i:i+160]**2).mean()) for i in range(0, len(x16)-159, 160)]); s = M.scores(x16*.5/abs(x16).max(), e > .03*e.max()); n = min(len(s), len(e)); sil = list(set(M.seq[M.ph["ss"][M.sil]])); loud = e[:n] > .12*np.percentile(e, 95)
        s[np.ix_(np.where(loud)[0], sil)] -= 12; score, path = lay(M, s, words); score = score/len(s) if abs(score) > 1e3 else score
        if best is None or score > best[0]: best = (score, [(w, p, int(round(a/slow)), int(round(b/slow))) for w, p, a, b in path])
    score, path = best; return score, path, words, syl
RANGE = {"high": (130, 720), "warm": (80, 450), "man": (50, 420)}
def follow(x, lo, hi):
    """pitch every 5 ms by the best path through all candidates, so that the low, creaky end of a phrase is followed too and not thrown away: Hz, 0 where there is no voice"""
    H = int(.005*SR); L0, L1 = int(SR/hi), int(SR/lo)+2; n = len(x)//H; top = np.percentile([np.sqrt((x[i*H:i*H+H]**2).mean()) for i in range(n)], 95); C = []; y = np.pad(x, (4*L1, 4*L1))
    def alike(c, W):
        """how alike the sound is to itself a turn later, for every length of a turn, with the turn in the middle: a falling voice is alike only over a short while"""
        out = np.zeros(L1+1); j = np.arange(L0, L1+1); s = y[c-W//2-L1//2-2:c+W//2+L1+2]; s = s-s.mean(); o = W//2+L1//2+2
        for k in j[::1]: u = s[o-(W+k)//2:o-(W+k)//2+W]; v = s[o-(W+k)//2+k:o-(W+k)//2+k+W]; out[k] = (u@v)/np.sqrt((u@u)*(v@v)+1e-9*top**4*W*W)
        return out
    for k in range(n):
        c = 4*L1+k*H; loud = np.sqrt((y[c-L1:c+L1]**2).mean()) > .012*top; r = np.maximum(alike(c, int(.012*SR)) - .06, alike(c, int(.03*SR))) if loud else np.zeros(L1+1)
        p = [j for j in range(L0+1, L1) if r[j] > r[j-1] and r[j] >= r[j+1] and r[j] > .3]; p = sorted(p, key=lambda j: -r[j]+.0002*j)[:7]
        C.append([(SR/(j+.5*(r[j-1]-r[j+1])/(r[j-1]-2*r[j]+r[j+1]+1e-12)), 1-r[j]+.036*np.log2(j/L0)) for j in p]+[(0, .6)])
    cost, back = [np.array([c[1] for c in C[0]])], []
    for a, b in zip(C, C[1:]):
        T = np.array([[(.12 if (p[0] > 0) != (q[0] > 0) else 0 if p[0] == 0 else min(2.5*abs(np.log2(p[0]/q[0])), 1.2)) for p in a] for q in b])+cost[-1]; back.append(T.argmin(1)); cost.append(T.min(1)+np.array([c[1] for c in b]))
    k = int(cost[-1].argmin()); out = [C[-1][k][0]]
    for c, b in zip(C[-2::-1], back[::-1]): k = b[k]; out.append(c[k][0])
    return np.array(out[::-1])
def read(clip_, M=None):
    """the clip as notes: { ph, t of the vowel, d until the syllable ends }, its pitch as notes of a keyboard and its loudness every 10 ms"""
    score, path, words, syl = heard(clip_, M); L = [q for q in path if q[0] >= 0]; quiet = [q[2]*STEP for q in path if q[0] < 0]; assert [q[1] for q in L] == [p for w in words for p in w]
    notes, k = [], 0
    for s in syl:
        P = L[k:k+len(s["ph"])]; k += len(P); v = next(i for i, q in enumerate(P) if q[1] in VOW); notes.append({"ph": " ".join(s["ph"]), "t": P[v][2]*STEP, "d": max(.05, (P[-1][3]-P[v][2])*STEP), "heavy": s.get("heavy", 0), "inner": not s["text"], "phones": [[q[1], q[2]*STEP, q[3]*STEP] for q in P]})
    for a, b in zip(notes, notes[1:]): a["d"] = min(a["d"], b["t"]-a["t"]-.01) if any(a["t"] < q < b["t"] for q in quiet) else b["t"]-a["t"]   # without a pause between them the syllables are joined, or the engine lets go of the voice before every one
    x = B.load(clip_); f = follow(x, *RANGE[KIND]); t = np.arange(len(f))*.005; ok = f > 0; n = int(len(x)/SR/STEP); at = np.arange(n)*STEP; key = np.interp(at, t[ok], 69+12*np.log2(f[ok]/440)); key = np.convolve(np.pad(key, 1, "edge"), [.25, .5, .25], "valid")
    for a, b in ((q[2], q[3]) for q in path if q[0] < 0):                 # through a pause: as the phrase ended, not on the way to the next one
        if b < n and a > 1: key[a:max(a, b-3)] = key[a-1]
    W = int(.05*SR); loud = [float(np.sqrt((x[max(0, int(a*SR)-W//2):int(a*SR)+W//2]**2).mean())) for a in at]
    for q in notes: q["key"] = float(np.median(key[int(q["t"]/STEP):int((q["t"]+q["d"])/STEP)+1]))
    print(f"score {score:.1f}  "+" ".join(f"{q[1]}{(q[3]-q[2])*10}" for q in path)); return {"notes": notes, "pitch": key.tolist(), "step": STEP, "loud": loud, "secs": len(x)/SR}
FR = np.arange(B.NF//2+1)*SR/B.NF; EDGE = 250*2**(np.arange(0, 17)/3)
def frames(x, f0, at):
    """partials of steady frames: for each frame {band: level, dB of all}, and voice over noise"""
    out = []
    for i, g in zip(at, f0):
        s = x[i:i+B.N]
        if len(s) < B.N: out.append(None); continue
        P = abs(np.fft.rfft(s*B.WIN, B.NF))**2; c = [(g*(1+d), sum(P[min(len(P)-1, int(round(h*g*(1+d)*B.NF/SR)))] for h in range(1, 7))) for d in np.linspace(-.03, .03, 13)]; g = max(c, key=lambda z: z[1])[0]; h = np.arange(1, int(9500/g)+1)*g; hw = .22*g; cum = np.r_[0, np.cumsum(P)]; ix = lambda f: np.clip(np.searchsorted(FR, f), 0, len(FR)); lv = cum[ix(h+hw)]-cum[ix(h-hw)]; no = 2*(cum[ix(h+.5*g+hw/2)]-cum[ix(h+.5*g-hw/2)]); L = B.dB(lv/(lv.sum()+1e-12)); out.append((h, np.maximum(L, -75), B.dB(lv/(no+1e-12))))
    return out
def apart(R, O):
    """how far ours is: partial by partial at the same moment, and on the average in each third of an octave"""
    D, H, N = [], [], []
    for a, b in zip(R, O):
        if a is None or b is None: continue
        n = min(len(a[0]), len(b[0]), 24); D.append(b[1][:n]-a[1][:n]); H.append(a[0][:n]); N.append(np.clip(b[2][:n], -5, 30)-np.clip(a[2][:n], -5, 30))
    d, h, n = map(np.concatenate, (D, H, N)); k = np.digitize(h, EDGE); bands = [j for j in np.unique(k) if (k == j).sum() > 30]; M = np.array([d[k == j].mean() for j in bands]); V = np.array([np.minimum(abs(d[k == j]-d[k == j].mean()), 20).mean() for j in bands]); Z = np.array([n[k == j].mean() for j in bands]); return float((abs(M)).mean()+.6*V.mean()+.35*abs(Z).mean()), {round(float(EDGE[j-1])): (round(float(m), 1), round(float(z), 1)) for j, m, z in zip(bands, M, Z)}
def judge(o, f0, at, REF): return apart(REF, frames(B.load(o), f0, at))
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); T = read(clip_); json.dump(T, open(OUT+"/said.json", "w")); import fit; x = B.load(clip_); f = B.pitch(x); q = f[:, 0]; good = [i for i in range(2, len(q)-2) if (q[i-2:i+3] > 0).all() and q[i-2:i+3].max()/q[i-2:i+3].min() < 1.07 and f[i, 1] > .75][::2]; at = [i*B.H for i in good]; f0 = q[good]; REF = frames(x, f0, at)
    JOBS = int(os.environ.get("JOBS", 12)); S = [node("serve", KIND) for _ in range(JOBS)]; [s.stdout.readline() for s in S]; free = list(range(JOBS)); lock = threading.Lock(); t0 = time.time(); os.makedirs(OUT+"/try", exist_ok=True); EX = cf.ProcessPoolExecutor(JOBS)
    def one(i, as_):
        with lock: j = free.pop()
        o = f"{OUT}/try/{i}.wav"; S[j].stdin.write(json.dumps({"from": OUT+"/said.json", "out": o, "as": as_})+"\n"); S[j].stdin.flush(); ok = S[j].stdout.readline().strip()
        with lock: free.append(j)
        if ok != "done": return 99, ok
        return EX.submit(judge, o, f0, at, REF).result()
    if len(sys.argv) > 5: s = json.load(open(sys.argv[5]))["knobs"]; mu = np.array([s[k] for k in fit.N])
    else: mu = fit.ST.copy()
    sd, rng, best = fit.SD.copy(), np.random.default_rng(7), (99, None, None)
    with cf.ThreadPoolExecutor(JOBS) as TH:
        now, by = one("now", {}); print(f"as in the radio {now:.2f}  band: (level, voice over noise) against the made-up person {by}", flush=True)
        for r in range(rounds):
            X = np.clip(mu+sd*rng.standard_normal((36, len(fit.N))), fit.LO, fit.HI); X[0] = np.clip(mu, fit.LO, fit.HI)
            if best[1] is not None: X[1] = best[1]
            G = list(TH.map(lambda t: one(*t), [(i, fit.settings(v)) for i, v in enumerate(X)])); g = np.array([a[0] for a in G]); o = np.argsort(g); E = X[o[:9]]; mu = .3*mu+.7*E.mean(0); sd = .4*sd+.6*(E.std(0)+.05*fit.SD)
            if g[o[0]] < best[0]: best = (g[o[0]], X[o[0]], G[o[0]][1])
            print(f"round {r+1}: best {best[0]:.2f}, middle {np.median(g):.2f}, {time.time()-t0:.0f} s", flush=True)
        one("best", fit.settings(best[1]))
    print("fitted", best[2]); json.dump({"grade": best[0], "now": now, "as": fit.settings(best[1])}, open(OUT+"/as.json", "w")); print(json.dumps(fit.settings(best[1])))
    for n, src in (("a", clip_), ("b", OUT+"/try/best.wav"), ("c", OUT+"/try/now.wav")):
        lufs = [l for l in subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", src, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr.splitlines() if "I:" in l][-1].split()[1]; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", f"volume={-20-float(lufs)}dB", "-ar", "44100", "-ac", "2", f"{OUT}/{n}.wav"], check=True)
    for s in S: s.stdin.close()
