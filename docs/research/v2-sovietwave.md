# Sovietwave for version 2 (branch `v2-house`, 2026-12-26)

Izzie: "Sovietwave: The instruments are genuinely better, the mood and arrangement choices could be more interesting." They are pleased with the synthesizers and the mostly dry snare, so both stay.

## What it is after

- "Arguably more a mood than a musical style" [1]; technically ordinary electronic music, the point is the subject [2]. "Altering from dreamy to dark moods" [1].
- **A future that did not come.** One of the first makers wanted a soundtrack like that of a certain animated film about space, and its "naive optimism"; "warm, sunny" tunes [3]. Listeners who never lived then miss it all the same; "everything was clear and heroic, like a blue sky with white clouds" [4]. "A light sadness about missed chances" [2].
- **Pictures**: a park bench between tall blocks, old cars, passers-by [5]; children's television, space posters [4]. Sounds that stand for it: the call sign of the radio, an announcer, talk from orbit, muffled as if from a tape recorder [2, 3].
- Ground to stand on: synth pop, space disco, easy listening, post-punk [1, 3].

## What carries that in music

Little is written about its harmony, so this comes from a study of the songs it remembers, those of the television song contests of 1971 to 1988 [6], and from my own knowledge (marked K).

- "The tune is the song"; harmony and arrangement come second. A tune one can sing, in one long breath, step by step, **then a wide leap; many turns around a note and many suspensions**, from the romance.
- **Minor is the sign of something personal, not of an unhappy ending.** Loud and cheerful songs are major, the intimate ones minor.
- **The slow waltz is for confessions.** Songs about the planet and space are half rock opera, half hymn: choir as colour and electric guitar.
- A bass guitar that mutters on one figure while the tune first treads on the spot and then hangs on an unprepared leap.
- K: a minor verse that turns to the relative major in the chorus; circles of fifths (1m 4m b7 b3 b6 2m7b5 5 1m); a bass that walks down by steps; the dominant of the fourth step; the last chorus a half step up. The minor fourth step in major.

## Ours against 16 free recordings (weak evidence: 4 of the genre, 12 of its kin)

| medians (middle half) | version 1 | version 2 | real |
|---|---|---|---|
| kick or bass first heard after | 9 s (8 to 10) | 8 s (7 to 20) | 12 s (0 to 16, up to 41) |
| loudest 20 s, at % of the song | 81 (78 to 85) | 64 (45 to 86) | 44 (33 to 78) |
| last 15 s against the song | -2.5 dB (-3.3 to -2.2) | -4.2 (-9.4 to -2.3) | -1.5, but -5, -12 and -20 in those that fade |
| 8 to 14 kHz | -31 dB | -23 | -20 |

Version 1 has one arrangement: eight bars of pads and beeps, then everybody, and the top at four fifths.

## What was built: `radio/v2/sovietwave.js`

Its kinds are places. The synthesizers, the snare, the hall and the uneven tape are those of version 1; pads are 2 dB narrower and the tape lets more treble through (one line, `tint`).

| kind | mood, and what carries it |
|---|---|
| night drive | the bass is an engine; a tune that tells: one note again and again, then a leap that hangs; a tunnel in which everything comes from a small speaker; it drives out of hearing |
| orbit | 66 to 84 beats, no snare, a bass that stays, one breath for every note, strings after a third to two thirds of the song, choir at the top |
| summer camp | major; a bugle that has only the notes of one chord, or a loudspeaker on a pole after six pips; one evening in minor; everybody sings, often a step higher; lights out on the bugle alone |
| waltz | three beats; bass on one, chords on two and three, the box of a dance band; circles of fifths; the last dance |
| courtyard | a guitar alone, then electric bass and dry drums, a choir that sings along, in 60 % a loud guitar that takes the tune; ends with the guitar |

- **Tunes to sing**: contours with an early leap and a long way down by steps are preferred, and where the tune steps into a new chord it holds the old note over it, half a beat or three quarters (0 to 11 times a song).
- **New sounds and effects**: `announcer` (src/announcer.js), syllables with the melody of speech and no language; `fx.all`, a filter over everything (a small loudspeaker); `fx.halt`, a tape that is stopped.
- **How far apart two songs are** (100 = two songs of any two genres): 48 before, **83** now; two songs of artists 62 before, 91 now. Within one kind 58 to 64 (`experiments/v2-house/kinds.mjs`).

## What did not work

- The first waltzes were as alike as two songs of version 1 (46). Since the tune waits in half of them and one form has its top in the middle, 61. The kind stays a colour, a song or two on an album.
- Everything sung by the choir runs with the tune; a real second voice (thirds, the line of the bass upwards) is missing.
- The bass of an orbit first took 80 % of the energy and made all else quiet. It plays higher and softer now.

## For version 1 (notes untouched; not built in, `experiments/v2-house/old.mjs`)

The lowpass of the tape a third higher and `['peak', 10000, .5, 3]`: 8 to 14 kHz from -31 to -26 dB (real -20). Izzie likes these sounds as they are, so only after listening.

## To ask Izzie (`listening/v2-sovietwave`, three groups)

Where are you when you hear it? Does the held note sound like longing or like a mistake? Does the voice on the radio open a door, or should it be switched off (one line: `speak` in `station()`)?

## Sources
1 daily.bandcamp.com/lists/sovietwave-list. 2 weekend.rambler.ru, history of sovietwave. 3 vokrugsveta.ru, "Sovetskaya volna". 4 hypeandhyper.com, The past that never came. 5 jacobin.com 2022/02. 6 Zhurkova, NLO 194 (2025), on popular songs of the 1970s and 1980s. No study of the listeners of sovietwave turned up, and nobody has analysed its harmony.
