"""Orchestra notes of the University of Iowa, to measure against. One at a time, with a pause, skipping what is there. Finds the addresses in the pages saved in refs/iowa/pages."""
import re, pathlib, subprocess, time, sys, os
R = pathlib.Path(__file__).resolve().parent.parent/'refs/iowa'; P = R/'pages'; O = R/'orch'; O.mkdir(parents=True, exist_ok=True)
links = {}
for p in P.glob('*.html'):
    for h in re.findall(r'href="([^"]*\.aiff?)"', p.read_text(errors='ignore'), re.I):
        links.setdefault(h.split('/')[-1], 'https://theremin.music.uiowa.edu/' + h.replace('../','').replace('//','/').replace(' ','%20'))
S = lambda pre, ns: [f'{pre}.{n}.stereo.aif' for n in ns.split()]
want = (S('Violin.arco.ff','sulG.G3 sulG.C4 sulD.G4 sulA.C5 sulA.G5 sulE.C6 sulE.G6') + S('Cello.arco.ff','sulC.C2 sulG.G2 sulG.C3 sulD.G3 sulA.C4 sulA.G4 sulA.C5')
 + S('Flute.vib.ff','C4 G4 C5 G5 C6 G6') + S('Oboe.ff','C4 G4 C5 G5 C6') + S('BbClarinet.ff','D3 G3 C4 G4 C5 G5 C6') + S('Trumpet.vib.ff','G3 C4 G4 C5 G5 C6')
 + S('Horn.ff','C2 G2 C3 G3 C4 G4 C5') + S('Violin.pizz.ff','sulG.G3 sulG.C4 sulD.G4 sulA.C5 sulA.G5 sulE.C6') + S('Cello.pizz.ff','sulC.C2 sulG.G2 sulG.C3 sulD.G3 sulA.C4')
 + S('bells.brass.ff','C6 G6 C7 G7 C8') + S('bells.plastic.ff','C6 C7')
 + ['Violin.arco.pp.sulD.D4Bb4.aiff','Violin.arco.pp.sulA.C5A5.aiff','Violin.arco.mf.sulA.C5C6.aiff','Cello.arco.pp.sulD.D3B3.aiff','Cello.arco.mf.sulD.D3B3.aiff','Flute.vib.pp.C5B5.aiff','Flute.vib.mf.C5B5.aiff',
    'Oboe.pp.C5B5.aiff','Oboe.mf.C5B5.aiff','BbClar.pp.C4B4.aiff','BbClar.mf.C4B4.aiff','Trumpet.vib.pp.C4B4.aiff','Trumpet.vib.mf.C4B4.aiff','Horn.pp.C4B4.aiff','Horn.mf.C4B4.aiff'])
miss = 0
for w in want:
    f = O/w
    if f.exists(): continue
    if w not in links: print('NO LINK', w); miss += 1; continue
    r = subprocess.run(['curl','-sS','-f','-m','240','-o',str(f)+'.part',links[w]],capture_output=True,text=True)
    if r.returncode: print('MISS', w, r.stderr.strip()); miss += 1; pathlib.Path(str(f)+'.part').unlink(missing_ok=True)
    else: os.rename(str(f)+'.part', f); print(f.stat().st_size, w, flush=True)
    time.sleep(1)
sys.exit(1 if miss else 0)
