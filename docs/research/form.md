# Song 100 does not breathe like song 1

2026-12-28, from the review "what every song does" (`reviews/fable-music.md`) and Izzie's answers to it. Everything here was counted in notes or read as notes. Nobody has listened.

| | was | is | where |
|---|---|---|---|
| tunes that go busy bar, quiet bar all the way through | 55% | 26% | `radio/v2/breath.js` |
| songs in which no phrase leads into the next one | 72% | 56% | the same |
| songs that keep something back for the last chorus | 95% | 56% | `radio/v2/rise.js` |
| the first line of a chorus comes back within eight bars note for note, in songs with choruses | 7% | 23% | `radio/v2/craft.js` |
| the same, at least its first bar | 13% | 29% | |
| the same, as a rhythm | 61% | 58% | |
| sung lines, half steps from one note to the next | 2.9 | 2.2, **off** | `radio/v2/throat.js` |

On for artists who are found by name (`by-`, `band-`, `radio-`), by dice. Songs by the oldest artists and version 1 are what they were, note for note. Switches for tests and pairs: `globalThis.BREATH`, `RISE`, `CRAFT`, `THROAT`.

## 1. What nine songs in ten do
`node tools/nine-in-ten.mjs` writes 400 songs by 400 artists, 20 from every genre, and lists what is true of nearly all of them and what is true of hardly any: form, tune, harmony, band, instruments, words. Then answers that come up more often than all others, choices that come out more or less often than their table asks for, words and instruments that are everywhere, and for every number where the middle and the edges lie. 10 seconds on a quiet machine.
- `--save a.json` before a change and `--against a.json` after it: only what has moved, and more than chance would move it.
- `--of "busy bar"` names the songs that do it and those that do not. `--tree ../other` looks at another work tree. `--all` also shows what is true of half of them.
- It does not know what is good. What shall be so stands in `MEANT` at its top and is printed in one line at the end.
- What it does not see: anything nobody has written a sentence for, and anything one hears and cannot count. A new sentence is one line in `read()`.

