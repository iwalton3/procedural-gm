"""HF_HUB_OFFLINE=1 MODEL=<folder of Qwen3-TTS-12Hz-1.7B-Base> <python of the env qwen3-tts> experiments/speaking/takes.py <folder of readers.py> <texts.json> <out folder> [takes, 2]   the same made-up person reads the same text again, so that residual.py knows how far two takes of one person lie apart: the speech model gets only the sound of the voice (a vector) from the clip, not how it was read. Compare the takes with each other, not with the clip. One shard as speakers.py writes them (for hear.py); who: the reading they belong to, and #take"""
import sys, os, json, glob, time; import numpy as np, torch, soundfile as sf; from qwen_tts import Qwen3TTSModel; from transformers import logging; logging.set_verbosity_error()
IN, TX, OUT = sys.argv[1:4]; TAKES = int(sys.argv[4]) if len(sys.argv) > 4 else 2; T = json.load(open(TX)); os.makedirs(OUT, exist_ok=True); torch.manual_seed(11); M = Qwen3TTSModel.from_pretrained(os.environ["MODEL"], device_map="cuda:0", dtype=torch.bfloat16, attn_implementation="sdpa"); got = []; t0 = time.time()
J = sorted(((f, int(os.path.basename(f).split("-t")[1].split("-")[0])) for f in glob.glob(IN+"/*.wav")), key=lambda q: len(T[q[1]]))
for k in range(TAKES):
    for a in range(0, len(J), 8):
        G = J[a:a+8]; X = [sf.read(f, dtype="float32") for f, _ in G]
        with torch.inference_mode(): Y, sr = M.generate_voice_clone(text=[T[i] for _, i in G], language=["English"]*len(G), ref_audio=[(x if x.ndim == 1 else x[:, 0], s) for x, s in X], x_vector_only_mode=True, max_new_tokens=12*18)
        got += [((np.clip(y, -1, 1)*32767).astype(np.int16), i, "mwh".index(os.path.basename(f).split("-")[0][-1]), os.path.basename(f)[:-4]+f"#{k}") for y, (f, i) in zip(Y, G)]; torch.cuda.empty_cache()
    print("take", k, round(time.time()-t0), "s", flush=True)
np.savez(OUT+"/s0-000.npz", x=np.concatenate([g[0] for g in got]), at=np.cumsum([0]+[len(g[0]) for g in got]), i=np.array([g[1] for g in got]), kind=np.array([g[2] for g in got]), who=np.array([g[3] for g in got])); print(len(got), "clips")
