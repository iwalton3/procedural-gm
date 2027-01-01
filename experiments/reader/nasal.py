"""python3 -I experiments/reader/nasal.py <data.npz> <kind> <folder> [folder ...]   does a voice sound through the nose? The first resonance of the vowels in clips (with their sounds beside them as .json) against readings of the same kind: how wide it is, how deep the hollow above it is, and the level at 250 Hz and 1 kHz against its top. Medians over the vowels, every vowel counts the same"""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np, soundfile as sf, hear as H, prep
DATA, KIND = sys.argv[1], int(sys.argv[2]); V = "IY IH EH AE AA AO AH UW ER EY AY OW".split(); F = np.geomspace(90, 4000, 400); lo = np.log(F)
def look(e):
    y = np.interp(lo, np.log(H.MID), e); b = (F > 250) & (F < 1000); pk = np.flatnonzero(b & (y >= np.r_[y[1:], -99]) & (y >= np.r_[-99, y[:-1]])); p = pk[np.argmax(y[pk])] if len(pk) else np.flatnonzero(b)[np.argmax(y[b])]; top = y[p]; a = p
    while a > 0 and y[a] > top-3: a -= 1
    c = p
    while c < len(y)-1 and y[c] > top-3: c += 1
    up = (F > F[p]) & (F < F[p]*2.6); return F[p], F[c]-F[a], top-y[up].min(), np.interp(np.log(250), lo, y)-top, np.interp(np.log(1000), lo, y)-top
def table(name, got):
    m = np.array([np.median(got[v], 0) for v in V if len(got[v]) > 4]); print(f"{name:14} first resonance {m[:,0].mean():5.0f} Hz, wide {m[:,1].mean():5.0f} Hz, hollow above it {m[:,2].mean():5.1f} dB, 250 Hz {m[:,3].mean():6.1f} dB, 1 kHz {m[:,4].mean():6.1f} dB   ({len(m)} vowels, {sum(map(len, got.values()))} heard)")
Z = dict(np.load(DATA)); n, ne = np.cumsum([0, *Z["n"]]), np.cumsum([0, *Z["ne"]]); P = prep.P39; got = {v: [] for v in V}
for c in [c for c in prep.split(Z)[1] if Z["kind"][c] == KIND]:
    E = Z["E"][ne[c]:ne[c+1]].astype(float)+Z["col"][c]
    for x, a, d in zip(Z["X"][n[c]:n[c+1], 0], Z["a"][n[c]:n[c+1]], Z["d"][n[c]:n[c+1]]):
        q = int((a+d/2)*100)
        if P[x] in got and d > .05 and q < len(E): got[P[x]].append(look(E[q]))
table("people", got)
for f in sys.argv[3:]:
    got = {v: [] for v in V}
    for w in sorted(glob.glob(f+"/*.wav")):
        x, sr = sf.read(w); x = x if x.ndim == 1 else x[:, 0]
        if sr != 24000: from math import gcd; from scipy.signal import resample_poly; g = gcd(24000, sr); x = resample_poly(x, 24000//g, sr//g)
        E = H.shape(x, H.pitch(x, KIND))
        for p, a, b in json.load(open(w[:-4]+".json")):
            q = int((a+b)*50)
            if p in got and b-a > .05 and q < len(E): got[p].append(look(E[q]))
    table(os.path.basename(f), got)
