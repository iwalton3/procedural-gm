# Bow and breath: how a note starts, joins the next one and ends

Branch `try-breath`, 2026-12-26. Nobody has listened yet: everything below is measured.

**Worth building, brass and reeds first.** The gap is not in the tone but in the joints: in everything we composed ourselves a phrase is one unbroken slur, and only its first note is ever started. Six small marks on notes
close most of what can be measured, and a planner chooses most of them from the score. In a band that is clear for trumpet, clarinet and oboe, doubtful for violin and cello, and lost for the flute.

## What was found

**Today** (`census.mjs`: the library and 20 songs of each radio genre). In the radio and all but three albums, no note inside a phrase gets a new bow or tongue; a repeated note only dips. The helpers of the borrowed orchestra pieces, Third Set and Soft
Furnishings leave gaps (31%, 12% and 7% of notes), but a short note there is a long one cut off, and the noise of the start is only heard on a phrase's first note.

**Real players** (`fetch.sh`, `fetch-lines.sh`: 83 notes of VSCO 2, 11 solo recordings; Iowa). How far the loudness falls between two different notes, median, and the share of joints that fall over 8 dB (`joints.py`, ours: two test tunes):

| | real | today | with marks |
|---|---|---|---|
| trumpet (real: bugle calls, no trumpet found) | 14 to 20 dB, 90 to 100% | 2 dB, 0 to 4% | 2 and 13 dB, 48 to 64% |
| clarinet, improvising | 6 dB, 37% | 2 dB, 3 to 4% | 2 and 3 dB, 24 to 48% |
| violin, Bach | 1 to 5 dB, 0 to 30% | 2 dB, 0 to 4% | 3 and 4 dB, 7 to 12% |
| cello, Bach | 2 to 3 dB, 1 to 3% | 2 dB, 0% | 2 and 5 dB, 4 to 23% |

- A note off the string peaks after 50 to 70 ms and rings: 4 dB down at 100 ms, 11 at 180, its treble by then 23. Ours stood still for 130 ms. With `.` it follows the real curve within 4 dB.
- Starts are noisy: 33 to 40 dB under the note for short bows and clarinets, ours 45 to 48. Some long notes start 3 to 4.5 dB above their later level (loud violin, soft trumpet); ours never did.
- Last notes: the violin is 12 dB down 0.4 s before it stops, room included, the bugle 2 to 5. Ours 6, with `o` 7 and then steeper.
- Trumpet, soft to loud: the treble gains 7 dB in the Iowa notes and in ours, but 15 in VSCO's. Open.

## What was built

- **Marks**, a fifth entry in a phrase's note, `[t, d, key, vel, '-']`, played by `line()` in `src/solo.js`: `-` new bow or tongue, `.` short (bows bounce and ring, winds stop), `>` accent, `<` from nothing, `o` fading away, `/` the bow turns
  around in a long note; and `_`, slurred on purpose. They combine (`.>`). Bow, reed, flute and brass have ten numbers each.
- **The planner**, `touch(song)` in `src/touch.js`: score in, the same score with marks out. It weighs beat, leap, how long the bow or slur has lasted and the instrument's habit. Marks that are there stay. Nothing calls it yet.
- Without marks every instrument and 720 radio songs are identical to the last sample. `test/touch.test.js`: 14 tests.
- **Cost**: planning 1 to 40 ms a song. An orchestra piece 4.2 to 4.3% of real time, a radio song 3.0 to 2.9%, Winter 10.8 to 11.8% (busy computer, best of three).

**Common sense** (`sense.mjs`, `picks.mjs`). In easy listening 69% of joints on a beat start anew, 13% off it, 84% of leaps, 53% of steps, every repeated note; a phrase that returns gets the same marks 97% of the time. The opening of the Nachtmusik comes out long, short, long, short run, long.

**In the finished music** (`mix.mjs`, `heard.py`): how far the soloist's treble falls before a new note, today > with marks, and that change against how much two takes differ. Four woodwinds 2.3 > 5.5 dB (4.1), swing trumpet 1.7 > 3.0 (3.6), radio trumpet 2.3 > 4.7
(3.5), clarinet 1.8 > 2.9 (3.0), brass choir 2.7 > 4.4 (2.2), oboe 2.4 > 3.5 (2.1), violin 2.6 > 3.3 (0.9), cello 2.2 > 2.5 (0.6), **flute 1.6 > 1.6 (0.1)**. Astra's guess holds: trumpet most, flute least.

## What failed

- **The clarinet's register break**, as a tone colour per note instead of per phrase. Nine notes in ten lie within 5 semitones of their phrase's average, and it was hardly closer to the recordings (8.4 instead of 8.7 dB; high flute notes worse). Taken out.
- **Accents and short notes in the radio**: its strengths are nearly flat and every note fills its time, so the planner finds almost none.
- **Bent tempo hides the beat.** After `rubato()` the planner goes by who else comes in; for a soloist alone only by long notes, which is weak. Plan before bending: marks survive it.
- `/` is rare, and small in a group. The first to drop.
- Counting moments that differ, as a test of audibility: two takes of today differ more than that.

## What to build, in order

1. If the clips please, `touch()` for brass and reeds in new music (`only: [...]`), then solo strings and string orchestra. The flute can wait.
2. **In v2 the composer writes `>`, `.`, `<` and `o` itself**, as part of the motif, so that they come back with it: the planner cannot know them. It leaves `-` and `_` to the planner.
3. The library stays; a song opts in with `touch(...)` before its `rubato()`.

Would have to change: `finish()` in `radio/band.js` (two places), `cast.js` and `src/page.html` drop the fifth entry; `tools/bundle.mjs` needs `touch` (tried, works); `docs/COMPOSING.md` should explain the marks, and `solo()` could read them from its text.

**Could break**: a trumpet that tongues too much sounds like a beginner, and a bugle cannot slur, so its numbers are an upper limit. A noisier bow is the way back to a scratchy violin: `hiss` in `TOUCH` is the number to lower.

**Not worth it from Astra's list, or not yet**: bowing near the bridge or over the fingerboard, pressure against bow speed (no score asks for them), air consumption (phrases already breathe), more flute.

## Only ears can answer (`node listening/try-breath/make.mjs`)

- Trumpet: does it speak, or stutter? String orchestra: do short bows bounce, or scratch? Woodwinds: more life, or no difference?
- Violin alone: is choosing better than a new bow on every note? If not, strings need no planner.

To run it again: `experiments/breath/`; the first lines of each script say how. Fetch first; then `ours.mjs`, `measure.py`, `shapes.py`; `tune.mjs`, `joints.py`, `ends.py`, `snap.py` (no clicks); `mix.mjs`, `heard.py`.
