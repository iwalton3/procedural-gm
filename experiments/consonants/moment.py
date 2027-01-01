"""python3 -I experiments/consonants/moment.py <clip.wav> <word> <sound> [ms before] [ms after] [step, 5]   one moment under the microscope, for comparing one instance with one instance: every few ms the level of the whole sound and of seven regions, dB against the loudest 20 ms of the vowels beside it, how periodic it is (0 to 1), the pitch, and the first three resonances where there is a voice. The times come from the .json beside the clip; word: its number, from 0, or the word itself (the first one, word:2 = the second); sound: P T K .. (the first one in the word, T:-1 = the last). 0 ms = the beginning of the sound."""
import sys, os, json, re, numpy as np, subprocess; from scipy.signal import butter, sosfiltfilt, resample_poly
SR = 24000; VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW AX".split()); BANDS = [(80, 400), (400, 900), (900, 1600), (1600, 2600), (2600, 4000), (4000, 6500), (6500, 11000)]
def load(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(float)
SOS = [butter(4, b, "bandpass", fs=SR, output="sos") for b in BANDS]; HP = butter(2, 60, "highpass", fs=SR, output="sos"); LP = butter(4, 1100, "lowpass", fs=SR, output="sos")
class Clip:
    def __init__(s, f):
        s.f = f; s.x = sosfiltfilt(HP, np.pad(load(f), (4800, 4800))); s.T = [[w, p, a+.2, b+.2, *r] for w, p, a, b, *r in json.load(open(f[:-4]+".json"))]; s.words = re.sub("[^a-z' ]", " ", open(f[:-4]+".txt").read().lower()).split(); s.Y = [np.cumsum(np.r_[0, sosfiltfilt(o, s.x)**2]) for o in SOS]; s.all = np.cumsum(np.r_[0, s.x**2]); s.low = sosfiltfilt(LP, s.x)
    def lev(s, C, t, w=.008): a = np.clip(((np.asarray(t)-w/2)*SR).astype(int), 0, len(C)-1); b = np.clip(a+int(w*SR), 0, len(C)-1); return 10*np.log10((C[b]-C[a])/(w*SR)+1e-10)
    def bands(s, t, w=.008): return np.array([s.lev(C, t, w) for C in s.Y])
    def find(s, word, sound):
        if isinstance(word, str) and not word.lstrip("-").isdigit(): w, k = (word.split(":")+["1"])[:2]; word = [i for i, q in enumerate(s.words) if q == w][int(k)-1]
        p, k = (sound.split(":")+["1"])[:2]; L = [i for i, q in enumerate(s.T) if q[0] == int(word) and q[1] == p]; k = int(k); return L[k-1 if k > 0 else k]
    def ref(s, i):
        """the loudest 20 ms of the nearest vowels on both sides, dB"""
        L = [s.T[i]] if s.T[i][1] in VOW else [q for q in (next((q for q in s.T[i-1::-1] if q[1] in VOW), None) if i else None, next((q for q in s.T[i+1:] if q[1] in VOW), None)) if q]; return max(s.lev(s.all, np.arange(q[2], q[3], .005), .02).max() for q in L)
    def voice(s, t, lo=70, hi=700):
        """periodic 0..1 and pitch, over 24 ms"""
        W = int(.024*SR); c = int(t*SR); g = s.low[max(0, c-W):c+W]; L = np.arange(int(SR/hi), int(SR/lo)); best = (0, 0); n = min(W, len(g)-L[-1]-1)
        if n < 100: return 0, 0
        a = g[(len(g)-n)//2-L//2+0] if 0 else None; r = []
        for l in L: o = (len(g)-n-l)//2; u = g[o:o+n]; v = g[o+l:o+l+n]; r.append((u@v)/np.sqrt((u@u)*(v@v)+1e-12))
        r = np.array(r); k = int(np.argmax(r-.0003*L*0)); top = r.max(); P = [j for j in range(1, len(r)-1) if r[j] > r[j-1] and r[j] >= r[j+1] and r[j] > .9*top]; k = P[0] if P else k; return float(max(0, r[k])), SR/L[k]
    def formants(s, t, w=.025):
        """resonances of linear prediction, below 4.2 kHz"""
        y = resample_poly(s.x[int((t-w/2)*SR):int((t+w/2)*SR)], 5, 12); y = np.append(y[0], y[1:]-.95*y[:-1])*np.hamming(len(y)); n = 11; r = np.correlate(y, y, "full")[len(y)-1:len(y)+n]; R = np.array([[r[abs(i-j)] for j in range(n)] for i in range(n)])+np.eye(n)*r[0]*1e-6; a = np.linalg.solve(R, r[1:n+1]); z = np.roots(np.r_[1, -a]); z = z[z.imag > 0]; f = np.angle(z)*10000/2/np.pi; b = -np.log(abs(z))*10000/np.pi; return sorted(x for x, y in zip(f, b) if 180 < x < 4300 and y < 600)[:3]
def show(c, i, before=60, after=160, step=5):
    w, p, a, b, *r = c.T[i]; ref = c.ref(i); ts = a+np.arange(-before, after+1, step)/1000; B = c.bands(ts)-ref; A = c.lev(c.all, ts)-ref; print(os.path.basename(c.f), c.words[w] if w >= 0 else "", p, f"{1000*(b-a):.0f} ms", "after", c.T[i-1][1] if i else "-", "before", c.T[i+1][1] if i+1 < len(c.T) else "-")
    print("  ms  snd | all | "+" ".join(f"{b_[0]/1000:4.1f}" for b_ in BANDS)+" | per  Hz | F1 F2 F3")
    for k, t in enumerate(ts):
        n = next((q[1] for q in c.T if q[2] <= t < q[3]), "."); v, h = c.voice(t); print(f"{1000*(t-a):+5.0f} {n:3s} |{A[k]:4.0f} | "+" ".join(f"{x:4.0f}" for x in B[:, k])+f" | {v:.2f} {h:3.0f} | "+(" ".join(f"{x:4.0f}" for x in c.formants(t)) if v > .6 and A[k] > -30 else ""))
if __name__ == "__main__": A = sys.argv[1:]; c = Clip(A[0]); show(c, c.find(A[1], A[2]), *map(int, A[3:]))
