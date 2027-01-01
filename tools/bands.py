"""Average spectrum in third-octave-ish bands, dB relative to the loudest. python3 bands.py <instrument>"""
import sys; from common import *; from compare import mel, MF
n = sys.argv[1]; W = {s: load(ROOT/p) for s, p in (("fluid", f"refs/sf2/fluid_{n}.wav"), ("sgm", f"refs/sf2/sgm_{n}.wav"), ("ours", f"out/{n}.wav"))}
E = [80,160,300,500,700,900,1200,1600,2100,2800,3600,4700,6500,9000,16000]
print("key src  "+" ".join(f"{e:5d}" for e in E[1:]))
for i, k in enumerate([36,48,60,72,84]):
    for s in W:
        p = (10**(mel(sf_note(W[s], i+5), 2.5)/10)).mean(axis=0); v = np.array([10*np.log10(p[(MF >= a) & (MF < b)].sum()+1e-9) for a, b in zip(E, E[1:])]); print(k, f"{s:5s}", " ".join(f"{x:5.0f}" for x in v-v.max()))
