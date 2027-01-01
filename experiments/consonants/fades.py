"""python3 -I experiments/consonants/fades.py people=<folder>[,<folder>] name=<folder> ... [WHAT=stops|S|F|begin]   how the voice dies before a consonant that stops it: dB under the loudest moment of its vowel, .08 to .8 kHz and .8 to 4, from 80 ms before the mouth shuts (the steepest fall of .8 to 4 kHz near the border) to 40 after; the middle of all; and how far from people in the last 60 ms. stops: P T K at the end of a syllable; begin: the light vowel before a P T K that begins a word; S: S SH CH, F: F TH at the end. LIST=map.json folders"""
import sys, os, glob, numpy as np, warnings, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt; from wayfinder import targets, LIST
HI = butter(4, (800, 4000), "bandpass", fs=SR, output="sos"); LO = butter(4, (80, 800), "bandpass", fs=SR, output="sos"); AT = np.arange(-80, 41, 10); WHAT = os.environ.get("WHAT", "stops"); SET, SIDE = {"stops": ("P T K", "co"), "begin": ("P T K", "on"), "S": ("S SH CH", "co"), "F": ("F TH", "co")}[WHAT]
def run(f):
    b = os.path.basename(f)[:-4].split("-")
    if len(b) != 3 or b[0] not in LIST or not b[1].startswith(("man", "warm")): return []
    p, side = targets(b[0], b[2])
    if side != SIDE or p not in SET.split(): return []
    c = Clip(f); E = [np.cumsum(np.r_[0, sosfiltfilt(q, c.x)**2]) for q in (LO, HI)]; o = []
    for w in (3, 6, 9):
        L = [i for i, q in enumerate(c.T) if q[0] == w and q[1] == p]; i = (L[0] if side == "on" else L[-1]) if L else 0
        if not i or i+1 >= len(c.T) or c.T[i-1][1] not in VOW or c.T[i+1][1] not in VOW: continue
        z = c.T[i][2]; u = np.arange(z-.04, z+.04, .001); y = c.lev(E[1], u-.005, .008)-c.lev(E[1], u+.005, .008); z = u[int(np.argmax(y-.0125*abs(u-z)*1000))]; v = c.T[i-1]; o.append([c.lev(e, z+AT/1000, .010)-c.lev(e, np.arange(v[2], v[3], .005), .02).max() for e in E])
    return o
if __name__ == "__main__":
    P = None; print("ms".ljust(10)+" ".join(f"{t:4d}" for t in AT))
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex:
        for a in sys.argv[1:]: n, d = a.split("=", 1); X = np.array([r for l in ex.map(run, [f for q in d.split(",") for f in sorted(glob.glob(q+"/*-[ab].wav"))], chunksize=10) for r in l]); m = np.median(X, 0); P = m if P is None else P; print(n.ljust(10)+" ".join(f"{v:4.0f}" for v in m[0])+"  | "+" ".join(f"{v:4.0f}" for v in m[1])+f"  ({len(X)}) off people {np.sqrt(np.mean((m[:, 2:9]-P[:, 2:9])**2)):.1f} dB")
