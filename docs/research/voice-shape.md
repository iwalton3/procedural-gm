# What still tells our voice from a reader's

2026-12-30, night. With the small model reading, the intonation was called solved by ear; the voice itself was not: "mostly harmonic voicing, probably needs more hiss" where only the reading was the model's, and in the warm voice with the model's mouth as well. The question here: with sounds, times, pitch and loudness the same, what is the difference from moment to moment, and what closes it? **Nobody has listened yet.** All of it is off unless asked for.

## How it was asked
78 single made-up readers (26 men, 26 warm women, 26 high ones), and our voice saying exactly what each of them says. Never a mean of readers. Then one thing at a time from the one to the other, and the surprise of the speech model as judge (`judge.py`, lower = more like people, error .02 to .03, between two rows about .015). Its limits first: **it is deaf to how much of a voice is breath**, which the listener hears at once, and it is a relative of the model that made the readers.

## The ranking
| our voice, the reader's timing and tune | surprise | |
|---|---|---|
| our own mouth | 1.72 | |
| the reader's movement, laid on as before | 1.15 | |
| the same every 5 ms instead of 10 | 1.10 | -.045 |
| and without the gate that left soft moments alone | 1.07 | -.03 |
| and the sound of the pauses as well | 1.04 | -.03 to -.05 |
| the colour of the reader too | 1.04 | 0 |
| the share of breath too | 1.05 | 0 |
| the reader's partials with our breath | 1.00 | |
| our partials with all that is no partial of the reader's | .94 | -.06 |
| ... only in the pauses | .95 | -.05 |
| ... everywhere but in the pauses | 1.06 | +.06 |
| ... with the loudness of the reader's every 3 ms, every 1 ms | .98, .99 | -.02, -.01 |
| the reader's partials with our phases | .94 | +.02 against the reader |
| the reader's partials, only as loud as our 40 bands make them | .91 | 0 against the reader |
| the reader | .92 | |

- **The folds are innocent, for this judge:** pulse shape, phases, single partials, unsteadiness, breath within a turn, all within .03.
- **It is how the mouth moves, and how finely that is laid on.** That was a fault of `lay()`, not of the voice.
- **Pauses** hold .05: people breathe and sit in a room. Left alone here, because breaths were asked to be softer.
- **What quicker than 35 Hz the shape seems to do is ripple** of single turns of the folds in the measure. Copied it does no harm; taken every 10 ms without smoothing it turns into slow movement that nobody made, and the first network had learned that. A network that made the ripple up itself was much worse (1.39).

What the judge does not hear, measured against the same readers (noise against the whole, vowels, nasals and L R W Y):

| | people | small model before | now |
|---|---|---|---|
| warm, .8 to 1.6 kHz | -13.0 dB | -18.1 | -13.8 |
| warm, 1.6 to 3 kHz | -6.8 | -9.5 | -6.9 |
| high, .8 to 1.6 kHz | -15.8 | -19.3 | -16.4 |
| high, 1.6 to 3 kHz | -9.1 | -13.5 | -9.4 |
| men, .8 to 1.6 kHz | -9.6 | -10.2 | -8.8 |
| how far it moves in a clip, .8 to 1.6 kHz, warm / high | 5.9 / 6.7 | 4.1 / 4.1 | 5.3 / 5.6 |

Of the four pairs that had been judged, none of 14 measures told all four apart by more than .1 dB. The nearest was the loudness of the hisses: with only the reading, S, T, K and the like were 7, 15 and 6 dB softer than people's in the bright, deep and warm voice (in the soft one only over 2 kHz), with the model's mouth about right. It does not explain the warm voice; there the breath of the vowels was 3 to 5 dB too weak and the partials at 2 to 3.5 kHz 3 dB stronger than without that mouth.

## What was mended
`src/reader-move.js` (334 KB in 8 bits, 446 KB as a file) stands in for the second network: `made(READER, text, { mover: MOVER })`. The reading stays the same.
1. **Cleaner movement.** Learned from 5 ms measurements without anything over 35 Hz. 128 wide instead of 96: 1.12 against 1.15 with given readings, both before the end of their training.
2. **Laid on in full** (`part()`): every 5 ms, no gate, up to 45 dB, and then measured and corrected once more, because a window of 23 ms blurs what it does. The colour that stays ours is measured once for a voice, on a sentence nobody hears; taken from every phrase by itself it cost .03, since a phrase with two vowels has no mean.
3. **Breath apart from the folds.** The network also says how much of the voice is breath, in 14 regions, and folds and breath each get their own gain. `breath: 3` is 3 dB more than it says, `breath: false` keeps them together; `person: { air }` makes somebody breathier.
4. **Small ways of the pitch** beside the line through three heights for every sound: .26 half steps in men (people .34), .23 in warm women (.26), .33 in high ones (.36), and going with theirs (.6).

## Before and after, from the text alone
| 78 texts, two seeds | surprise | words the recogniser gets wrong |
|---|---|---|
| the small model before | 1.25, 1.22 | 1.7, 1.1 % |
| **now** | **1.16, 1.11** | 1.6, 1.4 % |
| without the breath apart | 1.14, 1.10 | |
| without the small ways of the pitch | 1.16, 1.13 | |
| laid on once | 1.16, 1.14 | |
| the readers | .92 | 1.1 % |

A third of the way (.10 of .32). High voices gain most (.14), men .09, warm women .07. The breath apart costs .015 by the judge, and nobody but an ear can say what it is worth.

Speed on one core: reading and mouth 3.6 % of real time (2.9 before), laying it on 2.6 % (1.7), the voice itself 6 to 7 %. The first phrase of a voice takes up to .5 s more. Together with the first model 953 KB of numbers; 758 without its mouth, which nothing would need any more.

## What did not work
- Two moments of 5 ms out of one step of the network, with all the ripple (1.39 against 1.20).
- Letting the watching network see the breath too: the shape got worse by .03. The breath is now learned plainly; it moves .8 to .95 as far as people's.
- Raising a moment no further than is right for its loudest neighbour, against bursts: it took back three quarters of the gain. Instead `guarded()` turns down what is 6 dB stronger than it should be.

## Open
- Ears: `listening/voiceshape/make.mjs`, four new texts, 0 the small model before, 1 all of it, 2 all but the breath apart. One seed, chosen beforehand.
- Men have .7 to 1.4 dB more breath than people now, before it was about right. If the deep voice sounds raspy, that is why.
- In the bright voice the hollow above the first resonance is as shallow as before (17 dB, people 23).
- With given readings the network is at 1.12, a perfect copy as smooth as it at 1.11. More is not to be had from this network; what is left lies in the pauses, in the reading, and in our voice under it.
- From our own mouth to the first small model the judge saw a step of about .4, and ears still preferred the old mouth in one voice of four. This step is .1: it may be nothing to them.
