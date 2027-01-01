# The reading voice beside single people who say the same

31 December 2026. Asked for: bring what the singers learned to the voice that reads aloud, see whether it comes nearer to the made-up people of the speech model, "where it isn't is where we should probably direct our attention towards next". Heard once since ("Read to me again", five texts, three states): with the three options three times, the page of that day once, the state before 30 December once (Deep), so **`joins`, `taps` and for Warm `level` are on** in `talk/` and on the instrument page. Clips: `experiments/speaking/clips.mjs`.

## In short
- **The page `talk/` had all of it already.** `tools/singers.mjs` asks the radio for its singers, so `lasts runs gradient hissed puff` and `paced` went into the talking voices with the builds of 30 and 31 December; no page asked whether they are right in talk.
- **It does not bring them nearer to people:** 32.33 before, 32.35 now with our own mouth, 30.21 and 30.14 with the model's (two takes of one person 21.7, two people 36.7). `puff` alone makes it a little worse. **A recogniser understands more:** 7.1 to 5.5 % of the words wrong, 2.4 to 1.6.
- **Two faults that only the reader has, and an old switch it never had on,** do more for our own mouth: 32.35 to 31.62, words 5.5 to 4.3 %. All three are options of `utter()`, off: `joins`, `taps`, `level`.
- **Where to look next:** S and SH, then L R W Y that do not close enough, then vowels whose hollow over the first resonance is filled. Nobody works on the last two.

## How
`residual.mjs`: our voice says exactly what one made-up person said, with that person's lengths, tune and loudness, through `made()` and `utter()` as the page does it. 78 people (26 men, 26 warm, 26 high), 26 texts that nothing learned from. `residual.py`: 40 bands every 5 ms without the partials, the vowels of both equally loud. *Heard*: the difference of loudness in every band (power law over the threshold of hearing), summed; so a miss in a loud place, where ears are keen and in a common sound counts more. `EVEN=1`: every moment equally loud, only the shape.
- **Own mouth:** only the reading is the model's; so is Warm on the page. **The model's mouth:** the other three. The second hides faults of our voice, so both were measured.
- **Floors:** two takes of one person (the speech model says the text twice with the sound of that voice, `takes.py`), and another person of the same kind with the same text.
- **Careful with the floor of two people.** Two people differ twice, each in their own way; a voice that is nobody and always does the middle would lie at about .7 of it. So "under the floor" is no praise. Safer is what ours does **always the same way**: the mean difference with its sign, which no rule has to accept. Both are in the map.
- A spectrogram knows nothing of phase, nor how much of a sound is breath.

## Before, each part, all
| heard (error of a difference .01 to .06) | own mouth | the model's | shape alone, own / model's |
|---|---|---|---|
| none of it | 32.33 | 30.21 | 28.93 / 27.43 |
| `lasts` | -.02 | +.02 | -.01 / +.01 |
| `runs` | -.01 | .00 | -.01 / -.01 |
| `gradient` | **-.06** | **-.03** | -.04 / -.04 |
| `hissed` | +.01 | .00 | .00 / .00 |
| `puff` | **+.23** | **+.08** | +.30 / +.05 |
| `paced` | **-.13** | **-.16** | -.02 / -.17 |
| all: the page now | +.01 | -.07 | +.22 / -.14 |
| **now, with `joins` and `taps`; own mouth `level` too** | **-.71 ± .10** | **-.16** | -.09 / -.29 |
| `src/reader-move.js`, not on the page: none / now with `joins`, `taps` | | 28.40 / 28.17 | - / 26.36, 26.15 |
| two people / two takes of one | 36.66 / 21.73 | | 31.28 / 18.13 |

- `puff` helps first G and B with our own mouth (-1.4 of 34, -.6 of 16) and hurts first K and D (+2.9 of 26, +3.2 of 34); with the model's mouth both are gone. It was made for songs, where words won with it.
- `hissed` and `lasts` touch few sounds and change nothing that this measure sees.

**Words and judge** (texts read by the model itself, three dice, two for the judge; errors over clips):
| | words wrong, own mouth | the model's | surprise, own | the model's |
|---|---|---|---|---|
| none | 7.1 % | 2.4 % | 1.672 | 1.279 |
| now | 5.5 (-1.6 ± .5) | 1.6 (-.8 ± .2) | 1.643 (-.03 ± .02) | 1.247 (-.03 ± .01) |
| with the three | 4.3 (-1.3 ± .4) | 1.8 (+.2 ± .2) | 1.609 (-.04 ± .01) | 1.220 (-.03 ± .01) |
| the people | 1.1 | | .92 | |

## The three options
- **`joins`** (there since 29 December, off, not on the page; the measures of [voice shape](voice-shape.md) had it on): D, G and B are let go 10, 22 and 10 ms before the vowel in ours, 30, 42 and 20 in people, with `joins` 35, 42 and 20. The program that finds the sounds hears a vowel begin that much after the tongue has let go, and the model learned its lengths from it. B D G as a whole 31.6 to 28.2, with the model's mouth 25.1 to 23.7; first T gains 1.8 of 35 as well, a first D with our own mouth nothing that can be told (-.5 ± 1.8).
- **`taps`**: a quick T or D between vowels ("letter", "somebody") has no name in the plan, so `timed()` did not know whose time it was and played it when that was over, 45 ms late. With `gradient` only the quickest are left, 20 of 3,150 sounds.
- **`level`**: with our own mouth the loudness of the reading was laid on top of what a sound has anyway. S and SH were 8 dB too soft, a last CH up to 20. S and SH 32.3 to 29.2, a last CH 32.3 to 27.5. Only vowels and S SH Z CH JH are put right: P T K B D G of ours hum while they are shut and DH is too loud, so there the double loss is right by accident, and with all sounds alike the whole was further from people (tried twice). The breath of P T K stays 7 to 9 dB too soft for that reason. In men the hum inside S comes up with it (-34 to -25 dB, people -37).

