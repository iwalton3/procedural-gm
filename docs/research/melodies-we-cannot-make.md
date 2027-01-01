# Melodies we cannot make

1 January 2027. Izzie asked: "what common melodies that might sound good for our genres is our system *not* able to emit?" Counted, not heard: **nobody has listened to the clips yet.**

`node experiments/tunes/reach.mjs` (40 seconds) writes 1,200 songs of ours and reads 2,520 old public tunes: 241 hymns, 234 songs and folk tunes, 27 rags and marches, the top line of 2,018 other scores. **No pop is among them**, so they say what tunes do in general. What belongs to our genres is from books where linked, and otherwise my judgement.

## In short
- **Most of what simple tunes do, we can do.** Of two bars of a hymn 77% are within one note of something of ours; our own other songs reach 87% in the same test. Folk tunes 59%, other scores 34%.
- **Long beside short, and odd rests, are not what is missing.** A long note beside one eight times as quick is in 85% of our tunes and in 11 to 63% of the old ones. Rests of every length are there, and notes held over the bar line come more often than elsewhere. Missing is the opposite: **notes that are all alike, and lines that keep going one way.**
- **Five gaps are worth hearing** (1 to 5), two are guests (6, 7), one is dropped (8).
- **None of them needs a version 3:** a new genre can already hand over notes of its own (below).

## The gaps
Share of tunes that have it at all; ours are the played ones. (a): fits v2.x, as an ability of new bands or of a new genre. (b): needs a rebuilt composer. (c): not worth it.

