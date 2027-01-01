# An ear in numbers (branch `try-ear`, 2026-12-26)

`tools/ear/` turns 80 seconds of music into 40 numbers that a mixer or composer can act on, and compares our songs with 159 free recordings of ten genres (146 authors, list and licences
in `tools/ear/sources.json`, sound in `refs/genres/`, never in git). `ear.py explain` says what each number means and where it comes from.

**The answer: trust it to find a difference and to say how big it is. Do not trust it to say which of two versions is better.**

## Does it deserve trust?

| Test | Result |
|---|---|
| Known answers, our own songs | tempo right in 91 of 108, double or half in 15; swing within 2 % in 97 of 102; chord changes .4 per 10 s off, but 4.4 heard in our lofi where 3.1 are written |
| Known changes (wow, hall, hiss, width, dull) | the right number moves. Wow is read at a third to a half of its depth |
| mp3 at 128 and 192 kbit/s | on average no number moves by half of what is worth talking about; `hang` can jump by 100 ms in a single song |
| Same recording, first and second 40 s | rank correlation .65 to .95; swing .5 |
| Which genre is an unheard real recording? | 54 % right (+-6), 75 % within two guesses; chance is 13 %. Mixes up synth pop, sovietwave and trance |
| Shoegaze guitars, blind page | **one number has Izzie's order**, `bite` (1.2 to 3.5 kHz): longer -9.1, arm -9.4, old -9.9, all -11.0, tuned -12.9 dB. With 40 numbers and five clips, luck could do that. **The overall distance from real shoegaze says the opposite**: "all" and "tuned" come out closest |
| Metallic violin, buzzy singers | `flicker` moves towards real ones in all four: violin -13.5 to -9.2 dB (real -6.7), warm singer -13.8 to -11.9, high singer -17.2 to -15.9 (real -9.4) |
| Vocoder, hiss like a small tube, creaking low notes | **deaf**: nothing moves that would have told us. Single voices need `tools/locked.py`, `noise.py`, `fry.py`, `buzz.py` |
| Five genres before and after the new instruments, which Izzie called better every time | closer to real ones: breakcore (1.28 to .88), phonk (.97 to .79, just). No difference: shoegaze, sovietwave. **Wrong way: post rock** (.70 to .78) |
| Breakcore drums, asked to be louder | heard in 12 of 12 songs, and towards the real ones |
| Izzie's order of our genres | **no relation**. Lofi is among the closest and "isn't lofi hip-hop"; synth pop and trance, two of the strongest, are no closer than phonk or shoegaze; house is furthest |

`bite` and `flicker` were known causes before this test (`muffled.mjs`, `flicker.py`), so they confirm and do not predict.

**Is a gap larger than chance?** Two halves of the real recordings differ by .5 of their usual spread on average, and one number in twenty by more than about 1.1, so a gap below 1 means nothing.
Ours vary .2 to .5 times as much from song to song as real ones do, so the gaps named below are larger than what separates two of our seeds.

## What is true of all genres

![Colour of our songs and of real ones](ear/spectra.png)

- **Our songs are too alike.** The genre alone explains 75 % of what differs between our songs, 25 % between real ones (median over all numbers). That is the measured side of "more room for variety" (v2: artists).
- **Our songs peak at the same place.** The loudest 15 s lie at 70 to 94 % of the song in nine genres of ten, lofi excepted. Real ones often peak anywhere from 30 to 90 % (v2).
- **A hump at 300 to 900 Hz**, 1 to 7 dB, and mostly too little from 2 to 8 kHz. In seven genres the tune alone makes over half of the energy from 400 to 1200 Hz. Izzie's favourites have it too, so try it and do not assume it (v1: tune down 2 to 3 dB, or a dip near 600 Hz).
- **Our loops are never copies.** In lofi, house, phonk and sovietwave real music returns more exactly (`loop` .45 to .53, ours .19 to .45) (v2).
- Likely artefacts: loudness everywhere (ours is 2 to 11 dB softer: mastering), most of `crest`, wide bass (`wide_low`, amateur mixes and old synthesizers), `loose` in bands (played by people).

