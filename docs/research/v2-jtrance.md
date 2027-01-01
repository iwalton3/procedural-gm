# J-trance for version 2 (`radio/v2/jtrance.js`, key `jtrance`, 2026-12-28)

This is the second version. Izzie heard the first one ("Voice clinic 5"); what changed because of that is below. Izzie heard the second one the same evening ("Voice clinic 6"): "the backing is good enough", `small` is the best singer but "sounds like the person has a stuffed nose", the voice was too soft against the band (it was 5.5 dB over it, now 7.6) and the echo 2 dB too soft. Since then it is in the beta. [M] measured here, [1] to [6] sources below, [N] notes on the style from a machine-written summary, a lead and not proof, [A] our own album `songs/three-seconds-per-kilometre`, [G] my guess. The study before it: `next-genres.md`, part 5.

What Izzie likes in the sung trance pop of Japan around 2000: "very melody focused", "a generally interesting set of synths, which really give the 'sound creator' style of late 90s early 2000s music a different feel", "interesting backing", "the singing and melodies go really well together", and "instrumentals where the voice is not present but there is still an echo of singing are also really neat, could do that 20% of the time".

## What was heard, and what was behind it

| Izzie | what it was [M] | now |
|---|---|---|
| "We'd want a higher pitched singer for this genre, they are all somewhat falsetto" | from E4 to C5 and up the first partial of the voice rose from 3 to 10 dB over the second: a large throat on notes a fifth higher than its own | `forward` in `styles.js`: smaller throats, folds that keep their balance with height. 3 to 5 dB at C5 and up |
| A is "a bit more like an anime opening", "the xylophone scale also doesn't really belong" | runs of a pluck, dulcimer and crystal bell over the chord, brass, fills on the toms, strummed guitars | none of these exist here any more. A test holds it to that |
| B "is better when it comes to lyric-backing alignment" | its lines began exactly with a chord and shared one rhythm (.87 of 1), and every chord change found her singing. In A lines came a beat late and 0 to 25% of the changes were met, in C lines came half a bar late | the rule for all: 100% of changes met in the middle of 40 songs, lines begin with the chord in verse and build, consecutive lines .7 to .8 alike |
| C "gets interesting around 33s but is too slow paced" | 84 beats a minute (`snow`), and a verse with only a piano; drums, arpeggio and pads came in with the build, at 34 s | the beat is there from the first bar of the verse, the first chorus comes after 6 to 62 s (44 in the middle of 120 songs), nothing is slower than 128 |
| echo A "is not a good fit", B "is closer"; "the singer is just singing much more quietly and not center panned" | A had voices left and right and nobody in between | the main way is now `quiet` |

**Tried and lost** ("Voice clinic 7"): lines of words that begin exactly where the tune's phrases do, with a beat of rest before them, in `dusk`. The old verse, whose lines run into each other in the middle of the phrases, had "way more agreement". So the numbers (lines that start with a phrase, rests between them) are not what "doesn't go along" was about. Out again; commit 933a9c8 has it.

## What it is now

**A pop song in the clothes of trance** [N]: verse, build and chorus twice, a hook of a synthesizer between them, a break, the chorus again, sometimes a key higher. A straight pop beat with the snare on two and four and soft strokes of it in sixteenths; four on the floor, a roll on the toms, a filter that opens are single events. Triads, one a bar, in loops of four or eight, over a bass that often walks by step. A wide, soft, low pad from the first bar to the last. Guitars are a blurred wall behind it and never play a tune. While she sings the arpeggio leaves its sixteenths out.

| kind | tempo | who has the hook | the rest |
|---|---|---|---|
| `sky` | 142-152 | a lead | round bass, plucks or a glittering piano or both, often guitars |
| `engine` | 149-154 | the bass with it | guitars, nearly always minor |
| `dusk` | 129-137 | a lead, long notes | no guitars, gated chords, a kick on every beat of the chorus only |

Verse, build and chorus have their middle notes at G4, A4 and B4 (50 songs), the highest note of a song is E5 in the middle, G5 at most.

**One idea in every song**: the hook comes back upside down; four small notes lose one with every line and return before the chorus; everybody stops and the hook has a bar alone; once the song turns into the club track it is dressed as; a roll on the toms opens the last chorus. Besides, in half of them the bass walks by step under the chorus. The page says which, and a test holds it to that.

**The singers** are all women, in three kinds with dice inside each: `centre` (40%), `small` (35%: smaller, lighter, more breath, two half steps higher), `full` (25%: more body, one half step lower). `FORWARD=small` in front of `experiments/jtrance/clip.mjs` puts one of them into any song.

