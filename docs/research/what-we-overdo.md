# What we do too often

1 January 2027. The quick turn on every long note ([back-and-forth](back-and-forth.md)) was found by ear. What else of that kind is there? `node experiments/tunes/alike.mjs <folder>`, 75 seconds: 1,512 songs as 84 stations play them (an hour each), 1,500 songs of q0 to q1499, one tune each of 485 old scores (272 in 4/4 or 2/4). Numbers are for the stations; q0 and on are nearly the same.

**All of these are suspects. Nobody has complained about one of them or listened for it.** The scores are hymns, songs, dances and solo pieces, **no pop and no dance music**; published counts of pop stand beside them where I found any. Bass, drums and arpeggios have no such counterpart and are only compared with each other.

Last column: **a** a bug like the turn, to be mended in old songs too, which only Izzie can allow. **b** a rule that new bands should have differently (v2.x), while old ones keep every note: J-trance came in like that, people with a new kind of name (`LATEST`, `isLate()`), and there is room for two more kinds. **c** a rebuilt composer. **d** harmless.

| | what | ours | elsewhere | how sure | would one hear it? | a gentler rule | |
|---|---|---|---|---|---|---|---|
| 1 | **Songs that begin with a chain of chords have one move for a tune**: a note is held over the bar line and gives way by a step, chord after chord | 9% of songs; 17 times a minute in the middle, 37 at most. 100 of 1,372 songs are at the level where the turn bothered (ten a minute, a third in a row), 98 of them these | our other songs: .6 a minute | very: `voices()` in `radio/v2/ways.js` does nothing else | **Yes, in fast ones**: breakcore 31 a minute, arcade 27, liquid 25. In lofi (9) one was once picked as "more emotional" | one in four bars at most; elsewhere the new note comes with its chord | **b** (was "a or b", see below) |
| 2 | **The tune rests in the same place**: a long note from the first beat of bar eight on | 44% of all eights, 53 times an hour. In 51% of songs the longest note has the same place in three eights of four | 7 to 8%; 1 to 9% of tunes, 15 at most however one counts | very: every plan ends with `close` or `home` | I think so: every 10 to 20 seconds, in all genres but lofi | other ends, one a band's favourite: third beat, half a beat early, bar seven, or none in every other eight | **b** |
| 3 | **Few notes, a hole, few notes** | 5 notes in one breath (2 to 9); eight equal notes in a row anywhere in 9% of tunes; 3.5 notes a bar, +-.9 from song to song | 11 and 17; 70 and 84%; 4.4 and 6.3, +-1.8 and 4.1. Pop: [4.1 a bar until 1997, 7.2 in 2015 to 2019](https://static1.squarespace.com/static/545183b3e4b0f4d5bea12a07/t/6095435cf00ef61c437de243/1620394846707/PostMillenialAnalysis.pdf) | very; for pop only notes a bar | I think so: all speak in the same short sentences, none runs or chatters | `motif()` takes 4 to 7 notes for two bars, except in J-trance (up to 11), where a breath has 8. New bands: 2 to 16, even runs, full bars four and eight | **b** |
| 4 | **The tune does not know its genre** | genre guessed from drums 96%, chord player 91, bass 90, chords 56, **tune 37** (dice 5). Two tunes of one genre are 1.13 apart, of two genres 1.24 | two songs of the scores 1.5, two solo pieces 1.75 | fairly: my own measure | Not in a song; in an hour as "one of those tunes again" | `worth()` has one taste for everybody. New bands get a range, a number of notes and of leaps of their own | **b** |
| 5 | **A chord a bar, on the first beat** | chords mostly last half a bar in 0% of songs, a bar in 70, two in 24; 95% of changes on the first beat, where the pads strike too | [pop, three collections](https://midside.com/publications/declercq_2023.pdf): 18 to 34%, 46 to 53, 12 to 18 | very | Hardly as such; quick harmony as in slow pop is missing | two chords a bar for slow new bands (`4+5` can be written; each genre's players must be tried with it) | **b** |
| 6 | **Thirds and fourths instead of steps** | steps 34% of moves (half steps 7), thirds and fourths 39 | 46 to 51 (18 to 19), 22 to 25. Pop: no count found | numbers very, meaning not | Perhaps: open, never yearning. **But smoother tunes did not win in three blind pairs** ([try-tunes](try-tunes.md)) | `fit()` does it: it puts strong notes on the chord, and steps become thirds (`alike.mjs why`). One kind of band that may lean, as a blind pair | b; **c** if tunes come before chords |
| 7 | Arpeggios that go up, down, up, down in every bar | 181 of 840 songs with a quick one; 3.7 minutes an hour | - | fairly | Where it lasts a whole song | another order after 16 bars | d, cheap in b |
| 8 | The same small drum fills | 60% of eights end with a fill; five of one beat are two thirds of the short ones, 34 an hour, in 18 of 20 genres | - | very | Drummers | more rows in `LITTLE` (`radio/band.js`) | d |

**Forty times and more in an hour:** a chord on the first beat (1,400), three eighths in a row in the tune (200), a drum fill (124), the tune at rest on the first beat of bar eight (53).

**Nothing else like the turn:** I looked for two or three notes that take a song over, in tunes, answers and second voices. Besides 1 there are only repeated notes: `stutter` (known, [habits](habits-too-often.md)) and the tremolo of post rock, its style.

## To listen to
Every code opens the song that was counted (`alike.mjs check <code>`).

| | much of it | little |
|---|---|---|
| 1 | `artist-q148-1-1` A Late Tomato (breakcore), 35 a minute: 0:12, 0:34, 0:45 | `artist-q901-1-2` The Signalman Looks at the Points (lofi), 9: 0:29, 0:42, 0:51 |
| 2 | `artist-q486-1-3` Rough until Morning by the Water Tap (breakcore), 14 of 14: 0:38, 0:48, 0:58 | `artist-q146-1-3` The Organist Stops for Nobody (synth pop), 2 of 8: 0:37, 0:54, 1:33 |
| 3 | `artist-q49-1-2` Above the Station (breakcore): 0:13, 0:34, 0:55 | `artist-q290-1-3` The Rain Shadow between Two Stations (trance): 0:31, 1:12, 2:21 |
| 4 | the same rhythm for eight bars of chorus: `artist-q436-1-1` The Long Table (anime) 1:02, `artist-q1208-1-1` The Whole Front Row Looks for the Sea (trance) 1:25 | |
| 5 | `artist-q963-1-4` The Whistle for the Recorder Group (lofi): 0:49, 1:58 | `artist-q142-1-3` The Long Exposure under the Dome (house), one to four bars: 0:33, 1:13 |
| 6 | `artist-q383-1-4` Leaves on the Line (post rock), 4% steps: 0:12, 1:29 | `artist-q1443-1-4` The Rain at Noon in Dressing Room 5 (synth pop), 71%: 0:25, 0:59 |
| 7 | `artist-q1059-1-4` Clearing Later inside the Radar Dome (post rock), 241 of 257 s: 0:00, 1:18 | `artist-q525-1-2` The Long Cord for a Stranger in Another Town (liquid): 0:00, 1:16 |

## Different from the scores, and harmless (d)
Bars that come back note for note (a third of ours, 8% there), and loops in bass, chords and drums: that is dance music, and [half of a famous song's tune](liked.md) comes back too. Notes held over the next beat and phrases that end beside it: syncopation, which hymns do not have. As in the scores: where the highest note is, repeated notes, there and back.

## Looked at again the same night
- **1 is not a fault like the turn.** It is a way to write a song, on purpose (`voices` in `radio/v2/ways.js`): the chords come first and the tune is the voice that moves. The notes are long: in `artist-q148-1-1` one of 2.8 beats, then its step, twice in two bars at 175 beats a minute; nothing flutters. A count with narrower rules (only steps down, other code, 1,000 songs) finds ten a minute in 2.6% of songs and 19 at most, again nearly all of this kind. So: leave it where it is; new bands may use it for a part of a song.
- **2 holds**: with other code a note of more than a beat and a half begins bar eight in 51% of 371 songs, bars two, four and six in 22 to 27%.

## Not known
- Whether anybody hears 2 to 6. The order is my guess from how often, how exposed and how exactly alike.
- Only scores whose bar lines added up were read (1,160 tunes in 16,545 files, at most two of a work kept), which favours simple music.
- Mending 1 in old songs would move notes, not only take some out as with the turn, and some are sung. By its making the later note belongs to the chord; nothing has been tried.
- Newer bands have more ways to breathe (`breath.js`), q0 and on do not. Yet 2 and 3 are no smaller on the stations.
