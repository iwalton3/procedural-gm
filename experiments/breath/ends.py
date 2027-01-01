"""python3 experiments/breath/ends.py [file...]   how the last note before a rest dies away in whole pieces: loudness at some times before the moment it has fallen 25 dB, dB against the loudest of the last 1.5 s. A held note that is simply let go falls in the last 0.1 to 0.2 s, plus the room."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../../tools")); from realsing import *; from scipy.ndimage import maximum_filter1d
T = [1.2, 1, .8, .6, .5, .4, .3, .2, .1]; FR = SR/HOP; print(" "*30+"ends  "+" ".join(f"{-t:5.1f}" for t in T)+" s")
for p in sys.argv[1:] or sorted((ROOT/"refs/solo-lines").glob("*.ogg")):
    x = load(p).mean(axis=1); w = np.hanning(1323); L = 10*np.log10(np.convolve(x**2, w/w.sum(), "same")[::HOP]+1e-12); out = []; i = int(1.6*FR); top = np.percentile(L, 90)
    while i < len(L)-int(.1*FR):
        m = L[i-int(1.5*FR):i].max()
        if m > top-14 and L[i] < m-25 and L[i-1] >= m-25 and L[i:i+int(.08*FR)].max() < m-22: out.append([L[i-int(t*FR)]-m for t in T]); i += int(.5*FR)
        i += 1
    if len(out) > 2: print(f"{os.path.basename(str(p))[:28]:30s}{len(out):3d}   "+" ".join(f"{v:5.1f}" for v in np.median(out, axis=0)))
