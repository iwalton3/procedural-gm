#!/usr/bin/env python3
"""python3 experiments/v2-house/hear.py <tools/ear folder> <folder of wave files>   cuts whole songs as the recordings in refs/genres are cut: 80 seconds from the middle, and the arc of the whole. The wave files go."""
import pathlib, sys
import numpy as np, soundfile as sf
sys.path.insert(0, sys.argv[1]); from arc import arc
for w in sorted(pathlib.Path(sys.argv[2]).glob('*.wav')):
    x, sr = sf.read(w, dtype='float32'); a = max(0, len(x) // 2 - 40 * sr); sf.write(w.with_suffix('.flac'), x[a:a + 80 * sr], sr, subtype='PCM_16'); np.savez_compressed(w.with_suffix('.arc.npz'), **arc(x)); w.unlink()
