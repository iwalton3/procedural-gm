"""python3 -I tools/typical/gives_away.py [read]: the differences one sees in the pictures of looking-at-voices.md as numbers, for women singing pop, the radio's bright women and the found voice. read: measures everybody again (work/looking/numbers.json). Prints middle [quartiles] over singers, one vote each, and AUC: how often one of ours has more of it than one of the people (.5: cannot be told apart)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blind import *; import zlib, warnings; warnings.filterwarnings("ignore")
BANDS = {"low": (80, 1000), "mid": (1000, 2500), "high": (2500, 5000), "top": (5000, 7800)}; ms = lambda s: int(round(s*FR)); mean = lambda a: 10*np.log10(np.mean(10**(np.asarray(a)/10))+1e-20)
THIRDS = [500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300]
KEEP = {}
def band(x, k):
    if (id(x), k) not in KEEP: KEEP[id(x), k] = level(x, THIRDS[k]*2**(-1/6), THIRDS[k]*2**(1/6))
    return KEEP[id(x), k]
def smooth(y, s): k = max(1, ms(s))|1; return np.convolve(np.pad(y, k//2, "edge"), np.ones(k)/k, "valid")
def numbers(T, keep=None):
    """{what: [values]}. keep: a dict that gets the notes and their partials; then what is slow and not needed by away.py is left out"""
    R = {}; add = lambda k, v: R.setdefault(k, []).append(float(v)) if np.isfinite(v) else None; n = len(T["f"]); x = T["x"].astype(float); B = {k: level(x, *b)[:n] for k, b in BANDS.items()}; E = T["E"]; c = T["c"]; v = T["v"]
    floor = {k: np.percentile(b[b > -110], 3) if (b > -110).any() else -120 for k, b in B.items()}; allv = level(x, 80, 7800)[:n]; ref = np.percentile(allv[v], 75); V = np.zeros(n, bool); notes = []
    for a, b, m, va, vb in T["N"]:                       # the vowel in the note, as in same.py
        if b-a < .15*FR: continue
        e, h = E[a:b], np.maximum(B["mid"], B["high"])[a:b]; z = max(runs((e > np.percentile(e, 85)-6) & (h > np.percentile(h, 75)-8)), key=lambda r: r[1]-r[0], default=(0, 0)); a1, b1 = a+z[0]+3, a+z[1]-3
        if b1-a1 > .1*FR: V[a1:b1] = True; notes.append((a1, b1, m))
    if len(notes) < 3: return R
    # the tone of the vowels
    for a, b, m in notes:
        l = mean(allv[a:b])
        for k in BANDS: add(f"{k} of all", mean(B[k][a:b])-l)
        add("2.5-5 over 1-2.5 kHz", mean(B["high"][a:b])-mean(B["mid"][a:b])); add("5-8 over 1-2.5 kHz", mean(B["top"][a:b])-mean(B["mid"][a:b]))
    # partials and what lies between them, 60 ms at a time
    tone = []
    for a, b, m in notes:
        if b-a < ms(.2): continue
        t, S = stft(x, a/FR+.03, b/FR-.03, .035, .01, 4096, 0); f = np.interp(t*FR, np.arange(n), T["f"]); hz = SR/4096
        if (f < 80).any() or len(t) < 8: continue
        P = np.full((40, len(t)), np.nan); N = P.copy()
        for i in range(len(t)):
            for h in range(1, 41):
                if (h+.7)*f[i] > 7800: break
                q = h*f[i]/hz; P[h-1, i] = S[int(q-3):int(q+4), i].max(); w = int((h+.38)*f[i]/hz), int((h+.62)*f[i]/hz)+1; N[h-1, i] = mean(S[w[0]:w[1], i])+3
        fm = np.median(f); H = np.arange(1, 41)*fm
        for nm, lo, hi in (("1-2", 1000, 2000), ("2-3.5", 2000, 3500), ("3.5-5", 3500, 5000), ("5-7.5", 5000, 7500)):
            k = (H >= lo) & (H < hi) & np.isfinite(P).all(1); 
            if k.any(): add(f"voice over noise {nm} kHz", mean(P[k])-mean(N[k])); add(f"noise {nm} kHz against the 1st to 4th partial", mean(N[k])-mean(P[:4]))
        k1, k2 = [(H >= lo) & (H < hi) & np.isfinite(P).all(1) for lo, hi in ((1000, 2000), (5000, 7500))]
        if k1.any() and k2.any(): add("noise: 5-7.5 kHz over 1-2 kHz, dB", mean(N[k2])-mean(N[k1]))
        A_ = np.array([mean(p) for p in P[:12]]); k = np.arange(1, 12)*fm < 4500
        if np.isfinite(A_[:4]).all(): add("one partial against its two neighbours, dB", np.mean(np.abs(A_[1:-1]-(A_[2:]+A_[:-2])/2)[k[:10] & np.isfinite(A_[2:])])); add("strongest partial is the 1st, share", float(np.argmax(A_[:6]) == 0)); tone.append((m/100, mean(allv[a:b]), A_[0]-A_[1], A_[0]-A_[2], A_[0]-mean(A_[6:11][np.isfinite(A_[6:11])]), int(np.argmax(A_[:6]))+1, a, b))
        if len(t) >= 26:                                  # does the colour change within a note? 150 ms apart, 100 ms at a time
            k = (H < 5000) & np.isfinite(P).all(1); Q = np.stack([np.convolve(10**(p/10), np.ones(10)/10, "valid") for p in P[k]]); Q = 10*np.log10(Q); Q = Q[Q.max(1) > Q.max()-40]; Q = Q-Q.mean(0); D = Q[:, 15:]-Q[:, :-15]; add("colour moves within .15 s, dB", np.median(np.sqrt((D**2).mean(0))))
            u = Q[:, -1]-Q[:, 0]; add("colour, start against end of a note, dB", np.sqrt((u**2).mean()))
        if len(t) >= 40:                                  # partials 8 to 20 trembling: how much, and in step?
            k = (H > 2200) & (H < 5000) & np.isfinite(P).all(1); Q = P[k]
            if len(Q) >= 5:
                Q = np.stack([smooth10(q, 3)-smooth10(q, 17) for q in Q])[:, 8:-8]; add("treble trembles, one partial, dB", np.median(Q.std(1))); add("treble trembles, all together, dB", (Q.mean(0)).std()); C = np.corrcoef(Q); add("neighbours in step", np.nanmean(np.diag(C, 1))); add("partials three apart in step", np.nanmean(np.diag(C, 3)))
    if len(tone) >= 6:
        Z = np.array(tone); z = Z[:, 1]-np.polyval(np.polyfit(Z[:, 0], Z[:, 1], 1), Z[:, 0]); hi, lo = Z[:, 0] >= np.percentile(Z[:, 0], 67), Z[:, 0] <= np.percentile(Z[:, 0], 33); ld, sf = Z[:, 1] >= np.percentile(Z[:, 1], 67), Z[:, 1] <= np.percentile(Z[:, 1], 33)
        key = Z[:, 0]+69
        for l_, h_, nm in ((55.5, 59.5, "G#3-B3"), (59.5, 63.5, "C4-D#4"), (63.5, 67.5, "E4-G4"), (67.5, 71.5, "G#4-B4"), (71.5, 76.5, "C5-E5")):
            k = (key >= l_) & (key < h_)
            if k.sum() >= 3: [add(f"{w} on {nm} (whole singer), dB", np.median(Z[k, q])) for w, q in (("1st over 2nd partial", 2), ("1st over 3rd partial", 3), ("1st over 7th to 11th", 4))]
        for nm, q in (("1st over 2nd partial", 2), ("1st over 3rd partial", 3), ("1st over 7th to 11th", 4)): add(f"{nm}, spread over the notes (whole singer), dB", np.subtract(*np.percentile(Z[:, q], [90, 10]))); add(f"{nm}: high third against low third (whole singer), dB", np.median(Z[hi, q])-np.median(Z[lo, q])); add(f"{nm}: low third (whole singer), dB", np.median(Z[lo, q])); add(f"{nm}: high third (whole singer), dB", np.median(Z[hi, q])); add(f"{nm}: loud third against soft third (whole singer), dB", np.median(Z[ld, q])-np.median(Z[sf, q])); add(f"{nm}: loud third (whole singer), dB", np.median(Z[ld, q])); add(f"{nm}: soft third (whole singer), dB", np.median(Z[sf, q]))
    if keep is not None: keep.update(tone=tone, loud=[(m/100, mean(allv[a:b]), *[mean(B[k][a:b]) for k in BANDS], a, b) for a, b, m in notes], inside=[np.stack([smooth(y[a:b], .15)[ms(.05):-ms(.05):ms(.05)] for y in (allv, *B.values())], 1) for a, b, m in notes if b-a > ms(.4)])
    # which regions stand still while the vowels change: third octaves against everything, over the notes
    D = np.array([[mean(band(x, k)[a:b])-mean(allv[a:b]) for k in range(len(THIRDS))] for a, b, m in notes]) if keep is None else []
    if len(D) >= 8:
        for k, f_ in enumerate(THIRDS): add(f"third octave {f_}: level (whole singer), dB", np.median(D[:, k])); add(f"third octave {f_}: spread over the notes (whole singer), dB", np.subtract(*np.percentile(D[:, k], [84, 16]))/2)
    # the noise inside one cycle of the folds: does it come and go with them?
    y = {} if keep is not None else {k: np.abs(__import__("scipy.signal", fromlist=["hilbert"]).hilbert(sosfiltfilt(butter(4, b, "band", fs=SR, output="sos"), x)))**2 for k, b in (("2.5-5", (2500, 5000)), ("5-8", (5000, 7800)))}
    for a, b, m in notes[:40] if y else []:
        ph = 2*np.pi*np.cumsum(np.interp(np.arange(a*HOP, b*HOP)/HOP, np.arange(n), T["f"]))/SR
        for k in y:
            e = y[k][a*HOP:b*HOP]; w = int(SR*8/np.median(T["f"][a:b])); g = [2*np.abs((e[i:i+w]*np.exp(-1j*ph[i:i+w])).sum())/e[i:i+w].sum() for i in range(0, len(e)-w, w)]; add(f"{k} kHz pulses with the folds, 0 to 1", np.median(g) if g else np.nan)
    # a closed mouth: M N, and W
    for t, k in between(T, ["M", "N", "W", "L"]):
        g = "MN" if k in "MN" else k; i = ms(t); w = slice(max(0, i-ms(.06)), i+ms(.06))
        near = np.r_[max(0, i-ms(.2)):max(0, i-ms(.09)), i+ms(.09):min(n, i+ms(.2))]
        if i+ms(.2) >= n or i < ms(.2) or not v[w].mean() > .7: continue
        for b in BANDS:
            top = np.percentile(B[b][near], 70)
            if top-floor[b] > 12: add(f"{b} in {g} against the vowels, dB", np.percentile(smooth(B[b][w], .015), 15)-top)
    # the whole of the voiced time
    G = [(a, b) for a, b in runs(v) if b-a > ms(.12)]; sl = []; d = {b: [] for b in BANDS}
    for a, b in G:
        z = smooth(c[a:b], .04); sl += list(np.abs(z[ms(.05):]-z[:-ms(.05)])/.05/100)
        for k in BANDS: y = smooth(B[k][a:b], .02); d[k] += list(y[4+ms(.02):-4]-y[4:-4-ms(.02)])
    sl = np.array(sl); add("pitch stands (under 2 semitones/s), share", (sl < 2).mean()); add("pitch: middle speed, semitones/s", np.median(sl))
    for a, b in (("low", "high"), ("mid", "high"), ("high", "top"), ("low", "top")): add(f"{a} and {b} change together", np.corrcoef(d[a], d[b])[0, 1])
    for a, b in T["J"]:
        q = allv[a:b][v[a:b]]
        if len(q) > ms(.5): p = np.percentile(q, 95); add("within 3 dB of the loudest, share of a phrase", (q > p-3).mean()); add("loudness in a phrase, spread, dB", np.subtract(*np.percentile(q, [90, 10])))
    # inside a phrase: how long the voice takes to go before a consonant without voice and to come after it; the pitch right after it
    L = level(x, 80, 1000, 220)[:n]
    for a, b in T["J"]:
        r = [q for q in runs(v) if a <= q[0] < b and q[1]-q[0] > ms(.14)]
        for (a0, a1), (b0, b1) in zip(r[:-1], r[1:]):
            if not ms(.04) <= b0-a1 < ms(.3): continue
            base = np.median(L[max(a0, a1-ms(.2)):a1-ms(.08)]) if a1-a0 > ms(.16) else np.nan; w = L[a1-ms(.12):a1+ms(.08)]; q3, q15 = np.flatnonzero(w > base-3), np.flatnonzero(w > base-15)
            if len(q3) and len(q15) and base-L[a1:b0].min() > 18: add("voice goes before a consonant, -3 to -15 dB, ms", (q15[-1]-q3[-1])/FR*1000)
            base = np.median(L[b0+ms(.06):b0+ms(.14)]); w = L[b0-ms(.06):b0+ms(.1)]; q3, q15 = np.flatnonzero(w > base-3), np.flatnonzero(w > base-15)
            if len(q3) and len(q15) and base-L[a1:b0].min() > 18: add("voice comes after a consonant, -15 to -3 dB, ms", (q3[0]-q15[0])/FR*1000)
            z = c[b0:b1]; add("pitch right after a consonant, away from 100 to 140 ms later, cents", np.nanmedian(np.abs(z[:ms(.03)]-np.nanmedian(z[ms(.1):ms(.14)]))))
    # does the colour change all the time, or in a few moments? the share of all change that the busiest fifth of the time has
    D = np.zeros((12, n)) if keep is not None else np.stack([10*np.log10(np.convolve(10**(band(x, k)[:n]/10), np.ones(ms(.04))/ms(.04), "same")+1e-20) for k in range(12)]); D = D-10*np.log10(np.sum(10**(D/10), axis=0)); W_ = np.clip(np.mean([D[:, V]], axis=(0, 2))+40, 0, None); W_ = W_/W_.sum(); u = []
    for a, b in G: q = D[:, a:b]; u += list(np.sqrt((W_[:, None]*(q[:, ms(.04):]-q[:, :-ms(.04)])**2).sum(0)))
    u = np.sort(np.array(u)); 
    if len(u) > 200: add("colour: share of all change in the busiest fifth of the time", u[-len(u)//5:].sum()/u.sum()); add("colour: change in the stillest half, dB per 40 ms (speed)", np.median(u[:len(u)//2]))
    # loudness inside notes: ragged (6-20 Hz) or one bow
    for a, b, m in notes:
        if b-a > ms(.35): y = allv[a:b]; add("loudness trembles at 6-20 Hz, dB", (smooth(y, .025)-smooth(y, .15))[ms(.08):-ms(.08)].std()); s = smooth(y, .1); add("loudness, range within a note, dB", np.ptp(s[ms(.05):-ms(.05)]))
    # the last voice of a phrase
    for a, b in T["J"]:
        r = [q for q in runs(v) if a-ms(.05) <= q[0] < b and q[1]-q[0] > ms(.3)]
        if not r: continue
        va, vb = r[-1]
        if vb+ms(.15) >= n or v[vb+2:vb+ms(.15)].any() or b-vb > ms(.12): continue
        f0 = np.median(T["f"][vb-ms(.25):vb-ms(.05)]); lo = level(x[(va)*HOP:(vb+ms(.2))*HOP], 80, 1.5*f0); at = {}
        for k, y in (("one", lo), ("mid", B["mid"][va:vb+ms(.2)]), ("high", B["high"][va:vb+ms(.2)])):
            L = vb-va; y = smooth(y, .02); base = np.median(y[max(0, L-ms(.35)):L-ms(.2)]); q = np.flatnonzero(y[:L+ms(.15)] > base-10); at[k] = q[-1]/FR if len(q) and base-(floor[k] if k in floor else -99) > 14 else np.nan
        add("end: 2.5-5 kHz is gone before the 1st partial, ms", (at["one"]-at["high"])*1000); add("end: 1-2.5 kHz is gone before the 1st partial, ms", (at["one"]-at["mid"])*1000)
        y = smooth(allv, .03); add("end: loudness lost from .3 to .06 s before the voice stops, dB", y[vb-ms(.3)]-y[vb-ms(.06)]); z = c[vb-ms(.2):vb]; add("end: pitch in the last 50 ms moves, cents", np.nanmax(np.abs(z[-ms(.05):]-np.nanmedian(z[:ms(.1)]))))
        # the first
        va, vb = r[0]; w = slice(max(0, va-ms(.05)), max(1, va-ms(.02)))
        if va > ms(.1) and mean(B["high"][w]) < np.median(B["high"][va+ms(.1):va+ms(.25)])-18:
            lo = level(x[max(0, va-ms(.1))*HOP:(va+ms(.3))*HOP], 80, 1.5*np.median(T["f"][va+ms(.05):va+ms(.25)])); hi = B["high"][va-ms(.1):va+ms(.3)]; tt = [np.flatnonzero(smooth(y, .015) > np.median(y[ms(.2):ms(.35)])-6)[0]/FR for y in (lo, hi[:len(lo)])]; add("start: 2.5-5 kHz comes after the 1st partial, ms", (tt[1]-tt[0])*1000)
    # loud against soft notes of one singer
    if len(notes) >= 12:
        L = np.array([mean(allv[a:b]) for a, b, _ in notes]); o = np.argsort(L); k = len(o)//3; soft, loud = o[:k], o[-k:]; key = np.array([m for *_, m in notes]); add("loud third over soft third, dB", np.median(L[loud])-np.median(L[soft])); add("loud notes are higher, semitones", (np.median(key[loud])-np.median(key[soft]))/100)
        for b in ("mid", "high", "top"): q = np.array([mean(B[b][i:j])-mean(B["low"][i:j]) for i, j, _ in notes]); add(f"{b} over low: loud against soft, dB", np.median(q[loud])-np.median(q[soft])); add(f"{b} over low: loud notes, dB", np.median(q[loud])); add(f"{b} over low: soft notes, dB", np.median(q[soft]))
    return R
def smooth10(y, k): return np.convolve(np.pad(y, k//2, "edge"), np.ones(k)/k, "valid")
def recorded(T, seed):
    """ours with a person's noise between the partials, in a small room, before a microphone, with the noise of some real recording's pauses: a difference that is still there is not about noise or recordings"""
    r = np.random.default_rng(seed); R = [w for w in women() if w[0] == "real" and "covox" not in w[1]]; P, ref = pause(take(R[r.integers(len(R))])); x = T["x"].astype(float); x = room(breathed(x, r), r, r.uniform(.15, .35), r.uniform(.05, .2)); x = x+hiss(P, len(x), r)*10**((T["ref"]-ref)/20); return {**T, "x": x, "E": level(x, 80, 15000)[:len(T["f"])]}
def job(w):
    KEEP.clear()
    try: return numbers(recorded(take((w[0][:5], *w[1:])), zlib.crc32(w[1].encode())) if w[0].endswith("recorded") else take(w))
    except Exception as e: return {"error": [repr(e)]}
OUT = LOOK/"numbers.json"
def auc(a, b): a, b = np.array(a), np.array(b); return float(((b[:, None] > a).mean()+(b[:, None] >= a).mean())/2)
if __name__ == "__main__":
    W = women(); W += [(g+" recorded", k, p) for g, k, p in W if g != "real"]
    if "read" in sys.argv or not OUT.exists():
        with cf.ProcessPoolExecutor(8) as ex: R = list(ex.map(job, W, chunksize=2))
        OUT.write_text(json.dumps([[w[0], w[1], r] for w, r in zip(W, R)])); bad = [str(r["error"])[:150] for r in R if "error" in r]; print(len(bad), "could not be measured", bad[:3])
    G = {}; keys = []; GROUPS = ("real", "covox", "radio", "found", "radio recorded", "found recorded")
    for g, k, r in json.loads(OUT.read_text()):
        g = "covox" if "covox" in k else g
        for q, a in r.items():
            if q != "error": keys.append(q) if q not in keys else None; G.setdefault((q, g), {}).setdefault(k, []).extend(a)
    print(f"{'':74}{'people (pop)':>27}{'CoVox pop':>27}{'radio':>27}{'found':>27}{'radio, recorded':>27}{'found, recorded':>27}   AUC of these four against pop | CoVox")
    for q in keys:
        if len(sys.argv) > 1 and sys.argv[-1] != "read" and not re.search(sys.argv[-1], q): continue
        M = {g: [np.mean(a) if "share" in q else np.median(a) for a in G.get((q, g), {}).values() if len(a) >= (1 if g == "covox" or re.search("whole singer|share|together|speed|third|notes|against soft", q) else 3)] for g in GROUPS}; s = lambda a: f"{np.median(a):7.2f} [{np.percentile(a, 25):6.2f},{np.percentile(a, 75):6.2f}] {len(a):2}" if len(a) >= 5 else f"({len(a)})"
        print(f"{q[:74]:74}"+"".join(f"{s(M[g]):>27}" for g in M)+"   "+" | ".join(" ".join(f"{auc(M[p], M[g]):.2f}" if min(len(M[p]), len(M[g])) >= 5 else " -- " for g in GROUPS[2:]) for p in GROUPS[:2]))
