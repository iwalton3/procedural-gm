# Ends of words that got lost: "change" as "chain", "shop" as "shaw", "dar_room"

31 December 2026, everything on since that noon. On four blind pages a listener lost the same ends of words in both versions, in songs with a band, and asked whether it is only the level ("could be SNR"). Measured on 18 made-up people, each a single voice reading or half singing ([made-up-voices.md](made-up-voices.md)), against 18 of our singers saying the same: `lost.json`, 56 pairs like "We never saw the change." and "We never saw the chain.", before a pause, a vowel and a consonant (1008 clips, 985 lines kept). **The first four parts were heard blind ("Lunch and crunch": 4 of 4 pairs, 11 of 12 words against 8) and are on. `cracks`, `push` and `upright` were a draw ("Which way up": three times "can't tell", leaning to them) and are on because that is how people's voices stand.** The last CH of men is 2 dB softer than in the table below: it was "a tiny bit too loud".

## Is it the band? Mostly not
Over the bands of our own songs, each as loud against the singer as in its song (`pairodds.py`), the recogniser, percent on the side of the word that was said:

| before a pause | CH | JH | K | T | P | B | | before a consonant | K | T | P | JH | CH |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| people | 90 | 90 | | | 76 | 72 | | | 100 | 94 | 80 | 94 | 92 |
| ours | **11** | **57** | 51 | 83 | **24** | 50 | | | 92 | 76 | 67 | 74 | 76 |

In the very places that were misheard (`stands.py`; dB against the vowel, and how many of the 21 bands of the ear between 1.2 and 11 kHz are over the band at some moment):

| | singer | band | bands over it | as loud as people |
|---|---|---|---|---|
| "barge" (heard "bar") | -32 | -23 | 11 | -13, 21 |
| "change" ("chain") | -20 | -15 | 12 | -2, 21 |
| "slab" ("slack") | -20 | -16 | 1 | -12, 8 |
| "shop" ("shaw") | -27 | -28 | 14 | -22, 18 |
| "shrimp" | -25 | -16 | **0** | -20, 9 |

Only the last one is covered whatever we do. The others were too soft by themselves.

## What was wrong
1. **CH and JH before a pause faded away with the note**, 14 to 18 dB softer than in people and over after 46 to 68 ms instead of 114 to 155. A fault of a rule and not of the sound: since `lasts` only P T K B D G are kept out of the fade, and the rule that gives last consonants their time knows them neither as stops nor as hisses. Inside a line they are as loud as people's.
2. **A stop inside a word was swallowed before another consonant.** Of made-up people 83 to 100 in 100 let go of the K in "darkroom", "bookshop", "doctor", "milkshake", of the P in "chapter", "upright" (71 in "cupcake"). Ours: none. Between two words it is let go, and there K is fine.
3. **A note faded before the mouth shut**, so a last P T K stood behind a hole. In people the vowel goes on until the mouth ends it.
4. **CH and JH had no release**, S and SH came like swells ([noise-envelopes.md](noise-envelopes.md)). Both hold when both sides sing and when both read.
5. **A P is told by the vowel before it**, more than by itself: people's "soup" without its release is still "soup" in 72 of 100 cases over a band, 79 with it (`endparts.py`). They say that vowel short and break it off. Ours is as long as its note, and notes are frozen. So **a last P after a long note stays weak under a band**, about half as often right as in people.

## The parts
Each by its own name in `globalThis.SPELT`, behind the radio's list. Numbers in `radio/v2/styles.js` and `src/hiss.js`.

