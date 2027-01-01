# python3 tools/prints.py   after a change on purpose: writes the fingerprints of the radio's songs into radio/test/station.test.js. Refuses when the notes of the eleven genres that are frozen have changed.
import pathlib, re, subprocess, sys
root = pathlib.Path(__file__).resolve().parent.parent; P = root / 'radio/test/station.test.js'; t = P.read_text()
new = dict(l.split(' = ', 1) for l in subprocess.run(['node', str(P), 'print'], capture_output=True, text=True, check=True).stdout.splitlines())
old = dict(re.findall(r'^(const (?:GIST|NOTES|DESK)) = (.*)$', t, re.M)); pick = lambda s: re.findall(r"'([^']*)'", s)
if pick(old['const GIST']) and pick(new['const GIST'])[:11] != pick(old['const GIST'])[:11]: sys.exit('the notes of a frozen genre have changed: people keep these songs')
for k, v in new.items(): t = t.replace(f'{k} = {old[k]}', f'{k} = {v}', 1); print(k[6:], 'changed' if old[k] != v else 'as before')
P.write_text(t)
