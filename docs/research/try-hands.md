# The left hand of a guitarist (2026-12-26)

**Answer.** Knowing where the hand is changes little when the notes are already written, and more when the hand may choose them. For the frozen songs (v1, the library) a string for every note is correct, cheap
and, by the yardstick below, mostly lost in a mix, except in the clean guitars of post rock; it also makes most parts a little darker, which is the direction Izzie did not like. For v2 the same solver, asked for "a shape for this
chord", finds the open shapes that guitarists use, and that is the part worth building. Nobody has heard any of it yet: `listening/try-hands/`.

Code: `src/frets.js` (strings, shapes, progressions; knows nothing about sound), `radio/hands.js` (`fingered`, `gestures`, `revoiced`: finished song in, new song out), and one new key on a note,
`play: { string, fret, slack, touch, from, over }`, which `clean`, `guitar` and `axe` understand. Without that key everything is as before to the last sample. The radio does not use it yet.

## 1. Can a hand play what is written?

`node experiments/hands/playable.mjs 20`. A hand: one note a string, four fingers or a barre, at most 12.7 cm between the outer fingers (five frets at the nut).

| part | playable | why not | what an arranger would do |
|---|---|---|---|
| easy listening, lofi chords | 100% | | nothing. Today's rule puts two notes on one string in 51% and 75% of them, so only the choice of string was wrong |
| broken chords (lofi, ambient, pulse, post rock) | 99 to 100% of what sounds together | | nothing |
| anime, post rock wall | 58%, 59% | all the rest goes below the low E string | tune down, at most five half steps: then 100% |
| shoegaze strums | 31% | 45% below the low E, 17% seven notes, 7% out of reach | two guitarists who share the notes: 100%. One note left out: 92%. Tuning down alone: 11% |

The hand hardly has to hurry: jumps of over 8 cm faster than 50 cm/s are 0.1% of the strokes or less, 2% in shoegaze (`speed.mjs`).

## 2. What a string is worth in sound

`node experiments/hands/hear.mjs 6`. Mean change in dB over 24 bands of the ear, 46 ms at a time, counting only what louder bands do not hide. The yardstick `again` is the same player playing the same notes once more
(other takes, 9 ms and 4 steps of strength either way). `colour` is what is left when the accidents average out. Each effect alone, six songs:

| | alone: again | (a) tone | (b) ring | in the mix: again | (a) | (b) | colour in the mix: again | (a) | (b) |
|---|---|---|---|---|---|---|---|---|---|
| post rock, clean picking | 2.0 | 2.3 | 0.5 | 1.8 | 1.6 | 0.3 | 0.5 | **1.3** | 0.2 |
| easy listening, nylon chords | 1.9 | 1.8 | 0.4 | 0.6 | 0.3 | 0.1 | 0.2 | 0.2 | 0.0 |
| lofi, nylon picking | 1.8 | 1.4 | 0.8 | 0.9 | 0.4 | 0.1 | 0.2 | 0.3 | 0.0 |
| shoegaze, strums | 2.1 | 1.9 | 0.2 | 1.2 | 0.9 | 0.1 | 0.2 | 0.5 | 0.0 |

- **(b) matters less than (a), against what the question suspected.** Notes do ring 25 to 40% longer (post rock 1.17 -> 1.46 s, lofi 0.86 -> 1.20 s). But the picked parts were written to overlap already, strummed ones stop at
  the next stroke anyway, and what is added lies under louder notes.
- **(a) comes from where the pick and the pickup are along a shorter string**, not from what the string itself loses: Woodhouse et al. (Acta Acustica 98, 2012, tables I and section 5) found that a listener needs a factor
  of 2 to 3 in a string's losses to notice.
- Most of (a) is average colour (1.9 of 2.3 dB in post rock alone), which an equalizer could give too. That was not tried.
- **It costs bite.** Today's rule always takes the highest string, which is the brightest. A real hand takes lower ones: 1.2 to 2.4 kHz falls by 0.8 dB in shoegaze, 0.4 in the wall of post rock, 0.3 in its clean guitars.

## 3. Shapes that the hand chooses (for v2)

