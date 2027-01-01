#!/usr/bin/env python3
"""python3 -I experiments/tunes/scores.py <folder of .ly and .abc files> <out.json> [part/of]   every single line of every score as numbers, for reach.mjs: [{"file", "style", "meter": [4, 4], "key": [tonic, mode], "notes": [[beat, length, key, in a tuplet], ...]}], beats are quarters.
A small reader of LilyPond, not LilyPond: it knows notes, times, tuplets, ties, repeats and names, skips words, chords by name and grace notes, takes the top note of a chord and the first of several voices. A line is kept only if at least nine in ten of its bar checks (|) fall on a bar line, or, where it has none, if it ends on one, so what it does not understand leaves and does not count. Files are untrusted: nothing in them is run, and sizes and depths are bounded."""
import json, os, re, sys
TOK = re.compile(r'"(?:\\.|[^"\\])*"|%\{.*?%\}|%[^\n]*|\\[A-Za-z]+|\\\\|\\[<>!()\[\]]|<<|>>|[{}<>|~()\[\]=]|#\'?\(|[#$][^\s{}()]+|[A-Za-z]+(?:[-_.][A-Za-z]+)*[\',]*[!?]*(?:=[\',]*)?(?:\d+\.*(?:\*\d+(?:/\d+)?)*)?|\d+/\d+|\d+\.*(?:\*\d+(?:/\d+)?)*|\S', re.S)
DUTCH = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}
LATIN = {'do': 'c', 're': 'd', 'mi': 'e', 'fa': 'f', 'sol': 'g', 'la': 'a', 'si': 'b'}
MODE = {'\\major': 'major', '\\minor': 'minor', '\\dorian': 'dorian', '\\mixolydian': 'mixolydian', '\\phrygian': 'phrygian', '\\lydian': 'lydian', '\\aeolian': 'minor', '\\ionian': 'major'}
SKIP = {'\\lyricmode', '\\lyrics', '\\addlyrics', '\\chordmode', '\\chords', '\\drummode', '\\drums', '\\figuremode', '\\figures', '\\markup', '\\markuplist', '\\header', '\\paper', '\\layout', '\\midi', '\\with', '\\lyricsto', '\\notemode'}
GRACE = {'\\grace', '\\acciaccatura', '\\appoggiatura', '\\slashedGrace', '\\afterGrace'}
NOTE = re.compile(r"^([a-z]+)([',]*)[!?]*(?:=[',]*)?(\d+\.*(?:\*\d+(?:/\d+)?)*)?$")
class Odd(Exception): pass
def pitch(word, lang):
    if lang == 'latin':
        for n, l in LATIN.items():
            if word.startswith(n):
                r = word[len(n):]; a = {'': 0, 'd': 1, 'b': -1, 'dd': 2, 'bb': -2, 's': 1, 'x': 2, 'ss': 2}.get(r)
                return None if a is None else ('cdefgab'.index(l), DUTCH[l] + a)
        return None
    if lang == 'deutsch' and word[0] in 'hb':
        if word == 'b': return (6, 10)
        if word.startswith('h'): word = 'b' + word[1:]
    l, r = word[0], word[1:]
    if l not in DUTCH: return None
    T = {'': 0, 'is': 1, 'es': -1, 'isis': 2, 'eses': -2} if lang != 'english' else {'': 0, 's': 1, 'f': -1, 'ss': 2, 'ff': -2, 'x': 2, 'sharp': 1, 'flat': -1, 'qs': 0, 'qf': 0}
    if lang != 'english' and l in 'ae' and r in ('s', 'ses'): return ('cdefgab'.index(l), DUTCH[l] - (1 if r == 's' else 2))
    return ('cdefgab'.index(l), DUTCH[l] + T[r]) if r in T else None
def length(s, was):
    if not s: return was
    m = re.match(r'^(\d+)(\.*)((?:\*\d+(?:/\d+)?)*)$', s); n = int(m[1])
    if n not in (1, 2, 4, 8, 16, 32, 64, 128): raise Odd('length')
    d = 4 / n; d *= 2 - .5 ** len(m[2])
    for x in re.findall(r'\*(\d+)(?:/(\d+))?', m[3]): d *= int(x[0]) / int(x[1] or 1)
    return d
