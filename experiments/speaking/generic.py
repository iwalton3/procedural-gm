"""python3 -I experiments/speaking/generic.py <folder of our clips> <out folder>   could one and the same change, whatever is said, make our voice more like a person's? Every clip of the folder with its shape (halves.py) changed by a rule that knows nothing of the text: more or less relief over the frequencies (sharp, soft), more or less movement in time (lively, lazy, quick, calm), louder = brighter (bright), and small ones. For judge.py."""
import sys, os, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); US, OUT = sys.argv[1:3]; ONLY = sys.argv[3].split(",") if len(sys.argv) > 3 else None; sys.argv = ["", "", "", ""]; import numpy as np, soundfile as sf, halves as V; from beside_one import load, SR; import concurrent.futures as cf
T = lambda D, hz: np.apply_along_axis(lambda v: np.convolve(np.pad(v, 200, "edge"), (lambda w: w/w.sum())(np.exp(-.5*(np.arange(-200, 201)*V.H/SR*2*np.pi*hz/1.177)**2)), "valid"), 0, D); B = lambda D, s: np.array([np.convolve(np.pad(r, 12, "edge"), (lambda w: w/w.sum())(np.exp(-.5*(np.arange(-12, 13)/s)**2)), "valid") for r in D])
def one(f):
    y = load(f); Y = V.stft(y); E = V.env(Y); lev = 10*np.log10((10**(E/10)).sum(1)); loud = lev > lev.max()-35; m = E[loud].mean(0); w = np.clip((lev-(lev.max()-45))/10, 0, 1)[:, None]; r = E-B(E, 4); mv = E-m; slow = T(E, 5); L = np.clip(lev-np.median(lev[loud]), -20, 8)[:, None]; tilt = np.clip(np.log2(V.MID/700), -1, 3)[None]
    D = dict(sharp=.35*r, soft=-.3*r, lively=.2*(mv-mv.mean(1, keepdims=True)), lazy=-.2*(mv-mv.mean(1, keepdims=True)), quick=.5*(E-slow-(E-slow).mean(1, keepdims=True)), calm=-.4*(E-T(E, 10)-(E-T(E, 10)).mean(1, keepdims=True)), bright=.12*L*tilt, dull=-.12*L*tilt, treble=np.tile(1.5*tilt, (len(E), 1)), bass=np.tile(-1.5*tilt, (len(E), 1)), floor=0*E)
    for name, d in D.items():
        if ONLY and name not in ONLY: continue
        z = V.back(V.shape(Y, d*w), len(y)); z = z*.08/np.sqrt((z**2).mean())
        if name == "floor": z = z+np.random.default_rng(1).normal(0, 1, len(z))*10**(-62/20)
        os.makedirs(f"{OUT}/g-{name}", exist_ok=True); sf.write(f"{OUT}/g-{name}/{os.path.basename(f)}", np.clip(z, -1, 1), SR)
if __name__ == "__main__":
    with cf.ProcessPoolExecutor(4) as ex: list(ex.map(one, sorted(glob.glob(US+"/*.wav"))))
