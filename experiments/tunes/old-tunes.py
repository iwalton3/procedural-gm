"""python3 -I experiments/tunes/old-tunes.py <folder of LilyPond scores> <out.jsonl>
One tune of every score as plain notes, for alike.py: the highest line of single notes in a file, if its bar checks agree with its time signature, so that what was read wrongly stays out. Scores are untrusted: they are only split into words here, nothing in them is run.
A line of out: { id, who (a number), kind, bar (in quarters), tonic, minor, up (beats before the first bar), notes: [[t, d, key], ...] }, times in quarters."""
import json, os, re, sys
from fractions import Fraction as F
from multiprocessing import Pool

TOKEN = re.compile(r'''%\{.*?%\}|%[^\n]*|"(?:\\.|[^"\\])*"|\#\(|\#[^\s{}()<>]+|\\[a-zA-Z]+|\\[^a-zA-Z]|<<|>>|[{}<>|~()\[\]=/]|[-^_][-.>^_+|!]?\d?|\d+\.*(?:\*\d+(?:/\d+)?)*|[a-zA-Z]+[',]*[!?]*|[',]+|\S''', re.S)
STEP = dict(c=0, d=1, e=2, f=3, g=4, a=5, b=6); HALF = [0, 2, 4, 5, 7, 9, 11]
LATIN = {'do': 0, 're': 1, 'mi': 2, 'fa': 3, 'sol': 4, 'la': 5, 'si': 6}
NOTE = re.compile(r"^(do|re|mi|fa|sol|la|si|[a-h])([a-z]*)([',]*)[!?]*$")

def pitch(word, lang):
    m = NOTE.match(word)
    if not m: return None
    name, alt, oct_ = m.groups(); latin = len(name) > 1
    if latin != (lang in ('italiano', 'espanol', 'catalan', 'portugues', 'francais')): return None
    if latin:
        step = LATIN[name]; ok = {'': 0, 'd': 1, 's': 1, 'b': -1, 'dd': 2, 'ss': 2, 'bb': -2}
    elif lang == 'english':
        if name == 'h': return None
        step = STEP[name]; ok = {'': 0, 's': 1, 'f': -1, 'ss': 2, 'ff': -2, 'x': 2, 'sharp': 1, 'flat': -1}
    else:
        if name == 'h': step = 6
        elif name == 'b' and lang == 'deutsch': step, alt = 6, 'es' + alt
        else: step = STEP.get(name)
        ok = {'': 0, 'is': 1, 'es': -1, 's': -1 if name in 'ea' else None, 'isis': 2, 'eses': -2, 'ses': -2}
    if step is None or ok.get(alt) is None: return None
    return step, ok[alt], oct_.count("'") - oct_.count(',')

def words(text):
    out, i = [], 0
    while i < len(text):
        m = TOKEN.search(text, i)
        if not m: break
        w = m.group(); i = m.end()
        if w[0] == '%': continue
        if w == '#(':                                  # Scheme: skip to the bracket that closes it
            n = 1
            while i < len(text) and n:
                c = text[i]; n += (c == '(') - (c == ')'); i += 1
            continue
        if w[0] in '"#': out.append('"' if w[0] == '"' else '#'); continue
        out.append(w)
    return out

def close(W, i, a='{', b='}'):
    n = 0
    for j in range(i, len(W)):
        n += (W[j] == a) - (W[j] == b)
        if n == 0: return j
    return None

