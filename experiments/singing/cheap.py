"""python3 experiments/singing/cheap.py <folder> [-v]   what a recognizer hears in the words of cheap.mjs (offline): how many CH are CH, alone and 4 dB over a band."""
import sys, pathlib, re, json, subprocess; ROOT = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT/"tools"))
import numpy as np, torch; from hear import net, decode; dev = "cuda" if torch.cuda.is_available() else "cpu"; net.to(dev); D = pathlib.Path(sys.argv[1]); AT = json.loads((D/"at.json").read_text())
read = lambda p: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout, np.float32)
BAND = [read(p) for p in sorted(D.glob("band*.wav"))]; loud = lambda x: float(np.sqrt(np.mean(x**2)))
def heard(X):
    n = max(map(len, X)); Z = np.stack([np.pad((x-x.mean())/(x.std()+1e-7), (0, n-len(x))) for x in X])
    with torch.no_grad(): return [re.sub(r"[^A-Z ]", "", decode(i)) for i in net(torch.tensor(Z).float().to(dev)).logits.argmax(-1).cpu().tolist()]
def start(z):
    """the consonant after 'the', which may stick to it: 'lucky grat' has its K"""
    m = re.search(r"TCH|CH|SH|CK|J|G|K|C|Q|T(?!H)|P|D|B|S", re.sub(r"^(TH|T|L|V|W|D)?H?[AEIOU]*", "", z.replace(" ", ""))[:4]); g = m.group() if m else "?"; return {"TCH": "CH", "CK": "K", "C": "K", "Q": "K", "G": "K"}.get(g, g)
R, T = {}, {}
for p in sorted(D.glob("w*-*.wav")):
    k = p.stem.split("-")[1]; x = read(p); X = [x[int((a-.35)*16000):int((b+.3)*16000)] for _, _, a, b in AT]; who = int(p.stem.split("-")[0][1:])
    for place, Y in (("alone", X), ("band", [z + (b := BAND[(who+i) % len(BAND)][i*11000:][:len(z)]) * loud(z)/loud(b) * 10**(-4/20) for i, z in enumerate(X)])):
        for (w, short, *_), z in zip(AT, heard(Y)): c = w[:2] if w[1] == "H" else "K"; g = start(z); R.setdefault((k, place, c, short), []).append(g); T.setdefault((k, place, w), []).append(z)
ways = list(dict.fromkeys(q[0] for q in R)); share = lambda k, pl, c, g, s: f"{100*np.mean([x == g for x in R[k, pl, c, s]]):.0f}"
print("percent, long/short notes".ljust(28) + "".join(f"{pl + ' ' + n:>17}" for pl in ("alone", "band") for n in ("CH as CH", "CH as K", "CH as SH", "K as K", "SH as SH")))
for k in ways: print(k.ljust(28) + "".join(f"{'/'.join(share(k, pl, c, g, s) for s in (0, 1)):>17}" for pl in ("alone", "band") for c, g in (("CH", "CH"), ("CH", "K"), ("CH", "SH"), ("K", "K"), ("SH", "SH"))))
if "-v" in sys.argv:
    for (k, pl, w), z in T.items():
        if w in ("CHEAP", "CHAIN"): print(k, pl, w, z[:12])
