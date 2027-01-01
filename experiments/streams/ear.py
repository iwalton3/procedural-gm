"""Songs by artists, cut like the recordings for tools/ear: python3 experiments/streams/ear.py <folder> <genre> [songs of each kind] [kind,kind]

Writes <folder>/<genre>/<kind>-<n>.flac (80 seconds from the middle) and the arc of the whole song. Then: python3 tools/ear/ear.py set <folder>/<genre> <genre>"""
import concurrent.futures as cf, json, pathlib, subprocess, sys, tempfile
import numpy as np, soundfile as sf
ROOT = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / 'tools/ear'))
from arc import arc
from hear import load


def song(job):
    out, genre, kind, n = job; name = out / genre / f'{kind}-{n}'
    with tempfile.TemporaryDirectory(dir=out) as T:
        r = subprocess.run(['nice', 'node', ROOT / 'experiments/streams/wav.mjs', T, genre, kind, str(n)], capture_output=True, text=True)
        if r.returncode: return f'FAILED {kind} {n}: {r.stderr[-300:]}'
        x = load(pathlib.Path(T) / 'song.wav'); a = max(0, len(x) // 2 - 40 * 44100); sf.write(name.with_suffix('.flac'), x[a:a + 80 * 44100], 44100, subtype='PCM_16'); np.savez_compressed(name.with_suffix('.arc.npz'), **arc(x)); return r.stdout.strip()


if __name__ == '__main__':
    out, genre, n = pathlib.Path(sys.argv[1]).resolve(), sys.argv[2], int((sys.argv + [3] * 2)[3]); (out / genre).mkdir(parents=True, exist_ok=True)
    kinds = sys.argv[4].split(',') if len(sys.argv) > 4 else subprocess.run(['node', '-e', f"import('{ROOT}/radio/v2/genres.js').then(m => console.log(Object.keys(m.GENRES.{genre}.feels).join()))"], capture_output=True, text=True).stdout.strip().split(',')
    with cf.ProcessPoolExecutor(4) as ex:
        for r in ex.map(song, [(out, genre, k, i) for k in kinds for i in range(n)]): print(r)
