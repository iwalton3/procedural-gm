"""python3 tools/typical/mix.py: how loud the voice is against the band, from parts that their makers published (voice track, sum of the other tracks) and from our own songs. No part is ever computed out of a mix."""
from voice import *; from scipy.signal import lfilter
NB = 17640
def stereo(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def ear(x):                                                  # K weighting of ITU-R BS.1770
    y = lfilter([1.5308412300503478, -2.6509799951547297, 1.1690790799215869], [1, -1.6636551132560204, .7125954280732254], x, axis=0); return lfilter([1, -2, 1], [1, -1.9891696736297957, .9891990357870394], y, axis=0)
def blocks(x): n = len(x)//NB*2-1; return np.array([(x[i*NB//2:i*NB//2+NB]**2).mean(axis=0).sum() for i in range(max(0, n))])
def job(p):
    v, b = stereo(p), stereo(p.replace("_voice", "_band")); n = min(len(v), len(b)); v, b = v[:n], b[:n]; V, B = blocks(ear(v)), blocks(ear(b)); on = V > np.percentile(V, 95)*10**-1.2; on &= B > np.percentile(B, 95)*10**-2.5
    if on.sum() < 20: return None
    r = dict(all=float(db(V[on].mean())-db(B[on].mean())), quarter=[float(q) for q in np.percentile(db(V[on])-db(B[on]), [25, 75])], sung=float(on.mean())); m = np.repeat(on[::2], NB); i = np.flatnonzero(np.r_[m, np.zeros(max(0, n-len(m)), bool)][:n]); r["bands"] = []
    for lo, hi in zip(EDGES, EDGES[1:]): s = butter(4, [lo, hi], "band", fs=SR, output="sos"); r["bands"].append(float(db((sosfiltfilt(s, v, axis=0)[i]**2).mean())-db((sosfiltfilt(s, b, axis=0)[i]**2).mean())))
    side = lambda x: float(db(((x[:, 0]-x[:, 1])**2).mean()+1e-12)-db(((x[:, 0]+x[:, 1])**2).mean())); r["wide"] = side(v[i]); return r
if __name__ == "__main__":
    J = json.loads((HOME/"musdb-cc/index.json").read_text()) if (HOME/"musdb-cc/index.json").exists() else {}; each(job, "mix", [("musdb-cc", J.get(p.stem[:3], {}).get("artist", p.stem), p) for p in sorted((HOME/"musdb-cc").glob("*_voice.m4a"))]+[(f"{p.stem.split('-')[1].split('_')[0]} {how}", p.stem, p) for how in ("now", "styled") for p in sorted((WORK/f"mix-{how}").glob("*_voice.flac"))])
    for k, f in [("voice against band, dB", lambda r: r["all"]), ("quarter of the time below", lambda r: r["quarter"][0]), ("quarter of the time above", lambda r: r["quarter"][1]), ("sides against middle", lambda r: r["wide"])]+[(f"{a}-{b} Hz", lambda r, i=i: r["bands"][i]) for i, (a, b) in enumerate(zip(EDGES, EDGES[1:]))]:
        S = singers("mix", f, lambda w: w[0]); print(f"{k:28s}"+"".join(f"{pooled(S.get(g, [])):>24s}" for g in ["musdb-cc", *OURS]))
