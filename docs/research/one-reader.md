# One reader at a time: is it the voice or the intonation?

2026-12-29, night. Rules out of 2,784 made-up readings had lost to the older ones ("strange intonation", `reading-aloud.md`), and all talking voices had "something unnatural" that the singers do not have. The suspicion was that a mean of many people is nobody. So here every comparison is with single readings: 14 clips of made-up people (a speech model, `made-up-voices.md`) whose words a recogniser hears without a fault, later 60. Our voice said the same text with exactly that person's lengths, tune and loudness, and then one thing at a time was changed.

The measure is how surprised a speech model is by a clip (`judge.py`, nats, lower = more like people; 12 readings, their error about .07 unless given). It is one instrument, it is related to the model that made the readings, and nobody has listened yet.

## It is the voice, not the intonation
| | surprise |
|---|---|
| the reading | .93 |
| our voice, everything ours | 1.80 |
| **our voice with exactly the lengths, tune and loudness of the reading** | **1.93** |
| the reading with our tune / with that of another person | .99 / .93 |
| the reading with our loudness / another person's | 1.04 / .97 |
| the reading with our lengths / another person's | 1.24 / 1.18 |
| the reading with all three ours / another person's | 1.26 / 1.17 |

Our intonation costs about .1, our voice about 1. That does not contradict "strange intonation": those were clips of our voice against our voice, with the voice the same.

## What in the voice
- **What singers have and talkers lose** (effort, slower mouth, opening, liveliness, breath, throat ...) is not it: put back one at a time -.10 to +.03, all together -.02; with 60 readings none does anything.
- **The movement of the shape is it.** Our folds, our breath and our phases with the moving spectrum of the reading (40 bands): **.99**. The reading with the moving spectrum of ours: 1.18. The colour that holds for the whole clip is worth nothing, the level alone .1.
- Slower than 12 movements a second is nearly all of it (1.08), .9 to 3 kHz more than the rest; it is in vowels, nasals and L R W Y as much as in all consonants together. As much movement at other moments is worse than none (2.36).
- **No one change for everything helps** (`generic.py`, 60 readings): more or less relief, more or less movement, brighter when louder, more treble or bass, a floor of noise: all between 0 and .09 worse.
- **Means do lose it.** What a sound of ours always does wrong explains .14 of it; the moving shape of ONE other person reading the same text .44; a network that foretells the shape from the text comes as near in dB as another person does (7.35 and 7.41) and is worth only .08. A foretold mean is smooth where a person does one thing or the other.

## Stops, the clearest fault
`joins.py`, 592 readings, beside ours with the same lengths and tune:

| | people | ours before | with `joins` |
|---|---|---|---|
| T let go before another stop | 18 % | 63 % | 36 % |
| D let go before another stop | 11 % | 86 % | 69 % |
| T let go before DH, F, V, HH | 41 % | 89 % | 78 % |
| D between N and another consonant (not S) let go | 38 % | 99 % | 11 % |
| T after a pause: click after | 9 ms | 26 ms | 7 to 17 ms |
| G between vowels, before a heavy one: click before the vowel | 47 ms | 27 ms | 51 ms |
| click of T between vowels, before a heavy one, against the vowels | +8 dB | +1 dB | +9 dB |
| click of T before a pause | +5 dB | -16 dB | +4 dB |

The songs have time for every stop and say each one out. In running speech two in a row are one, "and that" has no D, "good dog" has one closure, after a pause a word begins with the click. That is `joined()` in `src/speak.js`: `utter(p, voice, { joins: true })`. **It is off**; without it every clip is as before, and singing does not come near it.

What it is worth:
| 60 readings | surprise | words the recogniser gets wrong |
|---|---|---|
| their lengths, tune, loudness | 1.67 | 5.5 % |
| the same with `joins` | 1.61 (-.07 +- .03) | 4.4 % |
| all ours | 1.69 | 7.7 % |
| all ours with `joins` | 1.70 | 5.5 % |

A small step of a gap of .7, and with our own lengths none at all by this measure; there only the words are clearer (752 words, noise about 1 %). The 60 readings are among the 592 that the table was made from; the first 14 are not (-.10 to -.15 there). The table holds middles too, but of when something happens, not of a shape.

## Open
- The larger part, .6 to .7, is still there: how the resonances move in vowels, nasals and L R W Y at 4 to 12 movements a second. Rules by sound and neighbours do not reach it, and copying one person's movement is no rule.
- T and D before a stop count as let go in 36 and 69 % where the plan has no click at all: probably the measure takes the beginning of the next sound for one, not checked by ear.
- Whether ears agree with any of it: `listening/reader/make.mjs`, three texts, (1) the rules, (2) lengths, tune and loudness of one reader, (3) the rules with joined stops, (4) both, and (5) with the reader's moving shape on our folds. If 5 is natural and 4 is not, the table above is right.
