"""python3 experiments/rock/cut.py <folder>   keeps 80 s from the middle of every wav that wavs.mjs wrote, with the arc of the whole song beside it, and removes the wav."""
import pathlib, sys
import numpy as np, soundfile as sf
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'tools/ear'))
from arc import arc
for w in sorted(pathlib.Path(sys.argv[1]).glob('ear*.wav')):
    x, _ = sf.read(w, dtype='float32'); a = max(0, len(x) // 2 - 40 * 44100); sf.write(w.with_suffix('.flac'), x[a:a + 80 * 44100], 44100, subtype='PCM_16'); np.savez_compressed(w.with_suffix('.arc.npz'), **arc(x)); w.unlink()
