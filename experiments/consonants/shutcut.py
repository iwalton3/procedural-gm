"""python3 -I experiments/consonants/shutcut.py <new folder> <folder> ...   copies of the clips of lastd.json, lastp.json and noses.json with silence from 12 ms after the last stop shuts the mouth: what is left is the way into it. For fallsover.py: how much of a stop is heard without its release"""
import sys, os, glob, shutil, concurrent.futures as cf, numpy as np, soundfile as sf; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import shutting as S
PAD = .2                                                                                           # moment.Clip puts this much silence before a clip
def one(a):
    f, out = a; r = S.one(f)
    if not r: return 0
    x, sr = sf.read(f)
    if r["last"] != "-": k, n = min(len(x), int((r["shut"]-PAD+.012)*sr)), int(.006*sr); w = np.ones(len(x)); w[k:] = 0; w[k-n:k] = np.linspace(1, 0, n); x = (x.T*w).T
    b = os.path.basename(f)[:-4]; sf.write(f"{out}/{b}.wav", x, sr)
    for e in (".txt", ".json"): shutil.copy(f[:-4]+e, f"{out}/{b}{e}")
    return 1
if __name__ == "__main__":
    OUT = sys.argv[1]; os.makedirs(OUT); F = [f for d in sys.argv[2:] for f in glob.glob(d+"/*.wav")]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 3))) as X: print(sum(X.map(one, [(f, OUT) for f in F], chunksize=12)), "of", len(F))
