# Hisses made in the mouth

31 December 2026, branch `consonants-mouth`. Part `rooms` of `globalThis.SPELT`, **off, nobody has heard it**. A listener: "The hisses ... are still shaped noise and don't go through the same filtering process a human mouth ... would go through", and "ideally we want all the voices to use a similar physical model". Until now S SH F TH Z ZH V DH CH JH had one fixed picture of 13 regions for each sound and kind of voice: all our men had the same S.

## One law instead of thirty rows
Air hisses at a narrow place. Two pictures lie on each other:
1. **The room in front of that place**, a tube shut at the back: it rings where its length is a quarter of a wave, with a dip under it.
2. **The open mouth of the vowel beside it**, softly, all the time. It is uncovered when the room goes.

The room is `3.17 cm / b - front` long. **b** is how small somebody's mouth is (from their third resonance), **front** how far forward the tongue is: 1.6 cm for S, .6 for SH. The width of its resonance grows with the square of the frequency, as at any open end. No number is for men, warm or bright women. All of them stand in `ROOMS` in `src/hiss.js`.

**Fitted to 54 made-up people at once, one whole kind kept aside** (`onelaw.py`; dB off, middle of the people):

| | the kind it has not seen: men, warm, bright | today's table, made for that kind | the mean of their own kind |
|---|---|---|---|
| S | 2.5 2.1 4.2 | 1.9 1.3 4.9 | 1.5 1.4 4.2 |
| SH | 3.1 2.5 2.4 | 3.1 2.4 2.5 | 2.4 2.2 2.6 |
| F | 3.0 2.1 2.8 | 2.0 2.4 3.1 | 1.6 1.6 2.7 |
| TH | 3.4 3.6 3.9 | 2.5 4.0 5.4 | 2.7 3.9 5.1 |
| Z with the numbers of S, never fitted | 2.7 2.2 2.9 (all kinds seen) | 3.0 2.5 4.0 | |

Whichever kind is left out, the law comes out the same: 2.8 to 3.4 cm, S 1 cm further forward than SH. DH is the one that is worse (4.2 to 5.8 against 3.2 to 5.1).

**Loudness by itself:** with one source for all, S comes out 3.2 dB over the mean in men, .5 and 2.7 under it in warm and bright women; people 3.6, 1.3, 2.3. TH fits as well, F and SH do not. It is not used: every hiss is as loud in its middle, as heard over 1 kHz, as today. (The `trim` by kind in `radio/v2/styles.js` belongs to `TONGUES`, which is off; singers have only JH -3.)

## How it moves
Measured from the voice's own beginning, for the borders of the aligner lie 10 ms off and let the vowel in, which looked like 20 dB of movement (`hissmoves.py`). In the last 25 ms the top of a hiss goes and its bottom comes up. Off from people, dB:

| on the way out | S | SH | F | TH |
|---|---|---|---|---|
| today: stands still | 1.5 | 2.0 | 1.5 | 1.8 |
| `rooms` | .8 | .5 | .4 | .9 |

## Every person their own
The tongue of a singer lies up to .2 cm further forward or back by one habit for all their hisses, so S moves by 7 % and SH by 4 %, as in people (9 and 4). From singer to singer the pictures now differ by .9 to 1.6 dB (people 1.3 to 3.5, today .5 to 1). (`ownPeaks()` and `flicker()` do nothing in the radio or the reading voices, with or without `rooms`: both need `mouths.own`, and nobody has it.)
What looks like fine structure in the mean of a made-up person (2.3 to 2.9 dB) is alike in all of them, .9: it belongs to the speech model and not to a mouth.

## Read aloud
In three of the four reading voices a network laid 40 bands over the finished sound every 10 ms, and with them the mean S of thousands of readers. Over 1 kHz it now only says how loud a hiss is (`lay()` in `src/reader.js`), while `rooms` is on. The hisses there change by 2 to 4 dB in colour, those of songs by about 1 to 1.5.

