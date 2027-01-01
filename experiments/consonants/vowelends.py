"""python3 -I experiments/consonants/vowelends.py <folder>[,<folder>] <out.json>   the vowel before a last consonant, for the pairs of PAIRS (niece knees, wrote rode ..): one record for every time such a word is said. vowel: ms from its beginning to where the voice (80 to 900 Hz) is 10 dB under the vowel for good; shut: ms from there to the end of the consonant (S Z F V: its hiss is 10 dB down; stops: to the burst); fall: ms in which the voice goes from 3 to 15 dB down; ends: dB of the voice 60, 40, 20 and 0 ms before the consonant, against the loudest of the vowel; on: voice in the consonant, 20, 40 and 60 ms after it began; f1: semitones of the first resonance 60, 40, 25 and 10 ms before the voice goes, against the middle of the vowel; f0: semitones of the pitch there, 40 ms before; per: how periodic, 20 ms before; next: the sound that follows, 'end' for a pause"""
import sys, os, glob, json, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR; from courses import LOW, sosfiltfilt; from scipy.signal import butter
PAIRS = "niece/knees price/prize loose/lose wrote/rode seat/seed height/hide rope/robe cap/cab back/bag pick/pig safe/save leaf/leave".split(); TWIN = {w: (p, k) for p in PAIRS for k, w in enumerate(p.split("/"))}; TOP = butter(3, (3000, 11000), "bandpass", fs=SR, output="sos")
def look(f):
    try: c = Clip(f)
    except Exception as e: return []
    CL, CT = np.cumsum(np.r_[0, sosfiltfilt(LOW, c.x)**2]), np.cumsum(np.r_[0, sosfiltfilt(TOP, c.x)**2]); R = []; nth = {}
    for w, word in enumerate(c.words):
        if word not in TWIN: continue
        I = [i for i, q in enumerate(c.T) if q[0] == w]; V = [i for i in I if c.T[i][1] in VOW]; nth[word] = nth.get(word, 0)+1
        if not V or V[-1] == I[-1]: continue
        a, b, (_, name, ca, cb, *_) = c.T[V[0]][2], c.T[V[-1]][3], c.T[I[-1]]; nx = c.T[I[-1]+1] if I[-1]+1 < len(c.T) else [0, "SIL", cb, cb+.3]; t = np.arange(a, cb+.12, .002); v = c.lev(CL, t, .012); h = c.lev(CT, t, .010); inside = t < ca+.01; top = v[inside].max(); k = int(np.argmax(np.where(inside, v, -99)))
        last = max([j for j in range(k, len(t)) if v[j] > top-3 and t[j] < ca+.03] or [k]); off = next((j for j in range(last, len(t)) if v[j] < top-10), None); low = next((j for j in range(last, len(t)) if v[j] < top-15), None)
        if off is None or t[off] > cb+.02: off = int(np.argmin(abs(t-ca))); voiced = True
        else: voiced = False
        e = t[off]; hissy = name in ("S", "Z", "F", "V")
        if hissy: m = (t > ca-.02) & (t < cb+.02); hh = h[m].max(); up = [t[j] for j in np.where(m)[0] if h[j] > hh-10]; start, stop = up[0], up[-1]
        else: m = (t > ca) & (t < cb+.04); d = np.r_[0, np.diff(h, n=1)]; g = np.convolve(d, np.ones(4), "same"); j = np.where(m)[0]; start, stop = ca, float(t[j[int(np.argmax(g[j]))]]) if len(j) else cb
        at = lambda T: float(c.lev(CL, [T], .012)[0]-top); fm = lambda T: (lambda z: z[0] if z else np.nan)(c.formants(T)); mid = np.nanmedian([fm(a+u*(e-a)) for u in (.4, .5, .6)]); vo = [c.voice(T) for T in (a+.5*(e-a), e-.04, e-.02)]
        R.append(dict(f=os.path.basename(f)[:-4], who=os.path.basename(f)[:-4].split("-")[1], word=word, pair=TWIN[word][0], voiced=TWIN[word][1], nth=nth[word], next="end" if nx[1] == "SIL" else "vowel" if nx[1] in VOW else "consonant", vowel=1000*(e-a), laid=1000*(b-a), shut=1000*(stop-e), hiss=1000*(stop-start) if hissy else None, never=voiced, fall=1000*(t[low]-t[last]) if low else None, ends=[at(start-d/1000) for d in (60, 40, 20, 0)], on=[at(start+d/1000) for d in (20, 40, 60)], f1=[float(12*np.log2(fm(e-d/1000)/mid)) for d in (60, 40, 25, 10)], f0=float(12*np.log2(vo[1][1]/vo[0][1])) if min(vo[0][1], vo[1][1]) > 0 else None, per=vo[2][0], burst=float(h[int(np.argmin(abs(t-stop))):][:10].max()-top) if not hissy else None))
    return R
if __name__ == "__main__":
    L = [f for d in sys.argv[1].split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".json")]
    with cf.ProcessPoolExecutor(5) as EX: R = [r for q in EX.map(look, L, chunksize=8) for r in q]
    json.dump(R, open(sys.argv[2], "w")); print(len(L), "clips,", len(R), "words")
