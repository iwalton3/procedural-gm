"""python3 experiments/consonants/pairodds.py bands <folder of sing.mjs, MIX=1> <bands.npz>   the bands of our songs without their singers (mix less voice), 16 kHz, each with how loud its singer is: for the second form
python3 experiments/consonants/pairodds.py [BANDS=bands.npz] name=<folder of twincheck.py or humsay.mjs>[,<folder>] ...   the pairs of LIST (lost.json: "change" or "chain") by the recogniser: its odds, in nats, for the line that was sung against the other one. Per kind of place: percent of the -a clips (the word itself) on their own side, and how far -a and -b lie apart, with the error over singers and the difference to the first name, singer by singer. BANDS: the same with a band of our songs behind it, as loud against the singer as in its song, the same band for the same clip of every name. WORDS=1: word by word"""
import os; [os.environ.setdefault(k, "1") for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS")]; import sys, glob, json, re, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+"/../../tools"); A = sys.argv[1:]; sys.argv = [""]; import numpy as np, soundfile as sf; from scipy.signal import resample_poly
loud = lambda x: np.percentile(np.sqrt(np.convolve(x*x, np.ones(320)/320, "same"))[::80], 95)
if A[0] == "bands":
    B, L = [], []
    for f in sorted(glob.glob(A[1]+"/*-mix.wav")):
        v, sr = sf.read(f[:-8]+"-voice.wav"); m, _ = sf.read(f); n = min(len(v), len(m)); g = (v[:n]*m[:n]).sum()/(v[:n]**2).sum(); b = m[:n]-g*v[:n]; b, v = (resample_poly(x.mean(1), 160, 441) for x in (b, v[:n]*g)); B.append(b.astype(np.float16)); L.append(loud(v))
    np.savez(A[2], *B, level=np.array(L)); print(len(B), "bands; singer over band, dB:", np.round(np.percentile([20*np.log10(l/np.sqrt((b.astype(float)**2).mean())) for b, l in zip(B, L)], [10, 50, 90]), 1)); sys.exit()
import torch; from hear import net, SYM, C; dev = "cuda" if torch.cuda.is_available() else "cpu"; net.to(dev); T = {t[1]: t for t in json.load(open(os.path.join(HERE, os.environ.get("LIST", "lost.json"))))}; norm = lambda t: re.sub("[^a-z' ]", "", t.lower()).strip(); Z = None; W = os.environ.get("WORDS")
if A[0].startswith("BANDS="): Z = np.load(A.pop(0)[6:]); LEV = Z["level"]; Z = [Z[f"arr_{i}"].astype(np.float32) for i in range(len(LEV))]
ids = lambda t: torch.tensor([[SYM.index(c) for c in t.replace(" ", SYM[C.word_delimiter_token_id] if hasattr(C, "word_delimiter_token_id") else " ")]]).to(dev); out = {}
for a in A:
    n, D = a.split("=", 1); R = {}
    for f in [f for d in D.split(",") for f in sorted(glob.glob(d+"/*-[ab].wav"))]:
        b = os.path.basename(f)[:-4].split("-")
        if b[0] not in T or len(b) != 3: continue
        x, sr = sf.read(f, dtype="float32"); x = x if x.ndim == 1 else x.mean(1); x = resample_poly(x, 160, 441) if sr == 44100 else resample_poly(x, 2, 3); x = np.pad(x, 1600).astype(np.float32)
        if Z is not None: r = np.random.default_rng(sum(ord(c)*(i+7) for i, c in enumerate("-".join(b[:2])))); k = r.integers(len(Z)); y = Z[k]; j = r.integers(max(1, len(y)-len(x))); y = np.resize(y[j:], len(x)); x = x+y*loud(x)/LEV[k]
        x = (x-x.mean())/(x.std()+1e-7)
        with torch.no_grad(): lp = net(torch.tensor(x)[None].float().to(dev)).logits.float().log_softmax(-1)
        like = lambda t: -float(torch.nn.functional.ctc_loss(lp.transpose(0, 1), ids(t), torch.tensor([lp.shape[1]]), torch.tensor([len(t)]), blank=C.pad_token_id, reduction="sum")); t = T[b[0]]; o = like(norm(t[2]))-like(norm(t[3])); R[tuple(b)] = o if b[2] == "a" else -o
    out[n] = R
first = next(iter(out)); keys = list(dict.fromkeys(t[0] for t in T.values())); groups = [("all", lambda q: True)]+[(k, lambda q, k=k: T[q][0] == k) for k in keys]+([(q, lambda x, q=q: x == q) for q in T] if W else [])
for g, test in groups:
    for n, R in out.items():
        who = sorted({k[1] for k in R}); per = lambda R, w: np.mean([v for k, v in R.items() if test(k[0]) and k[1] == w and k[2] == "a"] or [np.nan])+np.mean([v for k, v in R.items() if test(k[0]) and k[1] == w and k[2] == "b"] or [np.nan]); a = [v > 0 for k, v in R.items() if test(k[0]) and k[2] == "a"]; P = np.array([per(R, w) for w in who]); d = np.array([per(R, w)-per(out[first], w) for w in who]) if n != first and set(who) <= {k[1] for k in out[first]} else None
        if a: print(f"{g:9s} {n:9s} right {100*np.mean(a):3.0f}% of {len(a):4d}, apart {np.nanmean(P):5.1f}"+(f", {np.nanmean(d):+5.1f} +- {np.nanstd(d, ddof=1)/np.sqrt(len(d)):.1f}, {sum(d > 0)} of {len(d)} singers better" if d is not None else ""))
