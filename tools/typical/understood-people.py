"""python3 -I tools/typical/understood-people.py: how many words of real singers the recognizer of tools/hear.py hears where the words are known, with the yardstick of experiments/singing/understood.py: pieces of 10 to 24 s, one vote a singer. The recordings are those of fetch.py (N20EMv2), the words are the list of lines of N20EM 1.0 (metadata_split_by_song.json, zenodo 7545968, CC BY-NC-SA 4.0, in refs/typical-singing/work/n20em-notes/, ignored by git).
Where a line begins is found by laying the known letters along what the recognizer sees (the best path); then every piece is heard anew without knowing them."""
import sys, os, json, re, pathlib; HERE_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE_, os.path.join(HERE_, "..")]
import numpy as np, torch, pickle; from hear import net, decode, ed, C, SYM; from voice import load, HOME; from scipy.signal import resample_poly
D = HOME/"work/n20em-notes"; M = json.loads((D/"metadata_split_by_song.json").read_text()); dev = "cuda" if torch.cuda.is_available() else "cpu"; net.to(dev); secs = lambda t: sum(float(x)*60**i for i, x in enumerate(reversed(t.split(":")))); clean = lambda t: re.sub(r"[^A-Z' ]", "", t.upper().replace("-", " ")); BLANK = C.pad_token_id
def see(x):
    with torch.no_grad(): return net(torch.tensor((x-x.mean())/(x.std()+1e-7))[None].float().to(dev)).logits[0].log_softmax(-1).cpu().numpy()
def along(x, lines):
    """[(from, to) in seconds] of every line that was reached, and how well it fits (mean log chance of its letters)"""
    P = []; step, pad = 16000*16, 16000*2
    for a in range(0, len(x), step):
        s = x[max(0, a-pad):a+step+pad]
        if len(s) < 4000: continue
        L = see(s); t = (max(0, a-pad)+np.arange(len(L))*320+200); P.append(L[(t >= a) & (t < a+step)])
    P = np.concatenate(P); at = {c: [i for i, y in enumerate(SYM) if y.upper() == c and i < P.shape[1] and i != BLANK] for c in "ABCDEFGHIJKLMNOPQRSTUVWXYZ' "}; text = [(c, i) for i, l in enumerate(lines) for c in clean(l).strip()+" "]; S = np.stack([np.logaddexp.reduce(P[:, at[c]], 1) for c, _ in text], 1); B = P[:, BLANK]
    # states: blank, letter, blank, letter ... ; may stop at any letter when the recording ends
    n = len(text); T = len(P); E = np.empty((T, 2*n+1), np.float32); E[:, 0::2] = B[:, None]; E[:, 1::2] = S; same = np.array([i > 0 and text[i][0] == text[i-1][0] for i in range(n)]); V = np.full(2*n+1, -1e9, np.float32); V[0], V[1] = E[0, 0], E[0, 1]; W = np.zeros((T, 2*n+1), np.int8)
    for t in range(1, T):
        one = np.r_[-1e9, V[:-1]]; two = np.r_[-1e9, -1e9, V[:-2]]; ok = np.zeros(2*n+1, bool); ok[3::2] = ~same[1:]; two = np.where(ok, two, -1e9); c = np.stack([V, one, two]); W[t] = c.argmax(0); V = c.max(0)+E[t]
    s = int(np.argmax(V)); path = np.zeros(T, int)
    for t in range(T-1, -1, -1): path[t] = s; s -= int(W[t, s])
    out = {}
    for t, s in enumerate(path):
        if s % 2: k = text[s//2][1]; o = out.setdefault(k, [t, t, []]); o[1] = t; o[2].append(E[t, s])
    return {k: (a*.02, b*.02+.02, float(np.mean(q))) for k, (a, b, q) in out.items()}
if __name__ == "__main__":
    songs = {}; [songs.setdefault(k.rsplit("-", 1)[0], []).append(k) for k in sorted(M)]; T = pickle.load(open(HOME/"work/women-men/traits.pkl", "rb")); low = {k[1]: np.percentile([n["key"] for n in g], 10) for k, g in T.items() if k[0] == "n20em"}; R = {}; fits, same = [], []
    for p in sorted((HOME/"n20em").glob("*.flac")):
        if p.stem not in songs: continue
        x = resample_poly(load(p), 160, 441).astype(np.float32); ks = songs[p.stem]; A = along(x, [M[k]["lyrics"] for k in ks]); last = max(A, default=-1); good = [k for k in sorted(A) if k < last]; same += [(A[k][1]-A[k][0], secs(M[ks[k]]["duration"])) for k in good]; q = []
        for k in good+[None]:
            if q and (k is None or A[k][1]-A[q[0]][0] > 24 or k != q[-1]+1):
                a, b = A[q[0]][0]-.15, A[q[-1]][1]+.15
                if b-a >= 10:
                    y = x[max(0, int(a*16000)):int(b*16000)]; got = clean(" ".join(decode(see(y[i:i+16000*8]).argmax(-1).tolist()) for i in range(0, len(y), 16000*8) if len(y)-i > 2000)); want = clean(" ".join(M[ks[i]]["lyrics"] for i in q)); w, g = want.split(), got.split(); R.setdefault(p.stem.rsplit("-", 1)[0], []).append((100*sum(z in g for z in w)/len(w), 100*ed(g, w)/len(w), 100*ed(got, want)/len(want), b-a))
                q = []
            if k is not None: q.append(k)
    s = np.array(same); print(f"{len(s)} lines laid along {len(R)} singers; their length against the list of lines: correlation {np.corrcoef(s.T)[0, 1]:.2f}, half of them within {np.median(np.abs(s[:, 0]-s[:, 1])):.2f} s"); print(sum(map(len, R.values())), "pieces, middle length", round(float(np.median([p[3] for r in R.values() for p in r])), 1), "s"); sex = {w: "men" if low.get(w, 51) < 50 else "women" if low.get(w, 51) > 52 else None for w in R}
    for g in ("women", "men", "all"):
        V = np.array([np.median(np.array(r)[:, :3], 0) for w, r in R.items() if g == "all" or sex[w] == g])
        if len(V) >= 5: q = np.percentile(V, [50, 25, 75], 0); print(f"{g}, {len(V)} singers: "+"; ".join(f"{n} {q[0, i]:.0f}% [{q[1, i]:.0f}, {q[2, i]:.0f}]" for i, n in enumerate(("words of the text that were heard", "words wrong", "letters wrong"))))