## The map
Share of all that is heard of the difference, page as it is now. *Always*: the same way in everybody of a kind. *Over*: more than between two people. Errors .1 to .4, vowels .8. Own mouth / the model's.

| | always | over | what is different | who has it |
|---|---|---|---|---|
| 1 **vowels** (31 % of the time) | 14.0 / 11.8 | -8.6 / -11.8 | The hollow over the first resonance is filled: +2 to +3 dB at 300 to 900 Hz in all three voices. Deep and Warm have 6 to 8 dB more near 3 kHz than the middle of their kind (1.2 to 1.5 times the spread of single people, so somebody could have it) | known ([small reader](small-reader.md), "through the nose"), nobody |
| 2 **S SH** | 5.0 / 2.5 | **+1.6 / +1.8** | Own: too soft, and before a T gone 30 to 70 ms before it shuts. Model's: too broad, +3 to +6 dB from .3 to 6 kHz under the hiss, most in a last S. The only large thing that is worse than between two people in both | `level` (own); S and SH that stand level (`stands`, consonants-mouth) |
| 3 **L R W Y** | 4.9 / 4.0 | -3.0 / -3.6 | They do not close: in the first third +5 dB at 300 to 900 Hz; in people W is a deep dip, ours a shallow one. They move 4.2 / 5.4 dB inside, people 6.0 | nobody. Stops before R L W are on consonants-how |
| 4 **first P T K** | 3.7 / 1.6 | +.5 / +.1 | Own: breath 7 to 9 dB too soft, for the loudness counts twice; voice back 5 to 15 ms late in K. Model's: voice 3 to 4 dB too strong in the last third | nobody for the breath; the push outward (`push`) is waiting |
| 5 **M N** | 3.4 / 2.8 | -2.9 / -3.2 | Own: the nose lets go on the border, in people 20 to 30 ms before it: -10 dB at .9 to 3.5 kHz in the last third. Model's: a last N +3 dB at 300 to 900 Hz | letting go sooner was tried: M N 23.0 to 22.7, all .04, not worth it |
| 6 **Z V DH** | 2.9 / 1.6 | -.1 / -.7 | Too much voice: +4 to +5 dB under 900 Hz, in DH all through the middle; own Z hisses 6 to 9 dB too softly | `hissed` is on and does not change it; `level` mends the hiss of Z |
| 7 **B D G** | 2.5 / 1.5 | +.2 / -.3 | Let go too late, so 5 to 7 dB are missing over .9 kHz in the second third | **`joins`** (about 1.5 and 1.1 with it) |
| 8 **pauses** | 2.1 / 1.9 | -8.0 / -8.4 | People have a room and breathe, ours is silent | left so on purpose |
| 9 **last P T K** | 1.5 / .7 | -.1 / -.5 | Own: the voice dies too early, -4 dB under 900 Hz before the mouth shuts | `holds` in `radio/v2/styles.js`, off, not heard |
| 10 **F TH H** | 1.2 / .4 | +.2 / -.5 | Own: 7 to 9 dB too soft over 1.8 kHz | `level`; H is soft on purpose |

- **CH and JH** are only .5 % of the time, 24 or so in all, too few for a share; each one is as far off as anything (36, people 27). A last CH comes 60 ms after people's and without its spike. Being built (`cracks`, `kept`).
- By sound and not by kind, `MAP=` of `residual.py`; pictures of single cases, the person above and ours below, `residual.py look`. What stands above was looked at in five or six cases each.
- **Too little movement** is the other half, and no share shows it. Inside a sound, people / own / model's: vowels 5.2, 4.8, 4.8 dB; M N 4.5, 3.6, 3.6; L R W Y 6.0, 4.2, 5.3. `src/reader-move.js` has 5.2, 4.0 and 5.8 and is the nearest of all, 28.2; heard once as "subtle" and not kept.

## What next
1. L R W Y closed as far as people do, in the mouth itself (`src/mouths.js`): third in the map, in both mouths, nobody at it, and songs have the same mouth. Done since: [`closes`](consonants-closes.md); it was the voice as much as the mouth. The same note takes up 4.
2. S and SH: hear `stands` first, then what the model puts under the hiss.
3. The breath of P T K with our own mouth: their loudness from the moment they are let go, not over the whole sound.
4. The hollow over the first resonance. The largest share, but a colour: 2 to 3 dB in a voice that was picked by ear.

## Cost
Nothing to load: 2.5 KB of source. The voice took 5 to 9 % of one core before and after, the reading 2 to 3; the first phrase is there after .5 to .8 s on this machine, as before.

## Not certain
- The times come from a program, right within 10 ms; ours is measured on them as well as made from them.
- The two takes share one voice made out of a clip, not the person of the clip.
- People and measure come from one speech model. The judge is its relative.
- With parts taken out, one phrase in 700 was not a number (a vowel squeezed to less than nothing). With the voices of the page none of 693.
