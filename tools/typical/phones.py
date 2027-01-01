"""When every sound of known words is sung: the acoustic model of pocketsphinx (read from the disk, 16 kHz, 42 sounds in context) laid along a line, held near the letters that the recognizer of tools/hear.py sees. For same_words.py. The same for people and for ours, where the engine knows the truth.
python3 -I tools/typical/phones.py     tries it on nothing but the files of the model and says what is in them"""
import sys, os, pathlib, functools; import numpy as np, torch
AM = pathlib.Path(__file__).resolve().parents[2]/"refs/pocketsphinx-en-us";   # the folder of the model that comes with pocketsphinx, or a link to it
dev = "cuda" if torch.cuda.is_available() else "cpu"; FPS = 100
class Model:
    def __init__(s):
        b = (AM/"en-us/mdef").read_bytes(); n, = np.frombuffer(b, "<i4", 1, 8); at = 12+n; H = np.frombuffer(b, "<i4", 10, at); at += 40; s.nci, nph, s.nst, _, s.nsen, _, nseq, _, ntree, s.sil = map(int, H); names = []; start = at
        for _ in range(s.nci): e = b.index(b"\0", at); names.append(b[at:e].decode()); at = e+1
        at = start+((at-start+3)//4)*4; s.names = names; s.id = {k: i for i, k in enumerate(names)}
        s.tree = np.frombuffer(b, np.dtype([("ctx", "<i2"), ("n", "<i2"), ("pid", "<i4")]), ntree, at); at += 8*ntree; P = np.frombuffer(b, np.dtype([("ss", "<i4"), ("tm", "<i4"), ("a", "u1", 4)]), nph, at); at += 12*nph; s.ph = P; at += 4; s.seq = np.frombuffer(b, "<i2", nseq*s.nst, at).reshape(nseq, s.nst).astype(int)
        sen2 = np.zeros(s.nsen, int); ci = np.r_[np.arange(s.nci), P["a"][s.nci:, 1]]
        for p in range(nph): sen2[s.seq[P["ss"][p]]] = ci[p]
        def s3(f): b = (AM/"en-us"/f).read_bytes(); return b, b.index(b"endhdr\n")+7+4
        def gauss(f): b, at = s3(f); m, ft, d = np.frombuffer(b, "<i4", 3, at); L = np.frombuffer(b, "<i4", ft, at+12); return np.frombuffer(b, "<f4", int(m*d*L.sum()), at+12+4*ft+4).reshape(m, ft, d, L[0])
        s.mu = torch.tensor(gauss("means").copy()).to(dev); s.var = torch.tensor(np.maximum(gauss("variances"), 1e-4)).to(dev); s.det = -.5*torch.log(2*np.pi*s.var).sum(-1)
        b, at = s3("transition_matrices"); a, c, d = np.frombuffer(b, "<i4", 3, at); s.tm = np.log(np.maximum(np.frombuffer(b, "<f4", a*c*d, at+16).reshape(a, c, d), 1e-6))
        b = (AM/"en-us/sendump").read_bytes(); at = 0
        while True:
            n, = np.frombuffer(b, "<i4", 1, at); at += 4
            if n == 0: break
            at += n
        r, c = np.frombuffer(b, "<i4", 2, at); at += 8; s.w = torch.tensor(-np.frombuffer(b, "u1", 3*r*c, at).reshape(3, r, c)[:, :, :s.nsen].astype(np.float32)*1024*np.log(1.0001)).to(dev); s.cb = torch.tensor(sen2).to(dev)
        # the ear of the model: 25 triangles from 130 to 6800 Hz
        mel = lambda f: 2595*np.log10(1+f/700); inv = lambda m: 700*(10**(m/2595)-1); e = np.round(inv(np.linspace(mel(130), mel(6800), 27))/(16000/512))*(16000/512); f = np.arange(257)*16000/512; M = np.zeros((25, 257))
        for i in range(25): l, m, r_ = e[i:i+3]; M[i] = np.maximum(0, np.minimum((f-l)/(m-l), (r_-f)/(r_-m)))*2/(r_-l)
        s.mel = M; k = np.arange(13)[:, None]; s.dct = np.cos(np.pi*k*(np.arange(25)+.5)/25)*np.sqrt(np.where(k, 2, 1)/25)*(1+11*np.sin(np.pi*k/22))
    def cep(s, x):
        """x: 16 kHz, -1..1. 13 numbers every 10 ms, frame i is centred on i*10 ms"""
        y = np.pad(x*32767, (205, 410)); y = np.append(y[0], y[1:]-.97*y[:-1]); n = len(x)//160; F = np.lib.stride_tricks.sliding_window_view(y, 410)[::160][:n]*np.hamming(410); P = np.abs(np.fft.rfft(F, 512))**2; return np.log(np.maximum(P@s.mel.T, 1e-4))@s.dct.T
    def scores(s, x, on=None):
        """log likelihood of every senone in every frame. on: frames that count for the mean (where somebody sings)"""
        c = s.cep(x); on = np.ones(len(c), bool) if on is None or on.sum() < 20 else on; c = c-c[on].mean(0); p = np.pad(c, ((3, 3), (0, 0)), "edge"); d = p[5:-1]-p[1:-5]; dd = (p[6:]-p[2:-4])-(p[4:-2]-p[:-6]); Z = torch.tensor(np.stack([c, d, dd], 1), dtype=torch.float32).to(dev); out = []
        for z in Z.split(400):
            g = torch.stack([s.det[:, f]-(((z[:, f][:, None, None]-s.mu[:, f])**2)/(2*s.var[:, f])).sum(-1) for f in range(3)], 0)   # stream, frame, codebook, density
            o = 0
            for f in range(3): t, i = g[f].topk(8, -1); o = o+torch.logsumexp(torch.stack([t[..., k][:, s.cb]+s.w[f][i[..., k][:, s.cb], torch.arange(s.nsen, device=dev)] for k in range(8)], -1), -1)
            out.append(o.cpu())
        return torch.cat(out).numpy()
    @functools.lru_cache(None)
    def states(s, l, c, r, pos):
        """(senones, transition row) of the sound c between l and r. pos: b beginning of a word, i inside, e end, s alone"""
        w = {"i": 0, "b": 1, "e": 2, "s": 3}[pos]; order = [w]+[k for k in range(4) if k != w]
        for q in order:                                       # the tree: place in the word, sound, left, right
            at, n = 0, 4
            for want in (q, s.id[c], s.id[l], s.id[r]):
                hit = next((j for j in range(at, at+n) if s.tree["ctx"][j] == want), None)
                if hit is None: break
                n = int(s.tree["n"][hit]); at = int(s.tree["pid"][hit])
                if n == 0: return tuple(s.seq[s.ph["ss"][at]]), int(s.ph["tm"][at])
        p = s.id[c]; return tuple(s.seq[s.ph["ss"][p]]), int(s.ph["tm"][p])
def lay(M, S, words, lo=None, hi=None, least=3):
    """the best path of `words` (lists of sounds) through the scores S of one line. lo, hi: for every sound the frames it may lie between. Returns score, [(word, sound, from, to)] with frames, silence as word -1"""
    P = [(w, p, "s" if len(ph) == 1 else "b" if i == 0 else "e" if i == len(ph)-1 else "i") for w, ph in enumerate(words) for i, p in enumerate(ph)]; T = len(S); seq = [("SIL", None, None, None)]
    for k, (w, p, pos) in enumerate(P): seq += [(p, k, w, pos)]+([("SIL", None, None, None)] if k == len(P)-1 or P[k+1][0] != w else [])
    E, own, first, skip = [], [], [], []
    real = [q for q in seq if q[1] is not None]
    for j, (p, k, w, pos) in enumerate(seq):
        if k is None: sen, tm = M.states("SIL", "SIL", "SIL", "s") if 0 else (tuple(M.seq[M.ph["ss"][M.sil]]), int(M.ph["tm"][M.sil]))
        else: sen, tm = M.states(P[k-1][1] if k else "SIL", p, P[k+1][1] if k+1 < len(P) else "SIL", pos)
        for q in range(3): E.append(S[:, sen[q]].copy()); own.append(j); first.append(q == 0)
        if k is not None:
            for q in range(3):
                if lo is not None: E[-1-q][:max(0, int(lo[k]))] = -1e6; E[-1-q][int(hi[k]):] = -1e6
    E = np.stack(E, 1); n = E.shape[1]; own = np.array(own); V = np.full(n, -1e9); V[0] = E[0, 0]; V[3] = E[0, 3]; B = np.zeros((T, n), np.int32); sil = np.array([seq[j][1] is None for j in own]); f = np.array(first); idx = np.arange(n); two = np.where(f & (idx >= 6) & ~sil & np.r_[np.zeros(3, bool), sil[:-3]], idx-4, -1)       # over a silence that is not there
    stay, go = -.35, -1.2
    for t in range(1, T): a = V+stay; b = np.r_[-1e9, V[:-1]]+go; c = np.where(two >= 0, V[np.maximum(two, 0)]+go, -1e9); q = np.stack([a, b, c]); w = q.argmax(0); B[t] = np.where(w == 0, idx, np.where(w == 1, idx-1, two)); V = q.max(0)+E[t]
    e = n-1 if V[n-1] > V[n-4] else n-4; score = V[e]; path = np.zeros(T, int)
    for t in range(T-1, -1, -1): path[t] = e; e = B[t][e] if t else e
    out = []; o = own[path]; i = 0
    while i < T:
        j = i
        while j < T and o[j] == o[i]: j += 1
        p, k, w, _ = seq[o[i]]; out.append((-1 if k is None else w, p, i, j)); i = j
    return score/T, out
if __name__ == "__main__": M = Model(); print(M.nci, "sounds:", " ".join(M.names)); print(M.nsen, "senones", M.mu.shape, M.tm.shape, M.states("K", "AE", "T", "i"), M.states("SIL", "K", "AE", "b"))
