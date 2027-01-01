"""python3 -I experiments/consonants/mixed.py <folder of sing.mjs with MIX=1> ... [songs=1]   how sibilant is the singer of a song? S Z SH ZH CH JH: sone over 5 kHz (loudest 20 ms of every hiss, middle of the song), in the voice alone, after the desk of its song, and what it adds to the band in the finished song (the band: power of the mix without that of the voice); and the same for the middle of the vowels: breath and treble that never stop. Against made-up people who speak (files of parts.py in PEOPLE=a.json,b.json): how many songs lie over 95% of them. songs=1: every song."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from parts import *; SHARP = {"S", "Z", "SH", "ZH", "CH", "JH", "TS"}
def one(b):
    T = json.load(open(b+".json")); x, v, m = load(b+".wav"), load(b+"-voice.wav"), load(b+"-mix.wav"); L = min(map(len, (x, v, m))); V = [t for t in T if t[1] in VOW]; mid = [slice(int((t[2]+.25*(t[3]-t[2]))*SR), int((t[2]+.75*(t[3]-t[2]))*SR)) for t in V]; out = []
    gain = lambda y: 10**((68-np.median([10*np.log10((y[s]**2).mean()+1e-12) for s in mid if s.stop < L]))/20); gv = gain(v); A, B, M = spectra(x[:L]*gain(x)), spectra(v[:L]*gv), spectra(m[:L]*gv); k = min(len(A), len(B), len(M)); sm = lambda s: np.convolve(s[:, HIGH].sum(1), np.ones(10)/10, "same"); a, b_ = sm(sones(A[:k])), sm(sones(B[:k])); mix, band = sm(sones(M[:k])), sm(sones(np.maximum(M[:k]-B[:k], 1e-9))); at = lambda s: int(min(k-2, s*SR/HOP))
    hiss = [[y[at(t[2]):at(t[3])+2].max() for y in (a, b_, mix-band)]+[np.median(band[at(t[2]):at(t[3])+2])] for t in T if t[1] in SHARP]; vow = [[np.median(y[at(t[2]):at(t[3])+2]) for y in (a, b_, mix-band)]+[np.median(band[at(t[2]):at(t[3])+2])] for t in V]
    return os.path.basename(b), np.median(hiss, 0) if len(hiss) > 2 else np.full(4, np.nan), np.median(vow, 0)
if __name__ == "__main__":
    P = [json.load(open(f)) for f in os.environ.get("PEOPLE", "").split(",") if f]; top = {}
    if P:
        d = {}
        for n, R in enumerate(P):
            for r in R:
                if r["p"] in SHARP: d.setdefault((n, r["who"], "h"), []).append(r["high"])
                if r["p"] == "vowel": d.setdefault((n, r["who"], "v"), []).append(r["mean"])
        for w in "hv": q = np.array([np.median(v) for k, v in d.items() if k[2] == w]); top[w] = np.percentile(q, 95); print(f"people who speak, {'hisses' if w == 'h' else 'vowels'}: 5, 50, 95% of them", np.round(np.percentile(q, [5, 50, 95]), 2))
    D = [a for a in sys.argv[1:] if "=" not in a]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 4))) as ex:
        for d in D:
            R = [r for r in ex.map(one, sorted(f[:-10] for f in glob.glob(d+"/*-voice.wav")))]; H, V = np.array([r[1] for r in R]), np.array([r[2] for r in R]); print(f"\n{os.path.basename(d)}: {len(R)} songs; sone over 5 kHz, 25, 50, 75, 90%: alone | after the desk | added to the band | the band itself")
            for n, X, w in (("hisses", H, "h"), ("vowels", V, "v")): print(f"  {n}", " | ".join(" ".join(f"{v:.2f}" for v in np.nanpercentile(X[:, j], [25, 50, 75, 90])) for j in range(4)), f"  over 95% of people: alone {int(np.nansum(X[:, 0] > top[w]))}, after the desk {int(np.nansum(X[:, 1] > top[w]))}" if top else "")
            if "songs=1" in sys.argv: [print(f"    {n:9s} hisses "+" ".join(f"{v:5.2f}" for v in h)+"  vowels "+" ".join(f"{v:5.2f}" for v in v_)) for n, h, v_ in sorted(R, key=lambda r: -np.nan_to_num(r[1][1]))]
