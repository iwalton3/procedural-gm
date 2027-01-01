"""python3 experiments/singing/letters.py <folder> [folder ...] [-v]   what a recognizer (offline) makes of the words of letters.mjs. It has to choose among all words that rhyme, as people do in a rhyme test: for each it is asked how likely it is to be written.
Prints for every sound the percent heard as itself (long / short / spoken) in each way of singing, alone and 4 dB over a band, and what it is taken for. "even" takes out that it likes some letters more than others, whatever it hears. More folders: only the changes against the first."""
import sys, pathlib, json, collections; ROOT = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT/"tools"))
import numpy as np, torch; from hear import net, decode, SYM, C as CONF; from scipy.signal import resample_poly
dev = "cuda" if torch.cuda.is_available() else "cpu"; net.to(dev); BARE = {"start-ee": ["eep"], "start-ay": ["ay"], "start-o": ["op"], "join-ay": ["ay"], "join-i": ["ill"]}; loud = lambda x: float(np.sqrt(np.mean(x**2)))
def said(g, s):
    """the ways to write it. A first S or T may stick to the word before: "the snay" is "thus nay", and has its S all the same."""
    soft = {"sp": "b", "st": "d", "sk": "g", "sc": "g"}.get(s[:2]); rest = [s[1:]]+([soft+s[2:]] if soft else []); stuck = {"s": ("thus", "this", "that's"), "t": ("that",)}.get(s[0], ()) if g[0] in "sj" and s[1] != "h" else ()
    return [f"the {s} again"]+[f"{w} {r} again" for w in stuck for r in rest]
def choices(every):
    """for each group, [sound, sentence]: what may be answered. Clusters may also be heard as one consonant, and any consonant as none."""
    G = collections.defaultdict(list)
    for g, c, _, sp in every: G[g] += [(c, s) for s in sp if (c, s) not in G[g] and c != "DH"]
    single = lambda g: G["start-ay"] if g == "join-ay" else [(c, s.replace("eep", "ill")) for c, s in G["start-ee"] if s.endswith("eep")] if g == "join-i" else [(c, "l"+s[1:]) for c, s in G["end-i"] if s[0] == "r"] if g == "last-i" else []
    return {g: [(c, t) for c, s in q+single(g)+[("-", b) for b in BARE.get(g, [])] for t in said(g, s)] for g, q in list(G.items())}