| one song, the same notes, dB | 1st partial over the 2nd, E4 to G4 | the same, C5 and up | 2 to 5 kHz of all, E4 to G4 | the same, C5 and up | high syllables with fry (`half` over -24) |
|---|---|---|---|---|---|
| singer of the first version: "falsetto" | -1.1 | 9.4 | -18 | -18 | 1% |
| second version, `small`: picked, but "a stuffed nose" | -0.6 | 3.1 | **-24** | -17 | 11% |
| now `small` | -1.0 | 5.5 | -19 | -16 | 6% |
| now `centre` | -1.5 | 3.3 | -18 | -15 | 4% |
| now `full` | -2.6 | 4.2 | -18 | -17 | 5% |

The second version had folds that fell off steeply and then got flatter with height (`[12.5, 18.5, 28, 42, -.35]`): dull below, heavy on top. Bright women who are liked have 5 to 9 dB more at 2 to 6.5 kHz on the same notes (`experiments/singing/faults.mjs song`). Nobody has heard the third one yet.

**The echo of singing**, in a fifth of the songs (`takes.js`). `quiet`, about three in four: she sings every word, 7 to 9 dB under the band, at one side or wandering slowly, never in the middle, with more room and echo, and a synthesizer has the tune. `cut`: held vowels that a gate cuts into the rhythm. `sides`, `tails`, `far` and `vowels` are gone.

## Is it a pile of its own?

`node experiments/jtrance/sort.mjs 50`, 27 things that a listener could notice, no names of instruments [M]. Every one of the 200 songs lands in the pile of its genre. In spreads of a song within its genre J-trance is 1.86 from trance, 1.68 from anime, 1.78 from dance pop; these three are 1.27 to 1.60 from each other.

| middle of 50 songs | J-trance | trance | anime |
|---|---|---|---|
| plain triads, % of chords | 97 | 36 | 23 |
| bass moves by step in the chorus, % | 70 | 49 | 49 |
| soft strokes of the snare a bar | 3.0 | 0 | 0.7 |
| notes a bar of the tune where nobody sings | 7.8 | 1.3 | 3.8 |
| guitar strokes a bar | 1.9 | 0 | 13 |
| kicks that fall on the beat, % | 38 | 73 | 41 |
| words, % of the time | 60 | 8 | 21 |

A computer's piles are not an ear's: the first version was a pile of its own as well (92%), and Izzie heard an anime opening.

## Where the notes [N] were not followed

- **Tempo up to 180.** Syllables closer than about .2 s are dropped (`SPEECH`), so eighths of words survive only up to about 154. At 162 the verses fell into quarters and marched.
- **No four on the floor as a base**: `dusk` has it in its choruses, so that the three kinds differ.
- **A solo of a guitar.** The guitars stay a wall.

## People

They have names of a new kind, "Goldfish at High Tide", 1296 of them (`LATEST` in `career.js`, `names.js`), so nobody moved: of 2000 names 0, and `station-`, `station2-` and `radio-` play the same songs at 4320 of 4320 places. Artists of neighbouring genres do not visit J-trance, though it visits them: their albums would change, and with them songs at codes that were given out. `by` in `LATEST` is where that would be switched on.

## What only ears can tell

- Whether she still sounds like a falsetto, and whether the smallest one is a child or a cartoon.
- Whether anything still says anime opening; the numbers did not notice it the first time.
- Guesses [G]: how likely each kind, idea and way of echo is, which synthesizers belong to the era, how loud guitars and pad stand against each other. The place of the genre for a station (`HEARD`) is a fit from notes and tempo.

## Sources

[1] A 2026 study of modulation in 100 openings, [mtosmt.org 32.1](https://mtosmt.org/issues/mto.26.32.1/mto.26.32.1.li.html), paragraphs 2.3 to 2.8 (read in extracts). [2] [Terms for the parts of a Japanese song](https://posts.yakuaru.com/Common%20Japanese%20Song%20Composition%20Terminologies%20%E3%82%B5%E3%83%93%20%E8%90%BD%E3%81%A1%E3%82%B5%E3%83%93%20A%E3%83%A1%E3%83%AD%201%E7%95%AA%20%E3%83%95%E3%83%AC%E3%83%BC%E3%82%BA%20and%20others) (search extract). [3] [Royal road progression](https://en.wikipedia.org/wiki/Royal_road_progression) (search extract). [4] [Chord progressions, a teacher's page](https://blog.flat.io/jpop-anime-chord-progressions/) (search extract). [5] [Tempo and gates](https://theproducerschool.com/blogs/music-production/best-hard-house-trance-serum-presets-2025-complete-guide) and [the trance gate](https://www.musicradar.com/news/overused-production-technique-trance-gate) (search extracts). [6] [Trance](https://blog.native-instruments.com/trance-music/) (search extract). I found nothing measured on how the records of that scene were made, and nothing on throws into the echo: those are [A] and [G].
