"""python3 -I experiments/consonants/line-parts.py <folder of line-readings.py> <out folder of line-steps.mjs> <part/of> [names, comma]   one more thing of the person on our voice, which already has their lengths, tune and loudness (LTG), or one thing of ours on the person; experiments/shape/bench.py does the work (40 bands every 5 ms).
colour: only the constant difference of the vowels. shape: their moving spectrum on our source; shape-slow: only what moves slower than 12 a second; shape-low, -mid, -high: only under .9, .9 to 3.5, over 3.5 kHz; shape-vowels, shape-rest: only in vowels, only elsewhere; shape-sonorants (M N NG L R W Y), shape-obstruents. shape-level: only how loud all bands together are, shape-nolevel: all but that. sounds: every sound has their mean spectrum and moves like ours; inside: every sound has our mean spectrum and moves like theirs. quiet: where they are more than 30 dB down the sound is theirs. partials, noise: in their shape, only the partials or only the rest of the source is theirs. bent: the person with our moving spectrum. ours+shape: our own lengths, tune and loudness, their spectrum moved to our sounds.
What the mill costs: ref: the person cut into partials and rest and put together. round: the person bent to our spectrum and back"""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+"/../shape"); IN, OUT, PART = sys.argv[1:4]; ONLY = sys.argv[4].split(",") if len(sys.argv) > 4 else None; from bench import *; from scipy.signal import butter, sosfiltfilt; import shutil
p, of = map(int, PART.split("/")); J = [q for i, q in enumerate(json.load(open(IN+"/jobs.json"))) if i % of == p]; SLOW = butter(3, 12, "low", fs=200, output="sos")
def words(d, name, src): os.makedirs(f"{OUT}/{d}", exist_ok=True); shutil.copy(src[:-5]+".txt", f"{OUT}/{d}/{name}.txt"); shutil.copy(src, f"{OUT}/{d}/{name}.json")
for q in J:
    for ab in "ab":
        name = f"{q['line']}-{ab}"
        if not os.path.exists(f"{OUT}/LTG/{name}.wav"): print("without ours:", name); continue
        s = Pair(f"{IN}/{name}.json"); n = s.n; k = min(len(s.Ex), len(s.Ey)); f0 = np.where(s.v, s.f0, 0); Y, X = stft(s.y), stft(s.x); D = s.Ex[:k]-s.Ey[:k]; D -= D[s.vow[:k]].mean(); lab = np.array(["-"]*k, dtype=object); src = f"{OUT}/LTG/{name}.json"
        def put(d, z):
            if ONLY and d not in ONLY: return
            save(f"{OUT}/{d}", name, z); words(d, name, src)
        on = lambda G, lim=45: back(Y*gain(np.clip(G, -lim, lim), len(Y)), n); C = D[s.vow[:k]].mean(0)
        put("person", s.x); put("colour", on(np.repeat(C[None], k, 0))); ys = on(D); put("shape", ys); put("shape-slow", on(sosfiltfilt(SLOW, np.clip(D, -45, 45), axis=0)))
        for d, lo, hi in (("shape-low", 0, 900), ("shape-mid", 900, 3500), ("shape-high", 3500, 1e9)): put(d, on(D*((MID >= lo) & (MID < hi))[None]))
        M_ = np.zeros_like(D); T_ = np.arange(k)*.005; seen = np.zeros(k, bool)
        for ph, a_, b_ in s.ph:
            w = (T_ >= a_) & (T_ < b_)
            if w.any(): M_[w] = np.clip(D[w], -45, 45).mean(0); seen |= w
        M_[~seen] = D[~seen]; soft = lambda G: np.apply_along_axis(lambda c: np.convolve(np.pad(c, 4, "edge"), np.hanning(11)[1:-1]/np.hanning(11).sum(), "valid"), 0, G); put("sounds", on(soft(M_))); put("inside", on(np.clip(D, -45, 45)-soft(M_)))
        vow_ = np.zeros(k, bool); by = {}
        for ph, a_, b_ in s.ph: by.setdefault("V" if ph in VOW else "SON" if ph in ("M", "N", "NG", "L", "R", "W", "Y") else "OBS", []).append((a_, b_))
        for d, c in (("sonorants", "SON"), ("obstruents", "OBS")): z_ = np.zeros(k); [z_.__setitem__((T_ >= a_) & (T_ < b_), 1) for a_, b_ in by.get(c, [])]; put("shape-"+d, on(D*np.convolve(z_, np.hanning(9)/np.hanning(9).sum(), "same")[:, None]))
        flat = D-D.mean(1, keepdims=True); put("shape-level", on(np.repeat(D.mean(1, keepdims=True), 40, 1))); put("shape-nolevel", on(flat))
        ram = np.hanning(9)/np.hanning(9).sum(); m = np.convolve(s.vow[:k].astype(float), ram, "same")[:, None]; put("shape-vowels", on(D*m)); put("shape-rest", on(D*(1-m)))
        low = s.Ex[:k].max(1) < s.Ex[:k].max()-30; g = np.convolve(low.astype(float), ram, "same"); g = np.interp(np.arange(n)/SR, np.arange(k)*.005, g); ex, ey = [np.sqrt((z[np.abs(z) > 1e-3]**2).mean()) for z in (s.x, s.y)]; put("quiet", s.y*(1-g)+s.x*ey/ex*g)
        bent = back(X*gain(np.clip(-D, -45, 45), len(X)), n); put("bent", bent)
        if not ONLY or {"partials", "noise", "ref", "round"} & set(ONLY):
            T, U = Turns(s.x, s.f0, s.v), Turns(ys, s.f0, s.v); eh, en = shape5(T.har+1e-7, f0), shape5(T.rest, f0); put("ref", T.har+T.rest); put("partials", T.har+match(U.rest, en, f0, k)); put("noise", match(U.har, eh, f0, k)+T.rest); put("round", match(bent, s.Ex, f0, k))
        # their spectrum on our own reading: moved to our sounds, one after the other
        a, b = json.load(open(src)), json.load(open(f"{OUT}/0/{name}.json")); y0 = load(f"{OUT}/0/{name}.wav")
        if len(a) == len(b) and (not ONLY or "ours+shape" in ONLY):
            import hear; pt = hear.pitch(y0, s.kind); k0 = len(y0)//HOP; f1 = np.resize(pt, k0); E0 = shape5(y0, f1); k0 = min(k0, len(E0)); to = np.interp(np.arange(k0)*.005, [v for r in b for v in (r[2], r[3]-1e-3)], [v for r in a for v in (r[2], r[3]-1e-3)])/.005; i = np.clip(to, 0, k-1.001); j = i.astype(int); u = (i-j)[:, None]; W_ = s.Ex[:k][j]*(1-u)+s.Ex[:k][np.minimum(j+1, k-1)]*u; vw = s.vow[:k][j]; G = W_-E0[:k0]; G -= G[vw].mean(); Y0 = stft(y0); z = back(Y0*gain(np.clip(G, -45, 45), len(Y0)), len(y0)); save(f"{OUT}/ours+shape", name, z); words("ours+shape", name, f"{OUT}/0/{name}.json")
print("done", PART, flush=True)
