# What the radio is made of: shaker, pads, wind, bass (2026-12-28)

Follows the review `reviews/fable-instruments.md`. Everything here is measured, read or guessed, and says which; what Izzie heard is marked. Scripts: `experiments/instruments/`. Tests: `test/heard.test.js`, `radio/v2/test/instruments.test.js`.

| | what | state |
|---|---|---|
| wind and noise | long notes of `gust`, `cloud`, `aeolian`, `outside` never come back to where they were | on, for artists who are found by name |
| tambourine of the acoustic kit | loses 0.2 dB instead of 6.7 on one loudspeaker | on, for the same artists |
| shaker | two different strokes, a hand, everybody's own | on, won in blind listening the same day |
| inside the shaker | what the beads do after the beat | built, **off** (`CARE.inside`): a blind pair decides |
| `warm` pad | moves between two ends of its filter for as long as it lasts | on, won: "B has more dynamics I think" |
| choir pad | opens and closes its mouths, four vowels | built, **off**: a blind pair decides |
| `supersaw`, `halo` as pads | the same as `warm` | built, **off** |
| loudness of basses | is right as it is | nothing changed |
| hard cymbals | a second kit measured | nothing changed |

`radio/v2/instruments.js` is the last thing that happens to a song. What is off is in `CARE` there; `globalThis.CARE = { shaker: 1 }` turns one on for listening.

## What is heard most

`heard.mjs`, 120 songs by 60 invented bands: `gust` in 61% of the songs, dance kit 58, choir 50, hand percussion 45, rack 43, `supersaw` 34, `warm` 33, `halo` 31. The shaker has 21,900 of the 34,100 strokes on the table of hand percussion, the tambourine 4,400.

## The shaker

**What it lacked.** The whole radio had two strokes of a shaker. They took turns, whatever the hand would have done, and differed in nothing that belongs to a stroke: both began within 15 ms from silence, were loudest 15 to 20 ms *after* the beat and faded like a small cymbal. A picture shows a row of saw teeth. Everybody had the same shaker.