| name | what | how often in 41 songs, 5537 words |
|---|---|---|
| `kept` | CH, JH before a pause: 2 dB over what the note still has when the mouth shuts, 130 and 100 ms of hiss. Now -11 and -13 dB (people -8.7 and -9.2, their softer quarter -12 and -11) | 27 |
| `cut` | a last P T K CH JH ends the note: .8 of it is still there when the mouth shuts | 279 (T, K and P nearly all) |
| `clicks` | stops inside a word are let go as between words | 28: chalkboard, prompter, platform, trapdoor, darkroom |
| `stands` | S, SH: from -12 to -3 dB in 22 and 17 ms (were 36 and 40, people 12 and 17), level, no louder at their loudest | 888 |
| `cracks` | CH, JH begin with a crack of 2 ms down to the lowest frequencies, in all 13 regions within a few dB of people's; the hiss of CH comes a little later behind it | 119 |
| `push` | P T K D G push outward once and swing back ([coherent-phase.md](coherent-phase.md)): size and length dealt anew every time | |
| `upright` | the voice the right way up, for `push` belongs to it: upper partials were .35 to .55 turns off, now -.06 to .15 | |

**Pairs, percent right over a band (and alone), nats gained, singers better of 18:**
| | without | with | |
|---|---|---|---|
| `kept` (with `cut`): last CH | 11 | **69** | +7.8 ± .7, 18 |
| last JH | 57 | **100** | +10.2 ± 1.0, 18 |
| `cut`: last K | 51 | **68** | +1.6 ± .3, 18 |
| last T | 83 | 88 | +.4 ± .2, 13 |
| last P | 29 | 29 | +.5 ± .2, 14 |
| `clicks`: K inside a word | 68 (84) | **81 (97)** | +3.2 ± .8, 16 |
| P inside a word | 67 (83) | 67 (85) | +.9 ± .2, 16 |
| `stands`: S, SH against each other, T, TH, CH, F | 86 (100) | **92 (100)** | +1.0 ± .2, 16 |
| `cracks` | 62 (90) | 63 (90) | +.1 ± .1, 10: nothing |
| `push` with P at both ends | 67 (89) | 67 (91) | .0; alone +.4 ± .1, 17 |

So the first four are for being understood, `cracks`, `push` and `upright` only for how it sounds.

**Whole songs**, five dice (`songdice.py`), percent of 1374 words wrong:

| | wrong | difference (error over dice, over songs) | songs better / worse |
|---|---|---|---|
| radio | 30.5 | | |
| `kept` | 30.5 | .0 (.05, .0): four such places in these 24 s of 41 songs | 0 / 0 |
| `cut` | 30.4 | .0 (.0, .1) | 6 / 5 |
| `clicks` | 30.4 | -.1 (.1, .1) | 5 / 1 |
| `stands` | 30.2 | -.3 (.2, .3) | 19 / 12 |
| `cracks`, `push`, `upright` | 30.8 | +.3 (.4, .4) | 15 / 18 |
| **all seven** | 29.7 | **-.7 (.3, .4)** | 20 / 11 |

Lost most with all: "gate" and "painted" in one man, "flask" on one very long note.

**Nothing else moves:** no vowel, no note. Mix and highest point of 14 songs as before (.02 dB in the middle, most .16), the singer under 60 Hz 4 dB softer with `upright`. The hole of 11 dB that S left before a vowel is 6 with `stands` (people 2; `seams.py`), so the fear that a quicker edge would open one was wrong.

**What an ear may mind:** behind the desk of a song a last CH or JH now stands where S does, or a little over it, as in people. It was a sliver before.

## Tried and left out
- **`kept` 3 dB louder**, in the middle of people: CH 79 in 100 instead of 69, JH the same. 3 dB softer, or 30 ms shorter: 58 to 60.
- **The slower rise of people's CH and JH** (34 and 24 ms) behind the crack: JH before a consonant lost 2.4 nats. The voice in the hiss of JH taken away, as in people (-44 dB, ours -18): nothing.
- **`holds`** ([consonants-ways.md](consonants-ways.md)) before a pause: nothing alone, +.2 on top of `cut`.
- **A last P 4 dB louder, with more breath behind it:** +.4 to +1 nats, 38 to 47 in 100, but too loud at the bottom against people.
- **A last B 6 dB louder,** as in people: +.2. None of our 41 songs has one before a pause.
- N, V and NG at the end ("gong" as "gun", "clove" as "claf") were heard wrong once each and not looked at.
