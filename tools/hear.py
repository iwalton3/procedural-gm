"""python3 tools/hear.py <wav...>: transcribe with the wav2vec2 model in the local Hugging Face cache (offline, nothing is downloaded), scored against the lyrics."""
import os, sys; os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1"); import warnings; warnings.filterwarnings("ignore")
import torch, numpy as np, subprocess, re; from transformers import Wav2Vec2ForCTC, Wav2Vec2Config; from safetensors.torch import load_file; import transformers, pathlib, json; transformers.logging.set_verbosity_error()
torch.set_num_threads(12); H = pathlib.Path.home()/".cache/huggingface/hub/models--jbetker--wav2vec2-large-robust-ft-libritts-voxpopuli/snapshots"
C = Wav2Vec2Config.from_pretrained(next(H.glob("*/config.json")).parent); net = Wav2Vec2ForCTC(C).eval(); S = load_file(next(H.glob("*/model.safetensors")))
miss, extra = net.load_state_dict(S, strict=False); miss = [m for m in miss if "masked_spec" not in m and "parametrizations" not in m]
if miss or extra: print("weights not matched:", miss[:4], list(extra)[:4], file=sys.stderr)
SYM = "_-!'(),.:;? ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"      # the Tacotron letter table this model was trained with
def decode(ids): return re.sub(" +", " ", "".join(SYM[i] if i < len(SYM) else "" for i, p in zip(ids, [-1]+ids[:-1]) if i != p and i != C.pad_token_id)).strip().upper()
WANT = ["DAISY DAISY GIVE ME YOUR ANSWER DO", "I'M HALF CRAZY ALL FOR THE LOVE OF YOU", "IT WON'T BE A STYLISH MARRIAGE I CAN'T AFFORD A CARRIAGE", "BUT YOU'LL LOOK SWEET UPON THE SEAT OF A BICYCLE BUILT FOR TWO"]
def ed(a, b):
    d = list(range(len(b)+1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j]+1, d[j-1]+1, p+(x != y))
    return d[-1]
for f in sys.argv[1:] if __name__ == "__main__" else []:
    x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True,check=True).stdout, np.float32)
    e = np.array([np.abs(x[i:i+160]).max() for i in range(0, len(x), 160)]) > .004; out = []; s = None; gap = 0; segs = []
    for i, on in enumerate(np.append(e, [False]*40)):          # split at silences
        if on: s = i if s is None else s; gap = 0; last = i
        elif s is not None:
            gap += 1
            if gap > (30 if "spoken" in f else 18): segs.append((s, last)); s = None
    segs = [(a, b) for a, b in segs if b-a > 25]
    with torch.no_grad():
        for a, b in segs: z = np.pad(x[a*160:b*160], 3200); z = (z-z.mean())/(z.std()+1e-7); out.append(decode(net(torch.tensor(z)[None].float()).logits[0].argmax(-1).tolist()))
    got, want = re.sub("[^A-Z' ]", "", " ".join(out)), " ".join(WANT); print(f"\n{os.path.basename(f)}: words wrong {ed(got.split(), want.split())}/{len(want.split())}, letters wrong {100*ed(got, want)/len(want):.0f}%"); print("  " + " | ".join(out))
