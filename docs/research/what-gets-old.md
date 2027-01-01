# What gets old

**What was done about it (the evening of the same day).** Izzie agreed with ten of the points. Built in `radio/v2/fresh.js` and in the tables of `signature.js`, `sovietwave.js` and `dial.js`, for artists who are found by name; the songs of the older ones and version 1 stay note for note. The same 30 stations, 1,440 songs, counted again:

| | before | after |
|---|---|---|
| risers, backwards cymbals, crashes an hour | 27, 36, 17 | 10, 10, 4 |
| choruses with all three | 29% | none |
| songs in which the tape is stopped | 20% | 6% |
| songs with a small radio, and how long it is on | 8%, 23 s | 2%, about 10 s |
| songs that begin with nothing low for four seconds | 29% | 16% |
| songs on a wavering tape, and those of them that are sung | 23%, 4% | 6%, none |
| the same beginning, ending or mix when a band comes back within 16 songs | 63% | 28% |
| radio voice, beeps in sovietwave | 57%, 67% | 14%, 28% |
| harp run in easy listening | 82% | 29% |
| two songs within six that stop the tape, of all that do | 57% | 5% |

- A place that asked for a riser now gets one of five things: the noise (shorter in some songs), a cymbal played backwards (five lengths and colours), the pads that grow, a roll on the snare the song already has, or nothing. A song has a liking for two of them.
- Everybody stops once before a part and not three times; the rests that are left in the count are those between short notes of somebody who plays alone.
- The bass of the song joins two of three beginnings that had nothing low, over the chords that are there. Not in ambient, post rock, pulse and sovietwave, where the thin beginning is the idea.
- 351 more plans for the forms (point 9 below): 15% -> 0.7% of songs share one with the ten before. `plans.md`.
- **Nobody has listened to it yet.** The numbers say what comes how often, not whether it is good.

2026-12-29. A program read 3,768 songs of the radio as listeners meet them and wrote down what each song does: `experiments/many/` (its README says how to run it again after a change). This is the list of things that stand out **and** come often. **Nobody had listened to any of it, and nothing had been changed when this was written.** What a listener notices most is my guess.

The numbers below come from 1,440 songs on 30 stations as the page opens them (79 hours; an hour is 18 songs). The other songs come from every choice of the page, the older stations, single genres and 30 bands. The codes can be opened in the radio.

## In short
- **Choices come back about as often as dice would bring them back.** No station avoids a trick it has just played. What makes it feel worse than dice: the same band comes back with the same trick.
- **Hardly a song is plain.** 98% have at least one special beginning, ending, mix, tempo, last chorus or unease, 53% have three or more of these six.
- **Tunes, chords and words hardly repeat** (by the rhythm of the motif, the chords and the lines; how alike two tunes sound was not measured). The frame around them does: how a song begins, how a chorus is announced, how it ends.

## The list, the most noticeable first

| | how much | an hour | |
|---|---|---|---|
| 1 | the same three noises before a chorus | 52% of songs | 27 risers, 36 reversed cymbals, 17 crashes |
| 2 | somebody stops the tape | 20% | 3.5, up to 9 |
| 3 | small radio | 9% | 1.5 for 23 s each, up to 9 |
| 4 | thin beginnings without any filter | 28% | 5 |
| 5 | four sorts of beginning | 45% | 8 |
| 6 | everybody stops before the chorus | 25% | 4.6 |
| 7 | instruments on a wavering tape, all song long | 21% | 3.8, up to 10 |
| 8 | a band always does its one thing | 12 of 30 bands | 63% of returns |
| 9 | the same floor plan, bar for bar | 15% of songs | 2.7 |
| 10 | radio voice and beeps in sovietwave | 57% and 66% of its songs | 1 and 1.2 |
| 11 | a filter opens as the song begins | 29% | 5 |
| 12 | one line sung ten times or more | 22% of sung songs | 0.6 |
| 13 | harp run in easy listening | 82% of its songs | 0.5 |
| 14 | sentences on the page | 53% read again within 16 songs | |

**1. The same three noises before a chorus.** Noise rises, a cymbal is played backwards, two cymbals crash. 29% of all choruses get all three; in trance, dance pop and anime 99 to 100%, liquid and acid 88%. The backwards cymbal is one and the same sound in every song, always 1.8 seconds long; only its volume differs a little. `by-csk26-5-1` `by-twbmp-1-1` `by-3wgwd-4-1`
- *More variants, and rarer.* Four or five backwards cymbals of different length, or one that belongs to the band; in half of the places only one of the three, or a drum fill, or nothing.
- `rise`, `fall`, `back`, `land` in `radio/band.js`, sound 55 in `src/dance.js`; asked for in `radio/genres.js`, `genres2.js`, `genres3.js`.