## What it does to words and to the computer
| | today | `rooms` |
|---|---|---|
| 100 lines nobody can guess, four voices, 1200 clips: words wrong | 17.6 % | 17.6 (.0 ± .3) |
| S SH F TH Z V CH against each other, sung, alone | 96 % | 93 (-.6 ± .3 nats) |
| of these F against TH, two pairs | 86 % | 67 |
| F against TH, seven pairs, alone / over a band | 78 / 72 % | 75 / 74 (-.3 ± .7 nats) |
| loudest hiss over the vowels, 24 songs | | -.6 dB in the middle, at most +1.3 |
| the voice, % of a core, songs | 10.2 | 10.4 |

F against TH looked like the price, from two pairs of words. With seven it is none.

## Left out
- Pulses of the noise in Z V DH as deep as in people: no gain by the other helper's judge. As before.
- `glides`, a quick version: today's picture times how the resonances of the mouth differ from the middle of the hiss. Peaks hardly slide in people, so it is not in the code any more (commit 546f35b has it).

Tools: `roomfit.py` (one person at a time), `onelaw.py`, `hissmoves.py`, `hissdetail.py`; clips: `experiments/speaking/hissclips.mjs`, round 23 of `listening/ends/make.mjs`.

# Second version: `finer`
Same day, evening. Off, **nobody has heard it**; `rooms` stays exactly as it was heard. The question was whether our peaks are too flat.

**How much of a peak is chance** (`hisspeaks.py`; 94 Hz fine, 60 ms of every hiss, over 2 kHz, the highest point over its half octave, dB):

| | people | today | `rooms` | `finer` |
|---|---|---|---|---|
| single S | 3.6 | 3.1 | 3.2 | 3.6 |
| new noise of the same colour and length | 2.8 | 2.8 | 2.8 | 2.8 |
| mean of all S of a person, that person's own peak | 2.0 | 1.5 | 1.6 | 2.3 |
| the same peak in the other half of their S (1 = the same) | .63 | .41 | .30 | .67 |
| SH: own peak, the same in the other half | 3.3, .68 | 2.1, .52 | 1.8, .39 | 2.2, .59 |

Three quarters of a peak is chance. The rest stands still and belongs to the person. So no sharper rooms and nothing new on every hiss, but:
1. **A colour of its own for every voice**, 2.7 dB, broad, by the singer's seed, the same in all their hisses.
2. **SH** narrower, with its second hill at 6.4 to 7.2 kHz in everybody.
3. **S SH CH JH Z come and go by how loud they are**, by the rule of [hiss-filter.md](hiss-filter.md): the top falls first, the open mouth stays.

| | today | `rooms` | `finer` |
|---|---|---|---|
| reading, words wrong (1200 clips) | 17.6 % | 17.6 | 18.0 (+.4 ± .4) |
| pairs, alone / over a band | 91 / 80 % | 90 / 80 | 90 / 80 |
| F against TH, seven pairs | 78 / 72 % | 75 / 74 | 75 / 73 |

The voice costs the same as before in 16 songs, and mix and peaks do not change.

**Against the tables** of `experiments/hisses/rule.json` (137 KB; `lawtable.py`), in the middle of a hiss, dB off for a man, a warm and a bright voice:

| | S | SH | CH | JH | Z | F | TH | V | DH |
|---|---|---|---|---|---|---|---|---|---|
| `finer` | 1.7 1.6 2.0 | 1.6 2.2 2.9 | 1.2 1.5 2.4 | 1.1 2.1 3.0 | 1.4 1.5 2.3 | 1.5 2.3 2.7 | 3.1 2.5 2.5 | 1.8 1.8 2.2 | **7.5 5.4 4.0** |

Only DH is clearly worse. Their classifier has not been asked.

**Nearer to people, and worse for words:**
- **F and TH.** In one and the same person F is 3 to 6 dB louder than TH and about 3 dB flatter; second resonance and the end of the voice are the same in ours (`fandth.py`). With places and loudness like that the recogniser told them apart in 66 instead of 78 %. Ours exaggerate, and it lives on that.
- **DH** with more mouth and less room was 2.5 to 2.7 dB off people in clips instead of 2.5 to 3.4, and cost .9 ± .3 % of the words. So it goes with TH, as in `rooms`.

**Where ours differ most now:** how F and TH come and go. 8 ms from the voice people's are as loud as in their middle, ours 2 to 6 dB down. S and SH are right.
