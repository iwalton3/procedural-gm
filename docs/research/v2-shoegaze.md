# Shoegaze for version 2 (branch `v2-rock`, 2026-12-26)

Izzie: "I like the general atmosphere, similar to postrock the emotional aspect, guitar, and mood are areas for growth." The guitars themselves were settled by a blind test ("I think it's close to ideal now"), so their chain stays: the arm, the long strings, six strings in one amplifier, `cab: 1`. Nobody has listened to the new songs yet.

Marks as in `v2-postrock.md`: [n] read, [n*] search extract only, [M] measured, [K] not checked.

## What it lives from

- **Sweet against loud.** Critics describe "brutally loud guitars and soothing melodies" [1*], guitars that come in "like the shallowest waves", voices blurred into "an almost unintelligible lullaby", and a sound that comes "in waves and throbs" [2].
- **A verse that is never home.** One of the best loved songs of the genre has two chords in its verse, on the fourth and fifth degree, and reaches the first only in the chorus. Its tune moves by step within an octave, and only 57% of its notes belong to the chord under them [3]. The rest leans.
- **The voice is one of the instruments**: 10 to 18 takes on top of each other [4*].
- **The arm is pushed down by hand while strumming**, not by a machine (`space-and-guitars.md`, section 1). Ours went up and down by the clock, equally deep in every bar.

## What was missing in ours [M]

| | version 1 | real (20) | version 2 |
|---|---|---|---|
| loudest against softest, whole songs | 2 to 3 dB in 8 of 8 songs | 1 to 10 dB, median 5.5 | 3 to 11 dB |
| hits above 1.5 kHz over what lies between | 2.5 dB | 5.7 | 7.9 |
| noise against tone in the wall | -2.8 dB | -4.0 | -4.0 |
| new sounds a second | 3.2 | 1.2 | 1.6 |
| sides against middle, 200 Hz to 2.5 kHz | -2.3 dB | -5.4 | -3.2 |
| bite, 1.2 to 3.5 kHz | -8.9 dB | -9.9 | -9.3 |

`bite` is the one number that had Izzie's order in the blind test, so it was watched: it moved by .3 dB.

## What was built

Four kinds (`radio/v2/shoegaze.js`):

- **tide**: verses without the wall, on chords that circle around home and never touch it. The first chorus begins on it. Once the water goes out: no drums, no bass, chords that only appear, and the tune.
- **rush**: 130 to 158 beats a minute, loud from the first bar, with one hole for one guitar and the tune.
- **undertow**: 64 to 84, few strokes. Every chord sinks by 140 to 230 cents before the next one, which begins in tune because the hand lets go.
- **haze**: no snare, no strokes. Chords swell for two bars and are loudest when the next one is due.

In all of them:
- **The arm follows the phrase**: a little over half its depth when eight bars begin, all of it when they end. Long notes of a guitar tune are reached from below, and dip once while they last.
- **Somebody in the noise has the tune too**: a choir without words, a clean guitar, a string machine, or (in a third of the songs) nobody.
- **The tune stays on its old note** when the chord changes and then gives way, as in post rock.
- Guitars have the tune in 77% of 60 songs (version 1: flute, sliding synthesizer and violin in 80%). No struck instruments.
- The wall is a little narrower (seats at .72 instead of .85), the snare is 3.5 dB and the cymbals 3 dB louder.
- If a listener chooses a singer, she stands inside the wall: `vox` .24 instead of .85, which had put her 3 dB over the guitars even at .5.

## What failed

- The first undertow let the arm come home *during* the next chord, so every downbeat began almost a whole tone low. Now it ends with the chord.
- Phrases of seven bars lose a bar after the song is written, and what the arm did in it.
- Not reached: the sides (-3.2 dB, real -5.4). Izzie likes the width, so it was not forced. 150 to 400 Hz is thinner than in real ones (-7.4 dB, real -5.5), and thinner than in version 1.
- `ear.md` suggests clean strings beside the distortion. That changes the guitar that won the blind test, so it was left for a question.

## For version 1 (mix only, not changed)

Snare 3.5 and cymbals 3 dB louder, guitars at .8 and pads at .7 to .85 of their width, 2.5 dB more at 7 kHz, 3 less at 45 Hz, over ten songs: 3.5 to 8 kHz from -19.3 to -15.9 dB (real -16.4), sides from -2.3 to -3.1 dB, bite from -8.9 to -8.4. Strokes still hardly stand out (2.5 to 2.8 dB, real 5.7): the wall leaves them no gap, and that is in the notes. `experiments/rock/v1tone.mjs`.

## Only Izzie can answer (`node listening/v2-shoegaze/make.mjs`)

1. Does the chorus arrive, and who should sing in it: nobody, a choir in the noise, or a voice with nonsense words?
2. Is the sinking chord a feeling or seasickness?
3. Does the hole make the loud part louder, or does it only interrupt?

## Answered (2026-12-26), and what changed

"I think they're all good, am having a hard time picking a favorite, because instrument choice is the thing I am latching onto less the transition. I think A is my overall favorite." A is version 1, where the guitars are there in the verse already. It is now a kind of its own, **classic**.

In the four new kinds the guitars, the bass, the clouds and the singing choir were the same in every song. Now an artist's taste decides who stands behind the guitars, who has the tune too, who plays the slow second line, who picks the chords, and the bass; clouds and the dirt on the bass are set for each song.

| 40 songs by 10 artists [M] | before | now |
|---|---|---|
| line-ups without the tune | 18 | 34 |
| players two songs of different artists share | 38% | 22% |
| players two songs of one artist share | 48% | 39% |

The wall itself is unchanged.

Sources: [1*] tvtropes.org on My Bloody Valentine. [2] drownedinsound.org, Shoegaze Week on Slowdive. [3] hooktheory.com, "Alison" by Slowdive. [4*] soundonsound.com, Classic Tracks. An interview and an essay that refused to load are not used.