class Line:
    def __init__(self, vars, lang, meter, key):
        self.vars, self.lang, self.t, self.scale, self.tup, self.dur, self.rel, self.last = vars, lang, 0., 1., 0, 1., False, None
        self.notes, self.meter, self.key, self.checks, self.bar0, self.tie, self.meters, self.steps = [], meter, key, [], 0., False, set(), 0
    def put(self, p, marks, d, quiet=False):
        step, semi = p; o = marks.count("'") - marks.count(',')
        if self.rel:
            ls, lo = self.last; oct = lo; diff = step - ls
            if diff > 3: oct -= 1
            elif diff < -3: oct += 1
            oct += o; self.last = (step, oct)
        else: oct = o - 1 + 1
        k = 48 + 12 * oct + semi
        if quiet: return k
        return k
    def run(self, T, i, end, depth=0):
        if depth > 24: raise Odd('deep')
        while i < end:
            self.steps += 1
            if self.steps > 400000: raise Odd('long')
            w = T[i]; c = w[0]
            if c == '"' or c == '#' or c == '$' : i = close(T, i) + 1 if w.startswith('#') and w.endswith('(') else i + 1; continue
            if w == '|': self.checks.append((self.t - self.bar0) % self.bar()); i += 1; continue
            if w == '~': self.tie = True; i += 1; continue
            if w == '{': j = match(T, i); self.run(T, i + 1, j, depth + 1); i = j + 1; continue
            if w == '<<': j = match(T, i); self.both(T, i + 1, j, depth + 1); i = j + 1; continue
            if w == '<':
                j = i + 1; K = []; first = None; was = self.last
                while j < end and T[j] != '>':
                    m = NOTE.match(T[j]); p = m and pitch(m[1], self.lang)
                    if p: K.append(self.put(p, m[2], 0, True)); first = first or self.last
                    j += 1
                if self.rel and first: self.last = first
                j += 1
                if j < end and re.match(r'^\d+\.*(\*.*)?$', T[j]): self.dur = length(T[j], self.dur); j += 1
                if K: self.note(max(K))
                i = j; continue
            if c == '\\':
                if w in SKIP:
                    j = i + 1
                    if w == '\\lyricsto': j += 1
                    while j < end and T[j][0] in '\\"#' and T[j] not in ('\\\\',): j = (close(T, j) if T[j].endswith('(') else j) + 1
                    i = (match(T, j) if j < end and T[j] in ('{', '<<') else j) + 1; continue
                if w in GRACE:
                    if w == '\\afterGrace': i += 1; continue
                    j = i + 1
                    while j < end and T[j][0] in '\\#': j += 1
                    save = (self.t, self.dur, len(self.notes), list(self.checks), self.tie)
                    if j < end and T[j] == '{': k = match(T, j); self.run(T, j + 1, k, depth + 1)
                    else:
                        k = j
                        if j < end and T[j] == '<': k = T.index('>', j); self.run(T, j, min(k + 2 if k + 1 < end and T[k + 1][0].isdigit() else k + 1, end), depth + 1); k = k + 1 if k + 1 < end and T[k + 1][0].isdigit() else k
                        else: self.run(T, j, j + 1, depth + 1)
                    self.t, self.dur, n, self.checks, self.tie = save; del self.notes[n:]; i = k + 1; continue
                if w in ('\\times', '\\tuplet'):
                    m = re.match(r'^(\d+)/(\d+)$', T[i + 1]) if i + 1 < end else None
                    if not m: raise Odd('tuplet')
                    a, b = int(m[1]), int(m[2]); f = a / b if w == '\\times' else b / a; j = i + 2
                    while j < end and T[j][0].isdigit(): j += 1
                    if j >= end or T[j] != '{': raise Odd('tuplet')
                    k = match(T, j); s, u = self.scale, self.tup; self.scale *= f; self.tup = a if w == '\\tuplet' else b; self.run(T, j + 1, k, depth + 1); self.scale, self.tup = s, u; i = k + 1; continue
                if w == '\\relative':
                    j = i + 1; s = (self.rel, self.last); m = NOTE.match(T[j]) if T[j] != '{' else None; p = m and pitch(m[1], self.lang)
                    self.rel = True; self.last = (p[0], m[2].count("'") - m[2].count(',')) if p else (3, 0)
                    if p: j += 1
                    while j < end and T[j][0] == '\\': j += 1
                    if j >= end or T[j] not in ('{', '<<'): raise Odd('relative')
                    k = match(T, j); self.run(T, j, k + 1, depth + 1); self.rel, self.last = s; i = k + 1; continue
                if w == '\\time':
                    m = re.match(r'^(\d+)/(\d+)$', T[i + 1]) if i + 1 < end else None
                    if not m:
                        i += 2; continue
                    self.meter = (int(m[1]), int(m[2])); self.meters.add(self.meter); self.bar0 = self.t; i += 2; continue
                if w == '\\partial':
                    d = length(T[i + 1], 1.); self.bar0 = self.t + d; i += 2; continue
                if w == '\\key':
                    p = pitch(re.sub(r"[',]", '', T[i + 1]), self.lang); mode = MODE.get(T[i + 2]) if i + 2 < end else None
                    if p and mode and (self.key is None or not self.notes): self.key = (p[1] % 12, mode)
                    i += 3; continue
                if w == '\\repeat':
                    kind, n, j = T[i + 1], T[i + 2], i + 3
                    if kind.strip('"') == 'tremolo': raise Odd('tremolo')
                    if j < end and T[j] == '{':
                        k = match(T, j)
                        for _ in range(min(int(re.match(r'\d+', n)[0]), 8) if kind.strip('"') == 'unfold' else 1): self.run(T, j + 1, k, depth + 1)
                        i = k + 1; continue
                    i = j; continue
                if w in ('\\clef', '\\bar', '\\mark', '\\pitchedTrill', '\\language', '\\include'): i += 2; continue
                if w in ('\\override', '\\set', '\\tweak', '\\revert', '\\unset', '\\overrideProperty'):
                    j = i + 1
                    while j < end and not (T[j][0] in '#$"' or T[j] == '=') and j < i + 7 and not NOTE.match(T[j] if T[j][0].islower() and re.search(r'\d', T[j]) else '0'): j += 1
                    if j < end and T[j] == '=': j += 1
                    while j < end and T[j][0] in '#$"': j = (close(T, j) if T[j].endswith('(') else j) + 1; 
                    if w in ('\\revert', '\\unset'): j = i + 2
                    i = max(j, i + 2); continue
                if w == '\\tempo':
                    j = i + 1
                    if j < end and T[j][0] == '"': j += 1
                    elif j < end and T[j] == '\\markup': j += 1; j = (match(T, j) if T[j] == '{' else j) + 1
                    if j + 2 < end and T[j + 1] == '=': j += 3
                    i = j; continue
                if w in ('\\new', '\\context', '\\change'):
                    j = i + 2; kind = T[i + 1] if i + 1 < end else ''
                    if j < end and T[j] == '=': j += 2
                    if kind in ('Lyrics', 'ChordNames', 'DrumStaff', 'FiguredBass', 'Dynamics', 'TabStaff', 'DrumVoice'):
                        while j < end and T[j] not in ('{', '<<'): j += 1
                        i = (match(T, j) if j < end else j) + 1; continue
                    i = j; continue
                if w == '\\skip': self.t += length(T[i + 1], 1.) * self.scale; i += 2; continue
                if w == '\\transpose': i += 3; continue
                if w[1:] in self.vars and depth < 20:
                    V = self.vars[w[1:]]; s = (self.rel, self.last); self.run(V, 0, len(V), depth + 2); self.rel, self.last = s; i += 1; continue
                i += 1; continue
            if c in 'rRsq' and re.match(r'^[rRsq](\d.*)?$', w):
                self.dur = length(w[1:], self.dur); 
                if c == 'q' and self.notes: self.note(self.notes[-1][2])
                else: self.t += self.dur * self.scale; self.tie = False
                i += 1; continue
            m = NOTE.match(w) if c.islower() else None; p = m and pitch(m[1], self.lang)
            if p:
                if i + 1 < end and T[i + 1] == '=' : i += 2; continue
                k = self.put(p, m[2], 0); self.dur = length(m[3], self.dur); self.note(k); i += 1; continue
            i += 1
    def note(self, k):
        d = self.dur * self.scale
        if self.tie and self.notes and self.notes[-1][2] == k and abs(self.notes[-1][0] + self.notes[-1][1] - self.t) < 1e-3: self.notes[-1][1] += d
        else: self.notes.append([self.t, d, k, self.tup])
        self.tie = False; self.t += d
    def both(self, T, i, end, depth):
        # the first branch that has notes; the others only tell time and key
        t0, best, state = self.t, None, None
        while i < end:
            j = i
            while j < end and T[j] not in ('{', '<<') and not (T[j][0] == '\\' and T[j][1:] in self.vars):
                if T[j] in SKIP or T[j] in ('\\new', '\\context', '\\relative', '\\tuplet', '\\times', '\\repeat'): break
                j += 1
            if j >= end: break
            n = len(self.notes); k = j
            if T[j] in ('\\new', '\\context'):
                kind = T[j + 1] if j + 1 < end else ''; k = j + 2
                if k < end and T[k] == '=': k += 2
                while k < end and T[k] == '\\with': k = match(T, k + 1) + 1
                if kind in ('Lyrics', 'ChordNames', 'DrumStaff', 'FiguredBass', 'Dynamics', 'TabStaff', 'DrumVoice'):
                    while k < end and T[k] not in ('{', '<<'): k += 1
                    i = (match(T, k) if k < end else k) + 1; continue
                i = k; continue
            if T[j] in SKIP or T[j] == '\\relative':
                while k < end and T[k] not in ('{', '<<'): k += 1
                k = match(T, k) if k < end else end - 1
            elif T[j] in ('\\tuplet', '\\times', '\\repeat'): raise Odd('voices')
            elif T[j] in ('{', '<<'): k = match(T, j)
            self.t = t0; s = (self.rel, self.last); self.run(T, j, k + 1, depth + 1); got = len(self.notes) - n
            if got and best is None: best = self.t; state = (self.rel, self.last)
            elif got: del self.notes[n:]; self.rel, self.last = s
            i = k + 1
        self.t = best if best is not None else max(self.t, t0)
        if state: self.rel, self.last = state
    def bar(self): return max(.25, self.meter[0] * 4 / self.meter[1])