`remix.py` gives all our songs of a genre one equaliser, one width and one limiter. That alone brings post rock, breakcore, sovietwave, ambient and synth pop as near to real ones as those are to each other.
In lofi, house, phonk, shoegaze and trance the rest is in notes and instruments. The equaliser settings below come from it, and nobody has heard them.

## The genres

Values are medians. *v1* = mix and instruments, *v2* = composition.

### Lofi hip-hop (17 recordings)
- *v2* **One loop, copied.** Harmony returns nearly exactly (`repeat` .87, ours .65), sound too (`loop` .47, ours .27), and there is one chord a bar (3.8 beats, ours 3.1). Write one loop of 4 or 8 bars, without bridge or second tune, and make the form by taking layers away.
- *v1* **The middle is wide**: sides -4 dB, ours -10, at 200 Hz to 2.5 kHz. Our tune sits dead centre and narrows it by 4.6 dB; the pads widen it.
- *v1* **Shorter tails**: a hit falls by 10 dB in 200 ms, ours 320, mostly from chords and pads that hold. Treble trembles more (`flicker` -6.7, ours -9.2).
- *v1* **Less swing.** 10 of 16 real ones are straight; the swung ones lie at 62 to 67 %. Ours are written at 62 to 71 %. Real hits are looser instead (11 ms off the grid, ours 7).
- Not a gap: hiss, wow, darkness, drums against the rest, hits a second. More vinyl or tape is not what is missing. Equaliser: 30 to 60 Hz +3, 1.2 to 3.5 kHz +2, 60 Hz to 1.2 kHz -2.

### Post rock (16)
- *v1* **Too much 400 to 1200 Hz, in every song**: ours -4.3 dB, real -7.5, the surest gap of all (4 spreads). From the tune (41 %), the answers (23 %) and the clean guitars (21 %). Equaliser: there -5, 3.5 to 8 kHz +5.
- *v1* **Drums stand out too much**: kick 2 dB, hits above 1.5 kHz 5 dB more over what lies between them. In real ones the guitars fill those gaps. Real walls are squashed: peaks 10.3 dB over the loudness, ours 13.5.
- *v2* **Chords change half as often as in real ones** (ours every 9 beats, real 4.5; the ear may take riffs for chords). Our bar-long arpeggio returns after every bar, theirs after 3 to 4 bars.
- *v2* Real ones climb by 13 dB, but anywhere from 2 to 22; ours always by 17 to 20. Allow songs that never explode, and some that start loud.

### Shoegaze (20)
- *v1* **Less wide**: sides -5.4 dB in the middle and -3.5 in the treble, ours -2.5 and -.3. Real ones keep a core in the centre.
- *v1* **More tone in the wall**: `noisy` -4.0, ours -2.8. Our loud chords bring the noise (+2.6 dB). More of the clean string beside the distortion.
- *v1* **Strokes through the wall** (snare, picks): hits above 1.5 kHz stand out by 5.7 dB, ours 2.5. More at 3.5 to 8 kHz (+3), less below 60 Hz (-5).
- *v2* Real ones change more: 6.7 dB between quiet and loud parts, ours 4.2. A verse without the wall. New sounds come 1.2 times a second, ours 3. One can hear their loop (`loop` .35), ours blurs it (.15).

### Breakcore (16, the internet kind, 11 from one netlabel)
- *v1* **Loud and squashed**: peaks 6.4 dB over the loudness, ours 12.9, no overlap at all. Here it is the style, not an artefact, and it is Izzie's "really loud". Drive or limit the whole mix by about 6 dB.
- *v1* **Brighter**: 3.5 to 14 kHz +2 to +4 dB, 400 to 1200 Hz -4, 60 to 150 Hz -3 (tune and bass). More treble that trembles (`flicker` -4.9, ours -6.1).
- *v1* Gaps between hits are filled: hits stand out by 8 dB, ours 12.5. Let breaks and pads run into each other.
- *v2* **Harmony stands still**: a chord every 10 beats, ours every 5. Hits a second are the same, so the chaos is loudness and filled gaps, not more notes.

