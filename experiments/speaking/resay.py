"""TTS=<scratch folder> python3 -I experiments/speaking/resay.py <borrow.json> <ours.json of tables.mjs> <paths folder> <clips folder> <out folder> <warm|man> <readers> [ways]   the other way round: a made-up person keeps their voice (cut into turns of the folds and put together anew, PSOLA) and gets lengths (L), tune (T) or loudness (G) of another made-up reader of the same text (r) or of our rules (o). The two differ only in who made them, so o minus r in judge.py is what a rule costs. own = put together again as it was. Writes <out>/<way>/<clip>, way = own, rL, oL, rT, oT, ..."""
import sys, os, json, glob; import numpy as np, soundfile as sf; import concurrent.futures as cf
BF, OF, PATHS, CLIPS, OUT, KIND, N = sys.argv[1:8]; WAYS = (sys.argv[8] if len(sys.argv) > 8 else "own rL oL rT oT rG oG rLTG oLTG").split(); B, O = json.load(open(BF)), json.load(open(OF)); AT = np.array([.1, .3, .5, .7, .9])
def along(rows, k, edges):
    """five moments of every sound as one line in time, a little smoothed: a function of seconds"""
    t = np.concatenate([a+(b-a)*AT for a, b in edges]); v = np.concatenate([r for r in rows[k]]); g = np.arange(0, edges[-1][1]+.5, .005); y = np.interp(g, t, v); w = np.hanning(9)[1:-1]; y = np.convolve(np.pad(y, 3, mode="edge"), w/w.sum(), "valid"); return lambda x: np.interp(x, g, y)
def one(c):
    v, t = c.split("-")[:2]; me = B.get(f"{KIND}-{t[1:]}-{v[1:]}"); other = B.get(f"{KIND}-{t[1:]}-{(int(v[1:])+3) % 8}"); our = O.get(f"{KIND}-{t[1:]}-{v[1:]}"); P = json.load(open(f"{PATHS}/{c}.json"))
    if not me or not other or not our: return
    x, sr = sf.read(f"{CLIPS}/{c}.wav"); x = x.mean(1) if x.ndim > 1 else x; path = [(p, a, b) for w, p, a, b in P["path"] if w >= 0]
    if len(path) != len(me["p"]) or len(our["p"]) != len(path): return
    E0 = [(a, b) for p, a, b in path]; gaps = [E0[0][0]]+[max(0, b[0]-a[1]) for a, b in zip(E0, E0[1:])]; f0 = np.array(P["f0"]); ft = np.arange(len(f0))*.005; voiced = f0 > 0; line = np.interp(ft, ft[voiced], f0[voiced])
    marks = []; i = int(.01*sr); period = lambda s: sr/max(50, np.interp(s/sr, ft, line)); V = lambda s: voiced[min(len(voiced)-1, int(s/sr/.005))]          # the moments the voice is cut at: a peak in every turn, every 8 ms where there is none
    while i < len(x)-int(.02*sr):
        if V(i): p = period(i); a, b = int(i-p*.25), int(i+p*.25)+1; i = max(a, 0)+int(np.argmax(np.abs(x[max(a, 0):b]))) if b > a+2 else i; marks.append((i, p, True)); i += int(p)
        else: marks.append((i, .008*sr, False)); i += int(.008*sr)
    mt = np.array([m[0] for m in marks]); own_y, own_g = along(me, "y", E0), along(me, "g", E0)
    for w in WAYS:
        src = {"r": other, "o": our}.get(w[0]); has = lambda k: w != "own" and k in w[1:]; E1 = []; at = gaps[0]
        for i, (a, b) in enumerate(E0):
            if has("L"):
                if i and src["start"][i]: at += max(.12, gaps[i]) if me["start"][i] else .25
                d = np.clip(src["d"][i], .4*(b-a), 2.8*(b-a)); d = max(.02, d)
            else: at += gaps[i] if i else 0; d = b-a
            E1.append((at, at+d)); at += d
        T1, T0 = [0], [0]
        for (a, b), (c_, d) in zip(E1, E0):
            for u, z in ((a, c_), (b, d)):
                if u > T1[-1]+1e-4: T1.append(u); T0.append(max(z, T0[-1]))
        end = E1[-1][1]+.15; T1.append(end); T0.append(T0[-1]+.15); back = lambda t: np.interp(t, T1, T0); ny = along(src, "y", E1) if has("T") else None; ng = along(src, "g", E1) if has("G") else None; out = np.zeros(int((end+.1)*sr)); nor = np.zeros(len(out)); s = .01*sr
        while s < end*sr:
            t = s/sr; z = back(t); k = min(len(marks)-1, int(np.searchsorted(mt, z*sr))); k = k-1 if k and abs(mt[k-1]-z*sr) < abs(mt[k]-z*sr) else k; m, p, vo = marks[k]
            up = 2**((np.clip(ny(t)-own_y(z), -9, 9) if ny else 0)/12) if vo else 1; L = int(p); a = m-L; g = 10**(np.clip(ng(t)-own_g(z), -15, 12)/20) if ng else 1; h = np.hanning(2*L+1); q = int(s)-L
            if a >= 0 and m+L < len(x) and q >= 0 and q+2*L+1 < len(out): out[q:q+2*L+1] += x[a:m+L+1]*h*g; nor[q:q+2*L+1] += h
            s += p/up
        out /= np.maximum(nor, .5); out *= .1/np.sqrt((out[np.abs(out) > 1e-4]**2).mean()+1e-9); os.makedirs(f"{OUT}/{w}", exist_ok=True); sf.write(f"{OUT}/{w}/{c}.wav", np.clip(out, -1, 1), sr)
    return c
if __name__ == "__main__":
    F = sorted(os.path.basename(f)[:-5] for f in glob.glob(PATHS+"/*.json")); F = [c for c in F if int(c.split("-")[0][1:]) < int(N)]
    with cf.ProcessPoolExecutor(4) as ex: print(sum(x is not None for x in ex.map(one, F)), "clips")
