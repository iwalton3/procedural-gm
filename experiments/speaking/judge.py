"""HF_HUB_OFFLINE=1 QWEN=<folder with finetuning/ and Qwen3-TTS-12Hz-1.7B-Base> <python of the env qwen3-tts> experiments/speaking/judge.py <texts: q, lines or a file.json> <folder>[@N] ...   how likely a speech model finds a reading: every clip goes into its code, and the model, which gets the text and the sound of that very voice, says for every 80 ms how surprised it is (nats, the first of the 16 codes, which holds what is said and how). Lower = more like people read. The same texts and voices in every folder, or the numbers say nothing; between folders of one voice the difference is lengths, tune and loudness. Prints the mean, its error, and the difference to the first folder, clip by clip."""
import sys, os, json, glob, warnings; warnings.filterwarnings("ignore"); Q = os.environ["QWEN"]; sys.path.insert(0, Q+"/finetuning"); import torch, numpy as np, soundfile as sf, librosa; from dataset import TTSDataset; from qwen_tts import Qwen3TTSModel; from transformers import AutoConfig
HERE = os.path.dirname(os.path.abspath(__file__)); TEXT = json.load(open(sys.argv[1] if sys.argv[1].endswith(".json") else HERE+("/q.json" if sys.argv[1] == "q" else "/../made-up/lines.json"))); M = Q+"/Qwen3-TTS-12Hz-1.7B-Base"; W = Qwen3TTSModel.from_pretrained(M, device_map="cuda", dtype=torch.bfloat16, attn_implementation="sdpa"); m = W.model.eval(); tok = m.speech_tokenizer; D = TTSDataset([], W.processor, AutoConfig.from_pretrained(M))
D._load_audio_to_np = lambda f: (lambda x, sr: (librosa.resample(x, orig_sr=sr, target_sr=24000).astype(np.float32), 24000))(*(lambda x, sr: ((x.mean(1) if x.ndim > 1 else x).astype(np.float32), sr))(*sf.read(f)))
@torch.inference_mode()
def score(F):
    out = {}
    for a in range(0, len(F), 16):
        G = F[a:a+16]; X = [D._load_audio_to_np(f)[0] for f in G]; C = tok.encode(X, sr=24000).audio_codes; L = []
        for f, x, c in zip(G, X, C): t = int(os.path.basename(f).split("-t")[1].split("-")[0]); D.data_list = [dict(audio=f, text=TEXT[t], audio_codes=c.tolist(), ref_audio=f)]; L.append(D[0])
        n = max(b["ref_mel"].shape[1] for b in L); mel = [b["ref_mel"] for b in L]; em = torch.cat([m.speaker_encoder(x.to(m.device).to(m.dtype)) for x in mel])
        for b in L: b["ref_mel"] = b["ref_mel"][:, :8]
        b = {k: v.to(m.device) for k, v in D.collate_fn(L).items()}; e = m.talker.text_projection(m.talker.model.text_embedding(b["input_ids"][:, :, 0]))*b["text_embedding_mask"]; c = m.talker.model.codec_embedding(b["input_ids"][:, :, 1])*b["codec_embedding_mask"]; c[:, 6] = em; e = e+c
        for i in range(1, 16): e = e+m.talker.code_predictor.get_input_embeddings()[i-1](b["codec_ids"][:, :, i])*b["codec_mask"].unsqueeze(-1)
        o = m.talker(inputs_embeds=e[:, :-1].to(m.dtype), attention_mask=b["attention_mask"][:, :-1]); lp = torch.log_softmax(o.logits.float(), -1); y = b["codec_0_labels"][:, 1:]; ok = b["codec_mask"][:, 1:]; l = -lp.gather(-1, y.clamp(min=0)[..., None])[..., 0]
        for i, f in enumerate(G): out[os.path.basename(f)] = float(l[i][ok[i]].mean())
    return out
R = {}
for a in sys.argv[2:]:
    d, n = (a.split("@")+[0])[:2]; F = sorted(glob.glob(d+"/v*.wav")); F = F[::max(1, len(F)//int(n))] if int(n) else F; R[a] = score(F); x = np.array(list(R[a].values())); f = R[sys.argv[2]]; both = [k for k in R[a] if k in f]; e = np.array([R[a][k]-f[k] for k in both]); print(f"{os.path.basename(d):24} {len(x):4} clips  surprise {x.mean():.3f} +- {x.std()/len(x)**.5:.3f}"+(f"  against the first {e.mean():+.3f} +- {e.std()/len(e)**.5:.3f}, lower in {100*(e < 0).mean():.0f}%" if a != sys.argv[2] and len(both) > 5 else ""), flush=True)
if os.environ.get("OUT"): json.dump(R, open(os.environ["OUT"], "w"))
