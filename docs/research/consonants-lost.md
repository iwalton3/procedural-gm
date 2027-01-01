# Sounds that got lost: L behind a stop, P behind M, D behind a vowel

31 December 2026, branch `consonants-how`. A listener wrote down lines nobody can guess: "clown" was "crumb", "clog" "qualk", "glade" "egg", "bump" was "bum", "dyed" was close to "tied", "trapdoor" had no P. Four causes; three new parts and an older one for the fourth. **On since the afternoon of that day**, with `ready` and `closes`: on a blind page 12 of 12 words arrived with the six, about 9 of 12 without, pairs 2 : 2. On top of the radio of that day (`WON` in `radio/v2/styles.js`), as `globalThis.SPELT = [...WON, 'ells', 'hums', 'dees']`.

How it was measured [M]: people are 18 made-up adults of the speech model, a third of them half singing; ours are 18 singers with the same lines. *Right*: how many are taken by a recogniser for the word they sing and not for its twin. *Over the band*: under the voice lies the backing of six of our own songs, as loud as there (`BEDS=` of `fallsover.py`). Errors: over voices and pairs.

## L behind a stop: `ells`
26 pairs (`ells.json`). Alone, L is taken for an L nearly always; **over the band it gets lost, and only in one direction**: "plays" is "praise" (56 % right), "climb" "crime" (56), "glow" "go" (67), "claw" "caw" (72). R stays R. People 94 to 100.

- **What people have:** their L is bright. From 2 to 3.6 kHz it has 3 to 5 dB more than ours, before and while the tongue lets go (`opens` in 8 dB within 15 ms, ours too; it lasts as long). Louder or longer did nothing for ours.
- **`ells`** (`ELLS` in `src/mouths.js`): +5, +6, +5 dB on the rows of 2.3, 3.1 and 4.1 kHz in every first L, gone 30 ms after it. In the mean of all voices ours then lie on people's within 1 dB; warm women go 3 to 5 dB beyond theirs. Tried as well: each kind of voice only as much as it lacks (men 7 dB at 2.3 kHz, women 4 at 3.1): nearer to people, but half the gain (+.2 against +.4 ± .1 nats), so it stayed alike for all. Behind a stop, where it is stressed, the mouth goes .6 of the way to its own goal, as [`closes`](consonants-closes.md) does elsewhere.
- **The breath of K L.** [`ready`](consonants-slides.md) lent it the colour of K R. That was wrong: in people it begins alike, sinks to three quarters and is 14 dB softer after 75 ms, K R only 5. It has a course of its own now, in `ready`; alone K L against K R and K W +1.1 nats.

| right, both words | people | radio | `ells` | difference, nats |
|---|---|---|---|---|
| over the band: K L, K R | 99, 99 % | 89, 99 | 88, 99 | +.2 ± .1 |
| G L, G R | 100, 100 | 90, 93 | 94, 93 | +.6 ± .2 |
| P L, P R | 99, 100 | 78, 100 | 85, 100 | +.5 ± .2 |
| B L, B R | 100, 99 | 96, 99 | 97, 99 | +.7 ± .1 |
| L, none | 99, 100 | 79, 99 | 81, 99 | +.2 ± .1 |
| alone, the same | 100 | 89 to 99, 100 | 85 to 99, 100 | +.1 to +.4 |

Men and warm voices gain; of the six bright ones two or three lose about .1 nats, and alone their L is right in 91 % instead of 93.

**The largest hole is K W, not K L:** "quick", "quack" and "quip" are taken for "click", "clack" and "clip" by 87 % of our voices, with `ready` by 35, over the band by 61; people 0 and 10. In people the breath of K W has 6 to 11 dB less than that of K L at 1.2 to 2.7 kHz, ours the same burst for both, with `ready` 3 to 5 dB less.

## M and N before a last P T K CH: `hums`
24 pairs, at the end of a line and inside it (`noses.json`, `hummed.py`):

| | the vowel | the hum | silence | the hum against the vowel |
|---|---|---|---|---|
| "bump", end of a line: people / ours | 193 / 373 ms | **70 / 309** | 48 / 83 | -10 -11 -16 / -1 -2 -4 dB |
| "bum" | 234 / 449 | 159 / 328 | | -9 -10 -13 / -2 -4 -10 |
| all with a stop, end | 154 / 378 | **80 / 292** | 47 / 81 | -8 -10 -14 / -2 -3 -5 |
| all with a stop, inside | 135 / 191 | **69 / 111** | 31 / 68 | -6 -6 -10 / -1 -2 -6 |
| all without | 180, 163 / 469, 252 | 170, 111 / 317, 160 | | |

In people the hum is half as long before such a stop as without it, talking and half singing alike (68 and 107 ms against 146 and 221); ours hummed on whatever came. It grows with the note in both.

- **`hums`** (`HUMS` in `src/plan.js`): an M keeps half of its time, an N .65, **the vowel gets the rest**; note, stop and silence stay. Not NG: it has as large a share in people as in ours, and with a shorter one "think" was "thing".
- **Two things that were tried and are not in it:** a hum as soft as people's (-.1 nats) and a silence as short (-1.6 in N T). People are 6 to 8 dB softer there all the same; that is a colour, for an ear to judge.

| right with the stop, over the band | people | radio | `hums` | difference, nats |
|---|---|---|---|---|
| "bump" and its like, end of a line | 91 % | 21 | 38 | +.6 ± .3 |
| the same inside | 97 | 78 | 86 | +1.2 ± .4 |
| "tent", end; inside | 94, 98 | 74, 57 | 80, 70 | +.6 ± .2, +1.7 ± .3 |
| "lunch", end; inside | 89, 100 | 67, 39 | 69, 53 | +.4 ± .5, +1.7 ± .8 |
| all 24 | 93 | 56 | 64 | **+.8 ± .1** |

