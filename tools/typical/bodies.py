"""What real singers do with their throats in songs, beside ours on the same words, notes and times. The throat is read by the body finder (experiments/singing/finder.py), the words are laid by same_words.py. Needs `node tools/typical/bodies-ours.mjs onebody 1/12` ... first (our singers) and `... onebody-warm 1/12 warm` ... (the women once more, by the warm singers whom the radio would take for tunes that go down to A3), and `... onebody-narrow 1/12 warm '{"wide":0.5}'` ... (the same with resonances half as wide: does the finder notice, and does it still read them right?).
python3 -I tools/typical/bodies.py cut      every piece of every singer of N20EMv2 as a wav, beside it <piece>.vowels.json [[from, to, "AE"], ...] and <piece>.sounds.json [[from, to, sound, syllable, 1 = its vowel]]; the same for ours, and ours once more as if somebody had recorded them (`room`)
python3 -I tools/typical/bodies.py read     partials of all pieces (12 processes, no graphics card)
python3 -I tools/typical/bodies.py find [people ours room]   the throat of every singer, all pieces together (graphics card, one after the other)
python3 -I tools/typical/bodies.py floor    noise, room and average spectrum of the recordings beside ours
Then bodies_laws.py. Everything here is about single singers and stays in refs/typical-singing/work/bodies/ (ignored by git), under numbers, not names."""
import sys, os, json, pathlib, subprocess, zlib, time, concurrent.futures as cf; ARGS = sys.argv[1:]; sys.argv = ["", "x"]; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = pathlib.Path(HERE).parents[1]; HOME = ROOT/"refs/typical-singing"; SAME = HOME/"work/same-words"; OUT = HOME/"work/bodies"; WAY = os.environ.get("WAY", "onebody"); SETS = ("people", "ours", "room", "warm", "warmroom", "narrow")
import numpy as np; SR = 16000
def wav(f, x):
    """leaves a file alone that is the same already, so that it is not read again"""
    from scipy.io import wavfile; x = np.asarray(x, np.float32)
    if not f.exists() or not np.array_equal(wavfile.read(f)[1], x): wavfile.write(f, SR, x)
def raw(f, sr=SR): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
def who(p): return f"{'w' if p['sex'] == 'women' else 'm'}{p['who']:02d}"
def pieces(): return json.loads((SAME/"pieces.json").read_text())
def keep(f, x, S):
    """a clip and what is sung in it"""
    f.parent.mkdir(parents=True, exist_ok=True); wav(f, x); S = [[round(float(a), 4), round(float(b), 4), *r] for a, b, *r in S]; f.with_suffix("").with_suffix(".sounds.json").write_text(json.dumps(S)); f.with_suffix("").with_suffix(".vowels.json").write_text(json.dumps([s[:3] for s in S if s[4]]))
def cut_one(a):
    rec, P = a; sys.path.insert(0, HERE); import hear; x = raw(HOME/"n20em"/f"{rec}.flac")
    for i, p in enumerate(P):
        n = f"{zlib.crc32(rec.encode())%10000:04d}-{i:02d}.wav"; S = [(t0-p["a"], t1-p["a"], ph, k, int(j == s["v"])) for k, s in enumerate(p["syl"]) for j, (ph, (t0, t1)) in enumerate(zip(s["ph"], s["t"]))]; keep(OUT/"people"/who(p)/n, x[int(p["a"]*SR):int(p["b"]*SR)], S)
        for way, dry, wet in ((WAY, "ours", "room"), (WAY+"-warm", "warm", "warmroom"), (WAY+"-narrow", None, "narrow"))[:3 if p["sex"] == "women" else 1]:
            f = SAME/way/f"{p['id']}.flac"; y = raw(f); S = [(t0, t1, p["syl"][k]["ph"][p["syl"][k]["v"]] if kind == "V" else ph, k, int(kind == "V")) for k, ph, t0, t1, kind in json.loads(f.with_suffix(".json").read_text())]; dry and keep(OUT/dry/who(p)/n, y, S); T = (SAME/way/f"{p['id']}.tracks.json").read_text()
            z = hear.room(raw(f, hear.SR)*.5/.3, zlib.crc32(who(p).encode())); r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(hear.SR), "-ac", "1", "-i", "-", "-ar", str(SR), "-f", "f32le", "-"], input=z.astype(np.float32).tobytes(), capture_output=True, check=True).stdout; keep(OUT/wet/who(p)/n, np.frombuffer(r, np.float32), S)      # one room and one microphone for each singer
            [(OUT/q/who(p)/n).with_suffix("").with_suffix(".tracks.json").write_text(T) for q in (dry, wet) if q]
def cut():
    J = {}; [J.setdefault(p["rec"], []).append(p) for p in pieces()]
    with cf.ProcessPoolExecutor(12) as ex: list(ex.map(cut_one, J.items()))
    print(len(J), "recordings", {q: len(list((OUT/q).glob("*/*.wav"))) for q in SETS})
