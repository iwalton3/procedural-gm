# Writing music for these instruments

You are writing pieces for a small library that will be heard by people who care about sound. The artist is "Claude". None of us can hear, so write from
knowledge of music and check with the tools. The listener wears good headphones and notices everything.

## A song is a module

`songs/<album>/<slug>.js`:

```js
import { sheet, rubato, keys } from '../../src/score.js';
export const TITLE = 'Tin Roof Weather', ABOUT = 'one plain sentence about the piece', BPM = 84, BEATS = 172, BAR = 4, WET = 1.3;   // WET: hall size, 1 = room (synths, bands), 1.3 = recital, 2 = concert hall
export function song() {
  const S = sheet(84), { add, solo, section, chord, roll } = S;          // the number seeds the small human errors. Never use Math.random
  add('grand', 0, 3.5, 48, 70);                                          // instrument, start beat, length in beats, MIDI key (60 = middle C), strength 1..127
  chord('strings', 0, 4, keys('C3 G3 E4'), 50);
  solo('flute', 8, 'E5:1.5 G5:.5 A5:2 / r:1 G5:1 E5:2', 80);             // a soloist: note:beats. / is a breath, r a rest. Joined notes are slurred
  section('violin', 16, 'C5:1 D5:1 E5:2', 78, { desks: 4, seat: -.5 });  // several players on one line. Seats run from -1 left to 1 right
  roll('timpani', 30, 2, 43, 30, 90);
  return S.done();
}
```

Read these first, they were approved by the listener: `src/orchestra.js` (soloists hand a tune around, `rubato` at the end), `src/ballad.js` (accompanying a singer),
`src/night.js` (synths and drum machine), `src/prelude.js` (solo piano: how loudness and time breathe), `src/score.js` (all the helpers).

`add(..., loose, swell)`: `loose` is timing slop in beats (0 for machines, .016 for people), `swell` is `[dB at the start, dB at the end]` for long notes.
Use it on long `strings` and `choir` chords. Constant loudness is the first thing that gives us away.

## The instruments

| kind | names |
|---|---|
| soloists, only through `solo` or `section` | `violin` 55-100, `viola` 48-88, `cello` 36-81, `bass` (double bass) 24-67, `flute` 59-96, `oboe` 58-91, `clarinet` 49-94, `bassoon` 34-74, `trumpet` 52-86, `horn` 34-77, `trombone` 40-74 |
| played note by note, acoustic | `grand` (tone follows strength: use the whole range 25-120), `guitar` (nylon), `harp`, `pizz` (plucked section), `marimba`, `vibes`, `glock` 72-108, `timpani` 36-60, `upright` (jazz bass) 26-60, `strings` and `choir` (soft-edged pads: slow chords only) |
| machines | `epiano`, `organ`, `synbass`, `square` (lead), `supersaw` (pad, chords), `piano` (the old, plainer one) |
| drums, by General MIDI key | `acoustic` (a real kit in a room), `drums` (drum machine). 36 kick, 37 stick, 38 snare, 42 closed hat, 46 open hat, 49 crash, 51 ride, 53 bell, 41 43 45 47 48 50 toms, 39 clap, 54 tambourine, 56 cowbell. `drummer(seed, bpm)` from `src/kit.js` gives human timing |

Strength sets tone and loudness together. To move a whole instrument up or down without changing how hard it is played, export `MIX = { acoustic: 4, harp: -2 }`, in dB.

Fast or articulated string writing: `section`, not `strings`. A phrase may last at most 14 seconds. Do not put the same soloist on two notes at once; use two.

## Singing

Export `VOICE` (`natural`: warm, lifelike, the favourite. `idol`: high, bright, light, for pop. `low`: a deep plain voice. `high`, `pop`: more robotic), `LANG` (`en` or `ja`),
`lyrics()` and perhaps `harmony()` (a second singer). A syllable is `{ text, ph, key, t, d, vel, line, en }`, with `vel` near .8 to .9, `line` counting lines from 0, `en` a translation if the words are not English.
See `src/formula.js` (Japanese) and `src/daisy.js` (English) for a compact way to write them.