PAIR = {'{': '}', '<<': '>>'}
def match(T, i):
    d = 0
    for j in range(i, len(T)):
        if T[j] in PAIR: d += 1
        elif T[j] in ('}', '>>'):
            d -= 1
            if not d: return j
    raise Odd('open')
def close(T, i):
    d = 0
    for j in range(i, len(T)):
        d += T[j].count('(') - T[j].count(')')
        if d <= 0: return j
    raise Odd('open')
def lilypond(text):
    T = [x for x in TOK.findall(text) if not x.startswith('%')]
    if len(T) > 200000: raise Odd('big')
    lang = 'dutch'
    m = re.search(r'\\(?:include|language)\s*"(\w+?)(?:\.ly)?"', text)
    for m in re.finditer(r'\\(?:include|language)\s*"(\w+?)(?:\.ly)?"', text):
        lang = {'english': 'english', 'deutsch': 'deutsch', 'italiano': 'latin', 'espanol': 'latin', 'catalan': 'latin', 'portugues': 'latin', 'français': 'latin'}.get(m[1], lang)
    vars, music, i, d = {}, [], 0, 0
    while i < len(T):
        w = T[i]
        if re.match(r'^[A-Za-z]', w) and i + 1 < len(T) and T[i + 1] == '=':
            j = i + 2
            while j < len(T) and T[j] not in ('{', '<<') and (T[j][0] == '\\' and not T[j] in ('\\markup',) or NOTE.match(T[j])) and j < i + 9: j += 1
            if j < len(T) and T[j] in ('{', '<<'): k = match(T, j); vars[w] = T[i + 2:k + 1]; i = k + 1; continue
        if w in ('\\header', '\\paper', '\\layout', '\\midi') and i + 1 < len(T) and T[i + 1] == '{': i = match(T, i + 1) + 1; continue
        if w in ('\\score', '\\book', '\\bookpart') : i += 1; continue
        if w in ('\\relative', '{', '<<', '\\new'):
            j = i
            while j < len(T) and T[j] not in ('{', '<<'): j += 1
            if j < len(T): k = match(T, j); music.append(T[i:k + 1]); i = k + 1; continue
        i += 1
    mt = re.findall(r'\\time\s+(?:#\'\([^)]*\)\s*)?(\d+)/(\d+)', text); meter = (int(mt[0][0]), int(mt[0][1])) if mt else (4, 4); km = re.findall(r'\\key\s+([a-z]+)\s*(\\[a-z]+)', text); key = None
    if km: p = pitch(km[0][0], lang); key = (p[1] % 12, MODE[km[0][1]]) if p and km[0][1] in MODE else None
    partial = re.search(r'\\partial\s+(\d+\.*(?:\*\d+(?:/\d+)?)?)', text); out = []
    for V in [*vars.values(), *[s for m in music for s in staves(m)]]:
        L = Line(vars, lang, meter, key)
        if partial: L.bar0 = length(partial[1], 1.)
        try: L.run(V, 0, len(V))
        except (Odd, IndexError, ValueError, TypeError, AttributeError): continue
        out.append(L)
    return out
