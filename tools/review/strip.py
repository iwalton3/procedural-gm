# python3 -I tools/review/strip.py <folder>   takes sentences about our notes, rules and listening tests out of the comments. Code is not touched.
import pathlib, re, sys
NO = re.compile(r"blind|listening|docs/|TODO|CLAUDE|approved|Izzie|frozen|version 1|what came of it|the study|experiments/|calibrate|test/|\.md\b", re.I); cut = 0
def clean(text):
    global cut; parts = re.split(r"(?<=[.:;])\s+(?=[A-Z(])", text); keep = [p for p in parts if not NO.search(p)]; cut += len(parts) - len(keep); return ' '.join(keep)
for f in pathlib.Path(sys.argv[1]).rglob('*.js'):
    out = []
    for l in f.read_text().split('\n'):
        m = re.match(r"^(\s*//\s?)(.*)$", l)
        if m: t = clean(m[2]); out.append(m[1] + t if t.strip() else '//') if m[2].strip() else out.append(l); continue
        m = re.match(r"^(\s*/\*\*\s?)(.*?)(\s?\*/)$", l)
        if m: t = clean(m[2]); out.append(m[1] + t + m[3] if t.strip() else ''); continue
        m = re.match(r"^(.*[;,{})\]])(\s+//\s)(.*)$", l)
        if m and "'" not in m[3] and '`' not in m[3]: t = clean(m[3]); out.append(m[1] + (m[2] + t if t.strip() else '')); continue
        out.append(l)
    f.write_text('\n'.join(out))
print('sentences taken out:', cut)