- **Keys are written an octave lower than they sound**, except for `low`. Write 55 to 72 for most of a song, up to 74 for a climax. `idol` also moves the whole song, band included, up two semitones.
- `ph` is what is sung, separated by spaces, exactly one vowel (or `Q` after it for a small っ). English: `IY` see, `IH` sit, `EH` bed, `AE` cat, `AA` hot, `AO` law, `AH` cup or a, `UH` book, `UW` too, `ER` her, `EY` day, `AY` my, `OW` go
  (there is no AW or OY: `AA W` works, the glide as last consonant, and `AO Y` should), with W Y R L M N F V DH TH S Z SH HH P T K B D G CH JH ZH. NG is not there: use `N`. `G` before back vowels ("go") is easily heard as another consonant, so do not hang a hook on it.
  Japanese: a i u e o, `DX` for r, `TS` for つ, `SH`, `CH`, `JH`; ん is its own `N` only as a coda, as in `K a N`.
- One syllable over several notes: give the later notes the same vowel and an empty `text`.
- `rubato` moves sung words too: pass the list from `lyrics()` through it with the same points as the band.
- The vowel lands on the beat; consonants come before it by themselves. Give syllables at least a quarter of a second, long notes to open vowels (a, e, o, AA, OW, EY), stressed syllables to strong beats, and few words with three consonants in a row.
- Leave a rest of half a beat or more at the end of each line: singers breathe. Leave room around the voice: nothing else busy between 1 and 4 kHz while it sings.

## Produced songs: synths, a studio singer and effects

For music that is made in a studio, not played on a stage. `songs/three-seconds-per-kilometre/three-seconds-later.js` was approved by the listener ("That's it"): read it first, it uses everything below. `studio.mjs` beside it has the players
(pads, guitars, bass patterns, drums from letters, risers), a `chart()` that voices chord names, and `desk()` with the approved effects.

| sound | what it is for |
|---|---|
| `dulcimer` | the recurring motif: struck strings, 48-86. Melody, or sixteenths that keep coming back to one note |
| `halo`, `fantasy` | pads: voices and air, or a glass bell over warmth. Approved as they are |
| `crystal` | sparkle, 76-100, with a dotted echo |
| `hyper` | hard trance lead and riffs. `supersaw` behind it as a quiet pad |
| `pluck` | closing trance arpeggios. `brass`: short stabs, one clean oscillator |
| `wire`, `acid` | one note at a time, sliding: write a phrase as one event with `line: [[t, d, key, vel], ...]`, notes that touch are slid to |
| `crunch` | electric guitar. Only with `FX.drive.crunch = { by: 30, cab: 1, out: -18 }`. Under strength 75 it is muted by the palm. Play every chord twice, `seat: -.85` and `.85`, about 20 ms apart |
| `gust` | noise for risers and falls: a long note with `swell`, and a `sweep` in `FX` |
| `dance` | the kit: 36 kick, 38 snare, 39 clap, 42/46 hats, 49 crash, 57 impact, 55 a crash backwards (start it 1.8 s early), toms. 35, 40, 44, 53 are a chopped breakbeat |
| `hands` | 54 tambourine, 70/82 shaker, 62-64 congas, 60/61 bongos, 65/66 timbales, 75 claves, 76/77 woodblocks, 81 triangle, 83 sleigh bells, 84/85 bar chimes down and up |

**Percussion**: the listener chose "dance floor" over a pop band, a breakbeat and busy latin sixteenths: kick on every beat, snare and clap on 2 and 4, open hat and tambourine off the beat, a conga answer once in four bars. Sparse beats busy.

**The singer** is `VOICE = 'clear'`: high and light, close to a person. Write keys that sound between B flat 3 and F 5, G 5 at the very top. `vel` .5 for a quiet verse, .6 for a build, .7 for a chorus: louder is brighter, and above .8 peaks are cut.
Leave a quaver or more at the end of a line and it takes a breath. `DOUBLE = [{ from, to, gain: -13, seat: -.85, seed }]` lays more takes beside the lead (beats); keep them 12 dB down or it sounds like a chorus effect. `harmony()` in thirds below, on chord notes.
`songs/imaginary-singer/sung.mjs` turns kana and note names into syllables.

