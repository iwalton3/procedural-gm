"""python3 -I experiments/consonants/aligned.py <folder of humsay.mjs> <out folder>   the clips of our own singers with their times from the aligner instead of the true ones, so that they are cut like those of people (twincheck.py): links to .wav, .txt and .true, and a new .json. CPUS=6"""
import sys, os, json, glob, re; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HERE, "../../tools"), os.path.join(HERE, "../../tools/typical"), HERE]
import numpy as np, concurrent.futures as cf, multiprocessing as mp; from twincheck import start, path
def main():
    import soundfile as sf; from scipy.signal import resample_poly; SRC, OUT = sys.argv[1:3]; sys.argv = [""]; os.makedirs(OUT, exist_ok=True); D = {}
    for l in open(os.path.join(HERE, "../../refs/cmudict/cmudict.dict")): w, *ph = l.split("#")[0].split(); D.setdefault(re.sub(r"\(\d\)", "", w), [re.sub(r"\d", "", q) for q in ph])
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6)), mp_context=mp.get_context("spawn"), initializer=start) as EX:
        EX.submit(int, 0).result(); from phones import Model; M = Model(); J = []
        def scores(x): e = np.array([np.sqrt((x[i:i+160]**2).mean()) for i in range(0, len(x)-159, 160)]); s = M.scores(x*.5/abs(x).max(), e > .03*e.max()); n = min(len(s), len(e)); s = s[:n].copy(); s[np.ix_(np.where(e[:n] > .12*np.percentile(e, 95))[0], list(set(M.seq[M.ph["ss"][M.sil]])))] -= 12; return s.astype(np.float16)
        for f in sorted(glob.glob(SRC+"/*.wav")): x, sr = sf.read(f); x = x if x.ndim == 1 else x.mean(1); x16 = resample_poly(x, 160, 441); W = re.sub("[^a-z' ]", " ", open(f[:-4]+".txt").read().lower()).split(); J.append((f, EX.submit(path, scores(x16), [D[w] for w in W])))
        ok = 0; off = []
        for f, job in J:
            P = job.result(); o = OUT+"/"+os.path.basename(f)[:-4]
            if isinstance(P, str): print("left out", f, P[:80]); continue
            for e in (".wav", ".txt", ".true"):
                if os.path.exists(f[:-4]+e): os.path.lexists(o+e) and os.remove(o+e); os.symlink(os.path.abspath(f[:-4]+e), o+e)
            Q = [[int(w), str(q), round(u*.01, 3), round(v*.01, 3)] for w, q, u, v in P]; json.dump(Q, open(o+".json", "w")); ok += 1; T = json.load(open(f[:-4]+".json")); A = [q for q in Q if q[0] >= 0]
            if len(A) == len(T): off += [1000*(a[2]-t[2]) for a, t in zip(A, T)]
        print(ok, "aligned; against the true times:", "ms at 5 50 95%:", np.round(np.percentile(off, [5, 50, 95])) if off else "different sounds")
if __name__ == "__main__": main()
