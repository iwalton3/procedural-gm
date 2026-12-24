"""python3 tools/compare.py <instrument...>
Scores out/<name>.wav against the sampled references and draws spectrograms.
Numbers are average dB differences, lower is closer. 'refs' is how far the two sample sets are from EACH OTHER."""
import sys; from common import *
import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
N, H, M = 2048, 441, 72
def melbank():
    m = np.linspace(2595*np.log10(1+40/700), 2595*np.log10(1+16000/700), M+2); f = 700*(10**(m/2595)-1); b = np.arange(N*2+1)*SR/(N*4)
    return np.array([np.clip(np.minimum((b-f[i])/(f[i+1]-f[i]), (f[i+2]-b)/(f[i+2]-f[i+1])), 0, None) for i in range(M)]), f[1:-1]
MB, MF = melbank(); FL = -62
def mel(x, secs):
    """level-matched log-mel spectrogram starting at the note onset"""
    x = x[onset(x):]; n = int(secs*SR); x = np.pad(x, ((0, max(0, n+N-len(x))), (0, 0)))[:n+N]
    P = sum(np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x[:, c], N)[::H]*np.hanning(N), N*4))**2 for c in (0, 1))
    E = P@MB.T; E /= np.sort(E.sum(axis=1))[-12:].mean(); return np.maximum(10*np.log10(E+1e-12), FL)
def dist(a, b):
    use = (a > FL+1) | (b > FL+1); shape = np.abs(a-b)[use].mean()
    pa, pb = (10*np.log10(np.mean(10**(z/10), axis=0)) for z in (a, b)); u = (pa > -50) | (pb > -50); tone = np.abs(pa-pb)[u].mean()
    ea, eb = (10*np.log10(np.sum(10**(z/10), axis=1)) for z in (a, b)); u = (ea > -40) | (eb > -40); env = np.abs(np.maximum(ea, -45)-np.maximum(eb, -45))[u].mean()
    return np.array([shape, tone, env])
DR = [35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,59]
RANGE = {"violin": (55, 96), "cello": (36, 76), "flute": (59, 96), "oboe": (58, 91), "clarinet": (50, 91), "trumpet": (52, 84), "horn": (36, 77), "viola": (48, 86), "bass": (28, 52), "bassoon": (34, 74), "trombone": (40, 72), "upright": (28, 60), "vibes": (53, 89)}   # notes the instrument can play; soundfonts just stretch a sample outside that
LIKE = {"grand": "piano"}   # judged against another instrument's references
def main(name):
    W = {s: load(ROOT/("out" if s == "ours" else "refs/sf2")/(f"{name}.wav" if s == "ours" else f"{s}_{LIKE.get(name, name)}.wav")) for s in ("ours", "fluid", "sgm")}
    dr = name == "drums"; labels = DR if dr else [36,48,60,72,84]*2; secs = 1.5 if dr else 3.0
    X = [{s: mel(sf_note(w, i), secs) for s, w in W.items()} for i in range(len(labels))]; rows = []
    print(f"\n{name:8s} {'note':>8s} | ours-fluid  ours-sgm | refs apart   (all / tone colour / loudness shape)")
    for i, (k, d) in enumerate(zip(labels, X)):
        a, b, c = dist(d['ours'], d['fluid']), dist(d['ours'], d['sgm']), dist(d['fluid'], d['sgm']); rows.append([a, b, c]); f = lambda v: "/".join(f"{x:4.1f}" for x in v)
        lab = f"{k}" if dr else f"{k}v{50 if i<5 else 100}"; print(f"{'':8s} {lab:>8s} | {f(a)}  {f(b)} | {f(c)}")
    ok = [i for i, k in enumerate(labels) if RANGE.get(name, (0, 127))[0] <= k <= RANGE.get(name, (0, 127))[1]]; r = np.array(rows)[ok]; best = r[:, :2].mean(axis=(0, 1)); ref = r[:, 2].mean(axis=0)
    print(f"SUMMARY {name:8s} ours vs refs {best[0]:.1f}/{best[1]:.1f}/{best[2]:.1f}   refs apart {ref[0]:.1f}/{ref[1]:.1f}/{ref[2]:.1f}")
    IOWA = {"piano": [("Piano.mf.C%d.aiff" % o, 24+12*(o-1)+0) for o in (2,3,4,5,6)], "marimba": [(f"Marimba.yarn.mf.{a}.aif", k) for a, k in (("C3B3",48),("C4B4",60),("C5B5",72))], "guitar": [("Guitar.mf.sulD.C4Ab4.aif", 60)],
            "upright": [("orch/Bass.pizz.mf.sulA.C2B2.aiff", 36), ("orch/Bass.pizz.mf.sulG.C3B3.aiff", 48)], "vibes": [(f"orch/Vibraphone.sustain.ff.C{o}.stereo.aif", 12+12*o) for o in (4, 5, 6)]}.get(LIKE.get(name, name))
    if IOWA:
        q = []
        for f, k in IOWA:
            x = load(ROOT/"refs/iowa"/f); x = x if LIKE.get(name, name) == "piano" or ".stereo." in f else split_scale(x)[0]; m = mel(x, 2.0); i = [36,48,60,72,84].index(k)+5
            q.append([dist(m, mel(sf_note(W[s], i), 2.0)) for s in ("ours", "fluid", "sgm")])
        q = np.array(q).mean(axis=0); print(f"REAL    {name:8s} distance to the Iowa recordings: " + "  ".join(f"{s} "+"/".join(f"{z:.1f}" for z in v) for s, v in zip(("ours","fluid","sgm"), q)))
    show = [labels.index(k) for k in (36, 38, 42, 45, 46, 49, 51)] if dr else [5, 6, 7, 8, 9]
    fig, ax = plt.subplots(3, len(show), figsize=(3.1*len(show), 7.2), squeeze=False)
    for j, i in enumerate(show):
        for q, s in enumerate(("ours", "fluid", "sgm")):
            A = ax[q][j]; A.imshow(X[i][s].T, origin="lower", aspect="auto", vmin=FL, vmax=-5, cmap="magma", extent=[0, secs, 0, M]); A.set_title(f"{s} {labels[i]}", fontsize=9)
            t = [np.argmin(abs(MF-z)) for z in (100, 300, 1000, 3000, 10000)]; A.set_yticks(t, ["100","300","1k","3k","10k"] if j == 0 else [""]*5, fontsize=7); A.tick_params(axis="x", labelsize=7)
    fig.suptitle(name); fig.tight_layout(); fig.savefig(ROOT/f"out/spec_{name}.png", dpi=70)
for n in sys.argv[1:]: main(n)
