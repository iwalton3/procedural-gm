#!/usr/bin/env python3
"""Free recordings to measure against: python3 -I tools/ear/fetch.py [genre ...]

Reads picks.json, takes one track of each item from archive.org, keeps 80 seconds from its middle in refs/genres/<genre>/ (never in git) and writes who made it, where it
is and under which licence to sources.json. Beside each excerpt an .arc.npz with one line of numbers per second of the whole song, because its form is gone afterwards.
One file at a time, with pauses. Stops when the site refuses."""
import json, pathlib, re, subprocess, sys, tempfile, time, urllib.error, urllib.parse, urllib.request
HERE = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
OUT, SOURCES, SECS, PAUSE = HERE.parents[1] / 'refs/genres', HERE / 'sources.json', 80, 3


class Refused(Exception): pass


def get(url, to=None):
    for turn in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'audio-research-client/1.0'}), timeout=90) as r:
                if not to: return r.read()
                with open(to, 'wb') as f:
                    while b := r.read(1 << 20): f.write(b)
                return
        except urllib.error.HTTPError as e:
            if e.code in (401, 403, 429): raise Refused(f'{e.code} {url}')
            time.sleep(8)
        except OSError: time.sleep(8)
    raise OSError('no answer: ' + url)


secs = lambda s: sum(float(x) * 60 ** i for i, x in enumerate(reversed(str(s).split(':')))) if s else 0
number = lambda f: (float(re.sub(r'\D', '', str(f.get('track', ''))[:3]) or 999), f['name'])


def choose(files, want):
    """The track in the middle of the album that is neither a sketch nor a mix; lossless if that is not huge, else the best mp3."""
    songs = {}
    for f in files:
        n = f['name']
        if not re.search(r'\.(flac|mp3|ogg)$', n, re.I) or re.search(r'_64kb|_vbr\.mp3$|sample', n, re.I): continue
        songs.setdefault(re.sub(r'\.\w+$', '', n), []).append(f)
    every = [(k, v) for k, v in songs.items() if any(100 <= secs(f.get('length')) <= 900 for f in v)]
    every.sort(key=lambda kv: min(number(f) for f in kv[1]))
    if not every: return None
    k, v = next((x for x in every if re.search(want, x[0], re.I)), None) if isinstance(want, str) else every[want if want is not None else len(every) // 2]
    best = lambda f: (2 if f['name'].lower().endswith('.flac') and int(f.get('size', 9e9)) < 45e6 else 1 if f['name'].lower().endswith('.mp3') else 0, int(f.get('size', 0)))
    return max(v, key=best)


def main(only):
    from arc import arc                                                  # after sys.path; needs numpy
    import numpy as np
    picks, sources = json.loads((HERE / 'picks.json').read_text()), json.loads(SOURCES.read_text()) if SOURCES.exists() else {}
    for genre, items in picks.items():
        if only and genre not in only: continue
        (OUT / genre).mkdir(parents=True, exist_ok=True)
        for item in items:
            item = {'id': item} if isinstance(item, str) else item; ident, want = item['id'], item.get('track')
            name = re.sub(r'[^A-Za-z0-9.-]+', '-', ident)[:60] + ('' if want is None else f'~{want}'); key = f'{genre}/{name}'
            if key in sources: continue
            try:
                d = json.loads(get(f'https://archive.org/metadata/{ident}')); m = d.get('metadata', {}); time.sleep(PAUSE)
                f = choose(d.get('files', []), want)
                if not f: print('NOTHING', key, flush=True); continue
                url = f'https://archive.org/download/{ident}/' + urllib.parse.quote(f['name'])
                with tempfile.TemporaryDirectory(dir=OUT) as T:
                    whole, wav = pathlib.Path(T) / ('x' + pathlib.Path(f['name']).suffix.lower()), pathlib.Path(T) / 'x.f32'
                    get(url, whole); time.sleep(PAUSE)
                    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', whole, '-map', '0:a:0', '-t', '960', '-ar', '44100', '-ac', '2', '-f', 'f32le', wav], check=True)
                    x = np.fromfile(wav, np.float32).reshape(-1, 2); long = len(x) / 44100
                    a = max(0, long / 2 - SECS / 2)
                    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', f'{a:.2f}', '-t', str(SECS), '-i', whole, '-map', '0:a:0', '-map_metadata', '-1', '-ar', '44100', '-ac', '2', '-sample_fmt', 's16', OUT / genre / (name + '.flac')], check=True)
                    np.savez_compressed(OUT / genre / (name + '.arc.npz'), **arc(x))
                    rate = round(int(f.get('size', 0)) * 8 / max(long, 1) / 1000)
                tags = m.get('subject', []); tags = tags if isinstance(tags, list) else re.split(r'[;,]\s*', tags)
                sources[key] = {'title': re.sub(r'\.\w+$', '', f['name']), 'album': m.get('title'), 'author': m.get('creator'), 'year': (m.get('date') or m.get('year') or '')[:4], 'licence': m.get('licenseurl'), 'page': f'https://archive.org/details/{ident}', 'file': url,
                    'format': f"{f.get('format')} {rate} kbit/s", 'length': round(long), 'from': round(a), 'tags': tags[:14], 'instrumental': 'said so' if re.search('instrumental', json.dumps(m), re.I) else 'not said', **({'doubt': item['doubt']} if 'doubt' in item else {})}
                SOURCES.write_text(json.dumps(sources, indent=1, ensure_ascii=False) + '\n'); print('ok', key, f"{long:.0f} s", sources[key]['format'], flush=True)
            except Refused as e: sys.exit(f'the site refuses, stopping: {e}')
            except Exception as e: print('FAILED', key, repr(e)[:200], flush=True)


if __name__ == '__main__': main(sys.argv[1:])
