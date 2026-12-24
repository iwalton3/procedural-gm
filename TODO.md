# Next

Izzie, going to bed on 2026-12-24: "what would also be cool to add would be some orchestral type instruments too, after the acoustic
drums. An "acoustic" piano alongside the current one may also be interesting. Feel free to experiment and surprise me with new test
songs too!" Also: the drum machine and synth pads have "a sort of 'computer music' charm", so keep the synthetic versions as they are.

## Done
- [x] Acoustic kit (`src/kit.js`), used by the band demo and Daisy Bell. Drum machine untouched.

## To do, in this order. Commit and publish after each.
- [x] **Acoustic piano** (done: `src/grand.js`, Bach's prelude as its tune) next to `piano`, which stays as it is. Now missing: strings that set each other ringing (soundboard and pedal
      resonance), a real hammer knock, tone that changes with strength, 2 or 3 strings per note beating, longer bass. Measure against
      `refs/iowa/Piano.{pp,mf,ff}.*`; more notes and strengths are at theremin.music.uiowa.edu/MISpiano.html (be gentle, one at a time).
      `piano.pp.C4` has noise before the note, so `onset()` misjudges it.
- [x] **Orchestra** (done: `src/solo.js`, `src/struck.js`): solo violin, cello, flute, oboe, clarinet, trumpet, horn, timpani, harp, maybe pizzicato and glockenspiel. The Iowa
      site has single notes for most (links on MIS.html; the 2012 pages are chromatic, one note per file or zip). Solo instruments live in
      their movement: what fixed the singing voice should carry over (harmonics that waver separately, late vibrato, breath or bow noise
      shaped like the tone, attack where high harmonics arrive late, brightness that follows loudness).
      Sustained notes need seamless loops, see `ensemble()` in `src/instruments.js`.
- [x] **New test songs** (done: orchestra, night, ballad, prelude), a surprise. Ideas: a small orchestral piece that hands the tune from soloist to soloist; a piano piece; something
      with the drum machine and synth pads for the computer music charm; the idol voice with the orchestra. Originals or public domain.
- [x] Each new song needs a button in `src/page.html` (`data-t`, `NAMED`, `TUNES` in `tools/build.mjs`). Four or more buttons may want a
      different layout, such as a list.

## Publishing
`publish_files` with slug 4a939b44-24fc-46d3-b3c6-bdc05dc62570, `shared_live: "public"`, `artifact_title: "Procedural sound module"`.
Last version: see `get_artifact`; 1798101560-4407 was the acoustic piano. Run `get_artifact` first; if the live version differs from the last one we published, read it before replacing.

## For Izzie in the morning
Send with SendUserFile, status normal, all together at the end so the phone doesn't buzz overnight:
- `dist/compare/drum_machine_then_acoustic_kit.mp3`: the band demo, drum machine first, acoustic kit from about 0:14
- piano before and after, and one mp3 per new song
Say what to listen for, what is weakest, and correct one thing I had wrong: a real snare hardly changes tone with strength; it is the kick,
toms and crash that do.
