"""python3 tools/typical/letters.py [collection]: when somebody sings which letter, by the recognizer tools/hear.py uses (offline, from the local cache). Only times and letters are kept, in work/letters/, to tell a new syllable from a held one
without looking at loudness or colour. Our own voices need no recognizer: their json says it."""
import os, sys; os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1"); import warnings; warnings.filterwarnings("ignore")
from voice import *; import torch, transformers; from transformers import Wav2Vec2ForCTC, Wav2Vec2Config; from safetensors.torch import load_file; from scipy.signal import resample_poly
transformers.logging.set_verbosity_error(); torch.set_num_threads(4); SYM = "_-!'(),.:;? ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
H = pathlib.Path.home()/".cache/huggingface/hub/models--jbetker--wav2vec2-large-robust-ft-libritts-voxpopuli/snapshots"; C = Wav2Vec2Config.from_pretrained(next(H.glob("*/config.json")).parent); net = Wav2Vec2ForCTC(C).eval(); net.load_state_dict(load_file(next(H.glob("*/model.safetensors"))), strict=False); dev = "cuda" if torch.cuda.is_available() else "cpu"; net.to(dev)
OUT = WORK/"letters"; OUT.mkdir(parents=True, exist_ok=True); n = 0; pat = sys.argv[1] if len(sys.argv) > 1 else "."
for coll, who, p in files()+spoken_lines():
    o = OUT/f"{p.stem}.json"
    if coll in OURS and "ours" not in pat or not re.search(pat, coll if coll not in OURS else "ours") or o.exists(): continue
    x = resample_poly(load(p), 160, 441).astype(np.float32); R = []; step, pad = 16000*16, 16000*2
    for a in range(0, len(x), step):                     # 16 s at a time with 2 s of company on both sides
        s = x[max(0, a-pad):a+step+pad]
        if len(s) < 4000: continue
        z = (s-s.mean())/(s.std()+1e-7)
        with torch.no_grad(): P = net(torch.tensor(z)[None].to(dev)).logits[0].softmax(-1).cpu().numpy()
        t = (max(0, a-pad)+np.arange(len(P))*320+200)/16000; best = P.argmax(1); prev = -1
        for i, k in enumerate(best):
            if k != C.pad_token_id and k != prev and a/16000 <= t[i] < (a+step)/16000 and k < len(SYM): R.append([round(float(t[i]), 3), SYM[k].upper(), round(float(P[i, k]), 2)])
            prev = k
    o.write_text(json.dumps(R)); n += 1
print(n, "recordings read")