**2. Somebody stops the tape.** One song in five ends like this, nearly always in 1.6 seconds. After one of them another follows within three songs half of the time. The table asks for it no more often than for the others. But three of those are forbidden in some genres and this one nowhere, and sovietwave and lofi have a tape stop of their own. Three of 30 bands do it in 88 to 92% of their songs. `by-7r4w6-4-1` `by-z4mp4-4-1` `by-2vsjj-6-1`
- *Rarer* (half), *more variants* (0.5 to 3 seconds, only the band and not the voice), *not twice within six songs*.
- `WIDE.ending`, `NOT`, and `halt` in `finish()`, `radio/v2/signature.js`; also `sovietwave.js`, `lofi.js`.

**3. Small radio.** Without bass and treble, between 9 and 36 seconds. Four in five stand at the very beginning. 57% come from the band's mix, the others are sovietwave's. One band has it in six of seven songs, and in its station one hour had nine. `by-2d5zz-1-1` `by-pfhxb-1-3` `by-3t6j4-2-7`
- *Rarer and shorter*: 8 to 12 seconds, sometimes one player instead of the whole band, *not twice within ten songs*.
- `DESK.radio` and `SOON` in `signature.js`, `small()` in `sovietwave.js`.

**4. Thin beginnings without any filter.** 28% of songs play nothing under 220 Hz for at least four of their first 15 seconds; 54% begin without bass and kick, and only one in ten has both within two seconds. In the measured sound a small radio is only a fifth of all thin seconds. So **with fewer radios many songs would still begin tinny.** `by-pntn8-3-2` `by-ktxpx-4-2` `by-zbpt8-3-2`
- *More variants*: more songs that begin with the bass, with drums and bass, or with everybody. And a low note under one or two of the lonely high ones.
- `in` of every genre, `alone()` in `signature.js` (`call`), `call` and `alone` of the habits in `artist.js`.

**5. Four sorts of beginning.** One player alone with the figure 17%, one long chord 14%, four taps to count in 10%, a drum fill 4%. The count is always four single taps of the same sort. `by-3wgwd-4-1` (taps) `by-g46nk-5-3` (chord) `by-csk26-5-1` (alone)
- *Rarer* (together 25 to 30%), *more variants* of the count: two bars, hi-hat, only "three, four".
- `WIDE.opening` and `before()` in `signature.js`.

**6. Everybody stops before the chorus**, for half a second or more, 1.5 times a song. Two habits of bands do it and some genres as well, and they do not know of each other. Hard 67%, post rock 54%. `by-hn8gt-4-8` `by-pnfpc-6-1` `by-nsrhm-2-2`
- *Keep, but once in a song*, before the chorus that matters, and not where three noises lead into it already.
- `breath` and `hole` in `artist.js`, `stop` of the genres.

**7. A wavering tape.** Chords and pads go up and down in pitch for the whole song, in 15% of songs by 20 cents or more. Three causes that do not know of each other: a mix, an unease (more than half of them), a genre. `by-7r4w6-4-1` `by-jsd22-3-4` `by-vddk5-2-3`
- *Rarer* (half), and *more variants*: only in one part, or going away as the chorus comes. Not under a singer: that sounds out of tune. (It does now in 40 of the 222 songs with 20 cents or more.)
- `tape` in `radio/v2/uneasy.js` and in `DESK` of `signature.js`, `waver` of the genres.

**8. A band always does its one thing.** Bands were meant to be recognised by a beginning, an ending or a mix. In 12 of 30 bands one of these is in 75 to 92% of the songs. Stations return to their bands, and when a band comes back within 16 songs, 63% of the time it has the same beginning, ending or mix as last time. `by-7ntvf`, `by-z4mp4`, `by-tjt6v` (open the band and hear how any five songs end).
- *Weaker*: about half of the songs instead of three to four in five. And *the station can help without changing a song*: it knows these answers before a song is written, so `ordered()` in `dial.js` could keep equal ones apart, and `shelf()` could prefer an album without them.
- `CAP` and `FOCUS` in `signature.js`.

