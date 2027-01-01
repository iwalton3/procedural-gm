# Where a voice has a fixed waveform, not only a fixed spectrum

31 December 2026. A listener's thought: pressure may make the phases of low sounds matter too, so look at the waveform, and look for patterns in the made-up voices. Only measured; nothing built, nobody has listened. "People" are the 18 made-up adults of a speech model. A network wrote their sound, so all of this holds for these voices and not for people in general. Ours: 18 singers, the same words, today's radio (`lasts runs paced puff gradient hissed`), once as they are and once 7 keys lower, where people speak.

`experiments/consonants/coherent.py releases | folds | gusts | borders | made`. The first P, known before, was the test case: found again, in two sets of words.

## In short, by how much an ear could notice
| | people | ours | would an ear notice? |
|---|---|---|---|
| **Vowel after B D G**, turns 2 to 5 of the voice, dB against its middle | -2 +1 +2 +1 | **-4 -3 -3 -2** (lower) | yes, but it is loudness, not phase; the kind of thing known from [bodies](bodies.md), 3 |
| Vowel after a pause, 5, 10 and 20 ms after its first sound | -11 -7 -4 | **-16 -13 -7** | perhaps; loudness as well |
| **First P, B: a push outward,** 1.5 ms, then as long inward; size of the vowel's loudest rms | .16 to .19 | none in P; in B it cannot be told from the voice | P is being built; B is partly covered by its voice |
| **The same in T K D G and in a last P T K,** 1 ms and 1.2 ms | .06 to .13, outward in 79 to 95 % | none: 45 to 53 % in P T K, 50 is chance | hardly by its side; by its level a little, ours has 4 to 6 dB less under .9 kHz |
| Hiss of V goes up and down with the folds, over 5 kHz: men, warm, high | .56-.68, .40-.44, .25 | **.40, .18, .12** (lower) | alone perhaps, with a band no: 30 to 42 dB under the vowel |
| Z the same | .41-.54, .15-.25, .11 | .32, .07, .07 | men perhaps |
| DH, H the same | .07 to .3, .1 to .2 | the same | ours has it |
| Breath in vowels over 5 kHz | .5, .3, .2 | two to three times as deep | was set after real singers and by ear: leave it |
| **Which way up the voice is** | 18 of 18 the right way | **0 of 18: upside down** | no (see below) |
| Push of CH | outward 86 %, the most alike of all (.6) | none | no: 45 dB under the vowel. That CH has no release is known |
| Phases of partials 1 to 3 against the upper ones | -.13 to -.27, -.05, 0 turns | women the same, men .48 | no, single low partials are heard one by one |
| The voice's zero line | does not move | 24 dB under the vowel, up and down with every syllable, under 25 Hz | no |
| First swing of a voice that begins; phases in the hum of M N B D G | no fixed side; hardly fixed | fixed | nothing there |

## 1. Releases
Clips are laid on top of each other where the sound over 1.5 kHz jumps, so the low phases had no say in it. How alike the phases are (1 the same every time; second number: what 95 of 100 scrambled sets stay below):

| | 100-160 Hz | 300-400 | 600-1000 | 1500-2500 | first swing outward | ours, 300-400 Hz, outward |
|---|---|---|---|---|---|---|
| first P | .54/.14 | .55/.15 | .16/.13 | .12/.11 | 93 % | .04, 52 % |
| T | .43/.19 | .40/.20 | .16/.19 | .06 | 95 | .05, 50 |
| K | .40/.13 | .33/.12 | .16/.11 | .08 | 94 | .11, 45 |
| B | .27/.10 | .19/.10 | .15/.09 | .05 | 87 | .08 |
| D | .44/.15 | .34/.15 | .24/.13 | .07 | 82 | .08 |
| G | .27/.14 | .25/.13 | .17/.14 | .07 | 87 | .09 |
| CH | .33/.15 | .59/.15 | .38/.13 | .18/.13 | 85 | .08, 56 |
| last P | .30/.12 | .41/.13 | .12 | .08 | 85 | .03, 52 |
| last T | .20/.12 | .41/.09 | .22/.10 | .09 | 82 | .03, 53 |
| last K | .32/.11 | .29/.09 | .22/.10 | .08 | 85 | .09, 53 |

