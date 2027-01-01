# The breath of a stop before R, L and W

31 December 2026, branch `consonants-how`. Part `ready` of `globalThis.SPELT`, on top of the radio: `[3, 'lasts', 'runs', 'paced', 'puff', 'gradient', 'hissed', 'ready']`; it takes the place of `ahead`. **On since the afternoon of that day for T, D, K and G; P before R is out.** Heard blind twice: with `holds` ("Drunk and trunk") words 8 of 12 against 6, pairs even, T and D before R and W better, "proud" worse; with five other parts ("Lost and found") 12 of 12 against about 9, and "proud" worse again, though it had its pop back. The painted slices of 12 ms had washed out the pop with which P and K open (`pops.py`); K has it on top of its breath now. Single made-up people: the pop stands 5 to 8 dB out of the breath before K and G, T before R has none. With a pop on G "glue" was "clue", so G is without. What stands below about P R was measured with it.

The lead: "in people the breath of *trunk* is not only longer, it slides, and ours does not". Measured [M] over 12 pairs of sounds: 60 words in 30 pairs made for it (`clusters.json`) and all other lines at hand, 14 to 216 a pair, single made-up adults (`slides.py`); ours the same words, 18 voices.

## What people do
**The mouth already stands where the R, L or W is when the stop opens.** That is all of it; the slide is what it looks like for T.

| before | from the opening to the voice, people / ours | loudest spot below 5 kHz, four steps on that way: people | ours |
|---|---|---|---|
| T R | 108 / 66 ms | **3.5 2.9 2.0 1.6** | 4.4 4.1 3.0 2.3 |
| T W | 94 / 65 | 4.1 2.1 1.6 1.1 | 4.9 4.6 4.1 .8 |
| D R | 47 / **11** | 3.3 3.1 2.8 2.6 | 3.4, then the voice |
| K R, K L | 93, 75 / 63, 69 | **1.4 1.3 1.3 1.3** | 1.9 1.8 1.8 1.7 |
| K W | 91 / 73 | 1.1 1.0 .9 .9 | 1.9 1.9 1.0 .8 |
| G R, G L | 35, 29 / 17, 18 | 1.3 1.3 1.3 1.3 | 1.8 1.4 1.3 .9 |
| P R | 71 / 50 | 1.3 1.3 1.3 1.3 | 1.2 1.4 1.4 1.4 |
| B R | 20 / 10 | 1.2 1.2 1.1 1.1 | under the voice |

- Men lie lower than bright women: T R opens at 2.8, 3.6, 4.1 kHz and arrives at 1.3, 1.7, 1.9.
- **K, G, P and B do not slide.** They stand at the second resonance of the R or L from the first moment, before W lower.
- **T before R is two noises:** the one that slides, as the room behind the tongue grows, and one that stands at 6 to 7 kHz for 60 ms, from the teeth. Ours had the first too high and not the second. An earlier try (`runs: true`) was one block that stood, and was SH.
- D is T, G is K and B is P until the voice comes.
- People's breath is 4 to 6 dB louder over the vowel than ours, before every one of them.

## `ready`
- **Colour** (`READY` in `src/hiss.js`): five courses, T R, T W, K R (and K L), K W and P R; a hump that may slide, over a floor, for T a second one that stands. Fitted to men, warm and bright women together (`slidefit.py`): 2.3 dB off for T R, 3 to 5 for the others. D takes those of T, G those of K with less over 2 kHz.
- **Time** (`READY` in `src/plan.js`): T K P open sooner until their breath is as long as in people, at most 45 ms; R, L, W and vowel stay on the beat. In slow songs ours is longer already, there nothing is added. In a quick line the vowel before gives the time; there the voice of the R may come up to 15 ms later. In D R the first 22 ms of the R become breath.
- **As loud as before**, not as loud as people, and with a lid: where the hump falls on a strong resonance of somebody's mouth, the breath is held at the first 20 ms of the puff that stood there before. Without the lid "between two clicks" made the loudest hiss of its song 2.4 dB louder. Over 70 songs, against the radio: loudest hiss over 4.5 kHz nowhere more than .1 dB up; loudest voiceless moment .9 dB in one song, none in the others, the worst songs as they were. Between the opening and the voice, middle over the songs: T R -.3 dB, K R .0, T W -1.5, D R -3.0; single ones 4 dB up and 6 down, the noise's own luck.
- Not B, not P before L, not behind S ("street"), not a last stop before a word with R L W ("it runs", a mistake of the first version). No other sound changes.

