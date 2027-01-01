# The consonant itself, and the first moment behind it

31 December 2026, branch `consonants-how`. [The map of the mouth](consonants-ways.md) had found that three quarters of what tells consonants apart lies in the consonant and what follows, and that ours have half of people's there. Which consonants, which piece, and what is wrong with it? **Answer: nearly all of them a little; two thirds of the gap are not in the consonants at all but in the line around them; one real mistake was found, T before R, and mended (`ahead`, off, nobody has heard it).**

Everything here is [M], measured: 18 made-up adults and 18 voices of ours, 35 pairs of places (`places.json`) and 34 more (`firsts.json`: voiced or not, H, sounds that vanish). Nats: how much likelier the recogniser of `tools/hear.py` finds the true line than its twin, both lines of a pair added.

## Which piece (`pieces.py`, `pieces-table.py`)
Line A becomes line B piece by piece; the steps add up to the whole.

| | before | closure or hiss | burst, until the voice is there | 0 to 20 ms | 20 to 40 | 40 to 80 | rest | whole | right |
|---|---|---|---|---|---|---|---|---|---|
| beginnings, people | 5.2 | 10.3 | 7.4 | 4.5 | 1.1 | .4 | .4 | 29.2 | 100 % |
| ours | 1.5 | 5.7 | 4.8 | 3.2 | .7 | .1 | .1 | 16.2 | 94 |
| ends, people | 4.9 | 9.5 | 10.3 | 1.3 | .4 | .3 | .9 | 27.6 | 100 |
| ours | 3.3 | 5.3 | 4.9 | 1.1 | .2 | .1 | .0 | 14.8 | 91 |

- After 20 ms of voice everything is said. `nosed`, `gradient`, `hissed` and `holds` together change nothing of it (16.4 and 13.7).
- At the height of talk ours are no better (17.6 and 13.8).

## Which consonants (`fallsover.py`)
More nats over a safe margin change no word. Ours fall over in few places. The recogniser likes some words more, so both sides of a pair together, a side, people and ours, and how often in 1,000 consonants of our songs:

| | people | ours | often |
|---|---|---|---|
| "sin", "sing" | 9.0 | 2.1 | 11 (tried in vain, see the map) |
| "heat", "heap"; "map", "mac": last P | 10 | 2.2, 3.6 | 9 |
| **"trunk", "drunk"; "train", "drain"** | 9.3 | 2.4, 4.6 | 10 |
| "sue", "zoo"; "price", "prize" | 9.5 | 2.5, 2.9 | 3, 22 (`hissed`) |
| "tie", "die"; "town", "down" | 9.5 | 3.9, 4.7 | 60 |

First T against D was the listener's most frequent mistake with a first T (6 of 12).

## What is different there (`opens.py`), single voices
| | people, middle (quarters) | ours |
|---|---|---|
| T: from the opening to the voice | 93 ms (57 to 124) | 93 |
| K, G | 87, 19 | 85, 20 |
| voice behind D, B, G: from -20 to -5 dB | 9, 9, 8 ms (up to 13, 12, 14) | **17, 14, 26** |
| breath of T, P just before the voice | -19, -21 dB | **-23, -26** |
| **T before R: from the opening to the voice** | **142 ms (112 to 156)** | **72 to 79** |
| D before R | 65 ms (48 to 80) | 15 |

Tried one by one, until ours measured like people:
- **The voice at once** (9 to 10 ms): T against D +0.1 ± 0.0, P B and K G -0.4, before R -0.6 ± 0.2. Not kept.
- **More breath** (-19, -21 dB): T against D +0.1, P against T and K -0.2 to -0.5. Not kept.
- **T before R opens sooner:** the one that helps, below.

## It is mostly the line, not the consonant (`pieces-lent.py`)
Two right repairs without a gain made the yardstick suspect. A consonant, from its closing to 80 ms behind the voice, lent to the same line of another voice; 337 pairs:

| consonant | in a person's line | in our line |
|---|---|---|
| a person's | 22.8 ± 0.7 | **15.1 ± 0.5** |
| ours | 18.0 ± 0.5 | 13.0 ± 0.4 |

(Uncut: 25.7 and 14.4.) **A real person's consonant in our line gains 2 nats of the 10 that are missing**; our consonants in a person's line lose 5. A third of the gap is in the consonant, two thirds in the line around it. The recogniser believes every consonant less when the voice around it is ours, and "ours have half" is mostly that. What in the line does it: [the line around it](line-around.md); in songs [the rhythm](how-consonants-work.md) as well. It says nothing about ears.

## `ahead`: T before R opens 30 ms sooner
Later the same morning a better part took its place: [`ready`](consonants-slides.md); the breath of people's T R also slides, and ours only grew longer here.

`tune.ahead` = .03, `globalThis.SPELT = [3, 'lasts', 'runs', 'paced', 'puff', 'ahead']`. The whole T, silence and burst, begins 30 ms earlier and its breath lasts so much longer; R and vowel stay on the beat, and nothing but T before R changes (not S T R). In a quick line it takes what there is, about 17 ms.
- Why not later: that was `runs: true` in the afternoon. The voice came 55 ms behind the beat, the R lost its voice and was SH ("tree": "she").
- The time comes from the vowel before it.

| | radio | `ahead` |
|---|---|---|
| TR heard as TR and not as DR ("train", "trunk", "trip", "try"), 30 voices | 66 % | **82** (45 ms: 83, 70 ms: 86) |
| DR as DR | 100 % | 100 |
| TR as TR and not CH or SH ("train", "chain"; "tree", "she") | 100 % | 100 |
| R there ("tray", not "tay") | 100 % | 100 |
| 40 lines, ten breaths, words right | 49.6 % | 49.3 (-0.3 ± 0.5) |
| 41 songs, five dice, words wrong | 33.8 ± 0.6 % | 34.0 ± 0.6 (+0.2 ± 0.1) |

With each waiting part, TR as TR, 18 voices: alone 68 to 81 %, with `nosed` 69 to 79, `gradient` 71 to 88, `hissed` 74 to 88, `holds` 71 to 79, all four 82 to 93. Songs with all four 34.3 ± 0.7, with `ahead` as well 34.3 ± 0.7.

In songs it does nothing that can be counted: 37 of the 41 have the same words with it, and the rest is one song and words like "in" and "the". TR is 6 in 1,000 consonants.

## Open
- Last P against T ("heap": "heat") is weak and was not looked into: 9 in 1,000.
- D before R is a fourth as long as in people. Longer would bring it nearer to T before R.