@torch.no_grad()
def scores(X, words):
    """log likelihood of every candidate for every clip. words: one list of texts per clip"""
    n = [len(x)//320 for x in X]; L = max(map(len, X)); Z = torch.tensor(np.stack([np.pad((x-x.mean())/(x.std()+1e-7), (0, L-len(x))) for x in X])).float().to(dev); lp = net(Z).logits.float().log_softmax(-1); out = []
    I = [i for i, w in enumerate(words) for _ in w]; T = [[SYM.index(q) for q in t] for w in words for t in w]; l = torch.nn.functional.ctc_loss(lp[I].transpose(0, 1), torch.tensor(sum(T, [])).to(dev), torch.tensor([min(lp.shape[1], n[i]) for i in I]), torch.tensor([len(t) for t in T]), blank=CONF.pad_token_id, reduction="none").cpu().numpy(); k = 0
    for w in words: out.append(-l[k:k+len(w)]); k += len(w)
    return out, [decode(r.tolist()) for r in lp.argmax(-1).cpu()]
def folder(D):
    """[way, pace, place, group, sound] -> list of (log likelihood of each sound, what it writes when asked freely)"""
    J = json.loads((D/"words.json").read_text()); CH = choices(J["all"]); read = lambda p: resample_poly(np.fromfile(p, np.float32), 160, 441).astype(np.float32); BAND = [read(p) for p in sorted(D.glob("band*.f32"))]; R = collections.defaultdict(list)
    for p in sorted(D.glob("*-*-*.f32")):
        way, pace, who = p.stem.split("-"); ONLY = [a[3:].split(",") for a in sys.argv if a.startswith("-w=")]
        if ONLY and way not in ONLY[0]: continue
        x = np.fromfile(p, np.float32); I = json.loads(p.with_suffix(".json").read_text()); clips = [resample_poly(x[a+int(.2*I["rate"]):b], *((8, 5) if I["rate"] == 10000 else (160, 441))).astype(np.float32) for a, b in I["cut"]]
        for place in ("alone",) if "-q" in sys.argv or not BAND else ("alone", "band"):
            Y = clips if place == "alone" else [z+(b := BAND[(int(who)+i) % len(BAND)][i*2111 % 250000:][:len(z)])*loud(z)/loud(b)*10**(-4/20) for i, z in enumerate(clips)]
            for k in range(0, len(Y), 32):
                W = J["sung"][k:k+32]; S, free = scores(Y[k:k+32], [[s for _, s in CH[w[0]]] for w in W])
                for (g, c, *_), s, f in zip(W, S, free): best = {}; [best.__setitem__(q, max(best.get(q, -1e9), float(v))) for (q, _), v in zip(CH[g], s)]; R[way, pace, place, g, c].append((best, f))
    return R
ALONE = "alone"; same = lambda a, b: a == b or {a, b} == {"TH", "DH"}
def told(R):
    """[way, pace, place, group, sound] -> what was heard, and what is heard when the taste of the recognizer for a letter is taken off: its mean over all sounds of a group"""
    taste = collections.defaultdict(list)
    for (w, p, pl, g, c), q in R.items():
        for b, _ in q: m = np.mean(list(b.values())); [taste[pl, g, k].append(v-m) for k, v in b.items()]
    taste = {k: np.mean(v) for k, v in taste.items()}; return {k: [(max(b, key=b.get), max(b, key=lambda c: b[c]-taste[k[2], k[3], c])) for b, _ in q] for k, q in R.items()}
def table(R, H, B=None):
    ways, paces = [list(dict.fromkeys(k[i] for k in sorted(R, key=lambda k: ["klatt", "radio", "styled", "typical", "warm", "high", "man", "long", "short", "spoken"].index(k[i])))) for i in (0, 1)]; kinds = list(dict.fromkeys(k[3].split("-")[0] for k in R))
    share = lambda H, i, w, p, pl, kind, c: (lambda x: 100*np.mean(x) if x else float("nan"))([same(h[i], c) for k, q in H.items() if k[3].startswith(kind) and k[4] == c and (w is None or k[0] == w) and (p is None or k[1] == p) and k[2] == pl for h in q])
    for kind in kinds:
        S = list(dict.fromkeys(k[4] for k in R if k[3].startswith(kind))); print(f"\n{kind}: percent heard as itself, {'/'.join(paces)}\n"+"sound".ljust(8)+"".join(f"{w:>14}" for w in ways)+f"{'all':>7}{'even':>6}{'band':>6}"+("   before" if B else "")+"   taken for")
        for c in S:
            wrong = collections.Counter(h[0] for k, q in H.items() if k[3].startswith(kind) and k[4] == c and k[2] == "alone" for h in q if not same(h[0], c)); m = sum(len(q) for k, q in H.items() if k[3].startswith(kind) and k[4] == c and k[2] == "alone")
            print(c.ljust(8)+"".join(f"{'/'.join(f'{share(H, 0, w, p, ALONE, kind, c):.0f}' for p in paces):>14}" for w in ways)+f"{share(H, 0, None, None, 'alone', kind, c):7.0f}{share(H, 1, None, None, 'alone', kind, c):6.0f}{share(H, 0, None, None, 'band', kind, c):6.0f}"+(f"{share(B, 0, None, None, 'alone', kind, c):9.0f}" if B else "")+"   "+", ".join(f"{q} {100*v/m:.0f}" for q, v in wrong.most_common(4)))
        print("all".ljust(8)+"".join(f"{'/'.join(f'{np.mean([share(H, 0, w, p, ALONE, kind, c) for c in S]):.0f}' for p in paces):>14}" for w in ways)+"".join(f"{np.mean([share(H, i, None, None, pl, kind, c) for c in S]):{n}.0f}" for i, pl, n in ((0, "alone", 7), (1, "alone", 6), (0, "band", 6)))+(f"{np.mean([share(B, 0, None, None, 'alone', kind, c) for c in S]):9.0f}" if B else ""))
def sweep(N, HS):
    """one column per folder: percent of all, then of short notes and speech alone"""
    ks = list(dict.fromkeys((k[3].split("-")[0], k[4]) for H in HS for k in H)); f = lambda H, kd, c, p: 100*np.mean([same(h[0], c) for k, q in H.items() if k[3].startswith(kd) and k[4] == c and k[1] in p and k[2] == ALONE for h in q] or [np.nan])
    print("".ljust(12)+"".join(f"{n[-13:]:>14}" for n in N)); [print(f"{kd} {c}".ljust(12)+"".join(f"{f(H, kd, c, ('long', 'short', 'spoken')):9.0f} {f(H, kd, c, ('short', 'spoken')):4.0f}" for H in HS)) for kd, c in ks]
    [print(f"{kd} all".ljust(12)+"".join(f"{np.nanmean([f(H, kd, c, ('long', 'short', 'spoken')) for z, c in ks if z == kd]):9.0f} {np.nanmean([f(H, kd, c, ('short', 'spoken')) for z, c in ks if z == kd]):4.0f}" for H in HS)) for kd in dict.fromkeys(z for z, _ in ks)]
if __name__ == "__main__":
    F = [pathlib.Path(a) for a in sys.argv[1:] if a[0] != "-"]; first = None
    if "-q" in sys.argv: sweep([D.name for D in F], [told(folder(D)) for D in F]); sys.exit()
    for D in F:
        R = folder(D); H = told(R); print(f"\n== {D.name}") if len(F) > 1 else None; table(R, H, first); first = first or H
        if "-v" in sys.argv: [print(k, [f for _, f in q][:6]) for k, q in R.items() if k[2] == "alone" and k[1] == "long"]
