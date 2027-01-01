"""how fast the sound dies away after the voice stops: the level in 1 to 4 kHz, ms from -5 to -25 dB, the quickest tenth of all ends of a singer. A dry recording ends as fast as the voice, a room goes on"""
import sys, os; sys.argv = ["x", "none"]; G = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, G); from grain import *; from scipy.signal import butter, sosfiltfilt
def ends(job):
    who, sex, kind, f = job; x = load(f)
    if len(x) < SR: return who, sex, kind, [], np.nan
    y = sosfiltfilt(butter(4, (1000, 4000), "band", fs=SR, output="sos"), x); H = 48; w = np.hanning(243)[1:-1]; w /= w.sum(); e = 10*np.log10(np.convolve(y**2, w, "same")[::H]+1e-14); top = np.percentile(e, 95); fl = np.percentile(e, 3); out = []; ms = H/SR*1000
    i = 0
    if top-fl < 32: return who, sex, kind, [], top-fl
    n = int(400/ms); k = int(40/ms)
    for i in range(k, len(e)-n):
        if e[i-k:i].min() > top-14 and e[i] == e[i:i+k].max() and e[i+n//2:i+n].max() < e[i]-26:
            z = e[i:i+n]; a = np.flatnonzero(z < e[i]-5)[0]; b = np.flatnonzero(z < e[i]-25)[0]; out.append((b-a)*ms)
    return who, sex, kind, out, top-fl
if __name__ == "__main__":
    for n in ("ours", "actors", "covox", "vocalset-long", "vocalset-scales", "vocalset-songs"):
        J = sets(n); J = J[::max(1, len(J)//150)]; D, Q = {}, []
        with cf.ProcessPoolExecutor(3) as ex:
            for who, sex, kind, o, r in ex.map(ends, J): D.setdefault(who, []).extend(o); Q.append(r)
        v = [np.percentile(o, 10) for o in D.values() if len(o) >= 3]; m = [np.median(o) for o in D.values() if len(o) >= 3]; print(n, len(v), "quickest tenth of the ends, ms:", np.percentile(v, [50, 25, 75]).round() if len(v) >= 5 or n == "ours" else None, "middle end:", np.percentile(m, [50, 25, 75]).round() if len(v) >= 5 or n == "ours" else None, "loud over quiet, dB", np.nanmedian(Q).round(), flush=True)
