# Instruments that remember (branch `try-memory`, 2026-12-26)

**Answer.** Two things are worth remembering, and both can be read from the score before a song starts: **which piano strings are free to answer** (solo piano only) and **how far the hi-hat is open** (exposed drums only).
One motor for the vibraphone costs almost nothing and is a matter of taste. In today's radio songs hardly any of it can be heard through the band. The rest of the list was measured and is not worth building.
Whether answering strings improve a piano that Izzie loves as it is, only Izzie can say; the numbers show that it is different, not that it is better.

**The mechanism**: `src/memory.js` (57 lines) and about ten changed lines in `src/stream.js`. A pass over the events before playing moves the end of a stroke, or lays a second sound beside it, nothing else. The approved sounds are untouched and stay on the shelf.
A song that asks for nothing is the same to the last sample: 90 of 90 radio songs, with 10 s of sound per genre, and 8 library songs over 60 s. After a jump into the middle the difference is under -60 dB (`test/memory.test.js`).

One shared resonance for the whole piano is not needed. Strings are linear, so the answer to a chord is the sum of the answers to its notes. Only *which* strings are free changes, and the score says that.

## What can be heard

`heard.py` compares two versions in bands as wide as the ear's, with masking: the share of moments where four or more of 40 bands differ by over 2 dB. Yardstick: the same music a few steps stronger and weaker, or with other takes, which nobody minds. 20 s each.

| What | Alone | In the whole song | Yardstick | Verdict |
|---|---|---|---|---|
| Free strings answer, `strings: .2` / `.4` (six solo pieces) | 4 to 42% / 38 to 68% | .4 in radio songs: 10 to 11% | 6 to 43% | ears, clips 1 |
| Pedal changed with the harmony, radio piano | 6 to 66% | **0.0 to 0.1%** | 1 to 21% | solo piano only, clips 2 |
| One motor (a chord swells by 1.8 dB, not 0.8) | 21 to 45% | 2 to 28% | 48 to 65% | ears, clips 3 |
| Open hat struck again rings on | 7 to 39% | 0.0% (shoegaze) | 1% | exposed drums, clips 4 |
| Keys still held answer, without pedal | 0 to 5% | | | drop |
| Dampers that leave a quiet rest behind | no change | | | drop |
| Key and pedal noise as loud as recorded / 15 dB louder | under 1% / 3 to 9% | | | drop |
| Half pedal | 1 to 13% | 0.0% | 1 to 21% | drop |

## What today's songs do (`census.mjs`)

- **The library already has a foot**: its pianists write notes as long as the pedal holds them. In the borrowed pieces 32% of the notes end together with others that began at another time. The radio's piano has none: 66 to 100% of its notes in easy, lofi and liquid songs end into silence.
- **The fixed halo** lies 22 to 29 dB under the note for C2 to C4 in the first second, 3 to 15 dB under it for C5 and C6. By the numbers in `grand.js`, all strings together could answer at -9 to +3 dB (C2 to C4). Strings far apart on the bridge reach each other less;
  6 to 10 dB less is my guess. So with the pedal down the low and middle halo may be 10 dB or more too weak. Recordings with and without pedal [1] agree in kind: more beating in the middle, little change in the bass. No recording here says how much: `strings` has no measured value.
- **Crashes are struck while they ring** only in post rock (98%, every 0.7 s) and shoegaze (49%), rides nearly always.
- **An open hat struck again silences itself.** That is a fault, the choke is meant for closing. It affects 3 of 12 shoegaze songs, under loud guitars.

## Cymbals and rolls

- A real crash keeps its tone within 4 dB from soft to hard, so two strokes simply add up, which they already do. Our crash roll is as even as a real one with mallets (2.3 to 2.8 dB between strokes above 2 kHz, real 3.1 to 4.5). There is nothing to build.
- Hat openings: of four real ones only the length differs, 0.17, 0.7, 1.3 and 1.9 s for 30 dB. `note.open`, 0 to 1, bends the existing tables.
- A hand stops a real pair of cymbals in 0.5 to 0.8 s (60 dB), not in the 50 ms of a choke. `note.stop` takes 0.35 s, my guess for one cymbal.
- **Our snare roll is a machine gun**: 11 to 12 dB between strokes above 2 kHz, real rolls 4 to 8. Three touches per stroke, 27 ms apart, each 0.8 times as strong, give 7. A pattern for the composer, no engine needed (`rolls.mjs`).

## What to build, in this order

1. **Marks for the composer of radio v2.** The first two work now:
   - `note.open` on key 46, `note.stop` (beats) on any cymbal: drums that stand alone, endings.
   - `song.foot = footing(notes, info.chords, 60 / bpm)`: pedal spans, changed with every chord and where a tune steps onto a neighbour that only the pedal holds. For solo or nearly solo piano, not for swing comping.
   - a buzz roll in `band.js` and `score.js`, as notes.
2. `song.how.grand.strings` (default .3) together with `foot`. If clips 1 say no, delete `answer()`, half of the module.
3. `song.how.vibes = { motor: 4.8 }`, if clips 3 say yes.

**Cost**, on a busy computer: solo piano with strings 7.0 -> 11.1, 2.6 -> 4.3 and 4.4 -> 6.9% of real time, slowest second 0.3 -> 0.5 s. Motor and hats: 0 to 1.6 points, within the noise of measuring.
**Could break**: long solo pieces fill the shelf sooner (an answer takes up to 2 MB). `footing()` needs the real chords: a pedal guessed from finished notes was down for 96% of The Entertainer. The page's own mixer knows none of this.
**To change elsewhere**: the settings at the top of `src/stream.js`, `docs/COMPOSING.md`, the file map in `docs/DEVELOPING.md`. Library pieces would need their `pianist()` to hand over the pedal it already knows.

**Not worth it from the outside list**: partial and flutter pedal, silently held keys, returning dampers, pedal noise, a crash that remembers. Not tried: soft pedal, buzzing bass strings.

## Only ears can answer (`node listening/try-memory/make.mjs`)

1. Do answering strings make the piano more real, or take away what made it "so good"? 2. Is a pedal better on a ballad for one pianist? 3. Should a vibraphone chord breathe together or shimmer? 4. Does the drummer gain a foot and hands?

## Run it again

In `experiments/memory/`: `census.mjs 12`, `strings.mjs`, `variants.mjs <piano|radio|vibes|hats> <song> <from> 20 <folder>`, `cost.mjs <song> <strings|motor|hats>`, `rolls.mjs <folder>` and `rolls.py`. What was dropped runs in commit f4a7ad2 (`variants.mjs`, `heldkeys.mjs`).

Measured: `refs/drums`; fetched for measuring only, not kept in the project: more of Virtuosity Drums (CC0: snare rolls, hat pedal), VSCO 2 CE (CC0: a stopped crash, cymbal rolls), Salamander Grand Piano (key releases, pedal noise).
[1] H.-M. Lehtonen, *Analysis and parametric synthesis of the piano sound*, master's thesis, Helsinki University of Technology 2005, chapter 5.
