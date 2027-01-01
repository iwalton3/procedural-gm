# 1 2 1: why our tunes turn back so often

31 December 2026. A listener asked why "121 note pairings seem to occur so frequently", and later circled about thirty places in one song. Counted with `node experiments/tunes/back.mjs`, repeated notes as one: 480 songs of the radio, beside 23 old tunes written down from memory and 25 single parts of old scores (9,000 notes). **No pop song of today is among them**, and those wiggle too.

The keynote, the note above it, the keynote: no more often than elsewhere (1.5 % of all three notes in a row, old tunes 1.6). Any note, another one and straight back: yes.

| | there and back | after a step: back | on, the same way |
|---|---|---|---|
| played, ours | 26 % | 35 % | 45 % |
| the same without `turn` | 22 | 26 | 51 |
| sung, ours | 25 | 30 | 46 |
| old tunes | 22 | 24 | 68 |
| parts of old scores | 19 | 20 | 59 |

**It is a habit of some bands, on purpose: "a quick turn on long notes"** (`PHRASE.turn` in `radio/v2/artist.js`). Every note of a beat and more becomes note, neighbour, note. Every fifth band has it (105 of 480 songs), and then it is on nearly every long note: 73 of them in the circled song. In those songs "there and back" goes from 17 to 37 %.

Measured after every stage of composing: as written 15.7 %, gaps filled 15.8, **habits of the band 23.4**, on the chords 27.3, joined 27.0, crafted 26.9. After the habits, the chords do most: a long or strong note has to belong to the chord, so a line that goes on by a step is pulled back to where it was ("the atlas" is sung like that: written one up, two down, it became one up, one down).

**What I had said first was wrong:** that the filling of gaps (`crowd()` over a density of .6) makes the rest. It does in a trial where every song is dense; real songs hardly ever are. It is in 122 of 600 songs, 3 of 100 notes there, and without it no number moves.

**Mended, 1 January 2027** ("I'd consider the excessive flutters to be a bug, and allow it past the freeze. It's more tasteful and becomes more of a signature"): `turned()` in `radio/v2/artist.js` is `'some'`, see below. The song is composed as always, with every turn, and those that are too many are taken out at the very end (`unfilled()` in `radio/v2/melody.js`), so every other player, the words and the mix stay the same to the last number; leaving them out from the start moved bass, chords and sometimes words. `frozen.mjs` holds both: with all turns (`TURNED = true`) every link is what it was, and now it only lacks turns. Covers bring fewer as well: 60 of 728 had learned all of them from the original. The filling of gaps is as it was; without it: `node radio/build.mjs plain`, a trial of one evening.

For singers: a syllable cannot go, so it stays on the note before or behind; where speech has changed the rhythm of a turn since, nothing is found and nothing changes.

**How many are too many:** the listener does not mind the turn in a song that has 1.3 a minute ("sounds fine, maybe even good") and is bothered by 22 a minute ("a bunch of short notes that keep doing that distinctive flutter"). The middle of 61 songs with the habit is 13, the most 61. Now it is one in eight bars, on the longest note that others lead into, rather in the second half, and in the same place whenever the tune comes back: 3 a minute in the circled song, 1.7 in the middle, and the song that was fine keeps all of its own. "It seems to be the most annoying when it happens alone without other notes near it or twice in a row": in the circled song 50 of 73 came in a row and 11 stood alone, in the one that was fine none of either; of what is left none stands alone and 1 % comes in a row.

Known: nine of 84 songs say "a quick turn on long notes" in their Details and have none left, where no long note has anybody leading into it.

**For a version 3:** `fit()` pays for turning straight back; fill a gap only on the way to another note.