What it still says after today: the motif has two bars in 98% (it does, only what is done with it has changed); answers, second voice and percussion are never in an intro; nine songs in ten have a bridge or a break; dorian and mixolydian are played twice as often as asked (somebody else's part today).

## 2. More than one way to breathe
A motif was a busy bar and a quiet one, four times, the fourth time brought home. Now a song asks for its theme and for its other tune:

| way | bars of eight (B busy, q quiet) | odds before genre and artist | |
|---|---|---|---|
| `two` | B q B q B q B q | 27 | as it was |
| `late` | q B q B q B q q | 15 | long notes first, the quick bar runs on into the next phrase |
| `half` | everything half a bar later | 13 | the band has the first beats |
| `one` | B B B q B B B q | 15 | one bar, said again at once, and only then in full |
| `long` | B B B q B B B q, with a second busy bar of its own | 14 | four bars in one breath, twice |
| `three` | B B q B B q B q | 4 | three bars, three bars, two to come home |
| `soar` | at half speed for four bars, then as it was meant | 6 | choruses only |

- **A genre leans** (dance pop and acid towards `one`, easy listening, post rock and trance towards `long`, lofi and ambient towards `late`), and **an artist has a favourite**, which may be the old way.
- **The first bar of the motif comes back in all of them** within eight bars, and is unchanged. Only its neighbours change. So nothing about how contours are chosen has moved, which was liked.
- **Small notes lead into a phrase** (two or three, by step, on one note, or from a fourth below) in one song in five, into every phrase or into every other one, where the note before leaves room. Artists who have the old habit of a pickup keep that instead. Where they lead into a new section they agree with the chord they stand on, not with the one they lead to.
- The theme of an album takes part and keeps its way on the whole album. Lofi has plans of its own for eight bars; there only `late` and `half` are possible. Songs over a riff or a chain of chords, and phrases of seven bars, stay as they were.
- The odds are guesses. I found no counts of how often pop phrases group like this; that they do group as 2+2+4, 4+4 and short-short-long is general knowledge in books on form.

## 3. Hooks
Izzie picked the hook with its own notes as "catchy and memorable", and `liked.md` finds coming back to be the best supported thing about tunes that stick. So for artists who are found by name the odds went from 27 to 60%, more for bright and driven songs, less for slow and dark ones. It is refused where the chords cannot follow, genres made of loops still have none, and it leaves bars alone in which a second verse or a last chorus does something of its own (a hook used to write over the slow last line). The theme of an album can have it too, decided once for all songs that share the theme. Where only the first bar fits, that alone comes back ("The hook begins again with its own notes and ends in another way").

## 4. Songs that keep nothing back
| | odds | |
|---|---|---|
| `kept` | 35 | as it was |
| `none` | 8 | nothing waits, the last chorus is one more chorus |
| `open` | 17 | the first chorus is played like the last one |
| `grow` | 26 | one to three players wait for the first or second chorus, or for a verse, and nobody waits for the end |
| `leave` | 14 | in the last chorus they leave one after the other and do not come back |

What the page says about it is checked in the notes. The newer genres count strokes and tell what their drums do, so there only parts may come late or leave that the page says nothing about (`SOME` in `rise.js`), and `open` only exists where a genre does not tell a story about its last chorus. Forced on post rock, `open` tore a hole into the song, so it cannot be forced either. Kinds of songs with an order of their own (house that is put together, one cell, bells, wires) still say what they keep.

## 5. A tune for a throat: off, waits for a blind pair

### What others counted
| | sung | ours was | ours with `THROAT` |
|---|---|---|---|
| half steps from note to note | 2.3 in the charts of 1950 to 1974, 2.1 until 1999, 2.0 since ([Hamilton and Pearce 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11224395/)) | 2.9 | 2.2 |
| two thirds of the notes lie within | 7, 6, 5.5 half steps (the same) | 7.4 | 6.7 |
| lowest to highest note | 12.5 in Dutch songs, 15.6 in tunes for instruments ([McBride and others](https://arxiv.org/abs/2408.12635)) | 14 | 13 |
| the same note again | more often in songs than in tunes for instruments (the same) | 18% | 25% |
| a fifth or more | "infrequent, presumably because they are harder to sing" from a fourth upwards ([Han and others 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3103533)) | 9% | 2% |
| syllables a second | 1.8, 2.0, 2.8 (Hamilton and Pearce) | 2.0 | 1.9 |

- **Leaps**: rarer in vocal melodies, and there more of them lie low in the range than high ([Ammirante and Russo 2015](https://ryersonsmartlab.blogspot.com/2015/06), read in a summary by their laboratory). What follows a leap is mostly a way back towards the middle, and no rule of its own (von Hippel and Huron 2000, read in summaries).
- **Words**: in 679 song sheets stressed syllables sit on strong beats, on the highest notes and on long ones; little words avoid all three ([Nichols and others 2009](https://archives.ismir.net/ismir2009/paper/000084.pdf), read in full). In ours a note on the beat was no higher than one beside it.
- **Verse and chorus**: choruses in the charts have fewer notes and wider steps than verses ([BiMMuDa, 2024](https://doi.org/10.5334/tismir.168), abstract). In verses of rock the voice may stand on one note while the chords move on (Temperley 2007, abstract).

This goes together with Izzie's picture: "almost like monotone talking that is modulated up and down to agree with the music", long movements up and down with small ones on the words.

### What it does
The rhythm of a motif stays. Its contour is thrown by other dice, with more notes that stay and more small steps, and is judged by what the studies say: about one leap in two bars, upwards, onto a syllable that counts, and gently away from it; the highest note on a strong or a long one; an end that lets go; a verse that talks on its note more (.42 of its steps) than a chorus does (.24). Then the search for keys lets leaps cost more. Instruments that double the voice follow it. A band with a singer writes the themes of its albums like that too, so they stay the same tune where nobody sings. Bands without a singer do not change.

"Smoother tunes lost by ear before" was about instruments, and those tunes repeated notes that had not been repeated. Here repeated notes are the point, so this may lose in the same way: "plain", "boring". That is what the pair is for.

### What it does not do
Rhythm (built since, as a switch of its own beside this one: `speaking()`, [lyrics.md](lyrics.md), section 7), chords that a voice may ignore, long arcs over eight bars, a pickup in the voice that goes with an unstressed word. `fitted.js` takes a repeated short note for an ornament that can go without a syllable of its own; talking on one note would want one for each.

## 6. To be heard
    node experiments/form/pair.mjs <folder>/sing _registry_of_overdue_gloves-5-1 THROAT false true 15.2 62
    node experiments/form/pair.mjs <folder>/breath _tram_depot_quartet-2-2 BREATH false '{"theme":"long","verse":"two","lead":""}' 36 60
**sing** (dance pop, a bright woman, 47 s): which one would a person sing? Is one of them boring? **breath** (arcade, 24 s, no singer): which one can you hum afterwards? More candidates for the first: `node experiments/form/pair.mjs find`, the first lines differ most.

## Try and read
`experiments/form/score.mjs --any 12 --once` prints tunes as one reads them, `--parts` who plays where, `--breath`, `--rise` and `--throat` ask for an answer. `tally.mjs` counts what the dice did, `sung.mjs` how sung lines move. Tests: `radio/v2/test/breath.test.js` (rise too), `throat.test.js`.