`voicings()` gets a chord by name, `progression()` finds a way through a song, `tuned()` tries five tunings and a capo. Nobody told it any shape. It arrives at CM9 `x30000`, Em9 `020002`, Cadd9 `x30010`. The tuning
or capo that suits a song takes open strings from 16% (0 to 48) to 40% (22 to 61) over 24 songs (`tunings.mjs 6`). `node experiments/hands/shapes.mjs 5`:

| change of the whole mix, dB | same notes on strings | shapes | |
|---|---|---|---|
| post rock picking | 1.7 | **4.2** | reaches down to key 43 instead of 53; 4.2 notes sound at once instead of 3.4 |
| shoegaze strums | 0.9 | 1.1 | the two sides share 56% of their notes instead of 98%, and the bite falls by 0.3 dB instead of 0.8 |
| lofi picking | 0.5 | 1.0 | |
| easy listening chords | 0.3 | 1.1 | |

More change is not better: part of it is simply lower notes. About 2% of the long tune notes in post rock then rub against a ringing string; a composer that knows the shapes would avoid that, this experiment does not.

## 4. What only a hand does

`node experiments/hands/gestures.mjs 8`, `dead.mjs 4`. Placed from the score: hammer-on or pull-off from a stronger to a weaker beat on one string, a slide into a long note at most once in four bars, never two in a row.
Easy listening gets 16 a song, lofi 6, shoegaze 7, post rock 2.

- In the 300 ms around them, in the mix, they change 15 to 20% of what is audible in lofi and easy listening tunes, against 7 to 13% for another take. So they survive there, barely. In shoegaze they do not (5% against 10 to 16%).
- **Damped strings do not survive**, neither inside a shape (1.6% and 0.1%) nor as a stroke between two chords (5.6% and 0.5%), against 9.4% and 6.3% for another take.

## What to build, in this order

1. **v2: shapes for picked and strummed guitars**, if Izzie likes 1b, 2a or 4a. The composer asks `progression()` for the chords of a guitar part and fits the tune knowing them. The tuning and the capo belong to the artist
   (`who.taste`): a cheap and real way for two guitarists to differ. Needs new rows in `balance.js`, since five or six strings sound where four notes did.
2. **v2: gestures in guitar tunes**, if 3b is preferred to 3c.
3. **v1 and the library: nothing**, unless 1a wins. Then `fingered()` for `clean` in post rock only.

Drop: damped strings, strings for `crunch` and `ebass` (not tried, the wall shows how little is left behind an amplifier), everything for shoegaze on frozen notes, squeaks of the fingers.
Of Astra's list: solver, open strings and hand movement work, but "one of the highest-value additions" holds only where the hand may choose the notes. Muting is not worth it, consistent strings in a phrase are free.

**Cost** (`cost.mjs`, processor time on a busy computer, so only the comparison counts). Playing: post rock 8.9% of real time today, 9.0 with strings, 8.8 with shapes; shoegaze 7.7, 8.6, 8.9; lofi 3.9, 4.1, 4.0; easy listening 4.2, 4.2, 4.7.
Before the first sound, once a song: strings 10 to 80 ms, shapes 140 to 280 ms (50 tunings and capos are tried), which a phone would notice. 23 KB of source, 9.5 KB compressed. Starting in the middle gives the same samples (`test/hands.test.js`).

**What would have to change elsewhere:** `radio/build.mjs` (`hands` in `MODS`, `frets` in `FROM`), the file tables in `radio/README.md` and `docs/DEVELOPING.md`, `balance.js` for v2. `tools/bundle.mjs` has `frets` already.
**What it could break:** a song whose tune rubs against an open string, and the approved bite of the loud guitars if strings are ever switched on there.

## Only ears can answer

- Are the ringing, lower shapes in post rock warmer or muddier (1b against 1c)? And is the darker tone of a real string welcome when the guitar is clean (1a)?
- Do two different guitarists sound wider in shoegaze, or is it the same wall (4a, 4b)?
- Does a hammer-on read as a person or as a note that was played too softly (3b)?
- The yardstick was made for this study and never checked against a listener. If Izzie hears 1a or 2c easily, it is too strict, and (b) deserves another look.
