"""python3 experiments/consonants/endparts.py <bands.npz of pairodds.py> name=<folder> ...   what tells "soup" from "sue" before a pause, over a band: the vowel up to the closing or what comes after it? Of the clips -a of LIST (lost.json, before a pause) by the recogniser's odds for the word itself: whole; without its release (silence from the closing on); its release behind the vowel of -b, 0.1 s after that ends; -b itself. ONLY=P: that sound"""
import os; [os.environ.setdefault(k, "1") for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS")]; import sys, glob, json, re, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE+"/../../tools", HERE]; A = sys.argv[1:]; sys.argv = [""]; import numpy as np, torch, soundfile as sf; from scipy.signal import resample_poly, butter, sosfiltfilt; from hear import net, SYM, C
dev = "cuda" if torch.cuda.is_available() else "cpu"; net.to(dev); T = {t[1]: t for t in json.load(open(os.path.join(HERE, os.environ.get("LIST", "lost.json")))) if t[0].endswith(" p")}; Z = np.load(A[0]); LEV = Z["level"]; Z = [Z[f"arr_{i}"].astype(np.float32) for i in range(len(LEV))]; norm = lambda t: re.sub("[^a-z' ]", "", t.lower()).strip(); VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split()); M = butter(4, (300, 4000), "bandpass", fs=16000, output="sos")
loud = lambda x: np.percentile(np.sqrt(np.convolve(x*x, np.ones(320)/320, "same"))[::80], 95); ids = lambda t: torch.tensor([[SYM.index(c) for c in t]]).to(dev)
def load(f): x, sr = sf.read(f, dtype="float32"); x = x if x.ndim == 1 else x.mean(1); return resample_poly(x, 160, 441) if sr == 44100 else resample_poly(x, 2, 3)
def shut(x, J, stop):
    v = [q for q in J if q[1] in VOW][-1]; e = np.sqrt(np.convolve(sosfiltfilt(M, x)**2, np.ones(128)/128, "same")); a = int((v[2]+.3*(v[3]-v[2]))*16000); top = e[a:int(v[3]*16000)].max(); k = int((v[3]-.06)*16000)
    while k < len(x)-1 and e[k] > top*.12: k += 1
    return k
def odds(x, t, key, ref):
    r = np.random.default_rng(key); k = r.integers(len(Z)); y = Z[k]; j = r.integers(max(1, len(y)-len(x))); y = np.resize(y[j:], len(x)); x = x+y*ref/LEV[k]; x = np.pad(x, 1600); x = (x-x.mean())/(x.std()+1e-7)
    with torch.no_grad(): lp = net(torch.tensor(x)[None].float().to(dev)).logits.float().log_softmax(-1)
    like = lambda t: -float(torch.nn.functional.ctc_loss(lp.transpose(0, 1), ids(norm(t)), torch.tensor([lp.shape[1]]), torch.tensor([len(norm(t))]), blank=C.pad_token_id, reduction="sum")); return like(t[2])-like(t[3])
def fade(x, k, n=96): y = x.copy(); y[k:k+n] *= np.linspace(1, 0, len(y[k:k+n])); y[k+n:] = 0; return y
for a in A[1:]:
    n, D = a.split("=", 1); R = collections.defaultdict(list)
    for f in sorted(glob.glob(D+"/*-a.wav")):
        b = os.path.basename(f).split("-"); g = f[:-5]+"b.wav"
        if b[0] not in T or os.environ.get("ONLY") and T[b[0]][0].split()[0] != os.environ["ONLY"] or not os.path.exists(g): continue
        x, y = load(f), load(g); kx, ky = shut(x, json.load(open(f[:-4]+".json")), 1), shut(y, json.load(open(g[:-4]+".json")), 0); ref = loud(x); key = sum(ord(c)*(i+7) for i, c in enumerate("-".join(b[:2]))); y = y*ref/loud(y); p = T[b[0]][0].split()[0]
        cut = fade(x, kx); swap = fade(y, ky); i = ky+int(.09*16000); rel = x[min(len(x)-1, kx+int(.02*16000)):]; o = np.zeros(i+len(rel)+800); o[:min(len(swap), len(o))] = swap[:len(o)]; o[i:i+len(rel)] += rel
        for w, z in (("whole", x), ("no release", cut), ("release on -b", o.astype(np.float32)), ("-b", y)): R[p, w].append(odds(z, T[b[0]], key, ref))
    for p in sorted({k[0] for k in R}): print(f"{n:8s} {p:2s} "+", ".join(f"{w} {np.mean(R[p, w]):+5.1f} ({100*np.mean(np.array(R[p, w]) > 0):.0f}%)" for w in ("whole", "no release", "release on -b", "-b")), flush=True)
