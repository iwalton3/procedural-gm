"""python3 experiments/consonants/fallsover.py name=<folder> ...   where a consonant falls over the edge: for both lines of every pair of places.json, firsts.json, clusters.json, trains.json (T R against D R, CH, SH and T), glides.json (L R W Y), ells.json (L behind a stop), noses.json (M N NG before a last stop), dees.json (D and T behind a vowel) pinside.json (P inside a word), lastd.json and lastp.json (the last B D G and P of a line), anded.json (a last D inside a line), tapped.json (a last T before a vowel), % of voices whose own text is likelier than its twin, and the lowest quarter of the odds (nats). Pairs that are nowhere under 95 % are left out; ALL=1: all. JSON=file: every single one. BEDS=<folder of sing.mjs with MIX=1>: over the band of these songs, as loud under the voice as there; both words of a pair and all ways get the same piece of it"""
import sys, os, glob, json, re, zlib, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+'/../../tools'); A = sys.argv[1:]; sys.argv = ['']; import numpy as np, torch, soundfile as sf; from scipy.signal import resample_poly; from hear import net, SYM, C
dev = 'cuda' if torch.cuda.is_available() else 'cpu'; net.to(dev); T = {t[1]: t for l in ('places.json', 'firsts.json', 'clusters.json', 'trains.json', 'glides.json', 'ells.json', 'noses.json', 'dees.json', 'pinside.json', 'lastd.json', 'lastp.json', 'anded.json', 'tapped.json') for t in json.load(open(HERE+'/'+l))}; loud = lambda x, sr: np.sqrt(np.percentile((x[:len(x)//(sr//50)*(sr//50)].reshape(-1, sr//50)**2).mean(1), 90)); norm = lambda t: re.sub("[^a-z' ]", '', t.lower()).strip(); R = {}
BED = []
for f in sorted(glob.glob(os.environ.get('BEDS', '/none')+'/*-mix.wav')):
    m, sr = sf.read(f, dtype='float32'); v, _ = sf.read(f.replace('-mix.', '-voice.'), dtype='float32'); m, v = [q if q.ndim == 1 else q.mean(1) for q in (m, v)]; k = min(len(m), len(v)); b = m[:k]-v[:k]; BED.append((resample_poly(b, 160, 441), loud(v[:k], sr)))
def over(x, who):
    """x at 16 kHz with a piece of band under it"""
    if not BED: return x
    r = zlib.crc32(who.encode()); b, v = BED[r % len(BED)]; at = (r >> 8) % max(1, len(b)-len(x)-16000); return x+b[at+8000:at+8000+len(x)]*loud(x, 16000)/v
for a in A:
    n, D = a.split('=', 1); R[n] = collections.defaultdict(dict)
    for f in [f for d in D.split(',') for f in sorted(glob.glob(d+'/*-[ab].wav'))]:
        b = os.path.basename(f)[:-4].split('-')
        if b[0] not in T: continue
        x, sr = sf.read(f, dtype='float32'); x = x if x.ndim == 1 else x[:, 0]; x = resample_poly(x, 160, 441) if sr == 44100 else resample_poly(x, 2, 3); x = over(np.pad(x, 1600).astype(np.float32), b[0]+b[1]); x = (x-x.mean())/(x.std()+1e-7)
        with torch.no_grad(): lp = net(torch.tensor(x)[None].to(dev)).logits.float().log_softmax(-1).cpu().transpose(0, 1)
        o = [-float(torch.nn.functional.ctc_loss(lp, torch.tensor([[SYM.index(c) for c in norm(s)]]), torch.tensor([lp.shape[0]]), torch.tensor([len(norm(s))]), blank=C.pad_token_id, reduction='sum')) for s in T[b[0]][2:4]]; R[n][b[0], b[2]][b[1]+(f.split('/')[-2] if 'SEEDS' in os.environ else '')] = o[0]-o[1] if b[2] == 'a' else o[1]-o[0]
if __name__ == '__main__':
    r = lambda q: 100*np.mean([v > 0 for v in q.values()]) if q else np.nan; low = lambda q: np.percentile(list(q.values()), 25) if q else np.nan; n0 = list(R)
    for i, t in T.items():
        if not any((i, 'a') in R[n] for n in n0): continue
        for s, w, o in (('a', t[4], t[5]), ('b', t[5], t[4])):
            if os.environ.get('ALL') or any(r(R[n][i, s]) < 95 for n in n0): print(f"{t[0]:9s} {w:6s} as {o:6s} "+' | '.join(f"{n} {r(R[n][i, s]):3.0f} % {low(R[n][i, s]):+5.1f}" for n in n0))
    if os.environ.get('JSON'): json.dump({n: {'-'.join(k): v for k, v in q.items()} for n, q in R.items()}, open(os.environ['JSON'], 'w'))
