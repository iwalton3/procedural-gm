"""HF_HUB_OFFLINE=1 MODEL=<folder of the speech model, see twins.py> <python of its env> experiments/consonants/ceiling-say.py <folder>/said   the lines of ceiling.mjs said by made-up adults, six of every kind, three takes. SLOW=1: three more, like a march. Then the recogniser writes picks.json (ceiling-heard.py), then ceiling.py. Nothing of it goes into the project"""
import sys, os, json, torch, soundfile as sf; from qwen_tts import Qwen3TTSModel
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'twins.py')).read(); ns = {}; exec(src[src.index('W = "Adult'):src.index('if os.environ.get("QUICK")')], ns); PEOPLE = ns['PEOPLE']
LINES = {"m1": "The fig can wade around the knot.", "m2": "The rug may need the blind to wait.", "w1": "The kite will choke the bread with rope.", "w2": "The plate can shake the bride with tape.", "v1": "A plant may knock the crab with shade.", "v2": "A saint could wreck the tub with food.", "h1": "The sand will bite the shed with cake.", "h2": "The wind can meet the slide with rock."}
KIND = {"m": "man", "w": "warm", "v": "warm", "h": "high"}; OUT = sys.argv[1]; SLOW = bool(os.environ.get("SLOW")); torch.manual_seed(4200 if SLOW else 4100)
m = Qwen3TTSModel.from_pretrained(os.environ["MODEL"], device_map="cuda:0", dtype=torch.bfloat16, attn_implementation="sdpa")
for take in range(3*SLOW, 3+3*SLOW):
    jobs = [(i, n) for i in LINES for n in PEOPLE if n.startswith(KIND[i[0]])]
    for a in range(0, len(jobs), 16):
        J = jobs[a:a+16]; w, sr = m.generate_voice_design(text=[LINES[i] for i, _ in J], language=["English"]*len(J), instruct=[PEOPLE[n]+(", unhurried, in a slow and steady rhythm like a march, every word on its own beat" if SLOW else ", in a steady rhythm, every word clearly said" if take else "") for _, n in J])
        for (i, n), x in zip(J, w): sf.write(f"{OUT}/{i}-{n}-{take}.wav", x, sr)
        print(take, a, flush=True)
json.dump(LINES, open(OUT+"/lines.json", "w"))
