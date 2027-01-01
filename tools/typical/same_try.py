"""python3 -I tools/typical/same_try.py <file.json> [women|men] [train|held] [sets]   changes to our singers, one after another, on the words of real singers (same) and on songs of the radio: does more arrive? {"name": {"tune": ..., "as": ..., "habits": ...}, ...}; the first one is what all others are held against, singer by singer.
Two thirds of the singers are for trying, one third is held back until the end. For docs/research/same-words.md, part 4. Prints pooled numbers only; the sounds are taken away again after they were heard."""
import sys, os, json, shutil, tempfile; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import same_words as S, numpy as np, concurrent.futures as cf, subprocess, collections; from same_words import WORK
ROOT = S.pathlib.Path(__file__).resolve().parents[2]; OWN = str(os.getpid()); TRY = WORK/"try"/OWN      # two of these at once must not take each other's sounds away
def split(sex):
    """every third singer, in the order of how many of our words arrive today, is held back"""
    f = WORK/"split.json"
    if not f.exists():
        A = S.score(S.tokens("now")); f.write_text(json.dumps({g: {"held": [w for i, w in enumerate(sorted((k[1] for k in A if k[0] == g), key=lambda w: A[g, w])) if i % 3 == 1], "train": [w for i, w in enumerate(sorted((k[1] for k in A if k[0] == g), key=lambda w: A[g, w])) if i % 3 != 1]} for g in ("women", "men")}))
    return json.loads(f.read_text())[sex]
def sing(ways, singers, sets, procs=int(os.environ.get("PROCS", 14))):
    f = tempfile.NamedTemporaryFile("w", suffix=".json", delete=False); json.dump(dict(ways={f"{OWN}/{n}": w for n, w in ways.items()}, singers=singers, sets=sets), f); f.close(); P = [subprocess.Popen(["node", str(ROOT/"experiments/singing/same-words.mjs"), "try", f.name, f"{i+1}/{procs}"], stderr=subprocess.PIPE, text=True) for i in range(procs)]; bad = [p.communicate()[1] for p in P]; os.unlink(f.name)
    if any(p.returncode for p in P): sys.exit(next(b for b in bad if b)[-1500:])