def staves(T):
    out, i = [], 0
    while i < len(T):
        if T[i] == '\\new' and i + 1 < len(T) and T[i + 1] in ('Staff', 'Voice'):
            j = i
            while j < len(T) and T[j] not in ('{', '<<'): j += 1
            if j < len(T): k = match(T, j); out.append(T[i:k + 1]); i = k + 1; continue
        i += 1
    return out or [T]
def abc(text):
    """Tunes of an ABC file: the first voice of each."""
    out = []
    for tune in re.split(r'(?m)^X:', text)[1:]:
        H = dict(re.findall(r'(?m)^([A-Z]):\s*(.*?)\s*$', tune)[::-1]); m = re.match(r'(\d+)/(\d+)', {'C': '4/4', 'C|': '2/2'}.get(H.get('M', ''), H.get('M', ''))); k = re.match(r'([A-G])([#b]?)\s*(\w*)', H.get('K', ''))
        if not m or not k: continue
        meter = (int(m[1]), int(m[2])); mode = {'': 'major', 'maj': 'major', 'm': 'minor', 'min': 'minor', 'dor': 'dorian', 'mix': 'mixolydian', 'aeo': 'minor', 'phr': 'phrygian', 'lyd': 'lydian'}.get(k[3].lower()[:3], 'major'); tonic = DUTCH[k[1].lower()] + {'#': 1, 'b': -1, '': 0}[k[2]]
        sharps = {'major': 0, 'minor': -3, 'dorian': -2, 'mixolydian': -1, 'phrygian': -4, 'lydian': 1}[mode]; n = next(x for x in range(-7, 12) if x * 7 % 12 == tonic % 12 and -7 <= x + sharps <= 7) + sharps; sig = {c: 0 for c in 'CDEFGAB'}
        for c in ('FCGDAEB'[:n] if n > 0 else 'BEADGCF'[:-n]): sig[c] = 1 if n > 0 else -1
        u = re.match(r'(\d+)/(\d+)', H.get('L', '')); unit = 4 * int(u[1]) / int(u[2]) if u else (.5 if meter[0] / meter[1] >= .75 else .25)
        L = Line({}, 'dutch', meter, (tonic % 12, mode)); body = tune.split('\nK:', 1)[1].split('\n', 1)[-1]; voices = re.findall(r'(?m)^\[?V:\s*(\S+?)[\]\s]', body); rows = []; now = voices[0] if voices else None; want = now
        for row in body.split('\n'):
            v = re.match(r'^\[?V:\s*([^\s\]]+)\]?', row)
            if v: now = v[1]; row = row[v.end():] if row.startswith('[') else ''
            if re.match(r'^[A-Za-z]:|^%', row) or now != want: continue
            rows.append(re.sub(r'%.*', '', row))
        s = re.sub(r'"[^"]*"|!\w+[^!]*!|\{[^}]*\}|\[[A-Z]:[^\]]*\]|\+\w+\+', '', '\n'.join(rows)); acc, left, f, tup, brk = {}, 0, 1., 0, 1.; bars = 0
        for m in re.finditer(r"\((\d)(?::(\d?))?(?::(\d?))?|\[?([=^_]*)([A-Ga-g])([,']*)([^\]\[|]*\])?(\d*)(/*)(\d*)|([zx])(\d*)(/*)(\d*)|(Z)(\d*)|([<>]+)|(-)|(:?\|[\]:|]?|::)", s):
            if m[1]: p = int(m[1]); q = int(m[2]) if m[2] else {2: 3, 3: 2, 4: 3, 6: 2}.get(p, 2); left = int(m[3]) if m[3] else p; f, tup = q / p, p; continue
            if m[17]:
                k = len(m[17]); a, b = (2 - .5 ** k, .5 ** k) if m[17][0] == '>' else (.5 ** k, 2 - .5 ** k)
                if L.notes: dd = L.notes[-1][1] * (a - 1); L.notes[-1][1] += dd; L.t += dd
                brk = b; continue
            if m[18]: L.tie = True; continue
            if m[19]:
                acc = {}; bars += 1
                if bars == 1 and L.t % L.bar() > .01 and L.t < L.bar(): L.bar0 = L.t
                L.checks.append((L.t - L.bar0) % L.bar()); continue
            if m[15]: L.t += L.bar() * int(m[16] or 1); continue
            num, sl, den = (m[8], m[9], m[10]) if m[5] else (m[12], m[13], m[14]); d = unit * int(num or 1) / (int(den) if den else 2 ** len(sl)) * brk; brk = 1.
            if left: d *= f
            if m[11]: L.t += d; L.tie = False
            else:
                c = m[5].upper()
                if m[4]: acc[c] = m[4].count('^') - m[4].count('_')
                key = 60 + DUTCH[c.lower()] + (acc[c] if c in acc else sig[c]) + (12 if m[5].islower() else 0) + 12 * (m[6].count("'") - m[6].count(',')); L.dur, L.scale, L.tup = d, 1., tup if left else 0; L.note(key)
            if left: left -= 1
        out.append((H.get('T', ''), L))
    return out
