"""OMP_NUM_THREADS=1 python3 -I experiments/reader/rims.py people <archive: refs/archive-2026-12> <out.npz> [clips, 2400]   and   rims.py show <people.npz> name=<folder of rims.mjs> ...   how a voice comes and goes at the edges of a phrase (stretches without a pause of 80 ms), by the consonant that stands there. Time runs from the voice itself and not from the borders of an aligner, which lie some 10 ms inside the vowel: 0 = the steepest rise or fall of 500 to 4000 Hz (12 ms) within 50 ms of the border of that vowel, where the mouth opens or shuts; where nothing stands beside the vowel, of 80 to 900 Hz. dB against the mean vowel of the phrase, windows of 10 ms: all, low (80 to 900 Hz, the voice), high (over 2.5 kHz). KIND=0: men only, 1 warm, 2 high. MORE=1: low and high as well. Own sounds at the beginning and at the end: see GROUP"""
import os; [os.environ.setdefault(k, "1") for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS")]
import sys, json, glob, collections, subprocess, numpy as np, concurrent.futures as cf; from scipy.signal import butter, sosfiltfilt; from scipy.io import wavfile
VOW = set("AA AE AH AO AY EH ER EY AW IH IY OW OY UH UW".split()); IN = np.arange(-140, 41, 10)/1000; OFF = np.arange(-60, 221, 10)/1000
GROUP = lambda s: "-" if not s else s if s in ("P", "T", "K", "H", "V", "DH", "L", "R", "F", "TH") else "BDG" if s in ("B", "D", "G") else "MN" if s in ("M", "N", "NG") else "SSH" if s in ("S", "SH", "CH") else "Z" if s in ("Z", "ZH", "JH") else "WY" if s in ("W", "Y") else s
def track(x, sr):
    n = int(.01*sr); w = np.hanning(n+2)[1:-1]; w /= w.sum(); S = [x]+[sosfiltfilt(butter(4, b, "bandpass", fs=sr, output="sos"), x) for b in ((80, 900), (2500, min(11000, sr*.45)), (500, 4000))]; return np.array([10*np.log10(np.convolve(s*s, w, "same")[::sr//1000]+1e-12) for s in S])          # every ms (24 kHz: exactly)
def rows(x, sr, S, kind):
    """S: [sound, from, to, heavy, phrase or nothing]; one row for every edge"""
    if sr != 24000: from scipy.signal import resample_poly; from math import gcd; g = gcd(24000, sr); x = resample_poly(x, 24000//g, sr//g); sr = 24000
    L = track(np.pad(x, (sr//4, sr//4)), sr); z = lambda t: int(round((t+.25)*1000)); P, out = [], []; top = L[0].max()
    for s in S:
        if P and s[1]-P[-1][-1][2] < .08 and (len(s) < 5 or s[4] == P[-1][-1][4]): P[-1].append(s)
        else: P.append([s])
    for p in P:
        V = [i for i, s in enumerate(p) if s[0] in VOW and s[2]-s[1] > .035]
        if len(V) < 2: continue
        lev = lambda i, b=0: L[b][z(p[i][1]+.2*(p[i][2]-p[i][1])):z(p[i][2]-.2*(p[i][2]-p[i][1]))+1]; ref = float(np.mean([lev(i).mean() for i in V]))
        if ref < top-25: continue
        a, b = V[0], V[-1]; edge = lambda t, band, up: z(t-.05)+6+int(np.argmax((1 if up else -1)*(lambda s: s[12:]-s[:-12])(np.maximum(np.convolve(L[band], np.ones(6)/6, "same")[z(t-.05):z(t+.05)], ref-45))))
        before = [s[0] for s in p[:a]]; on = edge(p[a][1], 3 if before else 1, True); t = on+np.round(IN*1000).astype(int)
        if t[0] >= 0 and t[-1] < L.shape[1]: out.append((0, kind, GROUP(before[-1] if before else ""), " ".join(before) or "-", p[a][0], p[a][2]-p[a][1], lev(a).mean()-ref, L[:3, t]-ref))
        after = [s[0] for s in p[b+1:]]; off = edge(p[b][2], 3 if after else 1, False); t = off+np.round(OFF*1000).astype(int)
        if t[-1] < L.shape[1]: out.append((1, kind, GROUP(after[0] if after else ""), " ".join(after) or "-", p[b][0], p[b][2]-p[b][1], lev(b).mean()-ref, L[:3, t]-ref))
    return out
def ours(f): sr, x = wavfile.read(f); x = x.astype(float)/(32768 if x.dtype == np.int16 else 1); return rows(x[:, 0] if x.ndim > 1 else x, sr, json.load(open(f[:-4]+".json")), int(os.path.basename(f)[1 if os.path.basename(f)[0] == "v" else 0]))
def shard(a):
    f, want = a; J = json.load(open(f[:-5]+".json")); x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(float); E = J["at"]+[len(x)]; return [r for c, S in want for r in rows(x[E[c]:E[c+1]], 24000, S, J["kind"][c])]
def save(f, R): np.savez(f, side=[r[0] for r in R], kind=[r[1] for r in R], g=[r[2] for r in R], cons=[r[3] for r in R], v=[r[4] for r in R], d=[r[5] for r in R], lev=[r[6] for r in R], A=np.array([np.pad(r[7], ((0, 0), (0, 29-r[7].shape[1]))) for r in R], np.float32))
if __name__ == "__main__":
    if sys.argv[1] == "people":
        H, OUT = sys.argv[2:4]; N = int(sys.argv[4]) if len(sys.argv) > 4 else 2400; Z = np.load(H+"/networks/data.npz"); nm = [str(s) for s in Z["sounds"]]; n = np.cumsum([0, *Z["n"]]); X, A, D, I, KI, WH = Z["X"], Z["a"], Z["d"], Z["i"], Z["kind"], Z["who"]; at = {}
        for c in range(len(I)): at.setdefault((int(I[c]), int(KI[c]), str(WH[c])), []).append(c)
        jobs, had = [], 0
        for f in sorted(glob.glob(H+"/people/readers-12000/*.flac")):
            J = json.load(open(f[:-5]+".json")); w = []
            for c, key in enumerate(zip(J["i"], J["kind"], J["who"])):
                m = at.get(key, [])
                if len(m) == 1: k = slice(n[m[0]], n[m[0]+1]); w.append((c, [[nm[p], a, a+d, int(h)] for p, h, a, d in zip(X[k, 0], X[k, 1], A[k], D[k])]))
            jobs.append((f, w)); had += len(w)
            if had >= N: break
        with cf.ProcessPoolExecutor(6) as EX: R = [r for q in EX.map(shard, jobs) for r in q]
        save(OUT, R); print(had, "clips,", len(R), "edges"); sys.exit()
    SETS = {"people": {k: v for k, v in np.load(sys.argv[2]).items()}}; K = os.environ.get("KIND")
    for a in sys.argv[3:]:
        nme, d = a.split("=", 1)
        with cf.ProcessPoolExecutor(6) as EX: R = [r for q in EX.map(ours, sorted(glob.glob(d+"/*.wav")), chunksize=4) for r in q]
        save(d.rstrip("/")+".npz", R); SETS[nme] = dict(np.load(d.rstrip("/")+".npz"))
    for side, AT in ((0, IN), (1, OFF)):
        print("\n"+("into the first vowel, by what stands before it" if not side else "behind the last vowel, by what stands after it")+"; ms "+" ".join("%4d" % (1000*t) for t in AT[::2]))
        for g in "- MN L R WY V DH BDG P T K F TH SSH Z HH".split():
            for nme, R in SETS.items():
                q = (R["side"] == side) & (R["g"] == g) & ((R["kind"] == int(K)) if K else True)
                if q.sum() < 8: continue
                for b in (0, 1, 2) if os.environ.get("MORE") else (0,): print(f"{g:4s}{nme:10s}{q.sum():4d} {('all', 'low', 'high')[b]:5s}vowel {np.median(R['lev'][q]):+3.0f} |                            "[:52]+" ".join("%4.0f" % x for x in np.median(R["A"][q][:, b, :len(AT)], 0)[::2]))
