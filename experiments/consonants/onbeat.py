"""python3 -I experiments/consonants/onbeat.py <folder of stems.mjs> <id,id> <name,name> [words: trip,trap]   is the vowel on the beat for the ear? The plan puts it there; heard it is when it is loud. Loudness after a simple model (Bark-wide bands, power .23, 10 ms), of everything and of the voice alone (100 to 1200 Hz): ms after the beat at which it reaches half and three quarters of its greatest value in the first 150 ms. hiss: ms before the beat at which the consonant's noise (over 2.5 kHz) begins, and how long it lasts. r: F3 in Hz 10 30 60 100 ms after the voice is back."""
import sys, numpy as np, warnings; warnings.filterwarnings("ignore"); import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, SR, butter, sosfiltfilt
EDGE = [100, 200, 300, 400, 510, 630, 770, 920, 1080, 1270, 1480, 1720, 2000, 2320, 2700, 3150, 3700, 4400, 5300, 6400, 7700, 9500, 11500]; HI = butter(4, (2500, 11000), "bandpass", fs=SR, output="sos"); LO = butter(4, (100, 1200), "bandpass", fs=SR, output="sos")
def sones(x, bands): n = 512; h = 24; w = np.hanning(480); f = np.fft.rfftfreq(n, 1/SR); P = np.array([np.abs(np.fft.rfft(np.pad(x, (240, 240))[k:k+480]*w, n))**2 for k in range(0, len(x), h)]); return sum(np.maximum(P[:, (f >= a) & (f < b)].sum(1), 1e-9)**.23 for a, b in bands)
def word(c, i):
    v = i+1
    while c.T[v][1] in ("R", "L", "W", "S", "T"): v += 1
    b = c.T[v][2]; a = c.T[i][2]; x = c.x[int((b-.2)*SR):int((b+.17)*SR)]; o = {}
    for k, B in (("all", list(zip(EDGE, EDGE[1:]))), ("voice", list(zip(EDGE[:9], EDGE[1:10])))):
        s = sones(x, B); s = s-np.quantile(s, .02); top = s[200:350].max(); q = lambda p: next((j for j in range(140, 350) if s[j] >= p*top and s[j:j+15].min() >= p*top*.93), 350)-200; o[k] = (q(.5), q(.75))
    u = np.cumsum(np.r_[0, sosfiltfilt(HI, c.x)**2]); l = np.cumsum(np.r_[0, sosfiltfilt(LO, c.x)**2]); ref = c.ref(v); t = np.arange(a, b+.06, .001); h = c.lev(u, t, .005)-ref; z = c.lev(l, t, .008)-ref; on = next((j for j in range(15, len(t)) if h[j] > -32 and h[max(0, j-12):j-2].max() < -34), None); back = next((j for j in range(on or 20, len(t)) if z[j] > -12), len(t)-1); o["hiss"] = (round(1000*(b-t[on])) if on else None, back-on if on else None); tb = t[back]; o["r"] = [int((c.formants(tb+y)+[0]*3)[2]) for y in (.01, .03, .06, .1)]; return o
if __name__ == "__main__":
    D, ids, names = sys.argv[1], sys.argv[2].split(","), sys.argv[3].split(","); only = sys.argv[4].split(",") if len(sys.argv) > 4 else None
    for id in ids:
        for n in names:
            c = Clip(f"{D}/{id}-{n}.wav")
            for i, q in enumerate(c.T):
                w = c.words[q[0]] if 0 <= q[0] < len(c.words) else ""
                if q[1] == "T" and i+1 < len(c.T) and c.T[i+1][1] == "R" and c.T[i+1][0] == q[0] and (i == 0 or c.T[i-1][1] != "S") and (not only or w in only):
                    o = word(c, i); print(f"{id:7s}{n:8s}{w:9s} loud after {o['all'][0]:4d} {o['all'][1]:4d}  voice after {o['voice'][0]:4d} {o['voice'][1]:4d}  hiss {o['hiss'][0]} before, for {o['hiss'][1]}  F3 {o['r']}")