**`FX`** (`src/fx.js`, times in beats, levels in dB): `duck` pads and bass under the kick (9 dB, back after half a beat), `sweep` filters over whole sections, `drive`, `echo` dotted (.75), `glue` 2:1 above -15.5, `wide` 1.5 to 2 for pads, `tone`, `send` for less room (drums -8, bass -16).
For loud and dark songs also `waver` (a pitch that moves), `space` (a room of 3 to 7 s with its own sends), `reverse` (a room heard backwards) and `fuzz` (distortion of everything). The top of `src/fx.js` explains them, `radio/genres3.js` uses them all.
For space there are computed rooms, `halls`, as many as a song needs: shapes `hall`, `back`, `bloom` and `gate`, fed after or before an instrument's distortion, or by another room. A note with `desk: 'name'` goes through effects of its own, so three guitars can have three amplifiers. `side` gives a bass width that a small speaker does not miss. A note with `arm: [[0, 40, .5]]` is pulled 40 cents down within half a beat and comes home.
**Balance that was approved**: singer 5 to 7 dB above the band in the verse, about 5 in the chorus; verse 4 dB under the chorus; guitars, pads and lead near -26 to -30 where the singer is at -19 in `song-check`.
No real artist, studio or song names anywhere, and every tune and lyric our own.

## What makes it music

The bar is a piece someone would choose to hear again. The commonest failure is a competent loop: four chords, an arpeggio, layers added and removed. Instead:

- **Have one idea and work it.** A motif of 3 to 7 notes with a rhythm you could tap from memory. Then vary it: answer it, turn it over, stretch it, move it to the bass, take away its last note. Someone should be able to hum it afterwards.
- **Give it a shape.** Know where the climax is (often two thirds in), and what is held back until then: a register, an instrument, a chord. The end should be earned, not faded.
- **Contrast.** A middle that differs in at least two of key, texture, register, rhythm and loudness. Loudest passages 8 to 20 dB above the quiet ones in acoustic music.
- **Harmony that goes somewhere.** Secondary dominants, borrowed chords, suspensions that resolve, a pedal point, a modulation you prepare. A bass line that is a melody in its own right. Move inner voices by step.
- **Rhythm that breathes.** Phrases that are not all four bars; a bar left empty; syncopation with a reason. Bend time with `rubato` in anything human. Machines stay strict.
- **Write for the instrument.** Winds breathe, a harp cannot play chromatic runs, a pianist has two hands with a reach of about a tenth, a drummer has four limbs. Double at the octave to strengthen; let lines cross only on purpose.
- **Silence and thin textures** sound better here than walls of notes, and show the instruments off.
- **Repeats are never exact** in human music: change a voicing, a dynamic, an ornament.
- It must be your own. Do not quote or imitate a melody that someone could own. If a tune comes to mind too easily, check whether you are remembering it.
- Titles: specific and a little unexpected, no "Echoes", "Whispers", "Journey" or "Reverie". Vary the lengths, mostly 1:30 to 4:00.

## Checking

`node tools/song-check.mjs songs/<album>/<slug>.js` prints broken rules (must be none), half steps that rub, loudness of every part over time, tone and dynamics. `--score 0-32` writes the notes out, so you can proofread what you wrote:
read the melody against the bass, look for parallel octaves between outer voices, wrong notes, empty bars. Always do that at least once per piece.

- A tune should be 6 dB or more above each accompanying part, and the singer 8 to 14 dB above the band as a whole. `src/ballad.js` and `src/orchestra.js` are good to compare with.
- `tone`: orchestra.js has -4 -5 -7 -12 -29. If "under 120 Hz" is close to 0, the bass is drowning the piece; if "to 4k" is above -6 it will be harsh.
- The timings of a check depend on how busy the computer is. Run one at a time.
- `node tools/tune-check.mjs <song>` for sung songs that export `CHART`: long or stressed notes that are not in the chord, and the singer's range.
- `node tools/effort.mjs <song>`: stay under about 25% of real time, so that a phone can keep up.
- `ALBUM=<album> node --test test/library.test.js` when your album is complete.

Work only in your own album's folder unless your brief says otherwise. Do not commit, do not run `tools/library.mjs`, and do not install anything.