### Phonk (14, much of it library music)
- *v1* **1.2 to 3.5 kHz is missing**: ours -16.7 dB, real -12.2. That is cowbell and distortion of the 808. The bass has its weight at 150 to 400 Hz instead (73 % of that band, 2 dB too much).
- *v1* **Wide on top, not in the middle**: treble sides -5.8 dB, ours -9.8; the middle is wide enough since the bass opened (ours -6.4, real -9.0). Our drums pull the treble to the centre by 4 dB.
- *v2* Loudest part anywhere, often early (34 % of the song), ours mostly at 84 to 94 %. Start with the drop.

### House (17)
- *v1* **Too little low end**: 30 to 60 Hz ours -7.7 dB, real -1.8. Three quarters of our bass notes have their keynote above 60 Hz: an octave below it, or a longer kick, without touching the notes.
- *v1* **Rough**: ours .34, real .13, no overlap at all. It comes from the drums (+.16), and the bass already covers some of it (-.16), so more low bass that holds should help both.
- *v1* 400 to 1200 Hz ours -4.3 dB, real -11.3; two thirds of ours is the tune. Real house has hardly any tune there. Its treble is more noise than tone (`noisy` -2.5, ours -4.2).
- *v2* **Loops** (`loop` .52, ours .19; `repeat` .84, ours .62), straight or slightly swung (50 to 55 %, ours 57 to 61), and 8 dB from the thinnest to the fullest part (ours 5): variety from layers, not from chords.

### Sovietwave (4 real ones by two authors, 12 of its kin: space synth, vintage electronics). Weak evidence
- *v1* **Too dark**: 8 to 14 kHz ours -32 dB, the four real ones -13 to -20, the kin -21; also too little from 3.5 to 8 kHz. Against what we read ("limited treble"). Open the lowpass over everything.
- *v1* Sides from 200 Hz to 2.5 kHz ours -1.8 dB, the four real ones -7 to -21: narrower, a voice in the centre of a cold room.
- *v2* Loudest part at 36 to 51 % of the song in all four, ours mostly at 77 to 86 %. Drums stand out more in two of four (18 dB against 7).

### Ambient (13)
- *v1* **A hole at 80 to 130 Hz**, 10 to 20 dB deep, between our low notes and the pads. Fill it: pads an octave lower, or low notes with overtones.
- *v1* **Much wider**: sides -1.8 dB (ours -7.3) from 200 Hz to 2.5 kHz, -.9 (ours -6.2) in the treble, and low drones as wide as everything else. The tune narrows ours by 2 dB.
- *v1* Real ones are 4 dB darker from 1.2 to 3.5 kHz; our tune makes two thirds of that band.
- *v2* Five of 13 real ones have at most two onsets in 80 s, three have 1.6 to 4.6 a second; ours always .03 to .5 a second. Loops of 20 s and more, ours 11. Chords every 8 beats, ours 12.

### Controls: synth pop (15) and trance (15)
Two of Izzie's strongest have gaps as well, so no gap is a fault by itself. Synth pop: more tone than noise in the treble (`noisy` ours -7.3, real -3.6), 3 dB less above 3.5 kHz. Trance: the same (ours -5.3, real -3.0), chords
change nearly three times as often, 400 to 1200 Hz 3 dB stronger.

## How to use it

    python3 tools/ear/ours.py <folder> lofi 12 [checkout]            our songs, cut like the recordings
    python3 tools/ear/ear.py set <folder>/lofi lofi                  gaps, and which are sure
    python3 tools/ear/ear.py both <before>/lofi <after>/lofi lofi    did a change go the way it was meant to?
    python3 tools/ear/ear.py pair before.wav after.wav               two versions of one passage
    node experiments/ear/who.mjs <folder> house ear0; python3 experiments/ear/who.py <folder>    which part a number comes from

The rest of this page: `remix.py`, `spectra.py` and `trial.py` in `tools/ear/`, `render.sh` and `verdicts.py` in `experiments/ear/`.

Choose one number, change one thing, check that number, then let Izzie listen. **Never tune towards the mean gap**: it would have picked the muffled guitars.
Tried and thrown out: how late the snare is (right in 3 of 9 tests), major or minor (72 % right), loudness range (does not agree with itself).
Missing: the best known lofi, sovietwave and breakcore of YouTube is not under a free licence, or was uploaded by others under licences that are not theirs, so it was left out. The set is a taste too: free music of 2000 to 2024, much of it made at home, chosen by tags and never listened to.
