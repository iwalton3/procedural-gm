# Consonants beside their neighbours

1 January 2027. The mouth of the small network (`small-reader.md`) beats our own in a reading. A listener named one cause: "the volume seemed to cut out randomly while the speaker is talking". What does it do that ours does not, and can that be said as rules?

**In short.** What the network knows is mostly people's mean for *these two sounds side by side*, 35 ms to both sides of the border. That is a table, not a rule, and five laws with few numbers brought none of it back. But on the way six plain faults of ours came to light, four of them in how a reading is laid on the voice and not in the mouth. Without them our own mouth loses 7.2 instead of 8.2 % of the words (network 3.4 %) in texts that were not used for choosing. The judge of speech does not like it better; a listener does. **Heard 1 January 2027, seven pairs: 4 : 0 against our mouth as it was, 2 : 1 against the network** (lost: the deep voice), "every sample had one with consistent voice activity and one with the fade in and out issue". On for Warm, who has our own mouth: `utter(.., { beside: true })`. What is left of the fades is a hole of 10 to 18 dB right behind the last vowel of a phrase.

## What it is
Our clip was measured as the network's shape is, and pieces of one put into the other (`experiments/reader/mouth-swap.mjs`). 48 texts, three voices, 144 clips; surprise against ours, error .01 to .025.

| ours, with this from the network | words wrong | surprise |
|---|---|---|
| nothing | 12.0 % | 1.63 |
| the consonants | 7.4 | -.25 |
| their loudness only | 10.5 | -.07 |
| their colour only | 8.3 | -.21 |
| 30 ms round every border | 7.4 | -.21 |
| T K P / B D G / N M / S Z SH / F / H only | 10.4 / 10.0 / 11.5 / 11.7 / 11.5 / 11.9 | -.07 / -.06 / -.06 / -.05 / -.02 / -.01 |
| everything | 5.1 | -.41 |
| **instead of the network: people's mean for the two sounds, 35 ms round the border** | **8.2** | **-.26** |

- **So it is not complicated, but it is large:** a mean by pair (`mouth-pairs.py`, 1,500 pairs) has three fifths of it. Which *vowel* it is matters little (all alike -.12, four groups -.15, each by itself -.18); which consonant meets which matters much: added up sound by sound only -.07.
- **No small law holds it.** Borders moved to where people have them (10 to 20 ms sooner behind P T K F M N): distance to people down, judges unmoved (-.015). Five regions instead of 40 bands, one shape before and one behind the border: nothing. Six patterns for all pairs: half.
- **It does not hang on the time from vowel to vowel:** ours is as far off in quick lines as in slow ones, within 2 to 3 dB.

## The six faults
Ours against 12,975 made-up readings, sound by sound in its exact surroundings; the means over all neighbours had hidden them.

1. **The loudness of a sound leaks into its neighbours.** `louder()` goes in a straight line from the middle of one sound to the middle of the next. A T asks for -20 dB, so the S before it fades from its own middle on. Now it stays until the border, 8 ms.
2. **Two of a sound in a row: the first one is silent.** The plan makes one S of "it'**s s**till" and `timed()` laid it on the second; the T lasted until there. The same with N N, when the D of "a**nd N**ina" is gone: "a Nina". This alone mended .7 % of the words in one set of texts, "and" 12 times.
3. **Loudness counted twice.** F TH H and P T K are made as loud as people's, and what the reading asks for (-13 to -17 dB) came on top. Now: none of it for F TH H M N NG; P T K 7 dB softer than people's, from the moment when the mouth opens. With the closed mouth louder as well "a clock" was "an clock".
4. **S behind a stop 10 dB too soft** ("Max", "its"). The loudness of a whole S is mostly the vowels that leak into it. Its middle is the same everywhere, in people -24.0 dB behind a vowel and -24.5 elsewhere. Now one number for each of S SH Z ZH CH JH.
5. **S before a stop fades for 60 ms,** people's stands until 25 ms before the closure; and of K T in "looked" both were let go, people let go the second.
6. **A T or D that is only tapped has a burst** 8 to 25 dB over people's above 5 kHz: a hi-hat. `tapped` is on with this, and a D before a light vowel is duller. P opens 12 ms sooner, T before R 10 ms later.

| over 5 kHz, dB against the vowels | people | ours | with `beside` |
|---|---|---|---|
| S before a T, 60 / 80 / 100 ms after it began (it lasts 110) | 24 / 22 / 17 | 17 / 9 / -1 | 22 / 21 / 20 |
| S behind K, 10 / 30 / 50 ms | 24 / 24 / 22 | 5 / 14 / 17 | 20 / 21 / 20 |
| F between vowels | 10 | 1 | 10 |
| K before a vowel, just let go | 7 | -3 | 1 |
| T tapped or short between vowels, just opened | -2 | 12 | -5 |

## What it brings
Same reading, `level` in both, other texts than those above (chosen on 208 texts, then left alone):

| | clips | words wrong, today | `beside` | network | surprise, today | `beside` |
|---|---|---|---|---|---|---|
| 100 texts never used | 300 | 8.2 % | **7.2** | 3.4 | 1.565 | 1.585 (+.020 ± .011) |
| the 30 texts of `small-reader.md` | 90 | 3.7 | 3.4 | 1.7 | 1.53 | 1.57 (+.04 ± .02) |
| the 208 it was chosen on | 624 | 10.8 | 9.3 | | 1.589 | 1.591 |

- **Words:** 108 mended, 66 broken in the first row. One in ten of the "wrong" ones is spelling ("to morrow").
- **Surprise:** all but 3 and 4 gain .034 ± .007 (624 clips); the consonants made louder (3, 4) take that away again, although they then lie where people's are. Louder, our noise is heard for what it is, perhaps. `{ beside: { loud: .., hiss: .. } }` with null for a sound leaves it out.

## Songs
16 lines by 30 made-up people, 18 of them half singing (1,120 clips), from .2 to 2 s between vowels. **The same numbers at any tempo:** S -8 to -10 dB, wherever it stands; before a stop at full strength until 25 ms before, 20 dB gone within the next 10; K and P before another stop not let go (-38 dB, before a vowel -8).

Songs have no reading laid on them, so faults 1 to 4 cannot happen there. 5 can, and is the same line of `src/plan.js`: 'beside' in SPELT. Off, unheard. 41 songs, dice 50 to 57: -.2 ± .2 % of the words wrong, high voices -.5; nothing lost, and no gain that could be told from chance.

## Open
- Four fifths of the words and all of the surprise stay with the network: the fine shape of every pair. The honest way to have them is the table of pairs itself (238 kinds of borders, all vowels alike: 10.5 % where ours had 12, surprise -.12), not a rule.
- Why louder releases, right by every measure, please the judge less.
- M N before a vowel over 1 kHz (10 dB too dark), D before M N (17 dB too silent while it is shut).
