"""<python with laion_clap> experiments/singing/clap.py <checkpoint.pt>   can CLAP (music_audioset_epoch_15) judge a voice? 1. who sings: men and women of ours, against two sentences. 2. 42 pairs from the blind pages with a clear pick (judge.py), by many pairs of sentences. By chance 21 +- 3. Only our own clips, on this machine. With folders after the checkpoint: how much of a woman the voices in each of them are."""
import sys, pathlib, re, subprocess, numpy as np, warnings; warnings.filterwarnings('ignore'); CK, DIRS = sys.argv[1], sys.argv[2:]; sys.argv = sys.argv[:1]
import torch, laion_clap; ROOT = pathlib.Path(__file__).resolve().parents[2]
_l = torch.load; torch.load = lambda *a, **k: _l(*a, **{**k, 'weights_only': False})
m = laion_clap.CLAP_Module(enable_fusion=False, amodel='HTSAT-base'); m.load_ckpt(CK, verbose=False) if 'verbose' in m.load_ckpt.__code__.co_varnames else m.load_ckpt(CK)
def wav(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
def hear(p):
    x = wav(p); w = 480000; parts = [x[a:a+w] for a in range(0, max(1, len(x)-w//2), w//2)]; parts = [np.pad(q, (0, w-len(q))) if len(q) < w else q for q in parts]; e = m.get_audio_embedding_from_data(x=np.stack(parts), use_tensor=False).mean(0); return e/np.linalg.norm(e)
def say(L): e = m.get_text_embedding(L, use_tensor=False); return e/np.linalg.norm(e, axis=1, keepdims=True)
if DIRS:
    T = [say(p) for p in (['male singer', 'female singer'], ['a man singing', 'a woman singing'], ['a man singing falsetto', 'a woman singing'], ['synthetic robotic vocals', 'natural human vocals'])]
    print('woman over man, two ways of saying it; woman over a man in falsetto; human over robot (times 100, mean over the files)')
    for d in DIRS: X = np.stack([hear(p) for p in sorted(pathlib.Path(d).glob('*.wav'))]); print(pathlib.Path(d).name.ljust(14), len(X), ' '.join(f'{100*(X@(t[1]-t[0])).mean():+6.1f} +-{100*(X@(t[1]-t[0])).std()/len(X)**.5:.1f}' for t in T))
    sys.exit()
E = {}; at = lambda p: E.setdefault(str(p), hear(p))
PAIRS = re.search(r'PAIRS = """(.*?)"""', (ROOT/'experiments/singing/judge.py').read_text(), re.S)[1].split('|'); clip = lambda g, x: ROOT/'listening'/g.split('/')[0]/'audio'/f"{g.split('/')[1]}-{x}.mp3"
W = [('male singer', 'female singer'), ('a man singing', 'a woman singing'), ('male vocals a cappella', 'female vocals a cappella')]
S = [('solo/man', 'm'), ('women/five-e', 'm'), ('one-person/kind-b', 'm'), *[(f'solo/{k}', 'w') for k in ('bright', 'warm', 'soft', 'lively', 'far')], ('women/five-a', 'w'), ('found/mirror2-a', '?'), ('found/mirror2-b', '?'), ('found/mirror2-c', '?'), ('found/sack-a', '?'), ('found/sack-b', '?'), ('open/moon-a', '?'), ('open/moon-b', '?'), ('open/moon-c', '?')]
for a, b in W:
    T = say([a, b]); print(f'\n{b} minus {a}, times 100:'); print('  '.join(f"{f} [{s}] {100*float(at(ROOT/'listening'/f.split('/')[0]/'audio'/(f.split('/')[1]+'.mp3'))@(T[1]-T[0])):+.1f}" for f, s in S))
Q = [('a real human singer', 'a robot voice'), ('natural singing voice', 'synthetic singing voice'), ('a beautiful clear female voice', 'a strange distorted voice'), ('professional female singer', 'vocoder'), ('human female vocals', 'text to speech, vocaloid'), ('female singer', 'male singer'), ('clear vocals', 'muffled vocals'), ('healthy voice', 'hoarse breathy voice'), ('pop singer in a studio', 'cartoon character chipmunk voice')]
P = [(clip(p.split()[0], p.split()[1]), clip(p.split()[0], p.split()[2])) for p in PAIRS]; print('\npairs where the preferred clip gets more, of', len(P)); tot = np.zeros(len(P))
for g, b in Q:
    T = say([g, b]); d = np.array([(at(x)-at(y))@(T[0]-T[1]) for x, y in P]); tot += d/d.std(); print(f'{(d > 0).sum():3d}  {g} / {b}')
print(f'{(tot > 0).sum():3d}  all of them together')
