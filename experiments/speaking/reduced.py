"""TTS=<scratch folder> python3 -I experiments/speaking/reduced.py <name of ours> ...   how far vowels go: every vowel's spectrum in its middle (250 Hz to 4 kHz, dB, slope and level taken off, the person's own mean over all their vowels taken off), and how far its mean lies from the mean of all vowels, for strong syllables, weak ones in content words, and small words; short (under 70 ms) and longer. Made-up people first, then ours. And what gets darker or brighter with loudness and with height: dB of 2 to 5 kHz against 200 to 900 Hz for every dB louder and every half step higher, same vowel; and at the end of a phrase."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from read_aloud import *
def clips(f, which, kind):
    D = np.load(f, allow_pickle=True); W, N, M, X, hz = D["what"], D["num"], D["more"], D["S"], D["hz"]; b = np.flatnonzero(np.r_[True, W[1:, 0] != W[:-1, 0], True]); keep = (hz > 250) & (hz < 4000); out = []
    for a, z in zip(b, b[1:]):
        pl = PLANS[which, int(W[a, 0].split("-t")[1].split("-")[0])]
        if [x.replace("NG", "N") for x in W[a:z, 1]] != [x["p"].replace("NG", "N") for x in pl]: continue
        v = np.array([i for i, x in enumerate(pl) if x["vow"]]); Y = X[a:z][v, 2].astype(float); F = Y[:, keep]; F = F-F.mean(1, keepdims=True); F = F-F.mean(0); up, lo = (hz > 2000) & (hz < 5000), (hz > 200) & (hz < 900); P = lambda Q, m: 10*np.log10((10**(Q[:, m]/10)).mean(1)); tilt = P(Y, up)-P(Y, lo); m = M[a:z][v]; y = 12*np.log2(np.maximum(m[:, 2], 40)); g = m[:, 7]
        out += [(pl[i]["p"], 0 if pl[i]["heavy"] and not pl[i]["small"] else 2 if pl[i]["small"] else 1, N[a+i, 0], F[k], tilt[k]-np.median(tilt), g[k]-np.median(g), y[k]-np.median(y), pl[i]["k"] == pl[i]["n"]-1) for k, i in enumerate(v)]
    return out
def tell(L, nm):
    allm = np.mean([x[3] for x in L], 0); by = collections.defaultdict(list); [by[x[0], x[1], x[2] < .07].append(x[3]) for x in L]; V = sorted({x[0] for x in L}); d = lambda k, s: [np.sqrt(((np.mean(by[p, k, s], 0)-allm)**2).mean()) for p in V if all(len(by[p, a, b]) > 25 for a, b in ((k, s), (0, False)))]; base = lambda k, s: [np.sqrt(((np.mean(by[p, 0, False], 0)-allm)**2).mean()) for p in V if all(len(by[p, a, b]) > 25 for a, b in ((k, s), (0, False)))]
    print(f"{nm:8} vowels from the middle of all, long and strong {np.mean(base(0, False)):.2f} dB; as a share of that: strong short {np.sum(d(0, True))/np.sum(base(0, True)):.2f}, weak long {np.sum(d(1, False))/np.sum(base(1, False)):.2f}, weak short {np.sum(d(1, True))/np.sum(base(1, True)):.2f}, small long {np.sum(d(2, False))/np.sum(base(2, False)):.2f}, small short {np.sum(d(2, True))/np.sum(base(2, True)):.2f}")
    T_ = collections.defaultdict(list); [T_[x[0]].append(x[4]) for x in L]; T_ = {p: np.mean(v) for p, v in T_.items()}; A = np.array([[1, np.clip(x[5], -12, 8), np.clip(x[6], -10, 10), x[7]] for x in L], float); t = np.array([x[4]-T_[x[0]] for x in L]); w = np.linalg.lstsq(A, t, rcond=None)[0]; print(f"         treble against bass, dB: {w[1]:+.2f} for every dB louder, {w[2]:+.2f} for every half step higher, {w[3]:+.1f} on the last syllable; spread left {(t-A@w).std():.1f}")
c3, tts = S+"/../c3", S+"/../tts"
for k in ("warm", "man"):
    tell(clips(f"{c3}/{k}.npz", "l", k)+clips(f"{tts}/{k}.npz", "q", k), k)
    for n in sys.argv[1:]: L = [x for w, a in (("lines", "l"), ("q", "q")) if os.path.exists(f"{S}/{n}-{k}-{w}.npz") for x in clips(f"{S}/{n}-{k}-{w}.npz", a, k)]; tell(L, n+" "+k)