NET = None
def heard(name, set_, P, keep=False):
    """what the recognizer writes for every piece, and the chance per letter that it gives the known words"""
    import torch; global NET; NET = NET or S.ears(); net, C, SYM, decode, ed = NET; net.to("cuda"); up = {y: i for i, y in enumerate(SYM) if y.upper() == y or y == " "}; L = sorted(P, key=lambda p: p["b"]-p["a"]); R = {}
    with cf.ThreadPoolExecutor(12) as ex: X = list(ex.map(lambda p: S.load16(TRY/name/set_/f"{p['id']}.flac"), L))
    for i in range(0, len(L), 12):
        Q, Z = L[i:i+12], [np.pad((x-x.mean())/(x.std()+1e-7), (1600, 1600)) for x in X[i:i+12]]; n = [len(z)//320 for z in Z]; m = max(map(len, Z))
        with torch.no_grad(), torch.autocast("cuda", torch.float16): G = net(torch.tensor(np.stack([np.pad(z, (0, m-len(z))) for z in Z])).float().cuda()).logits.float().log_softmax(-1)
        T = [[SYM.index(c.lower()) for c in " ".join(p["words"])] for p in Q]; loss = torch.nn.functional.ctc_loss(G.transpose(0, 1), torch.tensor(sum(T, [])).cuda(), torch.tensor([min(G.shape[1], k) for k in n]), torch.tensor([len(t) for t in T]), blank=C.pad_token_id, reduction="none").cpu().numpy(); G = G.cpu().numpy()
        for p, g, k, l, t in zip(Q, G, n, loss, T): R[p["id"]] = dict(heard=S.tidy(S.written(g[5:k], SYM, C.pad_token_id)), sure=float(-l/len(t)))
    if not keep: shutil.rmtree(TRY/name/set_)
    return R
ALIKE = S.Alike()
def one(a): p, h = a; J = S.judged_from({p["id"]: dict(h, old="", known=[])}, [p], ALIKE)[0]; q = S.arrived([s[1:] for s in p["sounds"]], h["heard"]); return J[1], [dict(who=p["singer"], ph=pl[1], at=pl[2], w=pl[0], ok=bool(J[1][pl[0]] or x[0]), word=bool(J[1][pl[0]]), instead=x[1].strip()) for pl, x in zip(S.place(p), q)]
def judge(R, P):
    """per singer: percent of words that arrive, percent whose sounds all arrive, chance per letter; and every sound"""
    L = [p for p in P if p["id"] in R]; W = collections.defaultdict(list); F = collections.defaultdict(list); T = []; C = collections.defaultdict(list)
    for p, (ok, q) in zip(L, POOL.map(one, [(p, R[p["id"]]) for p in L], chunksize=3)):
        w = p["singer"]; W[w] += list(ok); C[w].append((R[p["id"]]["sure"], len(ok))); T += q; G = collections.defaultdict(list); [G[x["w"]].append(x) for x in q]; F[w] += [S.fine(x) for x in G.values()]
    return {w: (100*np.mean(W[w]), 100*np.mean(F[w]), np.average([c for c, _ in C[w]], weights=[n for _, n in C[w]])) for w in W}, T
DICE = [int(d) for d in os.environ.get("DICE", "0,1000,2000").split(",")]
def table(ways, sex, which, sets):
    """every change is sung with several throws of the dice (small movements of pitch and time), each against the same throw without it: one throw alone moves the result by a point"""
    singers = split(sex)[which]; out = {}; first = next(iter(ways)); P = {s: [p for p in S.pieces_of("" if s == "same" else s) if p["singer"] in singers] for s in sets}
    for names in [list(ways)[i:i+6] for i in range(0, len(ways), 6)]:
        sing({f"{n}@{d}": dict(ways[n], dice=d) for n in names for d in DICE}, singers, sets)
        for n in names:
            for s in sets:
                Q = [judge(heard(f"{n}@{d}", s, P[s]), P[s]) for d in DICE]; out[n, s] = ({(w, i): v for i, q in enumerate(Q) for w, v in q[0].items()}, [t for q in Q for t in q[1]])
            [shutil.rmtree(TRY/f"{n}@{d}") for d in DICE]
    print(f"{sex}, {len(singers)} singers ({which})   change against `{first}`: words, words whose sounds arrive, points: mean of singers +- its error (singers up / down); chance per letter"); D = {}
    for name in ways:
        line = f"{name:22}"
        for s in sets:
            a, b = out[first, s][0], out[name, s][0]; d = np.array([np.mean([np.subtract(b[w, i], a[w, i]) for i in range(len(DICE))], 0) for w in singers if (w, 0) in a]); e = d.std(0, ddof=1)/np.sqrt(len(d)); D[name, s] = d
            line += f"  {s}: "+(" ".join(f"{np.mean([v[i] for v in b.values()]):.1f}" for i in (0, 1)) if name == first else f"{d[:, 0].mean():+.1f} +- {e[0]:.1f} ({(d[:, 0] > 0).sum()}/{(d[:, 0] < 0).sum()}), {d[:, 1].mean():+.1f} +- {e[1]:.1f}, {1000*d[:, 2].mean():+.0f} +- {1000*e[2]:.0f}")
        print(line, flush=True)
    (WORK/"tried").mkdir(exist_ok=True); (WORK/"tried"/f"{S.pathlib.Path(sys.argv[1]).stem}-{sex}-{which}.json").write_text(json.dumps({f"{n}|{s}": d.tolist() for (n, s), d in D.items()})); return out
def both(way, *files):
    """the held-back women and men together, from work/same-words/tried/: fewer than five singers are never reported alone"""
    d = np.concatenate([json.loads((WORK/"tried"/f"{f}.json").read_text())[f"{way}|same"] for f in files]); assert len(d) >= 5; q = np.percentile(d[:, :2], [50, 25, 75], 0); print(f"{way}, {len(d)} singers: words {q[0, 0]:+.1f} [{q[1, 0]:+.1f}, {q[2, 0]:+.1f}] ({(d[:, 0] > 0).sum()} up, {(d[:, 0] < 0).sum()} down), words whose sounds arrive {q[0, 1]:+.1f} [{q[1, 1]:+.1f}, {q[2, 1]:+.1f}]")
def songs(folder, *names):
    """what words-of.mjs sang, <name><throw of the dice>/<song>-<name>.wav, scored as above: a letter that was held is one letter. Each change against the first name, song by song"""
    import torch, collections; net, C, SYM, decode, ed = S.ears(); net.to("cuda"); D = S.pathlib.Path(folder); R = collections.defaultdict(lambda: collections.defaultdict(list)); alike = S.Alike()
    for n in names:
        for d in sorted(x for x in D.iterdir() if x.name.rstrip("0123456789") == n):
            for f in sorted(d.glob("*.txt")):
                W = S.clean(f.read_text()).split(); x = S.load16(f.with_suffix(".wav"))
                with torch.no_grad(): H = S.tidy(S.written(net(torch.tensor((x-x.mean())/(x.std()+1e-7))[None].float().cuda()).logits[0].float().cpu().numpy(), SYM, C.pad_token_id))
                G = "".join(c for c, _ in H).split(); Q = S.pairs(W, G, lambda a, b: 0 if alike(a, b) else .7+.6*(1-S.same(a, b))); R[n][f.stem.split("-")[0]].append((100*sum(i is not None and j is not None and alike(W[i], G[j]) for i, j in Q)/len(W), 100*ed("".join(G), "".join(W))/len("".join(W))))
    a = R[names[0]]
    for n in names: b = R[n]; d = np.array([np.mean(b[k], 0)-np.mean(a[k], 0) for k in a]); e = d.std(0, ddof=1)/np.sqrt(len(d)); print(f"{n:14} words {np.mean([np.mean(v, 0)[0] for v in b.values()]):.1f}%, letters wrong {np.mean([np.mean(v, 0)[1] for v in b.values()]):.1f}%   change {d[:, 0].mean():+.1f} +- {e[0]:.1f} ({(d[:, 0] > 0).sum()} songs up, {(d[:, 0] < 0).sum()} down), letters {d[:, 1].mean():+.1f} +- {e[1]:.1f}")
def sounds(out, first, names, sets, least=.8):
    """for each change the sounds that arrive more or less often, both sets together"""
    for n in names:
        a, b = [collections.defaultdict(list) for _ in range(2)]
        for s in sets: [q[t["ph"], t["at"]].append(t["ok"]) for q, k in ((a, first), (b, n)) for t in out[k, s][1]]
        d = sorted(((np.sum(b[k])-np.sum(a[k]), k) for k in a), key=lambda x: -abs(x[0]))[:9]; print(f"{n:22}  "+", ".join(f"{k[0]} {k[1]} {100*np.mean(a[k]):.0f} > {100*np.mean(b[k]):.0f} ({c/len(DICE):+.0f})" for c, k in d if abs(c)/len(DICE) > 1.5))
if __name__ == "__main__" and sys.argv[1] in ("songs", "both"): dict(songs=songs, both=both)[sys.argv[1]](*sys.argv[2:]); sys.exit()
if __name__ == "__main__":
    POOL = cf.ProcessPoolExecutor(8); list(POOL.map(int, range(64))); f, sex, which, sets = (sys.argv[1:]+["women", "train", "same,radio"][len(sys.argv)-2:])[:4]; ways = json.loads(open(f).read()); sets = sets.split(","); o = table(ways, sex, which, sets); shutil.rmtree(TRY, ignore_errors=True); print(); sounds(o, next(iter(ways)), list(ways)[1:], sets)
