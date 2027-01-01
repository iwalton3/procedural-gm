"""HF_HUB_OFFLINE=1 QWEN=<folder with finetuning/ and Qwen3-TTS-12Hz-1.7B-Base> <python of the env qwen3-tts> experiments/hisses/surprise.py <texts.json> <out of again.py> [step ...]   like experiments/speaking/judge.py, but asked only about the 80 ms steps that lie in a changed hiss, and about all 16 codes of the speech model: the first says what is said, the others hold how it sounds. Difference to `theirs`, hiss by hiss (nats), with its error over clips; lower = more like the made-up people. `shifted` shows what the judge makes of nothing. OWN=1: every clip is told its own voice (for whole voices of ours beside people); BY=kind: the 15 codes by sound and kind of voice instead"""
import sys, os, json, glob, warnings, collections; warnings.filterwarnings("ignore"); Q = os.environ["QWEN"]; sys.path.insert(0, Q+"/finetuning"); import torch, numpy as np, soundfile as sf; from dataset import TTSDataset; from qwen_tts import Qwen3TTSModel; from transformers import AutoConfig
def hear(f):
    x, sr = sf.read(f); x = x if x.ndim == 1 else x.mean(1)
    if sr != 24000: from scipy.signal import resample_poly; from math import gcd; g = gcd(24000, sr); x = resample_poly(x, 24000//g, sr//g)
    return x.astype(np.float32)
TX, D0, *S = sys.argv[1:]; TEXT = json.load(open(TX)); SP = json.load(open(D0+"/spots.json")); M = Q+"/Qwen3-TTS-12Hz-1.7B-Base"; W = Qwen3TTSModel.from_pretrained(M, device_map="cuda", dtype=torch.bfloat16, attn_implementation="sdpa"); m = W.model.eval(); tok = m.speech_tokenizer; D = TTSDataset([], W.processor, AutoConfig.from_pretrained(M)); D._load_audio_to_np = lambda f: (hear(f), 24000); names = sorted(SP)
@torch.inference_mode()
def score(step):
    """for every clip: surprise of every code at every 80 ms"""
    out = {}; have = [n for n in names if os.path.exists(f"{D0}/{step}/{n}.wav")]
    for a in range(0, len(have), 12):
        G = have[a:a+12]; X = [hear(f"{D0}/{step}/{n}.wav") for n in G]; C = tok.encode(X, sr=24000).audio_codes; L = []
        for n, c in zip(G, C): t = int(n.split("-t")[1].split("-")[0]); D.data_list = [dict(audio="", text=TEXT[t], audio_codes=c.tolist(), ref_audio=f"{D0}/{step if os.environ.get('OWN') else S[0]}/{n}.wav")]; L.append(D[0])      # told the voice of the untouched clip
        mel = [b["ref_mel"] for b in L]; em = torch.cat([m.speaker_encoder(x.to(m.device).to(m.dtype)) for x in mel])
        for b in L: b["ref_mel"] = b["ref_mel"][:, :8]
        b = {k: v.to(m.device) for k, v in D.collate_fn(L).items()}; e = m.talker.text_projection(m.talker.model.text_embedding(b["input_ids"][:, :, 0]))*b["text_embedding_mask"]; c = m.talker.model.codec_embedding(b["input_ids"][:, :, 1])*b["codec_embedding_mask"]; c[:, 6] = em; e = e+c
        for i in range(1, 16): e = e+m.talker.code_predictor.get_input_embeddings()[i-1](b["codec_ids"][:, :, i])*b["codec_mask"].unsqueeze(-1)
        o = m.talker(inputs_embeds=e[:, :-1].to(m.dtype), attention_mask=b["attention_mask"][:, :-1], output_hidden_states=True); lp = torch.log_softmax(o.logits.float(), -1); y = b["codec_0_labels"][:, 1:]; ok = b["codec_mask"][:, 1:]; first = -lp.gather(-1, y.clamp(min=0)[..., None])[..., 0]; hid = o.hidden_states[0][-1]
        for i, n in enumerate(G):
            h = hid[i][ok[i]]; ids = b["codec_ids"][i][b["codec_mask"][i]]; lg, _ = m.talker.forward_sub_talker_finetune(ids, h); l = torch.log_softmax(lg.float(), -1); rest = -l.gather(-1, ids[:, 1:][..., None])[..., 0]; out[n] = torch.cat([first[i][ok[i]][:, None], rest], 1).cpu().numpy()
    return out
R = {}
def spots(step, n):
    late = .037 if step == "shifted" else 0
    for i, p, a, b in SP[n]:
        v = R[step][n]; k = [q for q in range(len(v)) if min(b+late, (q+1)*.08)-max(a+late, q*.08) > .035]
        if k: yield i, p, v[k].mean(0)
S = S or [s for s in "theirs shifted ours plain r13 r13m b40 b40m fine finem finest block oursblock pulse".split() if os.path.isdir(f"{D0}/{s}")]; keep = {}
for s in S:
    R[s] = score(s); keep[s] = {n: {i: (p, v) for i, p, v in spots(s, n)} if n in R[s] else {} for n in names}
    if s == S[0]: base = keep[s]; print(f"{s}: first code {np.mean([v[0] for q in base.values() for _, v in q.values()]):.2f}, the other 15 together {np.mean([v[1:].sum() for q in base.values() for _, v in q.values()]):.1f} nats in 80 ms", flush=True); continue
    line = []
    if os.environ.get("BY"):
        CL = dict(vowels="AA AE AH AO AY EH ER EY AW IH IY OW OY UH UW", S="S", SH="SH", **{"F TH": "F TH", "Z ZH": "Z ZH", "V DH": "V DH", "CH JH": "CH JH", "P T K": "P T K", "B D G": "B D G", "M N NG": "M N NG", "L R W Y": "L R W Y", "HH": "HH"}); print(s)
        for g, w in CL.items():
            o = []
            for k in "mwh":
                per = collections.defaultdict(list); [per[n].append((v[0]-base[n][i][1][0], v[1:].sum()-base[n][i][1][1:].sum())) for n in names if n.split("-")[0][-1] == k for i, (p, v) in keep[s][n].items() if i in base[n] and p in w.split()]; x = np.array([np.mean(v, 0) for v in per.values()]); o.append(f"{k} {x[:, 0].mean():+5.2f} ({x[:, 0].std()/len(x)**.5:.2f}) {x[:, 1].mean():+6.1f} ({x[:, 1].std()/len(x)**.5:.1f})" if len(x) > 5 else f"{k}   -")
            print(f"   {g:8s}", " | ".join(o), flush=True)
        continue
    for who in ("all", "S SH", "F TH", "Z", "V DH", "CH JH"):
        d = [(n, v[0]-base[n][i][1][0], v[1:].sum()-base[n][i][1][1:].sum()) for n in names for i, (p, v) in keep[s][n].items() if i in base[n] and (who == "all" or p in who.split())]; per = collections.defaultdict(list); [per[n].append((a, c)) for n, a, c in d]; x = np.array([np.mean(v, 0) for v in per.values()])
        if len(x) > 8: line.append(f"{who} {x[:, 0].mean():+.2f} ({x[:, 0].std()/len(x)**.5:.2f}) {x[:, 1].mean():+.1f} ({x[:, 1].std()/len(x)**.5:.1f})")
    print(f"{s:10s}", " | ".join(line), flush=True)
np.savez_compressed(D0+"/surprise.npz", **{s: np.array([np.r_[names.index(n), i, v] for n in names for i, (p, v) in keep[s][n].items()]) for s in keep})