class Read:
    """One block of music. at: beats so far. checks: where bar lines were written."""
    def __init__(self, W, lang, relative=None):
        self.W, self.lang = W, lang; self.notes, self.checks, self.at = [], [], F(0); self.bars = []; self.key = None; self.partial = None
        self.dur = F(1); self.rel = relative; self.tie = False; self.chords = self.single = 0; self.scale = F(1); self.odd = 0
    def place(self, p, rel):
        step, alt, up = p
        if rel is None: o = 4 + up - 1 + 0; n = step + 7 * (3 + up)
        else:
            n = step + 7 * ((rel - step + 3) // 7) + 7 * up
        return n, 12 * (n // 7) + HALF[n % 7] + alt + 12       # c' is step 28 and key 60
    def length(self, i):
        W = self.W
        if i < len(W) and re.match(r'^\d+\.*(\*|$)', W[i]):
            m = re.match(r'^(\d+)(\.*)((?:\*\d+(?:/\d+)?)*)$', W[i])
            if m and int(m[1]) in (1, 2, 4, 8, 16, 32, 64, 128):
                d = F(4, int(m[1])); d = d * 2 - d / 2 ** len(m[2])
                for x in re.findall(r'\*(\d+(?:/\d+)?)', m[3]): d *= F(x)
                self.dur = d; return d, i + 1
        if i < len(W) and W[i] in ('\\breve', '\\longa'): self.dur = F(8 if W[i] == '\\breve' else 16); return self.dur, i + 1
        return self.dur, i
    def add(self, key, d, i):
        d *= self.scale
        if self.tie and self.notes and self.notes[-1][2] == key and self.notes[-1][0] + self.notes[-1][1] == self.at: self.notes[-1][1] += d
        else: self.notes.append([self.at, d, key])
        self.at += d; self.tie = False
    def run(self, i, end):
        W = self.W
        while i < end:
            w = W[i]; i += 1
            if w == '|': self.checks.append(self.at)
            elif w == '~': self.tie = True
            elif w == '{':
                j = close(W, i - 1); j = j if j is not None else end; self.run(i, j); i = j + 1
            elif w == '<<':
                j = close(W, i - 1, '<<', '>>'); j = j if j is not None else end
                if i < j and W[i] == '{': k = close(W, i); self.run(i + 1, k if k is not None else j); self.odd += 1      # several voices: the first one
                else: self.odd += 50
                i = j + 1
            elif w == '<':
                j = i; best = None
                while j < end and W[j] != '>':
                    p = pitch(W[j], self.lang)
                    if p:
                        n, k = self.place(p, self.rel if best is None or self.rel is None else last)
                        last = n
                        if best is None: first = n
                        best = k if best is None else max(best, k)
                    j += 1
                i = j + 1; d, i = self.length(i)
                if best is not None:
                    if self.rel is not None: self.rel = first
                    self.chords += 1; self.add(best, d, i)
            elif w == '\\time' and i + 2 < len(W) and W[i + 1] == '/' and W[i].isdigit() and W[i + 2].isdigit():
                self.bars.append((self.at, F(4 * int(W[i]), int(W[i + 2])), int(W[i]), int(W[i + 2]))); i += 3
            elif w == '\\partial': d, i = self.keep(i); self.partial = d if self.at == 0 and not self.notes else self.partial
            elif w == '\\key' and i + 1 < len(W):
                p = pitch(W[i], self.lang)
                if p and self.key is None: self.key = ((HALF[p[0]] + p[1]) % 12, W[i + 1] in ('\\minor', '\\dorian', '\\phrygian', '\\aeolian'))
                i += 2
            elif w in ('\\times', '\\tuplet'):
                m = [x for x in W[i:i + 3]]
                if len(m) == 3 and m[1] == '/' and m[0].isdigit() and m[2].isdigit():
                    x = F(int(m[0]), int(m[2])); x = x if w == '\\times' else 1 / x; i += 3
                    if i < end and W[i] != '{': i += 1
                    if i < end and W[i] == '{':
                        j = close(W, i); j = j if j is not None else end; was = self.scale; self.scale = was * x; self.run(i + 1, j); self.scale = was; i = j + 1
            elif w in ('\\grace', '\\acciaccatura', '\\appoggiatura', '\\slashedGrace'):
                was = (self.at, len(self.notes), self.dur, self.tie)
                if i < end and W[i] == '{': j = close(W, i); j = j if j is not None else end; self.run(i + 1, j); i = j + 1
                elif i < end and pitch(W[i], self.lang):
                    p = pitch(W[i], self.lang); n, _ = self.place(p, self.rel); self.rel = n if self.rel is not None else None; i += 1; _, i = self.length(i)
                self.at = was[0]; del self.notes[was[1]:]; self.dur, self.tie = was[2], was[3]
            elif w == '\\afterGrace': self.odd += 5
            elif w == '\\repeat':
                i += 1
                if i < end and W[i].isdigit(): i += 1
            elif w == '\\alternative': pass
            elif w in ('\\transpose',): i += 2
            elif w in ('\\relative',): self.odd += 50                      # nested: read as a block of its own
            elif w in ('\\clef', '\\bar', '\\markup', '\\tempo', '\\set', '\\override', '\\revert', '\\once', '\\tweak', '\\mark', '\\new', '\\context', '\\unset', '\\change', '\\skip', '\\new'):
                if w == '\\skip': d, i = self.length(i); self.at += d * self.scale
                elif w == '\\markup' and i < end:
                    while i < end and W[i] not in '{"': i += 1
                    if i < end and W[i] == '{': j = close(W, i); i = (j if j is not None else end) + 1
                    else: i += 1
                elif w == '\\clef': i += 1
                elif w == '\\tempo':
                    while i < end and (W[i] in '"=-#' or W[i].rstrip('.').isdigit()): i += 1
                elif w in ('\\set', '\\override', '\\revert', '\\unset', '\\tweak', '\\change'):
                    while i < end and W[i] not in '{}|' and not W[i].startswith('\\') and not pitch(W[i], self.lang) and W[i] not in ('r', 'R', 's') or i < end and (W[i] in '=.#"' or W[i - 1] in '=.'): i += 1
            elif w[0] in '-^_' and len(w) >= 1:
                if i < end and w in '-^_' and W[i] in '"#': i += 1
            elif w in ('r', 'R', 's'): d, i = self.length(i); self.at += d * self.scale; self.tie = False
            elif w == 'q' and self.notes: d, i = self.length(i); self.add(self.notes[-1][2], d, i)
            else:
                p = pitch(w, self.lang)
                if p:
                    n, k = self.place(p, self.rel)
                    if self.rel is not None: self.rel = n
                    if i < end and re.match(r"^[',]+$", W[i]): i += 1; self.odd += 1
                    d, i = self.length(i); self.single += 1; self.add(k, d, i)
    def keep(self, i): was = self.dur; d, i = self.length(i); self.dur = was; return d, i

SONG = re.compile(r'voice|satb|ttbb|choir|chorus|sopran|tenor|lied|song|vocal', re.I); DANCE = re.compile(r'jazz|popular|march|rag\b|ragtime|waltz|polka|reel|jig|hornpipe|polska|dans', re.I)
def field(text, name): m = re.search(r'\b' + name + r'\s*=\s*"([^"]{0,120})"', text); return m[1] if m else ''

def score(job):
    root, path = job
    try:
        if os.path.getsize(path) > 600000: return None
        text = open(path, encoding='utf8', errors='replace').read()
    except OSError: return None
    rel = os.path.relpath(path, root).split(os.sep); m = re.search(r'\\(?:include|language)\s+"(\w+?)(?:\.ly)?"', text); lang = 'nederlands'
    for x in re.findall(r'\\(?:include|language)\s+"(\w+?)(?:\.ly)?"', text):
        if x in ('english', 'deutsch', 'italiano', 'espanol', 'catalan', 'portugues', 'francais', 'nederlands', 'norsk', 'suomi', 'svenska', 'vlaams'): lang = x
    if lang in ('norsk', 'suomi', 'svenska', 'vlaams'): return None
    W = words(text); times = set(); blocks = []; i = 0; head = text[:6000]
    for j, w in enumerate(W):
        if w == '\\time' and j + 3 < len(W) and W[j + 2] == '/' and W[j + 1].isdigit() and W[j + 3].isdigit(): times.add((int(W[j + 1]), int(W[j + 3])))
    keyed = [Read(W, lang) for _ in range(1)]; gkey = None; partial = None
    for j, w in enumerate(W):
        if w == '\\key' and j + 2 < len(W) and gkey is None:
            p = pitch(W[j + 1], lang)
            if p: gkey = ((HALF[p[0]] + p[1]) % 12, W[j + 2] in ('\\minor', '\\dorian', '\\aeolian', '\\phrygian'))
        if w == '\\partial' and partial is None: partial = Read(W, lang).keep(j + 1)[0]
    while i < len(W):
        if W[i] == '\\relative':
            j = i + 1; p = pitch(W[j], lang) if j < len(W) else None; r = Read(W, lang)
            if p: n, _ = r.place(p, None); j += 1
            else: n = 28 - 3
            if j < len(W) and W[j] == '{':
                e = close(W, j)
                if e is None: break
                r.rel = n
                try: r.run(j + 1, e); blocks.append(r)
                except (RecursionError, ZeroDivisionError, TypeError): pass
                i = e
        elif W[i] == '=' and i + 1 < len(W) and W[i + 1] == '{' and i and W[i - 1].isalpha():
            e = close(W, i + 1)
            if e is None: break
            if '\\relative' not in W[i:e]:
                r = Read(W, lang)
                try: r.run(i + 2, e); blocks.append(r)
                except (RecursionError, ZeroDivisionError, TypeError): pass
                i = e
        i += 1
    best = None
    for r in blocks:
        n = len(r.notes)
        if n < 32 or n > 6000 or r.chords > .12 * n or r.odd > 4 or r.single < 24: continue
        bars = {b[1:] for b in r.bars} or ({(F(4 * a, b), a, b) for a, b in times} if len(times) == 1 else set())
        if len(bars) != 1: continue
        bar, a, b = next(iter(bars)); up = r.partial if r.partial is not None else None
        if len(r.checks) < 6: continue
        first = [(c % bar) for c in r.checks]; off = max(set(first), key=first.count)
        if first.count(off) < .97 * len(first): continue                    # the bar checks do not agree with what was read
        keys = sorted(k for *_, k in r.notes); mid = keys[len(keys) // 2]
        if not 40 < mid < 100: continue
        if best is None or mid > best[0]: best = (mid, r, bar, a, b, off)
    if not best: return None
    mid, r, bar, a, b, off = best; style = field(head, 'style'); instr = field(head, 'mutopiainstrument') or field(head, 'instrument'); title = field(head, 'title') + ' ' + field(head, 'mutopiatitle') + ' ' + ' '.join(rel)
    kind = 'dance' if DANCE.search(style + ' ' + title) else 'song' if SONG.search(instr + ' ' + style) or re.search('hymn|folk|song', style, re.I) else 'solo'
    return dict(id='/'.join(rel), who=rel[0], work='/'.join(rel[:2]), kind=kind, bar=float(bar), meter=f'{a}/{b}', tonic=(r.key or gkey or (None,))[0], minor=(r.key or gkey or (0, None))[1], up=float(off), notes=[[float(t - off + bar if off else t), float(d), k] for t, d, k in r.notes])

if __name__ == '__main__':
    root, out = sys.argv[1:3]; jobs = [(root, os.path.join(d, f)) for d, _, fs in os.walk(root) for f in sorted(fs) if f.endswith(('.ly', '.ily'))]; jobs.sort()
    with Pool(4) as p: R = [x for x in p.imap(score, jobs, chunksize=64) if x]
    count, who, keep, seen = {}, {}, [], set()
    for x in R:                                                            # no work and nobody may outweigh the rest: two tunes of a work, thirty of a composer (of the unnamed ones 400)
        sig = tuple(k - x['notes'][0][2] for *_, k in x['notes'][:40])
        if sig in seen or count.get(x['work'], 0) >= 2 or who.get(x['who'], 0) >= (400 if x['who'] in ('Traditional', 'Anonymous') else 30): continue
        seen.add(sig); count[x['work']] = count.get(x['work'], 0) + 1; who[x['who']] = who.get(x['who'], 0) + 1; keep.append(x)
    names = {w: i for i, w in enumerate(sorted({x['who'] for x in keep}))}
    with open(out, 'w') as f:
        for i, x in enumerate(keep): x['id'] = i if '--names' not in sys.argv else x['id']; x['who'] = names[x['who']]; x.pop('work'); f.write(json.dumps(x) + '\n')
    by = {}
    for x in keep: by.setdefault(x['kind'], []).append(x)
    print(f"{len(jobs)} files, {len(R)} tunes read, {len(keep)} kept from {len(names)} composers:", ', '.join(f"{k} {len(v)} ({sum(len(x['notes']) for x in v)} notes)" for k, v in sorted(by.items())))
