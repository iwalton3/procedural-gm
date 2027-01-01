"""python3 experiments/singing/clearer.py <folder>   scores what clearer.mjs rendered with the recognizer of tools/hear.py (offline)."""
import sys, pathlib, re, subprocess; ROOT = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT/"tools"))
import numpy as np, torch; from hear import net, decode, ed; dev = "cuda" if torch.cuda.is_available() else "cpu"; net.to(dev); clean = lambda s: re.sub(r"[^A-Z' ]", "", s.upper().replace("-", " "))
def heard(x, step=16000*8):
    out = []
    with torch.no_grad():
        for a in range(0, len(x), step): z = x[a:a+step]; z = (z-z.mean())/(z.std()+1e-7); out.append(decode(net(torch.tensor(z)[None].float().to(dev)).logits[0].argmax(-1).cpu().tolist()) if len(z) > 4000 else "")
    return clean(" ".join(out))
S, P, Q = {}, {}, []; START = {"CH": ("CH", "J", "TCH"), "K": ("K", "C", "Q"), "SH": ("SH",), "T": ("T",)}; first = lambda w: "CH" if w[:2] == "CH" else "SH" if w[:2] == "SH" else "K" if w[:1] in "KCQ" else "T" if w[:1] == "T" else "J" if w[:1] == "J" else "?"
R = {}
def sound(z):
    """the first consonant of the second syllable: 'the keep rate' may come back as 'lucky grat', and has its K"""
    m = re.search(r"CH|SH|TCH|GE|GI|J|CK|K|C|Q|T(?!H)|P|D|B|G", re.sub(r"^(TH|T|L|V|W|D)?H?[AEIOU]*", "", z.replace(' ', ''))[:4]); g = m.group() if m else "?"; return {"TCH": "CH", "GE": "J", "GI": "J", "CK": "K", "C": "K", "Q": "K"}.get(g, g)
for t in sorted(pathlib.Path(sys.argv[1]).glob("*.txt")):
    k = t.stem.split("-")[1]; x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(t.with_suffix(".wav")), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout, np.float32)
    if t.stem.startswith("song"): want, got = clean(t.read_text()), heard(x); w = want.split(); s = S.setdefault(k, np.zeros(5)); s += [ed(got.split(), w), len(w), ed(got, want), len(want), sum(q in got.split() for q in w)]; print(f"{t.stem:16}{want[:80]}\n{'':16}{got[:80]}"); continue
    L = t.read_text().split("\n"); beat = 60/104; n = 5.3*beat; 
    for i, l in enumerate(L): z = heard(x[int((1+i*5.3-.6)*beat*16000):int((1+i*5.3+4.6)*beat*16000)]); w = z.split(); c = first(l.split()[1]); g = sound(z); r_ = R.setdefault(k, [0, 0]); r_[0] += bool(re.search(r"R[AE]", z[2:12])); r_[1] += 1; d = P.setdefault(k, {}).setdefault(c, {}); d[g] = d.get(g, 0)+1; Q.append((k, l.split()[1], w[1] if len(w) > 1 and w[0] in ('THE', 'TO', 'A', 'TU') else z[:9]))
for k, s in S.items(): print(f"{k:9} words wrong {100*s[0]/s[1]:.0f}%, letters wrong {100*s[2]/s[3]:.0f}%, words of the text that were heard {100*s[4]/s[1]:.0f}%")
for k, d in P.items(): print(f"{k:9} sung -> heard:", "   ".join(f"{c}: "+" ".join(f"{g} {n}" for g, n in sorted(q.items(), key=lambda a: -a[1])) for c, q in d.items()))
print("R of 'rate' heard:", {k: f"{100*a/b:.0f}%" for k, (a, b) in R.items()})
if "-v" in sys.argv:
    for k in P:
        for w in dict.fromkeys(q[1] for q in Q): print(f"{k:9} {w:6}", " ".join(q[2] for q in Q if q[:2] == (k, w)))
