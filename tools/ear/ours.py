#!/usr/bin/env python3
"""Our own songs, cut like the recordings: python3 tools/ear/ours.py <folder> <genre,genre> [songs] [checkout] [first seed]

With VERSION=2 in the environment: songs of version 2, each by another artist who lives in the genre (radio/v2/pieces.mjs).
Renders whole songs with radio/wav.mjs of a checkout, keeps 80 seconds from the middle and the arc of the whole song, as fetch.py does."""
import concurrent.futures as cf, json, os, pathlib, subprocess, sys, tempfile
import numpy as np
from arc import arc
from hear import load
import soundfile as sf
ROOT, V2 = pathlib.Path(__file__).resolve().parents[2], os.environ.get('VERSION') == '2'


def song(job):
    out, genre, seed, tree = job; name = out / f'{genre}/{seed}'
    if name.with_suffix('.arc.npz').exists(): return f'{genre} {seed} is there'
    with tempfile.TemporaryDirectory(dir=out) as T:
        r = subprocess.run(['nice', 'node', tree / 'radio/wav.mjs', T, '-' if V2 else genre, seed], capture_output=True, text=True, cwd=tree)
        if r.returncode: return f'FAILED {genre} {seed}: {r.stderr[-300:]}'
        wav = pathlib.Path(T) / f'{"artist" if V2 else genre}-{seed}.wav'; x = load(wav); (name.with_suffix('.json')).write_text((wav.with_suffix('.json')).read_text())
    a = max(0, len(x) // 2 - 40 * 44100); sf.write(name.with_suffix('.flac'), x[a:a + 80 * 44100], 44100, subtype='PCM_16'); np.savez_compressed(name.with_suffix('.arc.npz'), **arc(x)); return f'{genre} {seed} {len(x) / 44100:.0f} s'


if __name__ == '__main__':
    out, genres, n, tree, first = pathlib.Path(sys.argv[1]).resolve(), sys.argv[2].split(','), int((sys.argv + [12] * 3)[3]), pathlib.Path(sys.argv[4]).resolve() if len(sys.argv) > 4 else ROOT, int(sys.argv[5]) if len(sys.argv) > 5 else 0
    for g in genres: (out / g).mkdir(parents=True, exist_ok=True)
    with cf.ProcessPoolExecutor(int(os.environ.get('THREADS', 7))) as ex: bad = [r for r in ex.map(song, [(out, g, s, tree) for g in genres for s in (subprocess.run(['node', tree / 'radio/v2/pieces.mjs', g, str(n), str(first)], capture_output=True, text=True, check=True).stdout.split() if V2 else [f'ear{i}' for i in range(first, first + n)])]) if 'FAILED' in r]
    print(f'{len(genres) * n - len(bad)} songs in {out}', *bad, sep='\n'); sys.exit(bool(bad))