**9. The same floor plan.** 15% of songs have the kind and the form, bar for bar, of one of the ten songs before (trance 44%, acid 38%, anime 26%, synth pop 25%). 62% of sovietwave's "summer camp", 42% of acid and 38% of classic house have one and the same plan, so the break, the filter and the climb come at the same second. `by-w6kc7-1-2` and `by-hxtj4-2-2` (house); `by-x97mv-4-1` and `by-x97mv-6-2` (acid)
- *More variants*: more forms for these four and for classic house, or dice that make one part shorter or longer; *not the same plan twice within ten songs*.
- `forms` in `radio/genres.js`, `genres2.js`, `genres3.js` and `radio/v2/`.

**10. Radio voice and beeps.** The kind "night drive" has beeps and the voice in all 83 songs I read, the small radio in 76% and the tape that stops in 53%. In all of sovietwave: voice 57%, beeps 66%, weather 100%. The voice always lasts six seconds. `by-bzq4t-7-1` `by-4cxp4-2-1` `by-7ntvf-3-6`
- *Rarer*: two of the four things in a song, by dice.
- `station()`, `small()` and the kinds in `radio/v2/sovietwave.js`.

**11. A filter opens as the song begins.** Anime and dance pop nearly always, synth pop and house more than half. Only two thirds of these can be heard as such, because others play over it. `by-n62cg-1-6` `by-np44s-5-2`
- *Keep in dance music, more variants elsewhere.*

**12. One line, ten times or more.** Half of the sung songs say their main line six times, 22% ten times or more, the most is 19. `by-m2qfn-8-1` `by-twbmp-2-8`
- *At most eight*, or the last ones with other words. `radio/v2/lyrics.js`, hooks.

**13. The harp run** before a bridge or a chorus of easy listening is in 82% of its songs, twice in most, always 1.6 seconds early and at one speed. `by-rbczf-2-7` `by-s42hp-8-2`
- *Rarer*: one song in three, and other instruments. `sweep` in `radio/genres.js`.

**14. What the page says.** Half of the sentences under a song were already there within the 16 songs before. "The tune ends on its keynote once, at the very end." stands under 68% of songs.
- *Drop that one* unless something else happens, and two or three ways to say the ten commonest. `radio/v2/compose.js`, `radio/compose.js`.

## Often, and I would leave it
- **No drums for a while in the middle** (71%) with a riser out of it (29%): that is how dance music and pop breathe.
- **Something new in a later chorus** (46%): it is shared by five ways, none above 11%, and three of them won blind.
- **Straight hats, four on the floor, bass in eighths**: two songs by different bands within five places share kick and snare in 4% and the bass rhythm in 7% of cases.
- **Rain, crackle and a record under every lofi song**, a room played backwards in every shoegaze song, a chopped pad in every J-trance song: that is what they are.
- **Tunes, chords, lines, titles**: the same rhythm of a motif in 0.1%, the same chords of a chorus in 0.2% of such pairs; 101 of 4,226 sung lines had been sung in another song within 16. "Night" is in 3% of titles.
- **The figure of a band in its choruses**: many hear it only as "them", and it was liked.

## How sure
139 of the songs were rendered and measured every half second, to see whether what stands in the notes is heard.

| detector | heard where it says so | heard elsewhere |
|---|---|---|
| small radio | 17 of 17 | 1% |
| no bass | 90% | 0% |
| nothing under 220 Hz | 85% | 1% |
| riser | 87% | 10% |
| everybody stops | 63% | 2% |
| a filter opens | 65% | 10% |
| a filter closes | 34%, so it is not in the list | 14% |

- In the finished sound 52% of songs have four seconds or more with less than 5% of their energy under 250 Hz, 36% within the first 15 seconds. Of 176 thin seconds an hour the notes had given away all but 11.
- The backwards cymbal, the crashes, the tape stop, beginnings, endings, mixes, the harp and the voice are read from the notes and settings themselves; whether they are as loud as I think was not measured. "Wavering" only says how far the pitch goes.
- The program finds what somebody wrote a detector for. A sound that is annoying for another reason is not here.

## Found on the way: songs that cannot be played
Ten of 3,674 different songs, all city pop led by the breath synth, stop with an error when they are rendered (`Cannot read properties of null`): `breath()` in `src/session.js` looks for its wave only in every sixteenth sample, and when a phrase begins with a rest its first sample can lie between two of those. For example `by-j2r7w-2-1` and `by-tjt6v-1-9` at the first second, `by-2w55c-1-1` at 3:12. On the stations that is about one song in 180, or one in ten hours. Not mended here; `if (!(i & 15) || !T)` would do.
