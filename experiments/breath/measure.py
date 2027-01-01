"""python3 experiments/breath/measure.py [name part...] [-v]   how notes begin and end. Real ones: refs/vsco-short (fetch.sh), refs/vsco, refs/iowa/orch. Ours: out/breath/*.wav (ours.mjs).
A row is a group of notes (medians). rise: from -20 dB to -3 dB of the loudest moment of the first 0.4 s, ms. peak: when that moment is. over: how far it stands above the level at 0.3-0.5 s, dB.
early: treble (over 5 f0 and 2 kHz) against the rest in the first 30 ms after -10 dB, compared with the loudest moment, dB. hiss: sound between the harmonics during the rise and later, dB against the note's top.
scoop: pitch 20-50 ms after the start against the note, cents. len: how long it stays within 10 dB of its top, ms. fall: from -5 to -25 dB after the end, ms. dull: how much more treble than bass is lost in that fall, dB."""
import sys, os, re, warnings; os.environ.setdefault("OMP_NUM_THREADS", "1"); warnings.simplefilter("ignore"); sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../../tools"))
from common import *; from concurrent.futures import ProcessPoolExecutor; from scipy.signal import butter, sosfiltfilt, sosfilt
HOP = 88; hz = lambda k: 440*2**((k-69)/12); N2 = {n: i for i, n in enumerate("C Db D Eb E F Gb G Ab A Bb B".split())}; N2.update({"C#": 1, "D#": 3, "F#": 6, "G#": 8, "A#": 10, "Cs": 1, "Ds": 3, "Fs": 6, "Gs": 8, "As": 10})
def key(n): m = re.match(r"([A-G][b#s]?)(-?\d)", n); return N2[m[1]]+12*(int(m[2])+1)
def pitch(x, k):
    """names in the set are an octave off for some instruments: take the octave that explains the sound"""
    s = np.abs(np.fft.rfft(x*np.hanning(len(x)), 1 << 17)); f = lambda q: (int(q*(1 << 17)/SR*.985), int(q*(1 << 17)/SR*1.015)+2); best = None
    for o in (-12, 0, 12, 24):
        f0 = hz(k+o); top = lambda q: s[slice(*f(q))].max(initial=0); e = sum(top(f0*h) for h in range(1, 7)); odd = sum(top(f0*(h+.5)) for h in range(1, 6)); v = e-1.6*odd-(.4*e if top(f0) < .02*s.max() else 0)
        if best is None or v > best[0]*1.05: a, b = f(f0); best = (v, k+o, (a+int(np.argmax(s[a:b])))*SR/(1 << 17))
    return best[1], best[2]
