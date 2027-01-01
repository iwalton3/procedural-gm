# A trial: how much a band says, and where its phrases end

1 January 2027. Would new bands ([version 2.x](version-2x.md)) that differ in these two be more varied, and still good? Built as a switch that is off (`radio/v2/says.js`), **nobody in the catalogue has it and nobody has listened.** `who.taste.says = { n: 2 to 16 notes in two bars, end: '' | 'third' | 'early' | 'seven' | 'on', how: 'run' | 'talk' }`. Every motif goes through it when it is made, also those of album themes, second verses and breaths, and is **filled up or thinned out, never thrown anew**.

## Counted
1,512 songs of 84 stations, as they are and with pretend bands (a quarter has 2 or 3 notes, a third as today, the rest 8 to 16; five ways to end): `SAYS=pretend node experiments/tunes/alike.mjs <folder> 100 84`.

| | today | trial | |
|---|---|---|---|
| notes in a bar, from song to song | 3.5 ± .9 | 3.7 ± 1.6 | scores ± 1.8 |
| notes in one breath (10, 50, 90%) | 2, 5, 9 | 1, 5, 22 | |
| a run of eight equal notes somewhere | 9% | 37% | |
| long note from the first beat of bar eight on | 44% of eights | 28% | 53 and 32 times an hour |
| the longest note in the same place in three eights of four | 51% of songs | 45% | each band has its own place, but one |
| **genre told by the tune** | 37% | **22%** | worse: this makes bands differ, not genres |
| two tunes of one band apart, of two genres | .98, 1.24 | .93, 1.29 | so a band is easier to know again |
| of 200 songs: a technical fault, notes that rub (`radio/rules.mjs`) | 3, 3 | 5, 5 | the two new faults: a singer with 16 notes |

**What it was for works** (278 songs): hooks that return 36 and 33%, something in the last chorus 38 and 37, another second verse 31 and 30, notes of the first chorus that are in the second 86 and 82%. Sung words fit: the writer of words finds longer lines for more notes.

## What is in the way
- **`motif()` and `worth()`**: nothing. One line lets somebody in. But `worth()` judges only the 4 to 7 notes that were there, nobody judges the filled line.
- **`fit()`** is the real limit: strong notes go to the chord, so a run asked for in steps has 36% steps (28 without). Runs are half chords.
- **`spoken()`** in `throat.js` puts a short note before every long one: a singer who should hardly speak has 14 notes in eight bars, a player 10.
- **Habits of a tune** (sigh, stutter, turn) had to be silenced for both ends: they put notes where there should be none.
- **`breath.js` and plans**: fine. The new endings replace the last two bars afterwards. Where a part comes home (the end, every chorus of easy listening) today's end stays. `on` shows only in every other part of eight bars.
- Songs that begin with a chain or a riff, and genres of patterns, have no such motif and stay as they are.

## Read as notes
- **Few notes (26 passages were read for runs, 12 for this)**: about half are broad, singable lines. This changes a song most, for the least.
- **Runs**: a third read like tunes (rolling house piano, chip, synth pop), a third are all right, **a third only sound like more notes**: even eighths take away what made a syncopated tune move (city pop above all). A band that runs should keep some of its accents.
- **Ends alone** change one or two places in half a minute. By itself I doubt that anybody notices; `seven` most likely.

Six pairs: `node experiments/tunes/says.mjs pairs <folder>`; `find` shows passages to choose from, `read` one song.

## If ears like it
Few notes first. Runs only for genres with an even beat, 8 to 12 rather than 16, with accents kept. And something for genres beside it (`worth()` by genre), or tunes will tell even less where they belong.