def good(L):
    if len(L.notes) < 16 or len(L.meters) > 1: return False
    b = L.bar(); ends = lambda x: min(x % b, b - x % b) < .01; ok = sum(min(c, b - c) < .01 for c in L.checks) / len(L.checks) if len(L.checks) > 3 else ends(L.t) or ends(L.t - L.bar0); keys = sorted(n[2] for n in L.notes)
    return ok >= .9 and 36 <= keys[0] and keys[-1] <= 103 and max(n[1] for n in L.notes) < 33
if __name__ == '__main__':
    root, to = sys.argv[1:3]; part, of = map(int, (sys.argv[3] if len(sys.argv) > 3 else '0/1').split('/')); F = sorted(os.path.join(d, f) for d, _, fs in os.walk(root) for f in fs if f.endswith(('.ly', '.abc'))); out, tried, files = [], 0, 0
    for i, f in enumerate(F):
        if i % of != part or os.path.getsize(f) > 8e6: continue
        text = open(f, encoding='utf-8', errors='replace').read(); files += 1; seen = set()
        try: Ls = [('', L) for L in lilypond(text)] if f.endswith('.ly') else abc(text)
        except (Odd, RecursionError, IndexError, ValueError): continue
        st = re.search(r'(?m)^\s*(?:mutopia)?style\s*=\s*"([^"]*)"', text); style = st[1] if st else ('Hymn' if f.endswith('.abc') else '')
        for name, L in Ls:
            tried += 1
            if not good(L): continue
            t0 = L.bar0 % L.bar(); N = [[round(t - t0, 4), round(d, 4), k, u] for t, d, k, u in L.notes]; h = hash(tuple((round(n[0] - N[0][0], 2), n[2] - N[0][2]) for n in N[:24]))
            if h in seen: continue
            seen.add(h); out.append({'file': os.path.relpath(f, root), 'style': style, 'meter': L.meter, 'key': L.key, 'notes': N})
    json.dump(out, open(to, 'w')); print(f'{files} files, {tried} lines tried, {len(out)} kept, {sum(len(x["notes"]) for x in out)} notes')