def clips(q): return {d.name: sorted(d.glob("*.wav")) for d in sorted((OUT/q).iterdir()) if d.is_dir()}
def kind(w):
    """how low the finder's pitch follower has to look: by the notes that are sung"""
    if w[0] == "m": return "man"
    return KIND.setdefault(w, "warm" if min(np.percentile([n["key"] for n in p["notes"]], 3) for p in pieces() if who(p) == w) < 48.5 else "high")
KIND = {}
def finder(): sys.path.insert(0, str(ROOT/"experiments/singing")); import finder as F; return F
def read_one(a): os.environ["CUDA_VISIBLE_DEVICES"] = ""; return len(finder().clip(*a)["t"])
def read(sets):
    J = [(str(f), kind(w)) for q in sets for w, L in clips(q).items() for f in L]; print({w: k for w, k in KIND.items() if k == "warm"} and f"{sum(k == 'warm' for k in KIND.values())} women go under 130 Hz")
    with cf.ProcessPoolExecutor(12) as ex: n = list(ex.map(read_one, J, chunksize=2))
    print(len(n), "clips", sum(n), "moments of 10 ms")
def rest(F, D, G, man):
    """what the partials are beside mouth, colour and the usual folds of the singer: dB (moments x 48) and how much each counts. For fitting slope and 1st partial once more, over a whole vowel and without the finder's prior: see loose() in bodies_laws.py"""
    import torch
    with torch.no_grad():
        s = F.Finder(D, man); T = lambda x: torch.tensor(np.atleast_1d(np.asarray(x, np.float32)), device=F.dev); s.size, s.wid, s.col, s.fo = T(12*np.log2(G["size"])), T(np.log2(G["wide"])), T(G["colour"]), T(G["folds"]); s.r4, s.st = T(12*np.log2(G["r4"]/F.UP4[1][0]))-s.size, T(12*np.log2(G["step"]/F.UP4[1][1]))-s.size
        return (s.Y-s.parts(T(12*np.log2(G["R"]))-s.size, torch.zeros(s.n, 3, device=F.dev))).cpu().numpy(), s.w.cpu().numpy()
def find(sets):
    F = finder()
    for q in sets:
        for w, L in clips(q).items():
            C, clip = [], []; t0 = time.time()
            for i, f in enumerate(L):
                D = dict(np.load(str(f)[:-4]+".read.npz"))
                if len(D["t"]) < 20: continue
                C.append(D); clip.append(np.full(len(D["t"]), i))
            G = F.find(C, w[0] == "m"); E, W = rest(F, G, G, w[0] == "m"); np.savez(OUT/q/w/"rest.npz", E=E.astype(np.float32), W=W.astype(np.float32)); G.pop("N"); np.savez(OUT/q/w/"throat.npz", clip=np.concatenate(clip), names=[f.stem for f in L], **G); print(q, w, len(G["t"]), round(time.time()-t0), "s", flush=True)
BANDS = (50, 125, 250, 500, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 7600)
def sound_of(d):
    """one singer: dB of every band while it is loud and in the quietest .1 s of a clip, against the whole voice; dB by which 0.5 to 2 kHz can fall in 80 ms"""
    from scipy.io import wavfile; loud, still, falls = [], [], []; f = np.fft.rfftfreq(1024, 1/SR)
    for w in sorted(d.glob("*.wav")): x = wavfile.read(w)[1].astype(float); P = abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x, 1024)[::256]*np.hanning(1024)))**2; e = 10*np.log10(P.sum(1)+1e-12); b = np.stack([P[:, (f >= lo) & (f < hi)].sum(1) for lo, hi in zip(BANDS, BANDS[1:])], 1); loud.append(b[e > np.percentile(e, 90)-6]); still.append(b[np.argsort(np.convolve(e, np.ones(8)/8, "same"))[:6]]); g = 10*np.log10(b[:, 3:5].sum(1)+1e-12); falls.append(np.percentile((g[:-5]-g[5:])[g[:-5] > np.percentile(g, 85)], 97))
    a = np.concatenate(loud).mean(0); return np.r_[10*np.log10(a/a.sum()), 10*np.log10(np.median(np.concatenate(still), 0)/a.sum()+1e-12), np.median(falls)]
def floor(sets):
    """is the made-up room like the rooms of the recordings? And how loud every band is on the whole"""
    print("Hz", *BANDS)
    for c in "wm":
        for q in sets:
            D = [OUT/q/w for w in clips(q) if w[0] == c]
            if D:
                with cf.ProcessPoolExecutor(12) as ex: r = np.median(list(ex.map(sound_of, D)), 0); n = len(BANDS)-1; print(c, q, len(D), "loud", *r[:n].round().astype(int), "| pause", *r[n:2*n].round().astype(int), "| falls", r[-1].round(1))
if __name__ == "__main__": {"cut": cut, "read": lambda: read(ARGS[1:] or SETS), "floor": lambda: floor(ARGS[1:] or SETS)}[ARGS[0]]() if ARGS[0] != "find" else find(ARGS[1:] or SETS)
