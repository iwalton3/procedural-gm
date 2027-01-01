# Habits that take a song over

1 January 2027. A band's "quick turn on long notes" had been on every long note of a song, 22 a minute, and was heard as "a bunch of short notes that keep doing that distinctive flutter"; a song with one a minute was liked ([back-and-forth](back-and-forth.md)). Does anything else do that? Counted in 480 songs that stations play: `node experiments/tunes/habits.mjs`. Only what is left in the finished song, tunes of instruments (speech changes the rhythm of sung ones). **Nobody has complained about any of the others; this is a list of suspects, not of faults.**

| habit | songs | a minute: middle, 3/4, most | of the places where it can | alone | in a row | of the tune's notes |
|---|---|---|---|---|---|---|
| **turn**: note, neighbour, note | 114 | 10, 18, 84 | 44 % | 5 % | **65 %** | 24 % |
| **sigh**: a long note gives way by a step at its end | 141 | 8, 15, 47 | **77 %** | 3 % | 37 % | 11 % |
| **stutter**: a long note is struck again | 113 | 4, 8, 28 | 22 % | 10 % | 24 % | 13 % |
| pickup: a run into a phrase | 29 | 6, 9, 17 | 59 % | 0 | 7 % | 12 % |
| early: a phrase begins half a beat early | 33 | 4, 7, 14 | 49 % | 2 % | 6 % | 5 % |
| small notes that lead on (`breath.js`) | 95 | 2, 3, 17 | 27 % | 0 | 20 % | 5 % |
| a bass that walks, a fill, a kick that rests | 107, 100, 63 | 4, 3, 5 | every 4 to 12 bars | | | |
| a figure of hand percussion | 81 | 19, 24, 36 | two bars of three | | | |
| hole, breath, alone | 110, 86, 62 | under 1 | | | | |

*In a row*: no other note of the tune before the next one. The first three act on every note that is long enough, without dice, so they also sit on the same notes every time a tune comes back.

**At the level that bothered a listener** (ten a minute and more, a third of them in a row): turn 45 songs, sigh 30, stutter 10, leading notes 3; 85 of 480 in all. Asked the other way round, without looking at who did it, which three notes in a row a song says most often: of the 40 highest songs 37 have a turn, a stutter, a sigh or a pickup. The other three are a strummed tremolo, a pattern of its genre and a scale.

## Verdicts
- **turn**: yes. Short, quick and the same every time.
- **sigh**: perhaps, where it is on every note of a slow tune over a fast beat. It is slower and quieter than a turn: one long step, no flutter. The song that was liked has 6 a minute, none in a row.
- **stutter**: perhaps in ten songs. Repeated notes do not change the tune, and in dance music they are a rhythm.
- **They add up.** In 280 songs at least one of the three is on the long notes, together 9 a minute in the middle, 84 at most.
- **pickup, early, leading notes**: once a phrase, which is what phrases do. Two songs of breakcore have the leading notes 13 to 17 times a minute.
- **walk, fill, rest, percussion**: probably harmless; nobody has listened for them. Every few bars is where one expects them, and a figure of percussion is meant to go round. But a band's drum fill is the very same one each time, up to 33 times in a song.

## A gentler rule, off
`globalThis.SIGHED = 'some'`: at most one in four bars, only where other notes lead into the long one. `STRUCK = 'some'`: the same, one in eight bars, as `TURNED = 'some'`. No note has two of them. Taken out at the very end, as the turns are (`unfilled()` in `radio/v2/melody.js`), so everybody else plays the same to the last number.

| | today | turns alone gentler | all three |
|---|---|---|---|
| turn, a minute, middle | 10.2 | 1.8 | 1.8 |
| sigh | 8.3 | 8.1 | 3.3 |
| stutter | 3.5 | 3.5 | 1.2 |
| songs at the level that bothered | 85 | 47 | 9 |

**Mended on the way:** the marks got lost where a band plays on other instruments than written (`cast.js`) and on the lead guitar of alternative rock. There the turns stayed although they were off: 13 of 100 in all, 61 in alternative rock. Now 5, mostly a cowbell or a sequencer that makes a pattern of its own out of the tune.

## To listen to
| | much of it | little |
|---|---|---|
| sigh | `by-pmn9j-3-3` Glass Rising in the Potting Shed (liquid), 47 a minute: 0:04, 0:22 | `by-82x53-1-8` The Atlas (easy listening), 6: 0:42, 1:30 |
| | `by-rm97h-3-8` A Label without a Picture in Room 14 (hardstyle), 32: 0:39, 0:52 | `by-qj65h-6-1` The Dialling Tone (hard), 2 |
| stutter | `by-csv5j-2-1` The Big Clock in Lane Four (easy listening), 22: 0:00, 0:14 | `by-fb867-2-2` The Night Watch Looks out of the Window (house), 2 |
| stutter and turn | `by-2xzhr-4-8` At Counter Three (trance), 70 together: 0:29 to 0:45 | |
| turn on a guitar | `by-qbjc9-2-7` The Pianist Rings It Early (alternative rock), 36: 0:29 to 0:50 | |

Unsure: where "too often" begins. Ten a minute and a third in a row is a guess between two songs, and it was heard for the turn only.
