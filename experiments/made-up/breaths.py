"""KIND=warm ENGINE=<folder with the same clips as our engine says them> SAID=<folder with <clip>.json> python3 -I experiments/made-up/breaths.py <out folder> <clip of voices.py> ...   Izzie, blind: all harmonics of a made-up person with the breath and the hisses of our engine have the plugged nose, a mouth "only open about half as far"; the harmonics of our engine with that person's breath do not. So what is different about what is left when the harmonics are taken out of the sound? Per kind of sound and region: how loud it is in that person and in ours, dB against that person's vowels; and how deeply it pulses once a turn of the folds in vowels (0 = even hiss, 1 = only once a turn).
Written (not with QUIET=1): hers, ours: what is left, alone; hers-voice, hers-hiss: while the folds swing, and the rest of it. And the person's own harmonics (our phases, as b1 of halfway.py) with what is left of: c-hiss ours in every sound while the folds stand still, no breath before a phrase. c-voice ours while they swing, up to 9 kHz. c-top ours over 9 kHz only, where nobody takes harmonics out. c-low ours under 2 kHz only. c-high ours over 2 kHz only."""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; import phases as F_; from phases import *
K80 = np.arange(80); REG = [(60, 300), (300, 900), (900, 2000), (2000, 3500), (3500, 5500), (5500, 8000), (8000, 11500)]
CLASS = {"vowels": A.VOW, "M N NG": ["M", "N", "NG"], "L R W Y": ["L", "R", "W", "Y"], "V DH Z ZH": ["V", "DH", "Z", "ZH"], "S SH": ["S", "SH"], "F TH": ["F", "TH"], "HH": ["HH"], "P T K CH": ["P", "T", "K", "CH"], "B D G JH": ["B", "D", "G", "JH"], "silence": []}
def job(f):
    n = os.path.basename(f)[:-4]; T = json.load(open(f"{os.environ['SAID']}/{n}.wav.json")); O = json.load(open(TO+"/ours.json")); x = B.load(f); ph, voiced, _ = track(x); at, C, on, f0 = apart(x, ph, voiced); amp = abs(C); hers = x-sound(C, at, ph); t = np.arange(len(x))/SR
    e = B.load(f"{os.environ['ENGINE']}/{n}.wav"); e = np.pad(e, (0, max(0, len(x)-len(e))))[:len(x)]; pe, ve, _ = track(e); ae, Ce, one, fe = apart(e, pe, ve); g = np.sqrt((x**2).mean()/(e**2).mean()); ours_ = (e-sound(Ce, ae, pe))*g
    E = shape(C, f0); p = ours(E, f0, O); p = p+2*np.pi*K80*max(np.arange(0, 1, .01), key=lambda s: (amp**2*np.cos(np.angle(C)-p-2*np.pi*K80*s)).sum()); hum = sound(amp*np.exp(1j*p), at, ph)
    kind = np.full(len(x), "silence", dtype=object); mid = np.zeros(len(x), bool)
    for m in T["notes"]:
        for q, a, b in m["phones"]:
            i, j = int(a*SR), int(b*SR); c = next((c for c, L in CLASS.items() if q.replace("AX", "AH") in L), None)
            if c: kind[i:j] = c; d = min(.025, (b-a)/4) if c not in ("P T K CH", "B D G JH") else 0; mid[int((a+d)*SR):int((b-d)*SR)] = True
    mid |= kind == "silence"; bp = lambda s, a, b: sosfiltfilt(butter(4, (a, b), "band", fs=SR, output="sos"), s); ref = 10*np.log10((x[(kind == "vowels") & mid]**2).mean()); out = {}
    W = np.interp(t, ph.searchsorted(at)/SR, on)
    for lo, hi in REG:
        h, o = bp(hers, lo, hi), bp(ours_, lo, hi)
        for c in CLASS:
            m = (kind == c) & mid
            if m.sum() > SR*.03: out[c, lo] = [10*np.log10((s[m]**2).mean()+1e-12)-ref for s in (h, o)]
        # once a turn, in vowels
        m = (kind == "vowels") & mid & (W > .95); r = []
        for s, q in ((h, ph), (o, pe)): v = abs(hilbert(s))[m]**2; r.append(2*abs((v*np.exp(2j*np.pi*q[m])).sum())/v.sum())
        out["pulse", lo] = r
    if not os.environ.get("QUIET"):
        low = lambda s, f=2000: sosfiltfilt(butter(6, f, "low", fs=SR, output="sos"), s); w = np.hanning(int(.02*SR)); said = np.convolve((kind != "silence").astype(float), w/w.sum(), "same"); H9, O9 = low(hers, 9000), low(ours_, 9000); save_ = lambda name, s: F_.save(f"{TO}/{n}-{name}", s) if hasattr(F_, "save") else None
        X = {"own": x, "engine": e*g, "b1": hum+ours_, "r1": hum+hers, "hers": hers, "ours": ours_, "hum": hum, "hers-voice": hers*W, "hers-hiss": hers*(1-W), "c-hiss": hum+hers+(ours_-hers)*(1-W)*said, "c-voice": hum+hers+(O9-H9)*W, "c-top": hum+H9+ours_-O9, "c-low": hum+low(ours_)+hers-low(hers), "c-high": hum+low(hers)+ours_-low(ours_)}
        for k, s in X.items(): wavfile.write(f"{TO}/{n}-{k}.wav", SR, (np.clip(s*.08/np.sqrt((x**2).mean()), -1, 1)*32767).astype(np.int16))
    return n, out
if __name__ == "__main__":
    os.makedirs(TO, exist_ok=True); O = json.loads(subprocess.run(["node", "--input-type=module", "-e", F_.OURS, A.KIND, str(SR)], capture_output=True, text=True, check=True).stdout); json.dump(O, open(TO+"/ours.json", "w"))
    with cf.ProcessPoolExecutor(8) as ex: R = [r for _, r in ex.map(job, CLIPS)]
    print(f"{len(CLIPS)} clips. person / ours (ours minus person), dB against the vowels of the person;", " ".join(f"{a/1000:g}-{b/1000:g}" for a, b in REG), "kHz")
    for c in [*CLASS, "pulse"]:
        row = []
        for lo, _ in REG: v = [r[c, lo] for r in R if (c, lo) in r]; row.append(np.mean(v, 0) if v else [np.nan]*2)
        print(f"{c:10s}", "  ".join(f"{a:5.2f}/{b:4.2f}" if c == "pulse" else f"{a:4.0f}/{b:4.0f}({b-a:+3.0f})" for a, b in row))
