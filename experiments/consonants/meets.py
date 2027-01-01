"""python3 -I experiments/consonants/meets.py <folder of twincheck.py | folder of ours> <clip pattern, as good-*-a> <word> <sound> [word 2] [ours]   a stop at the end of a word and the consonant that begins the next one: is it let go before the other? Between the vowel before and the opening of the second: clicks, dB of the loudest 5 ms over 1.8 kHz against the vowels beside it, at least 20 ms before the second one opens and 15 ms after the first has closed; and ms from closing to the last opening."""
import sys, os, glob, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt
HI = butter(4, 1800, "highpass", fs=SR, output="sos"); LO = butter(4, (80, 900), "bandpass", fs=SR, output="sos")
def meets(c, i):
    pv = next(q for q in c.T[i-1::-1] if q[1] in VOW or q[1] in ("N", "M", "L", "R")); nx = next(q for q in c.T[i+1:] if q[1] in VOW); ref = c.ref(i); H = np.cumsum(np.r_[0, sosfiltfilt(HI, c.x)**2]); V = np.cumsum(np.r_[0, sosfiltfilt(LO, c.x)**2]); t = np.arange(c.T[i][2]-.03, nx[2]+.04, .001); h = c.lev(H, t, .005)-ref; v = c.lev(V, t, .008)-ref; full = c.lev(H, np.arange(pv[2], pv[3], .002), .01).max()-ref
    shut = next((k for k in range(5, len(t)) if v[k] < -9 or h[k] < full-20), 0); g = h[8:]-h[:-8]; opens = len(t)-1-int(np.argmax((g > max(8, .6*g[shut:].max()))[::-1])) if (g > max(8, .6*g[shut:].max())).any() else len(t)-1; mid = h[shut+15:max(shut+16, opens-20)]; return mid.max() if len(mid) else -99., 1000*(t[opens]-t[shut])
if __name__ == "__main__":
    R = []
    for f in sorted(glob.glob(f"{sys.argv[1]}/{sys.argv[2]}.wav")):
        c = Clip(f); w, s = sys.argv[3:5]
        for k in range(c.words.count(w) if len(sys.argv) > 5 else 1):
            try: m, d = meets(c, c.find(f"{w}:{k+1}", s)); R.append(m); print(f"  {os.path.basename(f)[:-4]:22s}{k+1} {m:4.0f} dB, {d:4.0f} ms" , end="\n" if len(R) % 4 == 0 else "")
            except Exception as e: print(f, repr(e))
    print(f"\n{sys.argv[2]} {w} {s}: middle {np.median(R):.0f} dB, let go louder than -35 dB: {(np.array(R) > -35).sum()} of {len(R)}")
