# Alternative rock for version 2 (branch `v2-altrock`, 2026-12-27)

What the genre is and why it comes first: `next-genres.md`, part 1. Nobody has heard any of this. [n] read, [n*] search extract only, [M] measured here, [K] my own knowledge, not checked.

## The cheapest test: is somebody in front?

Sixteen bars by hand, eight quiet and eight loud, three ways (`experiments/altrock/front.mjs`). Front against band at 1 to 4 kHz, and in how much of the time the front owns at least three of sixteen bands of the ear between 300 Hz and 5 kHz [M]:

| the loud half | front over band | bands it owns | in front | longest gap |
|---|---|---|---|---|
| tune as single notes | 5.8 dB | 4.9 of 16 | 85% | 1.1 s |
| tune in octaves, second guitar | 8.1 | 8.1 | 94% | .6 s |
| riff, no tune | 6.2 | 13.1 | 95% | .3 s |

So choruses never have a tune in single notes, and in some songs tune and riff take turns. What the numbers cannot say: whether a listener misses a singer. It is group 1 of the listening page. The same measure on whole songs (`who.mjs`) found what no test of notes would: a clean guitar with the tune of a loud chorus was 2 to 4 dB *under* the band, half of the time not to be heard. Loud kinds now give it to the loud guitar.

## What was built

| Kind | Beats a minute | In front |
|---|---|---|
| `burst` | 104-132 | clean riff or loud one; quiet verse, one clean guitar; chorus in octaves over two walls, in 45% of songs in turns with the riff |
| `jangle` | 118-150 | a tune on twelve strings, over shapes with open strings and a figure whose top string stays |
| `twinkle`, `seven` | 112-144, 136-172 | a tapped or hammered figure in bars of 5 or 7, a tune over it, once everybody on one line. No loud amplifier |
| `slack` | 70-98 | a low riff, one finger for a fifth, 12 to 24 ms behind the drums; ends in feedback |
| `highway` | 140-168 | a riff, then a tune struck about eleven times a second; one or two chords, a tank of springs |

Bars of 5 and of 7 are one kind entered twice, because the number of beats belongs to an entry. "A beat missing" was dropped: in the test of the studies Izzie heard an accidental hole as odd and bars of seven phrases as fine.

**Riffs** (`radio/v2/riffs.js`; `node experiments/altrock/tabs.mjs 10 dorian 110` prints some as tablature):
- *Neck*: the guitar is tuned so that home is an open string. Every riff passes the solver of `frets.js`; what no hand can hold is thrown away.
- *Shape*: a bar is cut into groups of 2, 3 and 4 steps and the first of each is struck, some of them against the beat: a middle amount of that is what people want to move to [1*]. 60 contours are scored: three to five notes, one leap that turns back, one highest note, an end that wants to begin again. Tunes that stick have a common contour with something unusual in it [2*].
- *Between the strokes*: ring, palm, silence, struck twice, back to the open string, a walk.
- *Repeat and surprise*: one bar three times and then something else, or two bars twice with another end. In 267 riffs of one style these are the two commonest plans, 23 and 27% [3]. Six surprises: a hole, a climb to the octave, a fall by half steps, the octave, a note from outside, counting in threes.
- *Famous ones*: twenty contours that everybody knows are forbidden, wherever they begin (`WORN`, as intervals, without names).
- Where nobody has a tune the riff stays on its chord. At first it moved with the chorus, a new chord each bar, and there was no repeat left to hear.

**Tapped figures** (`makeTap`): groups of three and four quick notes; the first of each is the highest, and together they are a line.

**New sound**: only the spring tank (`spring` in `src/halls.js`), one computed response: each echo is a chirp, since highs are slower than lows [4*]. 22 ms to compute, 1 s long. Everything else exists.

## Apart from its neighbours [M]

`experiments/altrock/apart.mjs`, last chorus and whole songs, medians:

| | strokes over what lies between, above 1.5 kHz | quietest to loudest part | longest hall |
|---|---|---|---|
| alternative rock | 2.0 (`slack`) to 4.5 dB | 2 to 8 dB | 1 s |
| post rock | 1.6 to 2.0 dB | 17 to 19 dB | 7 s |
| shoegaze | 1.7 to 1.9 dB | 9 to 10 dB | 6.5 s |

`slack` is the nearest to them. The arm is only on the last note of a phrase, in `highway`.

## What failed

- The first riffs had three notes a bar and were all 3+3+2.
- The first mix was dark (4 to 9 kHz at -23 dB of the whole) and the verse as loud as the chorus.
- Tests found: a riff that "counts in threes" and did so all along, a solo higher than the notes "kept for the last chorus", bars with nobody in them.
- Computing: 3.7 to 5% of real time, beside 5.7 and 6.0 for post rock and shoegaze measured in the same minute; writing 30 to 60 ms on a busy computer.
- Still open: a dead stop and then an artist's own end (`halt`, `word`) leave 2 to 3 s of silence.

## Only Izzie can answer (`node listening/v2-altrock/make.mjs`)

1. Is somebody missing, and in which of the three?
2. Which kind would you leave on? Do five beats feel alive or like a mistake? Is a guitar too dirty for earphones?
3. Which of four riffs can you still hum a minute later?

Sources: [1*] Witek and others 2014, PLOS ONE 9 (research.birmingham.ac.uk). [2*] Jakubowski and others 2017, Psychology of Aesthetics, Creativity, and the Arts 11 (research.gold.ac.uk/19405). [3] Easley 2015, mtosmt.org, Music Theory Online 21.1 (hardcore punk, 93 songs). [4*] Välimäki, Parker, Abel 2010. The rest of the rules is [K].
