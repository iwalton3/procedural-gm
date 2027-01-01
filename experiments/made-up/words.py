"""python3 -I experiments/made-up/words.py <folder of ours.mjs> [more folders]   how many words a speech recognizer gets wrong in what our singers sing (the two sentences of ours.mjs), and which: does another mouth still say the words? wav2vec2, offline."""
import sys, os, glob, collections, re; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "../../tools")); D = sys.argv[1:]; sys.argv = [""]; import numpy as np, subprocess, torch, hear as H
TEXT = ["I could say I miss you I only called about the chalkboard I want to hear you talk and I took the phone for a walk", "You took your pillow down the stairs I heard you move the chairs The moon is blue and all the stars are far away"]
dev = "cuda" if torch.cuda.is_available() else "cpu"; net = H.net.to(dev)
def line(a, b):
    """the words of a that b does not have in their place"""
    n, m = len(a), len(b); M = np.zeros((n+1, m+1), int); M[:, 0] = range(n+1); M[0] = range(m+1)
    for i in range(1, n+1):
        for j in range(1, m+1): M[i, j] = min(M[i-1, j]+1, M[i, j-1]+1, M[i-1, j-1]+(a[i-1] != b[j-1]))
    i, j, bad = n, m, []
    while i and j:
        if M[i, j] == M[i-1, j-1]+(a[i-1] != b[j-1]): bad += [a[i-1]] if a[i-1] != b[j-1] else []; i, j = i-1, j-1
        elif M[i, j] == M[i-1, j]+1: bad.append(a[i-1]); i -= 1
        else: j -= 1
    return bad+a[:i], M[n, m]
for d in D:
    wrong, total, miss = 0, 0, collections.Counter()
    for f in sorted(glob.glob(d+"/*.wav")):
        if re.search(r"-t[01]-", f) is None: continue
        x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32); x = (x-x.mean())/x.std()
        with torch.no_grad(): ids = net(torch.tensor(x)[None].to(dev)).logits[0].argmax(-1).tolist()
        t = H.decode(ids); a = TEXT[int(f.split("-t")[-1][0])].upper().split(); bad, e = line(a, re.sub(r"[^A-Z' ]", " ", t.upper()).split()); wrong += e; total += len(a); miss.update(bad)
    print(f"{os.path.basename(d.rstrip('/')):16s} {100*wrong/total:5.1f}% of words wrong ({total}) ", " ".join(f"{w}:{c}" for w, c in miss.most_common(12)))