def env(x, f0): W = int(max(.006, 2/f0)*SR)|1; w = np.hanning(W); return np.sqrt(np.convolve(x**2, w/w.sum(), "same"))[::HOP]
def analyse(a):
    p, k, group, first = a; x = load(p).mean(axis=1)
    if first: h = 2205; e = np.sqrt((x[:len(x)//h*h].reshape(-1, h)**2).mean(axis=1)); on = e > .06*e.max(); ed = np.flatnonzero(np.diff(np.r_[0, on, 0])); seg = [(q*h, z*h) for q, z in zip(ed[::2], ed[1::2]) if (z-q)*h > .5*SR]; q, z = seg[0]; x = x[max(0, q-4410):z+8820]
    x = sosfiltfilt(butter(2, 35, "high", fs=SR, output="sos"), x); e0 = np.sqrt(np.convolve(x**2, np.ones(441)/441, "same")); s = int(np.argmax(e0 > .05*e0.max())); k, f0 = pitch(x[s+1500:s+1500+16384], k) if "ours" not in group else (k, hz(k)); x = np.r_[np.zeros(4410), x[max(0, s-4410):]]
    E = env(x, f0); L = 20*np.log10(E+1e-7); s = int(np.argmax(E > .05*E.max())); ms = HOP/SR*1000; at = lambda t: int(t/ms); w0 = L[s:s+at(400)]; pk = s+int(np.argmax(w0)); top = L[pk]; r = dict(k=k, top=top)
    before = lambda d: pk-int(np.argmax(L[pk::-1] < top-d)); r["rise"] = (before(3)-before(20))*ms; t0 = before(20); r["peak"] = (pk-t0)*ms; late = L[t0+at(300):t0+at(500)]; r["over"] = top-float(np.median(late)) if len(late) > 20 else np.nan
    split = max(2000, 5*f0); hi, lo = 20*np.log10(env(sosfiltfilt(butter(4, split, "high", fs=SR, output="sos"), x), f0)+1e-7), 20*np.log10(env(sosfiltfilt(butter(4, split, "low", fs=SR, output="sos"), x), f0)+1e-7); b = hi-lo; t10 = before(10); r["early"] = float(np.median(b[t10:t10+at(30)])-b[pk-at(8):pk+at(8)].mean()); r["bright"] = float(b[pk-at(8):pk+at(8)].mean())
    held = L > top-10; q = pk; 
    while q < len(L)-1 and L[q:q+at(60)].max() > top-10: q += 1
    r["len"] = (q-before(10))*ms; z = pk+int(np.flatnonzero(L[pk:q+1] > min(top, np.median(L[pk:q+1]))-5)[-1]); m = z
    while m < len(L)-1 and L[m] > L[z]-20: m += 1
    r["fall"] = (m-z)*ms if m < len(L)-1 else np.nan; r["dull"] = float(b[z]-b[m]) if m < len(L)-1 else np.nan
    # between the harmonics, with the pitch held still (short windows, so only the coarse picture)
    n = np.arange(len(x)); W = int(min(.04, max(.02, 5/f0))*SR)|1; w = np.hanning(W); w /= w.sum(); H = [h for h in range(1, 40) if h*f0 < 9000]; Q = np.sqrt(sum(np.abs(np.convolve(x*np.exp(-2j*np.pi*(h+.5)*f0*n/SR), w, "same")[::HOP])**2 for h in H)/len(H))*2; G = 20*np.log10(Q+1e-7)-top
    mid = (before(20)+before(3))//2; r["hiss0"], r["hiss1"] = float(G[mid:pk+1].max()), float(np.median(G[t0+at(250):t0+at(500)])) if len(late) > 20 else np.nan
    z1 = [np.convolve(x*np.exp(-2j*np.pi*f0*h*n/SR), np.hanning(int(max(.018, 3/f0)*SR)|1), "same")[::HOP] for h in (1, 2, 3)]; h, z1 = max(enumerate(z1, 1), key=lambda q: np.abs(q[1]).mean()); ph = np.unwrap(np.angle(z1)); c = lambda a, b: 1200*np.log2(1+np.polyfit(np.arange(b-a), ph[a:b], 1)[0]*SR/HOP/2/np.pi/h/f0); r["scoop"] = float(c(t10+at(10), t10+at(40))-c(pk+at(40), pk+at(120))) if pk+at(120) < len(L) else np.nan
    return p.name, group, r
COL = "rise peak over early bright hiss0 hiss1 scoop len fall dull".split()
def jobs():
    V = ROOT/"refs/vsco-short"; A = {"LLVln_spic": "violin spiccato", "Sum_SHTrumpet_stac": "trumpet short", "Sum_SHTrumpet_susvib": "trumpet long vib", "Sum_SHTrumpet_sus": "trumpet long", "DCClar_stac": "clarinet short", "DCClar_susLong": "clarinet long", "LDFlute_stac": "flute short", "LDFlute_susNV": "flute long", "Oboe_Stacc": "oboe short", "MOHorn_stac": "horn short"}
    for p in sorted(V.glob("*.wav")): t, r = next((a, g) for a, g in A.items() if p.name.startswith(a)); n, v = p.name[len(t)+1:].split("_")[:2]; yield p, key(n), f"{r} {'soft' if v == 'v1' else 'loud' if v == 'v3' or 'violin' in r or 'vib' in r else 'mid'}", 0
    for p in sorted((ROOT/"refs/vsco").glob("LLVln_ArcoVib*")): _, _, n, v = p.stem.split("_"); yield p, key(n), "violin long "+{"f": "loud", "p": "soft"}[v], 0
    for i, pre in dict(violin="Violin.arco", cello="Cello.arco", trumpet="Trumpet.vib", clarinet="BbClarinet", flute="Flute.vib", horn="Horn", oboe="Oboe").items():
        for p in sorted((ROOT/"refs/iowa/orch").glob(pre+".ff.*stereo.aif")): yield p, key(p.name.split(".")[-3]), i+" long iowa ff", 0
    for i, pre, n in (("violin", "Violin.arco.%s.sulA.C5", 72), ("cello", "Cello.arco.%s.sulD.D3", 50), ("trumpet", "Trumpet.vib.%s.C4", 60), ("clarinet", "BbClar.%s.C4", 60), ("flute", "Flute.vib.%s.C5", 72), ("horn", "Horn.%s.C4", 60)):
        for v in ("pp", "mf"):
            for p in sorted((ROOT/"refs/iowa/orch").glob(pre % v+"*")): yield p, n, f"{i} long iowa {v}", 1
    for p in sorted((ROOT/"out/breath").glob("*.wav")): i, what, k, v = p.stem.split("_"); yield p, int(k), f"{i} {what} ours {v}", 0
if __name__ == "__main__":
    want = [a for a in sys.argv[1:] if a[0] != "-"]; J = [j for j in jobs() if not want or any(w in j[2] for w in want)]
    with ProcessPoolExecutor(4) as ex: R = list(ex.map(analyse, J, chunksize=2))
    print(f"{'':34s} n "+" ".join(c.rjust(6) for c in COL)); G = {}
    for name, g, r in R: G.setdefault(g, []).append((name, r))
    for g in sorted(G):
        print(f"{g:34s}{len(G[g]):2d} "+" ".join(f"{np.nanmedian([r[c] for _, r in G[g]]):6.1f}" for c in COL))
        if "-v" in sys.argv:
            for n, r in G[g]: print(f"  {r['k']:3d} {n[:28]:29s} "+" ".join(f"{r[c]:6.1f}" for c in COL))
