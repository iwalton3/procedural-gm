"""HF_HUB_OFFLINE=1 MODEL=<folder of Qwen3-TTS-12Hz-1.7B-Base> <python of the env qwen3-tts> experiments/hisses/people.py <people: .wav .json as residual.py unpack writes them> <texts.json> <out> [people of each kind, 12] [takes, 2] [leave out the first so many, 0]   made-up people who say sentences full of hisses (hissy.json), every one of them all sentences, twice: the speech model gets the sound of a voice from a clip of a made-up reader, and nothing of how it read. One shard for experiments/reader/hear.py; who: <clip>#<take>"""
import sys, os, json, glob, time; import numpy as np, torch, soundfile as sf; from qwen_tts import Qwen3TTSModel; from transformers import logging; logging.set_verbosity_error()
PP, TX, OUT = sys.argv[1:4]; N = int(sys.argv[4]) if len(sys.argv) > 4 else 12; K = int(sys.argv[5]) if len(sys.argv) > 5 else 2; SKIP = int(sys.argv[6]) if len(sys.argv) > 6 else 0; T = json.load(open(TX)); os.makedirs(OUT, exist_ok=True); torch.manual_seed(5+SKIP); r = np.random.default_rng(5); who = []
for k in "mwh": F = sorted(f for f in glob.glob(PP+"/*.wav") if os.path.basename(f).split("-")[0][-1] == k and len(sf.read(f)[0]) > 4*24000); who += [F[i] for i in r.permutation(len(F))[SKIP:SKIP+N]]
M = Qwen3TTSModel.from_pretrained(os.environ["MODEL"], device_map="cuda:0", dtype=torch.bfloat16, attn_implementation="sdpa"); V = {}
with torch.inference_mode(): [V.update({f: M.create_voice_clone_prompt(ref_audio=(sf.read(f, dtype="float32")[0], 24000), x_vector_only_mode=True)[0]}) for f in who]
J = sorted(((i, f, k) for k in range(K) for f in who for i in range(len(T))), key=lambda q: len(T[q[0]])); got = []; t0 = time.time()
for a in range(0, len(J), 24):
    G = J[a:a+24]
    with torch.inference_mode(): Y, sr = M.generate_voice_clone(text=[T[i] for i, _, _ in G], language=["English"]*len(G), voice_clone_prompt=[V[f] for _, f, _ in G], max_new_tokens=12*14)
    got += [((np.clip(y, -1, 1)*32767).astype(np.int16), i, "mwh".index(os.path.basename(f).split("-")[0][-1]), os.path.basename(f)[:-4]+f"#{k}") for y, (i, f, k) in zip(Y, G)]; torch.cuda.empty_cache()
    if a % 240 == 0: print(a, "of", len(J), round(time.time()-t0), "s", flush=True)
np.savez(OUT+"/s0-000.npz", x=np.concatenate([g[0] for g in got]), at=np.cumsum([0]+[len(g[0]) for g in got]), i=np.array([g[1] for g in got]), kind=np.array([g[2] for g in got]), who=np.array([g[3] for g in got])); print(len(got), "clips")
