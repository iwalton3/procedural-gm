"""What is known about every clip of mouths.py as somebody reading aloud: load(npz, texts) -> clips; texts as syl.mjs writes them. Used by consensus.py, naturalness.py and accents.py. TTS=<scratch folder> with texts.json (96 lines), qtexts.json (30 more)."""
import sys, os, json, re, collections; import numpy as np
S = os.environ["TTS"]; HERE = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(HERE, "../made-up/prosody.py")).read()
G = {}; exec(src[src.index("V = set("):src.index("def plan(t)")].replace("T = json.load(open(sys.argv[1])); ", ""), G); VOW, SMALL, MUTE = G["V"], G["SMALL"], G["MUTE"]
def plan(T):
    """the sounds of a text with their syllable, word and sentence"""
    out = []; at = 0
    for q, l in enumerate(T):
        W = [w for w in l["words"] if w["syl"]]; k = 0
        for wi, w in enumerate(W):
            for i, s in enumerate(w["syl"]):
                nuc = next((j for j, p in enumerate(s["ph"]) if p in VOW), 0)
                for j, p in enumerate(s["ph"]): out.append(dict(p=p, j=j-nuc, vow=j == nuc, q=q, k=k, w=wi, word=w["w"].lower(), i=i, many=len(w["syl"]), heavy=(s["heavy"] == 1 or (len(w["syl"]) == 1 and s["heavy"] != 0)), small=w["w"].lower() in SMALL, stop=l["end"], n=sum(len(x["syl"]) for x in W), nw=len(W), at=at, coda=len(s["ph"])-nuc-1, onset=nuc))
                k += 1; at += 1
    return out
TEXTS = {w: json.load(open(f"{S}/{f}")) for w, f in (("l", "texts.json"), ("q", "qtexts.json"))}; PLANS = {(w, t): plan(x) for w, X in TEXTS.items() for t, x in enumerate(X)}
def load(f, which, kind):
    """clips: { text, voice, kind, pl: vowels, d: seconds of every sound, vow: index of vowels, y: (syllables, 5) half steps over the middle of the clip, g: (syllables, 5) dB, gap: seconds of silence before every syllable }"""
    D = np.load(f, allow_pickle=True); W, N, M = D["what"], D["num"], D["more"]; b = np.flatnonzero(np.r_[True, W[1:, 0] != W[:-1, 0], True]); out = []; bad = 0
    for a, z in zip(b, b[1:]):
        v, t = W[a, 0].split("-")[:2]; pl = PLANS[which, int(t[1:])]
        if [x.replace("NG", "N") for x in W[a:z, 1]] != [x["p"].replace("NG", "N") for x in pl]: bad += 1; continue
        m = M[a:z].astype(float); d = N[a:z, 0].astype(float); vow = np.array([i for i, x in enumerate(pl) if x["vow"]]); y = 12*np.log2(np.maximum(m[vow, :5], 40)); y -= np.median(y[:, 2]); g = m[vow, 5:10]; g = g-np.median(g[:, 2]); start = m[:, 10] < .015; gap = np.zeros(len(pl))
        out.append(dict(text=(which, int(t[1:])), voice=int(v[1:]), kind=kind, pl=pl, d=d, vow=vow, y=y, g=g, starts=start, S=D["S"][a:z] if False else None))
    if bad: print(f, "left out", bad, "of", len(b)-1, file=sys.stderr)
    return out
HELD_T = lambda c: c["text"][1] % 3 == 2
HELD_V = lambda c: c["voice"] in (2, 5)
def theirs(kinds=("warm", "man", "high")):
    c3 = os.path.join(S, "../c3"); tts = os.path.join(S, "../tts"); out = []
    for k in kinds:
        out += load(f"{c3}/{k}.npz", "l", k)
        if os.path.exists(f"{tts}/{k}.npz"): out += load(f"{tts}/{k}.npz", "q", k)
    return out
def ours(name="o", kinds=("warm", "man", "high")): return [c for k in kinds for w, x in (("lines", "l"), ("q", "q")) for f in [f"{S}/{name}-{k}-{w}.npz"] if os.path.exists(f) for c in load(f, x, k)]