- **It is the side that is fixed, not the wave.** The first swing goes outward in nearly every clip and nearly every person, then the clips part: only a tenth of what lies under .9 kHz is the same in all of them. Whoever builds it should deal its size (5 to 6 dB up and down from time to time, 3 from person to person) and its length (a fifth). The very same push every time would be wrong.
- Over 1 kHz nothing is fixed. A last B D G JH has next to nothing.
- A second set of words of the same kinds of voices gives the same (P .50 .51, T .37 .43, K .34 .35; outward 87, 94, 89 %). Clips shifted by chance within 5 ms: alike no more than scrambled ones.
- **A trap:** laying the clips so that they fit each other best makes scrambled ones alike as well, up to .9 at 400 Hz. Only the place of the high sound, or another region than the one that is looked at, may be used.

## 2. The voice
The phases of the partials less those of a tube with the same levels, less the best delay. What partials 3 and up (to 4 kHz) then share is a turn: 0 for a voice the right way up, half a turn for one upside down. Tubes with a flow that breaks off, as folds do it: 0 to .06, on high notes up to .2.

| turns | men | warm | high |
|---|---|---|---|
| people, all six | -.13 to -.02 | -.15 to -.03 | -.25 to -.09 |
| ours | -.37 to -.35 | .36 to .45 | .48 to .58 |
| ours, 7 keys lower | -.31 to -.28 | .31 to .37 | .49 to .56 |

- Of 384 other clips of made-up voices from the archive 345 are nearer to the right way up. Their P goes outward as well, so the two agree with each other and with physics.
- **Why ours is upside down:** `swing` in `src/pulse-voice.js` turns the low partials with a resonance that runs backwards, at a strength between 0 and 1. At 1 the upper partials come out a whole turn further on, which is nothing; at .5 half a turn, which is a minus. Checked on held notes: `swing` 0 gives 0, .5 a half, .7 -.3. Taking 2π times that strength off every partial would put it right.
- **It is not heard**, as far as numbers can say: when all partials turn alike, the loudness within every region of the ear stays what it was, turn by turn. Recordings come both ways round. It counts only for whoever adds a push: in these voices push and voice stand the same way up, in ours a push outward would stand against it.
- **Within a vowel** phases move with the levels, in both. After 48 ms, at .6 to 1, 1 to 1.6 and 1.6 to 2.5 kHz: people 22 to 26, 28 to 31 and 33 to 36 degrees and 3 to 5 dB, ours 12 to 15, 16 to 19 and 21 to 24 degrees and 1.6 to 3.7 dB. Seven degrees for a dB on both sides, so this is the mouth that moves more when people speak, and no riddle of the phases. From one turn to the next there is no difference over 1.6 kHz, and below it a small one (first form of the script).
- From vowel to vowel the turn is kept to .97 in our men and .84 in people, others alike.

## 3. Noise that goes with the folds
What is left of a turn when its neighbours are taken away; the first partial of its power, 0 to about 1.3. Made air of a known depth is found again at .7 of it at 120 Hz, .6 at 220 and .5 at 350, therefore ours were measured on lower notes too. Chance: .02 to .1.
- V is the one that differs, in all three kinds of voice: in people one and a half times as deep in men, twice and more in women, at .45 to .6 of a turn after the crest of the first partial in men and warm voices (ours .6 to .7), earlier in high ones (.3). Women's V is also 4 to 8 dB softer there than ours, from 1.5 to 8 kHz. `BEATS` in `src/mouths.js` has one depth for all sounds, and since `hissed` the voice that carries it is weaker.
- A first look had V at .31 against .20, with ours on higher notes; by kind of voice, over 5 kHz and on like notes the gap is wider. DH differed there (.46, .22). Here it does not, once the part that repeats itself is taken off.
- Gusts in vowels: everything over 8 kHz together, pulses and breath, goes up and down nearly as much in people (.9 to 1) as in ours (1.1 to 1.3; first form of the script).

## 4. Borders
- After P T K the voice of people is 2 dB further on than ours in turns 1 to 4; after B D G and M N it begins 1 dB over its middle, ours 1 to 3 dB under it.
- The last turns before P T K run alike.
- The zero line: every pulse of ours leaves a little to one side, whatever `swing` is. People have nothing under 40 Hz.

## Certain and not
- **Certain:** the side of the push, in both sets, against scrambled clips; ours upside down, and why.
- **Likely:** V. It rests on one set of words, about 90 turns a person.
- **Not known:** whether a codec keeps low phases as they were (the push is alike in all 18 and goes the way that air goes, which speaks for it, but a network that learned one habit would look the same); whether any of this is heard. The people speak and ours sing: a softer beginning of a vowel may be right in a song.
