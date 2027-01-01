# HF_HUB_OFFLINE=1 MODEL=<folder of Qwen3-TTS-12Hz-1.7B-VoiceDesign> <python of the env qwen3-tts> experiments/made-up/voices.py <folder> [take] [high, warm or men]   voices that belong to nobody, as a reference for ours: a text-to-speech model (Qwen3-TTS VoiceDesign, Apache 2.0, on Izzie's computer) makes one up for every description. Spoken, not sung. SENTENCES='2 3 4 5' in front for others than the first two of sentences.json, TEXTS=<json> for other texts (lines.mjs). For measuring in a pool; nothing of it goes into the project or a page.
import sys, os, json, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
OUT, TAKE = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 0
KIND = sys.argv[3] if len(sys.argv) > 3 else "high"
HIGH = ["Moderately high pitched singing voice, natural, pleasant",
 "Moderately high pitched singing voice of an adult woman, natural, pleasant, clear",
 "Adult woman, a pop singer with a high, light and bright voice, natural, pleasant",
 "Adult woman, high pitched, cheerful idol pop singer, clear and forward, natural",
 "Adult woman, high and sweet singing voice, smooth, natural, not breathy",
 "Adult woman, energetic singer of upbeat trance pop, high pitched, bright, natural",
 "Adult woman, high pitched, calm and tender singing voice, natural, pleasant",
 "Adult woman, high and full singing voice, warm, natural, confident"]
WARM = ["Moderately low pitched singing voice of an adult woman, natural, pleasant",
 "Adult woman, a warm and mellow alto voice, relaxed, natural, pleasant",
 "Adult woman, soul singer with a warm, full voice, natural, calm",
 "Adult woman, soft and warm singing voice, close and intimate, natural, not whispering",
 "Adult woman, rich mezzo voice, clear, natural, confident",
 "Adult woman, easy listening singer, smooth and warm, natural, pleasant",
 "Adult woman, dark and velvety singing voice, natural, gentle",
 "Adult woman, folk singer, plain, warm and natural voice"]
MEN = ["Moderately pitched singing voice of an adult man, natural, pleasant",
 "Adult man, a pop singer with a light and clear tenor voice, natural, pleasant",
 "Adult man, warm baritone singing voice, natural, relaxed",
 "Adult man, bright and youthful tenor voice, energetic, natural",
 "Adult man, soul singer, smooth and full voice, natural, calm",
 "Adult man, soft and close singing voice, natural, gentle, not whispering",
 "Adult man, rock singer, strong and open voice, natural, not rough",
 "Adult man, easy listening singer, rich and mellow voice, natural, pleasant"]
SAY = {"high": HIGH, "warm": WARM, "men": MEN}[KIND]
TEXT = json.load(open(os.environ.get("TEXTS") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "sentences.json"))); WHICH = [int(i) for i in os.environ.get("SENTENCES", "0 1").split()]
M = Qwen3TTSModel.from_pretrained(os.environ["MODEL"], device_map="cuda:0", dtype=torch.bfloat16, attn_implementation="sdpa")
os.makedirs(OUT, exist_ok=True); torch.manual_seed(1000 + TAKE)
for t in WHICH:
    text = TEXT[t]
    wavs, sr = M.generate_voice_design(text=[text] * len(SAY), language=["English"] * len(SAY), instruct=SAY)
    for i, w in enumerate(wavs): sf.write(f"{OUT}/v{i}-t{t}-{TAKE}.wav", w, sr); print(f"v{i}-t{t}-{TAKE}", len(w) / sr, sr, flush=True)