**What a real one does.** 16 strokes of a small and a large shaker from a free collection (VCSL, [CC0](https://github.com/sgossner/VCSL/blob/master/LICENSE); measured with `shaker.py`, never shipped, not in git):

| | real, small | real, large | old | new |
|---|---|---|---|---|
| grows from -20 dB in | 5 to 70 ms (median 25) | 37 to 74 | 14 to 19 | 16 to 48 |
| falls by 10 / 20 / 30 dB in | 8-42 / 20-53 / 46-186 | 36-119 / 95-193 / 173-252 | 30 / 61 / 99 | 18-44 / 40-90 / 53-109 |
| grain (3 is smooth noise) | 2.6 to 3 | 2.7 to 2.9 | 2.8 | 2.8 to 3.4 |

So it is a swell and not a stroke: the beads slide, pile up against the wall, and settle. Forth and back differ in every set, but not always in the same direction: home swells longer in two sets of four and shorter in the two quick ones. That ours is rounder on the way home is a choice, not a finding. Single beads are not heard. Real small ones are brighter than ours (most of it over 8 kHz); I stayed near the approved tone, because treble has been a complaint before.

**The new one** (`src/shaker.js`): 1,500 to 5,000 clicks a stroke in three crowds, slide, landing and settling, through a box with two places where it rings. The idea of counting particles instead of shaping noise is Perry Cook's ([PhISEM](https://soundlab.cs.princeton.edu/research/controllers/shakers/); I know the model from memory, the page only names it). Settings: `size`, `beads`, `heavy`, `whose`. Played harder it is brighter and lands more at once.

**The hand** (`shaken()`): it goes forth on one step of the grid and back on the next, whether there is a stroke to hear or not, so accents fall on both ways as they do for players. A stroke begins 30 to 75 ms before its beat (`play.lead`, new in `stream.js`) and is loudest on it. Three strokes each way, never the same twice running, at six strengths and four paces: 12 to 48 different sounds a song instead of 2 (`strokes.mjs`). Way home up to 11 ms late, by artist. The other drums of the table get four strokes instead of two.

### Inside

Izzie on the new shaker against the old one: "B [old] sounds like it is being shaken by a robotic arm. A is better because there is some variation, but it sounds like second order effects from the items shaking inside the shaker colliding with each other are missing."

That is exactly what a picture of the loudness shows. Over 3.5 kHz, dB under the loudest moment, medians (`inside.py`):

| ms after it | 20 | 40 | 60 | 80 | 100 | 130 | 160 |
|---|---|---|---|---|---|---|---|
| real, those not cut off | -7 | -15 | -23 | -25 | -23 | -20 | -23 |
| the shaker that won | -5 | -11 | -19 | -39 | -51 | -62 | -66 |
| with `inside` | -5 | -14 | -22 | -23 | -23 | -20 | -22 |

A real stroke falls by about 25 dB and then goes on for a tenth of a second and longer, sometimes with a second swell. Ours was dead after 70 ms. Two more things differed: before the beat a real one is more uneven than noise with the same slow course (3.1 times as much ripple at 40 to 120 Hz, ours 1.7, now 2.2), and its box has tones of its own that stand out of the spectrum (3.7 dB, ours 2.5, now 4.1).

Cook's model says that a push gives energy that dies away exponentially, that knocks come at random with an even chance until the beads lie nearly still, and that only knocks against the box are heard, not those between beads ([summary by Scavone](https://caml.music.mcgill.ca/~gary/618/week12/node12.html)). It got its numbers from simulated beads. A single stroke is short enough to do the simulation itself (`tumble()` in `src/shaker.js`): 25 to 100 beads in a tube seen from the side, which a hand has just brought home, moves once and stops, a little springy. They fall, hit the ends and sides, hit each other, lose speed every time, and roll. Every knock is a click as strong as its speed, against an end or a side, and rings in seven tones of the box; what two beads do to each other is heard at 30%. Each stands for nine that travel together, a few of them late, because hundreds would cost too much. A stroke takes about 10 ms to compute instead of 1, a song needs 12 to 48 of them. So clusters, the falling number of knocks and the late small ones are not drawn, they happen. Softly shaken, more of them roll and fewer land.

Beat, tone and loudness are those of the shaker that won, within 1 dB. Guessed: the size of the box, how much speed a knock takes, how springy the hand is, the 30%. Too much, maybe: almost every stroke of ours has a second swell of more than 4 dB, of the real ones 3 in 16 (9 of them end too early to tell). The slower the strokes, the more of the inside is heard: at 125 bpm the next stroke covers most of it.

Not done: a hand that tires over minutes. How loud it plays is somebody else's part.

## Pads

**What they lacked.** A chord of `warm` or of the choir that is struck again was the same samples again, to the last bit. Level and brightness second by second over six chords: `-31/-12 -28/-15 -29/-15 -28/-16`, six times. A synthesizer with voices never does that, a choir even less. The choir in half of all songs always sings "ah", soft or loud.

**Now** (`life` in `how`, `between()` in `stream.js`): a note is computed at both ends, dark and bright, by the same oscillators or singers with the same phases, so what lies between them is a filter or a mouth half open. How far it is on the way follows two slow waves (17 s and 6.5 s) that run through the whole song and never meet again. Every note is a voice of its own: a little ahead or behind, up to 2.5 cents off, a small step aside. Strength moves all of it towards the bright end, without the four steps the bank has otherwise. Everything follows from the time in the song, so jumping finds the same.

For the choir the two ends are vowels: "oo", "oh", "ah", "eh" from the [published table of sung formants](https://csound.com/docs/manual/MiscFormants.html), with some values rounded. An artist mostly keeps to one pair. As loud as before within 1 dB on average. A song with everything on needs 6 to 17% more memory for its sounds; processor time was within the noise of a busy machine (`cost.mjs`). `supersaw` (34% of the songs) and `halo` (31%) can do the same (`ENDS` in `src/index.js`), also off. Loudness and brightness stay within 1 to 2 dB on the whole (`pads.mjs`); the choir gets darker, by 3 dB over 1.2 kHz, because it no longer always sings "ah".

## Wind that never repeats

`repeat.mjs`, one note of a minute. *Same wave*: likeness of three seconds to what comes one loop later.

| | loop | same wave before | now |
|---|---|---|---|
| `aeolian` | 6.0 s | 1.00 (movement of its loudness too) | no second and a half of its movement is more than .8 like any other |
| `cloud` | 2.97 s | 1.00 | 0.01 |
| `gust` | 5.0 s | 1.00 | 0.00 |
| `outside`, rain and brook | 8.9 s | 1.00 | -0.01 |

- Noise and what is made of noise has no before and after, so it is read in pieces of about a second, from anywhere in the loop, forwards or backwards, each faded into the next with constant power. It costs about as much as before and keeps no more.
- The wire is computed while it sounds, from the time since its stroke. That saves its loop (4.5 s kept instead of 7.5).
- Waves, cars and insects outside take their time and must not be cut small: they go on for a third to two thirds of their loop before they turn to another part of it.
- Left alone: the crackle of a record (it does come round), rooms, strings and `halo` (`halo` is held for longer than its 5 s loop now and then).

## How loud a bass is

The review found that the 808 gets 11 dB louder from E3 down to E1 and asked whether that is right. Izzie: "the same general perceptive loudness". `loud.mjs` is an ear for that: the equal-loudness contours of ISO 226:2003 (formula and table compared with [this code](https://dsprelated.com/showcode/174.php) up to 200 Hz, where basses are; the values above that are from memory) and Stevens' sum over third-octaves (loudest band plus 15% of the others, [secondary source](https://metricgate.com/docs/stevens-mark-vi-loudness/)). `bass.mjs` plays every bass from E1 to E3 with its average at 70 dB, about what a bass has in music at a comfortable level (an assumption; 60 and 80 dB give the same picture).

| | spread of the level, dB | spread for an ear, phon | on a phone |
|---|---|---|---|
| synbass, sawbass, pulsebass, fmbass, ebass, slap | 8.0, 6.1, 7.4, 2.5, 7.3, 3.4 | 2.0, 2.1, 1.4, 1.1, 2.2, 1.6 | 0.8 to 3.5 |
| rubber, organbass, upright, reese | 6.9, 7.4, 7.9, 6.5 | 3.0, 3.9, 3.9, 4.1 | 4.4 to 6.6 |
| tribass, roundbass | 12.0, 8.8 | 5.0, 5.2 | 8.9, 5.3 |
| sub808 | 11.3 | **12.6** | 23 |

- **The present levelling is right.** Between 41 and 165 Hz an ear wants 22 to 26 dB more for a pure tone. The bank gives 11 to a sound that is nearly one and 2 to 8 to those with harmonics, and that comes out even within 1 to 5 phon. Levelling by a meter would make low notes softer.
- What is left errs on the other side: the lowest notes of the 808 (E1 by about 6 dB) and of `roundbass` (4 dB) are too *soft*, because they stand at the ceiling of .98. More is not to be had without distortion, and small loudspeakers would not play it. On a phone the lowest 808 all but vanishes; harmonics (`dirt`) would help there, not level.
- So nothing was changed. It does cost the limiter something, as the review says. That is the price of an even bass, not a fault.
- Stevens' method is meant for sounds without single tones, so a phon more or less means nothing here. Masking by the rest of the music is left out.

## One loudspeaker

`mono.mjs` adds left and right for the whole bank. Above 3 dB, which any wide sound loses: the tambourine of the acoustic kit (6.7), hats and cymbals of the kits (3.3 to 4.1, with 5 to 6 dB in one band between 2.5 and 6 kHz), the crystal bell at C5 (4.2). Only the tambourine has all its sound where the two microphones cancel. `set: { one: 1 }` lets both hear it at the same moment: 0.2 dB. Each ear by itself hears the same tone at the same level. The two samples of difference between the ears are gone, too little to hear as a place at 11 kHz (my judgment).

## Hard cymbals: a second kit

Big Rusty Drums ([CC0](https://github.com/sfzinstruments/karoryfer.big-rusty-drums)), 82 MB of its overheads, `tools/fetch-drums2.sh`, measured with `tools/realdrums2.py` like the first (Virtuosity Drums). How far 9 to 16 kHz falls behind when a stroke is softer:

| | kit 1 | kit 2 |
|---|---|---|
| closed hat | -2.1 dB at -16, -3.6 at -22, -9.5 at -33 | -2.9 at -12, -4.5 at -16 |
| half open hat | -2.9 at -18 | -2.3 at -9, -4.9 at -13 |
| open hat | none | -2.4 at -8, -6 at -14 |
| ride | -2.7 at -19 | -3.2 at -9, -8.8 at -15, **-14** at -20 |
| ride with rivets | | -2 at -13 |
| crash | the other way: +4.6 at -12 | -2.6 at -4, -6.9 at -10 |

- **They agree on hats:** between 800 Hz and 9 kHz strength hardly changes the tone (within 1 to 3 dB), above it a softer stroke loses about 0.2 to 0.3 dB for every dB of level. Ours change nothing there.
- **They do not agree on rides and crashes.** The plain ride and the crash of kit 2 do what the acoustics books say, those of kit 1 do not.
- **The hard hat that rings twice as long is a peculiarity of kit 1,** and there of its hardest stroke alone (about .16 s to fall by 30 dB, then .24). In kit 2 the length stays the same at all eight strengths. Our hats have it (`HAT`, `.75 + .5 * v`).
- If something is to change: the top octave of the hats, by about 0.25 dB for each dB. That is little: from a normal stroke to an accent it makes 1.5 to 2 dB.

## Not sure

- Whether "oo" makes the choir too dark. Its share over 1 kHz falls from -10 to between -11 and -15 dB, depending on the pair of vowels.
- Whether the beads that go on make a fast shaker busy: at 170 bpm a stroke's tail lies under the next two strokes.