| | what one would hear | ours | hymns / folk / rags / scores | for | verdict |
|---|---|---|---|---|---|
| 1 `loop` | One bar with the same keys every time, while the chords move on under it | .2% of eight bars | 0 / .4 / .7 / 1.4% of eight bars | house, dance pop, phonk, synth pop, trance, acid | **(a).** Not an old habit but one of today's: a tune that goes its own way, mostly on five notes, in verses more than choruses (Temperley 2007, read in [Reed 2022](https://mtosmt.org/ojs/index.php/mto/article/view/876/194)). Nearest to "a hook with its own notes", which was liked here |
| 2 `threes` | A figure of three that runs on over the bar line: 3 3 3 3 2 2 | 4 of 1,183 tunes | 0 / 1 / 19 / 3% | trance, arcade, synth pop, liquid, hard, post rock | **(a).** "Very common in rock and related genres" ([Biamonte 2014](https://www.mtosmt.org/issues/mto.14.20.2/mto.14.20.2.biamonte.html)). We have it inside one bar only |
| 3 `stream` | Even notes without a hole; a figure that moves down a step at a time; a whole scale up | 16 alike: 8 tunes. Sequence: 3%. Six steps one way: 4% | 7 / 12 / 48 / 56%. 2 / 6 / 11 / 34. 18 / 24 / 67 / 55 | arcade, trance, jtrance, breakcore, city pop | **(a).** The largest gap in the numbers. Too much of it is an exercise: for a part of a tune |
| 4 `falling` | One slow note after the other down the scale for most of an octave | 2 tunes | 11 / 6 / 7 / 11% | shoegaze, post rock, ambient, sovietwave, trance | **(a).** Only where the chords go along: in 12 of 76 songs. Must know what the pads hold: without that, 10 rubs a song |
| 5 `passing` | The half steps between two right notes, or a right note from both sides | 2 to 3% | 2 / 5 / 78 / 35% | easy swing and bossa, lofi jazz, soulful house, city pop | **(a).** A note neither of the scale nor of the chord comes once in 6,700 bars of ours. In jazz it is daily bread |
| 6 `dark` | The old minor: raised seventh, and the wide step under it. Or a half step above home | 1 to 2 notes in 100 bars of minor | folk 26, scores 17 | hard, trance, phonk, breakcore, sovietwave | **(a).** Ours only where a chord brings it. Needs a sixth scale in about eight tables, and chords. For some bands |
| 7 `triplets` | Three broad notes in the time of two, into a long one | 2 notes of 300,000 | 1 / 2 / 4 / 14% | anime, sovietwave, post rock, easy listening | **(a) for instruments;** singers untried. 3 3 2 is "more common than 'real' triplets in most pop/rock" ([textbook](https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_(Gotham_et_al.)/07%3A_Popular_Music/7.01%3A_Rhythm_and_Meter_in_Pop_Music)): a rare guest |
| 8 `gallop` | Long, short, short, over and over | 0% | 0 / 11 / 11 / 9% | arcade, hard | **(c).** None of the tries was a tune, only a rhythm on two keys, and that is near to what was heard as a flutter. No clip |

**Not built: 6/8 and 12/8.** No song of ours; 6% of the folk tunes, 12% of scores, 26% of rags and marches. Bars of three beats exist, so it is a genre with drums of its own (post rock, ballads): **(a)**, the biggest job here.

**Looked at, not missing:** a note struck again and again, broken chords, pickups, five-note tunes, a note the line keeps returning to, phrases of three, five, six or seven bars (9 to 14 of 100; hymns 7, folk 14).
**Missing, (c):** a note and its octave by turns (only rags do it), sixteenths all the way, a change of key inside eight bars, chains of 3 1 3 1.

## Why we cannot
- **A rhythm is a bar of sixteenths** (`RHYTHM` in `melody.js`, 574 bars in 52 styles), two make a motif: no thirds of a beat, nothing crosses the bar but a last long note, and mostly no more than seven notes in two bars.
- **`worth()` prefers contours that turn** and have one or two leaps: no long way down, no even figure.
- **`fit()` gives every strong note to its chord, note by note,** and knows only the scale: figures bend at every chord, no bar can stay, no half step can pass.

## v2.x or version 3
A genre or kind may have `own`, whose `write()` hands over finished notes; motif, `fit()` and crafts then stay out. `node experiments/tunes/beyond.mjs door 20` puts all eight behind that door for one run: **160 of 160 whole songs without a technical fault**, nothing in `radio/` changed. So new bands or genres can have them, and every band of today keeps its notes.

What they give up: returning hooks, second verses, last choruses, ways to breathe and themes of albums work on a motif, and such a tune has none. `radio/rules.mjs` also calls 6 to 30 strong notes a song a fault in 1 to 4, 6 and 7; a genre has to say that it means them, as `lean` does.
**A rebuilt composer (b)** would be for this *and* all crafts in one song, sung as well. Melodies alone do not ask for that.

## To listen to
`node experiments/tunes/beyond.mjs <folder>`: seven pairs, eight whole bars each (14 to 20 seconds) from the top of a last chorus, the same band and chords, no guitars. In both clips the tune is as loud against its band (within .2 dB) and the whole as loud (-16.0 LUFS). Second voices are left out of both. Every new tune has one plan: two bars say it, two answer and stay open, two say it again, two go over the top and home.

How often does it work? Of 200 tries this many pass `faults()` (one highest place and not too soon, an end at rest, no leap out of nowhere, nothing that rubs, the idea still there); the one to hear was then **chosen by reading**:

| loop | threes | stream | falling | passing | dark | triplets |
|---|---|---|---|---|---|---|
| 11% | 14% | 26%, with half of it today's | 100% here, but 0 in 64 of 76 songs | 15% | 3% | 4% |

So `dark` and `triplets` are lucky hits of this prototype, and `falling` hangs on the chords: there they would have to be chosen for the tune.

## How sure
- Counted a second time by somebody else, with other code, over 796 songs: five even steps one way in 12 songs, seven in none; 3 3 3 3 never; a bar that stands while the chords move in one.
- `scores.py` is a small reader of LilyPond that keeps a line only if its bars add up: 4 files in 10. It takes the highest line for the tune, which in piano music it often is not: *hymns* and *folk* are the fair ones.
- Sources: `refs/mutopia` (public domain or Creative Commons), `refs/open-hymnal` ([Open Hymnal Project](http://openhymnal.org/), public domain or freely distributable).
