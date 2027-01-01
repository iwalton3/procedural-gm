"""python3 -I tools/typical/look.py: reads everybody that the pictures and numbers of looking-at-voices.md are about: women singing pop (N20EMv2, vocadito, LM-SSD, CoVox pop), and our two voices (ours-now.mjs into work/looking/ours-radio and ours-found). Keeps wave, pitch and sounds in work/looking/takes/. Everything else here only draws."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voice import *; import pickle; from scipy.signal import resample_poly
LOOK = WORK/"looking"; TAKES = LOOK/"takes"
def women():
    """[(group, singer, path)]: women by the lowest tenth of what they sing (over E3), as in women.py; CoVox and LM-SSD say so"""
    D = pickle.load(open(WORK/"women-men/traits.pkl", "rb")); out = []
    for c, w, p in files():
        if c == "lm-ssd" or c in ("n20em", "vocadito") and (c, w) in D and np.percentile([n["key"] for n in D[c, w]], 10) > 52: out.append(("real", f"{c}/{w}", p))
    return out+[("real", "covox/"+p.stem[:3], p) for p in sorted((REFS/"covox").glob("*_pop_L.wav"))]+[(k, f"{k}/{p.stem}", p) for k in ("radio", "found") for p in sorted((LOOK/f"ours-{k}").glob("*.wav"))]
name = lambda w: re.sub(r"\W", "_", "__".join((w[1], pathlib.Path(w[2]).stem)))+("-still" if "-still" in str(w[2]) else "")
def read(w):
    o = TAKES/f"{name(w)}.pkl"
    if o.exists(): return
    T = Take(w[2]); how, S = sounds(w[2])
    if how == "ours": S = [(a, b, v, k, s.strip()) for a, b, v, k, _, s in S["sounds"]]
    pickle.dump(dict(group=w[0], who=w[1], path=str(w[2]), x=T.x.astype(np.float32), f=T.f, q=T.q, v=T.v, E=T.E, c=T.c, N=T.N, J=T.J, ref=T.ref, how=how, S=S), open(o, "wb"))
def take(w): return pickle.load(open(TAKES/f"{name(w)}.pkl", "rb"))
SAME = {"L": "L", "M": "M", "N": "N", "R": "R", "W": "W", "V": "V", "DH": "TH", "B": "B", "D": "D", "G": "G", "T": "T", "K": "K", "P": "P", "S": "S", "Z": "Z", "SH": "SH", "F": "F", "HH": "H", "Y": "Y"}
def between(T, kinds):
    """[(s, consonant)]: one consonant between two vowels. Ours: its middle; recordings: when the recognizer saw its letter, about 30 ms sure"""
    out = []; S = T["S"] or []
    if T["how"] == "ours":
        for i in range(1, len(S)-1):
            if not S[i-1][2] or S[i][2]: continue
            j = i
            while j < len(S) and not S[j][2]: j += 1
            k = {s[4].split()[0] for s in S[i:j] if s[4]}
            if j < len(S) and len(k) == 1 and S[j-1][1]-S[i][0] < .3 and (c := k.pop()) in kinds and S[i][0]-S[i-1][1] < .02 and S[j][0]-S[j-1][1] < .02: out.append(((S[i][0]+S[j-1][1])/2, c))
        return out
    if T["how"] != "letters" or not english(T["path"]): return out
    L = [s for s in S if s[1].isalpha()]
    for i in range(1, len(L)-1):
        for c in kinds:
            w = SAME[c]; j = i+len(w)
            if "".join(l[1] for l in L[i:j]) == w and j < len(L) and L[i-1][1] in "AEIOUY" and L[j][1] in "AEIOU" and L[j][0]-L[i-1][0] < .45 and min(l[2] for l in L[i-1:j+1]) > .6 and not (w in "ST" and L[j][1] == "H"): out.append(((L[i][0]+L[j-1][0])/2, c))
    return out
def stft(x, a, b, win, hop, n, pre=.97):
    """dB, frequencies x times, from second a to b; window in s, a Hann as long as twice its width"""
    W = int(win*SR*2)//2*2; w = np.hanning(W); y = np.r_[np.zeros(W), x, np.zeros(W)]; y = np.r_[y[0], y[1:]-pre*y[:-1]] if pre else y; t = np.arange(a, b, hop); i = (t*SR).astype(int)+W-W//2; F = np.stack([y[k:k+W] if k >= 0 and k+W <= len(y) else np.zeros(W) for k in i])*w; return t, db(np.abs(np.fft.rfft(F, n))**2).T
def marked(A, T, a, b, top):
    """what is sung, over a wide band"""
    for s in T["S"]:
        if T["how"] == "ours":
            if s[0] < b and s[1] > a and s[4]: A.axvline(s[0]-a, color="tab:blue", lw=.5, alpha=.6); A.text(max(0, s[0]-a)+.003, top/1000*.955, s[4].split()[1] if s[2] and len(s[4].split()) > 1 else s[4].split()[0], color="tab:blue", fontsize=8)
        elif a <= s[0] < b: A.text(s[0]-a, top/1000*.955, s[1], color="tab:blue", fontsize=9)
def draw(ex, out, title=True, top=8000, near=4500, span=48, size=(16, 12), marks=True, narrow=True, curves=True):
    """a picture of excerpts side by side: [(take, from, to, title)]. Wide band, narrow band, pitch and loudness, the same axes for all"""
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt; R = [3]*(1+narrow)+[1.2]*curves
    fig, A = plt.subplots(len(R), len(ex), figsize=size, gridspec_kw=dict(height_ratios=R, hspace=.12, wspace=.09), squeeze=False)
    for j, (T, a, b, ti) in enumerate(ex):
        for i, (win, hop, n, hi) in enumerate([(.0032, .001, 1024, top)]+([(.030, .002, 8192, near)] if narrow else [])):
            t, S = stft(T["x"], a, b, win, hop, n); k = int(hi/SR*n)+1; S = S[:k]; m = np.percentile(S, 99.7); A[i, j].imshow(S, origin="lower", aspect="auto", extent=(0, b-a, 0, hi/1000), cmap="gray_r", vmin=m-span, vmax=m, interpolation="bilinear"); A[i, j].set_yticks(np.arange(0, hi/1000+.1, 1)); A[i, j].tick_params(labelbottom=False, labelsize=8); A[i, j].grid(alpha=.18, axis="y")
        if title: A[0, j].set_title(ti, fontsize=9)
        if j: [A[i, j].tick_params(labelleft=False) for i in range(1+narrow)]
        if marks and T["S"]: marked(A[0, j], T, a, b, top)
        if not curves: continue
        p = A[-1, j]; k = np.arange(int(a*FR), min(int(b*FR), len(T["f"]))); f = T["f"][k]; p.plot(k/FR-a, np.where(f > 0, 69+12*np.log2(np.maximum(f, 1)/440), np.nan), "k", lw=1.2); mid = np.nanmedian(np.where(f > 0, 69+12*np.log2(np.maximum(f, 1)/440), np.nan)) if (f > 0).any() else 60; p.set_ylim(mid-9, mid+9); p.set_xlim(0, b-a); p.tick_params(labelsize=8); q = p.twinx(); q.plot(k/FR-a, T["E"][k]-T["ref"], color="tab:red", lw=1); q.set_ylim(-40, 8); q.tick_params(labelsize=8)
    fig.savefig(out, dpi=100, bbox_inches="tight", pad_inches=.05); plt.close(fig)
def partials(T, a, b, H=16, hop=.004):
    """dB of the partials 1 to H, time by time: what is left when the pitch is taken out of the picture. NaN where nobody sings"""
    t, S = stft(T["x"], a, b, .025, hop, 8192, 0); k = np.clip((t*FR).astype(int), 0, len(T["f"])-1); f = T["f"][k]; out = np.full((H, len(t)), np.nan)
    for i in np.flatnonzero(f > 0):
        for h in range(1, H+1):
            m = h*f[i]/SR*8192
            if h*f[i] < 7800: out[h-1, i] = S[max(0, int(m-5)):int(m+7), i].max()
    return t, out
def slices(ex, out, cols=8, top=8000, title=True):
    """one spectrum for every excerpt: 80 ms in its middle, and a smooth line over the peaks of the partials"""
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt; R = -(-len(ex)//cols); fig, A = plt.subplots(R, cols, figsize=(20, 3.6*R), gridspec_kw=dict(wspace=.05, hspace=.16), squeeze=False); n = 16384
    for ax, (T, a, b, ti) in zip(A.ravel(), ex):
        i = int(((a+b)/2-.04)*SR); W = int(.08*SR); s = db(np.abs(np.fft.rfft(T["x"][i:i+W]*np.blackman(W), n))**2); f = np.arange(len(s))*SR/n/1000; m = s.max(); ax.plot(f, s-m, "k", lw=.7); f0 = np.median(T["f"][int((a+b)/2*FR)-6:int((a+b)/2*FR)+6]); H = np.arange(1, int(top/max(f0, 100))); q = [s[int((h-.25)*f0/SR*n):int((h+.25)*f0/SR*n)].max() for h in H] if f0 > 0 else []
        if len(q): ax.plot(H*f0/1000, np.array(q)-m, color="tab:red", lw=1)
        ax.set_xlim(0, top/1000); ax.set_ylim(-75, 3); ax.grid(alpha=.3); ax.tick_params(labelsize=7, labelleft=ax in A[:, 0])
        if title: ax.set_title(f"{ti}   {f0:.0f} Hz", fontsize=9)
    fig.savefig(out, dpi=85, bbox_inches="tight", pad_inches=.05); plt.close(fig)
def drawn_partials(ex, out, H=16, flat=False, cols=8, title=True, span=45):
    """the partials as rows; flat: every moment as loud as the others"""
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt; R = -(-len(ex)//cols); fig, A = plt.subplots(R, cols, figsize=(20, 5*R), gridspec_kw=dict(wspace=.06, hspace=.12), squeeze=False)
    for ax, (T, a, b, ti) in zip(A.ravel(), ex):
        t, P = partials(T, a, b, H); P = P-(10*np.log10(np.nansum(10**(P/10), axis=0)+1e-20) if flat else np.nanpercentile(10*np.log10(np.nansum(10**(P/10), axis=0)+1e-20), 90)); cm = plt.get_cmap("magma").copy(); cm.set_bad("tab:gray"); ax.imshow(P+np.arange(1, H+1)[:, None]*0+12*np.log2(np.arange(1, H+1))[:, None]*.5, origin="lower", aspect="auto", extent=(0, b-a, .5, H+.5), cmap=cm, vmin=-span, vmax=0, interpolation="nearest"); ax.tick_params(labelsize=7); ax.set_yticks(range(1, H+1, 2))
        if title: ax.set_title(ti, fontsize=9)
    fig.savefig(out, dpi=85, bbox_inches="tight", pad_inches=.05); plt.close(fig)
if __name__ == "__main__":
    TAKES.mkdir(parents=True, exist_ok=True); W = women(); W += [(g, k, pathlib.Path(str(p).replace(f"ours-{g}", f"ours-{g}-still"))) for g, k, p in W if g != "real"]; import collections
    with cf.ProcessPoolExecutor(8) as ex: list(ex.map(read, W, chunksize=2))
    print(len(W), "recordings", dict(collections.Counter((w[0], w[1].split("/")[0]) for w in W)), {g: len({w[1] for w in W if w[0] == g}) for g in ("real", "radio", "found")})
