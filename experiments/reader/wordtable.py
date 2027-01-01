"""HF_HUB_OFFLINE=1 python3 experiments/reader/wordtable.py <phones.json> <out.npz> [how many words]   12 numbers for every word: the words of the texts, and the commonest others, out of the word table of GPT-2, by its main directions"""
import sys, json, re, glob, os; import numpy as np; from safetensors import safe_open
PH, OUT = sys.argv[1:3]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 6000; H = glob.glob(os.path.expanduser("~/.cache/huggingface/hub/models--gpt2/snapshots/*/"))[0]
import torch
f = [x for x in glob.glob(H+"*") if x.endswith("model.safetensors")]; W = (safe_open(f[0], "np").get_tensor("wte.weight") if f else torch.load(H+"pytorch_model.bin")["wte.weight"].numpy()).astype(np.float32); V = json.load(open(H+"vocab.json")); from transformers import GPT2TokenizerFast; tk = GPT2TokenizerFast.from_pretrained(H)
own = {w["t"] for t in json.load(open(PH)) for w in t}; common = [k[1:].lower() for k, i in sorted(V.items(), key=lambda q: q[1]) if re.fullmatch("Ġ[A-Za-z']{1,14}", k)]; words = list(dict.fromkeys([*[w for w in common if w in own], *sorted(own), *common]))[:N]
E = np.stack([W[tk.encode(" "+w)].mean(0) for w in words]); E = E/np.linalg.norm(E, axis=1, keepdims=True); m = E.mean(0); u, s, vt = np.linalg.svd(E-m, full_matrices=False); Z = (E-m)@vt[:12].T; Z = Z/Z.std(0).mean()/1.2; print(len(words), "words;", round(float((s[:12]**2).sum()/(s**2).sum()), 3), "of the spread in 12 directions"); np.savez(OUT, words=np.array(words), vec=np.clip(Z, -3, 3).astype(np.float32))
for q in ("kitchen", "monday", "never", "running", "red", "question"):
    if q in words: i = words.index(q); d = ((Z-Z[i])**2).sum(1); print(q, "->", [words[j] for j in np.argsort(d)[1:7]])