Alone +.6 ± .1 (94 % before and after, "bump" 96). It helps men (65 to 69), warm (54 to 62) and bright voices (49 to 61). **"bump" at the end of a line is still lost over the band**: 0 to 17 %, people 94. More of it: [consonants-shut.md](consonants-shut.md).

## D behind a vowel: `dees`
8 pairs, "we dyed it", "you saw a dime here" (`dees.json`, `dyed.py`). **A D there is taken for a T by 27 % of our voices alone and by 47 over the band** ("dyed" 83, "den" 67); a T hardly ever for a D (0 and 3). People 0 and 3. Silence, burst and the moment the voice is back are as in people, and D and T of ours lie even further apart in them. Two cues are not:

| | people | ours |
|---|---|---|
| the voice in the closed mouth, at .2 .5 .8 of its time, dB against the vowel | **-12 -20 -33** | -20 -19 -19 |
| the same in T | -24 -40 -47 | -20 -47 -48 |
| from the opening until 1 to 3.5 kHz are there | **41 ms** | 18 |
| the same in T | 75 | 78 |

In people the voice runs on into the closed mouth and dies as the pressure grows; ours fell at once, at first as in its T, and hummed on. And behind a D the mouth opens while the voice is there already; behind a T it is open when the voice comes. Ours was open at once in both.

- **`dees`**: the voice in a closed first B D G behind another voiced sound goes from -6 to -34 dB (`DIES` in `src/plan.js`). Behind a D the first resonance rises from 250 Hz within 35 ms (`RISES` in `src/mouths.js`).
- **The rise is not for B and G**: "go" was "grow" with it (100 to 44 % right), "bear" "pear".
- The rise only where the syllable is stressed and the D its own. Without that "fold-ing" lost its NG in a slow song (4 of 5 times heard, then never) and "and I" was "dine".
- Not after a pause or a hiss, not the quick touch in "muddy", not a last D.

| right, T and D words (or P and B, K and G) | over the band: radio | `dees` | nats | alone: radio | `dees` | nats |
|---|---|---|---|---|---|---|
| "tied", "dyed": the 8 pairs | 97, 53 % | 97, **69** | +.8 ± .2 | 100, 73 | 100, **90** | +1.2 ± .2 |
| "tie", "die"; "town", "down" | 100, 72 | 100, **97** | +1.6 ± .3 | 100, 100 | 100, 100 | +1.2 ± .2 |
| "pear", "bear"; "pack", "back" | 97, 83 | 97, **100** | +.7 ± .1 | 100, 100 | 100, 100 | +.1 ± .1 |
| "coat", "goat"; "cap", "gap" | 97, 78 | 100, 86 | +.9 ± .2 | 100, 100 | 100, 100 | +.1 ± .1 |
| "dot", "knot" | 94, 72 | 100, 72 | +2.2 ± 1.3 | 100, 94 | 100, 94 | +4.2 ± .6 |

Over the band all 18 singers gain, alone 17 (one man -.2). The voice alone is worth +.5, the rise alone +.6 over the band, both +.8 to +.9. **One word loses:** "bag" is "back" for all of ours alone (17 to 0 % right); its last G was hardly heard before.

## P inside a word: `holds` has it
"trapdoor", "upbeat", "chapter", "snapshot", "shipment" (`pinside.json`, `popped.py`). The pop is not what is missing: since `clicks` ours is 13 dB **louder** than people's (-25 against -38 dB under the vowel; one person in four has none). What people have is the **end of the vowel**: the lips shut, and it falls by 20 to 27 dB within 10 ms. Ours faded for 40 ms before that, as a word that ends. [`holds`](consonants-ways.md) mends just that, and the way down is then as steep as theirs. The P is heard in 85 % of ours, with `holds` in 91 ("trapdoor" 83 to 100, "topmost" 61 to 50); over the band 70 and 72, people 99. So half of it is still open there.

## Lines and songs
| | 40 lines, ten breaths, words heard | 41 songs, five dice, words wrong |
|---|---|---|
| radio | 53.0 % | 30.5 % |
| `ells` | -.1 ± .2 | -.1 ± .2 |
| `hums` | -.2 ± .2 | -.3 ± .2 |
| `dees` | -.2 ± .2 | -.2 ± .1 |
| the three | -.2 ± .4 | **-.5 ± .1** |
| `holds`, `ready`, `closes` | +6.5 ± .5 | -.7 ± .3 |
| all six | +6.5 ± .6 | **-1.2 ± .3** |

(`ells` and `hums` alone were counted before the last correction, which touches a last L before a vowel.) The 40 lines cannot tell: among their 300 words are three L behind a stop, six M or N before such a stop and two D behind a vowel; the songs have 66, 171 and 142 among 5,537. Songs of men gain least (-.2 with the three). Whole songs stay as loud and as bright (within .2 dB up to 12 kHz, middle of 70 .0), the loudest hiss within .1.

## Again
`LIST=ells.json|noses.json|dees.json|pinside.json node experiments/consonants/humsay.mjs …` sings the pairs, `fallsover.py` hears them (`BEDS=<folder of MIX=1 sing.mjs>`: over the band), `bypair.py` sums up; `hummed.py`, `dyed.py`, `popped.py` measure; `slidefit.py` fitted the breath of K L.
