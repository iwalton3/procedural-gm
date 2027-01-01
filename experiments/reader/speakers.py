"""HF_HUB_OFFLINE=1 MODEL=<folder of Qwen3-TTS-12Hz-1.7B-VoiceDesign> <python of the env qwen3-tts> experiments/reader/speakers.py <texts.json> <out folder> <clips> [seed]   made-up people read many texts, a new person for nearly every one: a speech model (Apache 2.0, on this computer) makes them up from a description. For learning how people read, not for sound: nothing of it goes into the project. Writes shards: x (16 bit, 24 kHz, one after the other), at (where each begins), i (which text), kind (0 man, 1 warm, 2 high), who (the description)"""
import sys, os, json, random, time; import numpy as np, torch; from qwen_tts import Qwen3TTSModel; from transformers import logging; logging.set_verbosity_error()
TEXTS, OUT, N = json.load(open(sys.argv[1])), sys.argv[2], int(sys.argv[3]); SEED = int(sys.argv[4]) if len(sys.argv) > 4 else 1; os.makedirs(OUT, exist_ok=True); r = random.Random(SEED); torch.manual_seed(SEED)
AGE = ["", "", "in the twenties, ", "in the thirties, ", "in the forties, ", "in the fifties, "]
VOICE = {0: ["warm baritone", "clear tenor voice", "medium deep, plain voice", "deep and calm voice", "light and friendly voice", "soft, close voice", "full, resonant voice", "ordinary everyday voice"], 1: ["warm alto voice", "low and calm voice", "mellow, medium low voice", "soft and warm voice", "rich mezzo voice", "ordinary everyday voice, not high", "dark, gentle voice", "clear, medium voice"], 2: ["high and light voice", "bright and clear voice", "young, high and friendly voice", "sweet, high voice, not breathy", "clear, high everyday voice", "cheerful, bright voice", "light soprano voice", "high, gentle voice"]}
HOW = ["talks naturally to a friend", "talks naturally to a friend", "reads a story aloud, lively and natural", "calm and clear narrator, natural intonation", "relaxed, natural, plain", "friendly radio host, natural", "tells it as if it had just happened, natural", "speaks clearly and warmly, natural pace", "natural conversation, unhurried", "audiobook reader, expressive but natural"]
def person(k): return f"Adult {'man' if k == 0 else 'woman'}, {r.choice(AGE)}{r.choice(VOICE[k])}, {r.choice(HOW)}"
M = Qwen3TTSModel.from_pretrained(os.environ["MODEL"], device_map="cuda:0", dtype=torch.bfloat16, attn_implementation="sdpa"); order = [i for _ in range(1+N//len(TEXTS)) for i in r.sample(range(len(TEXTS)), len(TEXTS))][:N]; order = [i for a in range(0, N, 4800) for i in sorted(order[a:a+4800], key=lambda i: len(TEXTS[i]))]; t0 = time.time(); shard, n = [], 0; a = tell = 0
def flush():
    global shard, n
    if shard: at = np.cumsum([0]+[len(x) for x, *_ in shard]); np.savez(f"{OUT}/s{SEED}-{n:03d}.npz", x=np.concatenate([x for x, *_ in shard]), at=at, i=np.array([i for _, i, *_ in shard]), kind=np.array([k for *_, k, _ in shard]), who=np.array([w for *_, w in shard])); n += 1; shard = []
while a < N:
    B = max(16, min(72, 5200//max(40, max(len(TEXTS[i]) for i in order[a:a+72])))); I = order[a:a+B]; a += len(I); K = [r.choice([0, 1, 2]) for _ in I]; W = [person(k) for k in K]; most = 12*max(3, .09*max(len(TEXTS[i]) for i in I)+3)
    with torch.inference_mode(): X, sr = M.generate_voice_design(text=[TEXTS[i] for i in I], language=["English"]*len(I), instruct=W, max_new_tokens=int(most))
    shard += [((np.clip(x, -1, 1)*32767).astype(np.int16), i, k, w) for x, i, k, w in zip(X, I, K, W)]
    if len(shard) >= 480: flush()
    torch.cuda.empty_cache()
    if a >= tell: tell += 960; print(a, "clips", round(time.time()-t0), "s", flush=True)
flush(); print("done", N, round(time.time()-t0), "s")
