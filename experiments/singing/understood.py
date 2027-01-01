"""python3 experiments/singing/understood.py [folder]   scores what understood.mjs or sung.mjs rendered, with the recognizer of tools/hear.py (offline)."""
import sys, pathlib, re, subprocess; ROOT = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / "tools"))
import numpy as np, torch; from hear import net, decode, ed; torch.set_num_threads(6)
sums = {}
for t in sorted((pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "out/understood").glob("*.txt")):
    want = re.sub(r"[^A-Z' ]", "", t.read_text().upper().replace("-", " ")); x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(t.with_suffix(".wav")), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout, np.float32); out = []
    with torch.no_grad():
        for a in range(0, len(x), 16000 * 8): z = x[a:a + 16000 * 8]; z = (z - z.mean()) / (z.std() + 1e-7); out.append(decode(net(torch.tensor(z)[None].float()).logits[0].argmax(-1).tolist()))
    got = re.sub(r"[^A-Z' ]", "", " ".join(out)); w, l = want.split(), len(want); k = t.stem.split("-")[1]; s = sums.setdefault(k, [0, 0, 0, 0, 0]); s[0] += ed(got.split(), w); s[1] += len(w); s[2] += ed(got, want); s[3] += l; s[4] += sum(q in got.split() for q in w); print(f"{t.stem:9} {want[:90]}\n          {got[:90]}")
for k, s in sums.items(): print(f"{k}: words wrong {100 * s[0] / s[1]:.0f}%, letters wrong {100 * s[2] / s[3]:.0f}%, words of the text that were heard {100 * s[4] / s[1]:.0f}%")
