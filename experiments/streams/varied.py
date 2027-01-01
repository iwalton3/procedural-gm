"""What the kinds of a genre are like in the numbers of tools/ear: python3 experiments/streams/varied.py <genre> <folder of ear.py or ours.py>..."""
import pathlib, sys
import numpy as np
ROOT = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / 'tools/ear'))
from ear import KEYS, folder, REFS
genre, *mine = sys.argv[1:]; SHOW = ('hits', 'sparse', 'chords', 'loop_s', 'loop', 'body', 'warm', 'bite', 'wide_mid', 'noisy', 'hang', 'climb'); print(' ' * 12 + ''.join(n.rjust(9) for n in SHOW))
row = lambda name, X, f: print(name.ljust(12) + ''.join(f'{f(X[:, KEYS.index(n)]):9.2f}' for n in SHOW))
X = folder(REFS / genre)[1]; row('real', X, np.nanmedian); row(' from', X, lambda x: np.nanpercentile(x, 10)); row(' to', X, lambda x: np.nanpercentile(x, 90))
for m in mine:
    names, X, _ = folder(m); kinds = {}
    for n, x in zip(names, X): kinds.setdefault(n.split('-')[0].rstrip('0123456789'), []).append(x)
    for k, x in kinds.items(): row(k, np.array(x), np.nanmedian)
