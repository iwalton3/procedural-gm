"""python3 experiments/speaking/without.py <folder of without.mjs> <reference state> [results.json]   the reading voice with and without single parts: percent of words wrong, and nats that the recogniser needs for the right text of a line, against the reference, line by line, with their errors; by voice. WORDS=state: the words that are lost and won most against the reference, with what was heard instead"""
import sys, os, glob, re, json, difflib, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+"/../../tools"); A = sys.argv[1:]; sys.argv = [""]; import numpy as np, torch, soundfile as sf; from scipy.signal import resample_poly; from hear import net, SYM, C, decode
D, REF = A[:2]; dev = "cuda" if torch.cuda.is_available() else "cpu"; net.to(dev); clean = lambda t: re.sub("[^A-Z' ]", "", t.upper()).split(); OUT = A[2] if len(A) > 2 else None; R = json.load(open(OUT)) if OUT and os.path.exists(OUT) else {}
for s in sorted(os.listdir(D)):
    F = sorted(glob.glob(f"{D}/{s}/*.wav"))
    if not F or s in R: continue
    R[s] = {}
    for i in range(0, len(F), 16):
        X = []
        for f in F[i:i+16]: x, sr = sf.read(f, dtype="float32"); x = resample_poly(x if x.ndim == 1 else x[:, 0], 160, 441).astype(np.float32); x = np.pad(x, 1600); X.append((x-x.mean())/(x.std()+1e-7))
        for f, x in zip(F[i:i+16], X):
            with torch.no_grad(): lp = net(torch.tensor(x)[None].to(dev)).logits[0].log_softmax(-1).float()
            t = open(f[:-4]+".txt").read(); ids = [SYM.index(c) for c in re.sub("[^a-z' ]", "", t.lower())+"." if c in SYM]; nats = float(torch.nn.functional.ctc_loss(lp[:, None], torch.tensor([ids]).to(dev), torch.tensor([len(lp)]), torch.tensor([len(ids)]), blank=C.pad_token_id, reduction="sum")); got, want = clean(decode(lp.argmax(-1).tolist())), clean(t); ok = [False]*len(want)
            for a, b, n in difflib.SequenceMatcher(None, want, got, autojunk=False).get_matching_blocks():
                for k in range(n): ok[a+k] = True
            R[s][os.path.basename(f)[:-4]] = dict(want=want, got=got, ok=ok, nats=nats)
    if OUT: json.dump(R, open(OUT, "w"))
K = sorted(set.intersection(*(set(r) for r in R.values()))); wrong = lambda s, k: sum(not o for o in R[s][k]["ok"]); words = lambda k: len(R[REF][k]["want"]); err = lambda d: np.std(d, ddof=1)/np.sqrt(len(d)); lines = collections.defaultdict(list); [lines[k.rsplit("-", 1)[0].split("-")[1]].append(k) for k in K]
print(f"{len(K)} clips, {len(lines)} lines; error over the lines; minus is better than {REF}")
for s in sorted(R, key=lambda s: sum(R[s][k]["nats"] for k in K)):
    W = sum(words(k) for k in K); d = [100*sum(wrong(s, k)-wrong(REF, k) for k in L)/sum(words(k) for k in L) for L in lines.values()]; n = [np.mean([R[s][k]["nats"]-R[REF][k]["nats"] for k in L]) for L in lines.values()]; by = " ".join(f"{w} {100*sum(wrong(s, k) for k in K if k.endswith(w))/sum(words(k) for k in K if k.endswith(w)):5.1f}" for w in ("warm", "soft", "bright", "deep"))
    print(f"{s:22s} wrong {100*sum(wrong(s, k) for k in K)/W:5.1f} % ({np.mean(d):+5.1f} ± {err(d):.1f}) | nats {np.mean([R[s][k]['nats'] for k in K]):6.2f} ({np.mean(n):+6.2f} ± {err(n):.2f}) | {by}")
if os.environ.get("WORDS"):
    s = os.environ["WORDS"]; G = collections.Counter(); H = collections.defaultdict(list)
    for k in K:
        for j, w in enumerate(R[REF][k]["want"]):
            c = int(R[s][k]["ok"][j])-int(R[REF][k]["ok"][j]); G[w] += c
            if c < 0: H[w].append(k.rsplit("-", 1)[1]+": "+" ".join(R[s][k]["got"]))
    print("lost", [(w, n) for w, n in sorted(G.items(), key=lambda x: x[1])[:25] if n < 0]); print("won", [(w, n) for w, n in G.most_common(20) if n > 0]); [print("  ", w, H[w][:3]) for w, n in sorted(G.items(), key=lambda x: x[1])[:14] if n < 0]
