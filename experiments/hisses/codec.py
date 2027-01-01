"""HF_HUB_OFFLINE=1 QWEN=<folder with Qwen3-TTS-Tokenizer-12Hz> <python of the env qwen3-tts> experiments/hisses/codec.py <out of again.py> <step> ...   the clips of a step once more through the codec of the speech model, into <step>-again: what the codec does to noise by itself"""
import sys, os, json; import numpy as np, torch, soundfile as sf; from qwen_tts import Qwen3TTSTokenizer
D, *S = sys.argv[1:]; T = Qwen3TTSTokenizer.from_pretrained(os.environ["QWEN"]+"/Qwen3-TTS-Tokenizer-12Hz", device_map="cuda"); names = sorted(json.load(open(D+"/spots.json")))
for s in S:
    os.makedirs(f"{D}/{s}-again", exist_ok=True)
    for a in range(0, len(names), 16):
        X = [sf.read(f"{D}/{s}/{n}.wav")[0].astype(np.float32) for n in names[a:a+16]]
        with torch.inference_mode(): W, sr = T.decode(T.encode(X, sr=24000))
        for n, x, y in zip(names[a:a+16], X, W): sf.write(f"{D}/{s}-again/{n}.wav", np.clip(np.pad(y, (0, max(0, len(x)-len(y))))[:len(x)], -1, 1), 24000)
    print(s, sr)