Ours against people, all regions over .6 kHz: 7 to 11.5 dB off before; now T R 3.4, T W 4.2, K 4 to 5, D R 4.7, G 5 to 6, P R 5.9. **D R opens where people's does, but does not slide**: it lasts 36 ms and runs through the beginning of the T's course only. Sent through it 2.6 times as fast it slides as in people, and "drip" is "trip" (78 % right instead of 100); at 1.5 and 2 nothing is won. It stays.

**What was tried for D G B** (18 voices, each word to two tunes). People's whole breath made "clue" of "glue" (78 to 83 % right, 94 to 100 without it) and "trip" of "drip" (89 instead of 100), in both tunes. For G the colour is the gain, 2 to 3 nats for "glue" against "blue" in both, and the time the loss; so G has the colour alone. For D anything from 16 to 26 ms does the same: "drip" 94 to 100, and "drain" against "grain" 89 to 100 instead of 44; 22 was taken. B gained nothing from either, P before L nothing from a longer breath.

## Counted
Words of the pairs taken for themselves by the recogniser, 18 voices, both sides of a pair, on the radio with `gradient` and `hissed`:

| | people | radio | `ready` |
|---|---|---|---|
| T R, D R | 100, 99 % | 73, 100 | **98, 100** |
| D R, G R | 100, 100 | 78, 100 | **100, 100** |
| T W, K W | 100, 100 | 100, 56 | **100, 100** |
| "quick", "kick" | 100, 100 | 83, 100 | **100, 100** |
| P R, K R | 100, 94 | 81, 87 | 93, 98 |
| P L, K L | 100, 100 | 91, 91 | 91, 100 |
| T R, P R | 100, 100 | 100, 75 | 100, 78 |
| P R, B R | 100, 100 | 67, 100 | 61, 100 |
| K, G before R; before L | 100 | 94, 100; 100, 100 | 97, 100; 100, 100 |
| T R, CH and T R, SH | | 100, 98; 100, 98 | 100, 98; 100, 98 |
| all 42 pairs | 100, 99 | 90, 96 | **97, 99** |

T R is never CH or SH, as before. Still open: P before R ("pride" is "bride" for four voices in ten, "prayed" "trade" for as many) and before L.

**40 lines nobody can guess, ten breaths**, words heard: radio 50.2 %; `ahead` -.8 ± .5; `ready` +2.3 ± .5; `holds` +2.3 ± .5; both **+4.0 ± .7** (errors over the breaths; over the lines ± .8, 1.0, 1.1 and 1.5).

**41 songs, five dice**, words wrong: radio 33.6 %; `ahead` .0 ± .1; `ready` -.5 ± .4, which is no finding; `holds` -1.2 ± .5; both -1.5 ± .6. The same with small words off their notes (`loose`, on since that morning): radio 30.4 %, `ready` .0 ± .3, both -.6 ± .4. **So in songs the recogniser gains nothing it could prove from `ready`**; the gain is in the words themselves, where nothing around them gives them away.

Beside each part alone (before `gradient` and `hissed` were on), T R as T R: with `gradient` 71 to 100, `hissed` 74 to 100, `holds` 71 to 99 %. Seen in passing: `holds` costs P before L a little ("plan" 89 to 78, "plump" 83 to 72, two voices of 18 each).

## Again
`LIST=clusters.json node experiments/consonants/humsay.mjs <folder> <part/of> 6 '{}' '[3,…,"ready"]'` sings the pairs (also `trains.json`), `slides.py` measures and `slidefit.py` fits, `fallsover.py` hears and `bypair.py` sums up. The tune of a line hangs on its place in the list: compare only within one run. For the ear: `listening/other-words.mjs ready`, `listening/ends/make.mjs 18`.
