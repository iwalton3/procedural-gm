# How heavy may a small throat sing?

The idea came after the page "Second time around": does research on what voice training teaches help here? It does. **[T]** what teachers say from experience, **[P]** published, **[M]** measured on our own voices, **[G]** a guess. Text only, no recording was opened. **Heard:** the thinning folds won both groups ("B is better and sounds lighter"), the same weight in a larger throat "sounds strained", as it was "is strained but less than A", light everywhere was close to the winner. The women of `small()` in `radio/v2/styles.js` have them now.

## In short
1. **Size and weight are two things, and they have to fit [T].** Size is how large the throat sounds, weight how much of the folds swings. "If size and weight are not commensurate... the resulting sound will sound atypical" [1]. The two pairs that fit are "heavy and large, or small and light" [1]. Teachers call the balance *fullness*; too little weight for the size is "underfull", too much "overfull" [2].
2. **Our two voices miss it on opposite sides [G].** The old one (larger, light, breathy) was heard as wheezy and as a man in falsetto, the new one (small, heavier) as much better but strained. The sources do not name these two sounds for these two directions; that is our reading.
3. **Strain [T]:** "High pitch + heavy vocal weight = tension and effort" [3]. Folds get thinner as pitch rises.
4. **Pitch and weight move together [P].** 1000 computed voices, 11 listeners: voices heard as female have a high pitch *and* a strong first partial. Where the two did not fit, listeners were unsure. Thickness of the folds had the largest effect of six [4].
5. **Ours went the wrong way [M].** `keep` in `src/pulse-voice.js` makes a voice *heavier* the higher it sings. The styles of the old voice use it. The new one has none, so she is equally heavy everywhere. `keep` may be negative, then the folds thin out.
6. **Breath is not the way to be light [T].** It "can hide" weight, and one is told to reduce it [3]. A clinic says the opposite, some breath helps [5].

## First partial over the second, dB
One chorus of `_women 222`, the lower and the upper third of its vowels. Women's reference in `person.mjs`: 4 over all heights.

| | low | high | rises by |
|---|---|---|---|
| before Five women | 1.6 | -3.6 | **-5.2** |
| now | -4.2 | -.9 | 3.3 |
| now, larger throat (`size` 1.16) | -4.9 | 2.5 | 7.4 |
| thinner with pitch (`keep` -3.5) | -2.1 | 3.1 | 5.2 |
| light everywhere (`light` 3) | -1.1 | 1.4 | 2.5 |

- One song. The mouth is in these numbers too: a resonance near a partial lifts it. So compare the rows, not a row with people.
- In a study of 324 sung samples by 15 singers the tilt of the spectrum told strained from unstrained best of all single numbers (86% right with the best set of features) [6]. Read as an abstract only.

## Three singers whom Izzie described without knowing the numbers [M]
| heard as | throat | folds (`light`) | nearly one partial |
|---|---|---|---|
| "a male voice singing too high" | 1.14 | 4.8 | 11% |
| "harmonics are a little strange, might be a throat size issue?" | 1.19 | 6.3 | 55% |
| "the strain is generally solved" | 1.31 | .5 | 30% |

The first two are large and light, the pair that does not fit. A rule for all singers would tie `light` to `size`; `listening/rows/` asks whether voices made like that are good in several directions at once, and how each single fault sounds.

## Sixteen women [M]
Every voice that was described since Five women, by the size of the throat (times a man's). Middle: the middle note of what was heard.

| throat | folds | middle | heard as |
|---|---|---|---|
| 1.12 | -.4 | C4 | "a male voice" |
| 1.14 | 4.8 | D4 | "a male voice singing too high" |
| 1.14 | -.3 | D#4 | "good for a male singer", "wheeziness" |
| 1.17 | .2 | D#4 | "helium/wheezy" |
| 1.19 | 6.3 | C5 | softness liked, "harmonics are a little strange" |
| 1.20 | .6 | D#4 | "more male" |
| 1.21 | 3.6 | D#4 | "too low and strange" |
| 1.22 | .7 | F#4 | "helium/wheezy" |
| 1.27 | 2.2 | G4 | picked, "nice but just a hint of helium" |
| 1.29 | .6 | G#4 | "some fry" |
| 1.30 | .5 | G4 | picked, "very promising" |
| 1.30 | 1.2 | F4 | "more natural than some vocaloids" |
| 1.31 | .5 | A4 | "strain is generally solved" |
| 1.32 | .4 | F#4 | "genuinely pleased", "robotic at times" |
| 1.33 | 1.4 | A#4 | "better than A but a little strained" |
| 1.34 | 2.6 | F#4 | "promising" |

- The line lies between 1.22 and 1.27, without an exception. Height goes with it but does not explain it: 1.22 and 1.32 at the same F sharp were heard as helium and as pleasing.
- Found after the fact in 16 voices, by one listener. **The next two were the test, and it failed:** two warm singers got throats of 1.28 and 1.27, and the versions with 1.14 and 1.19 were preferred, because the new ones were strained. Their folds had become heavier at the same time (2.0 and 2.8 against 4.8 and 6.3). So small is not enough, it has to be small *and light*, as the teachers say; that pair has not been heard yet for the warm voice (`listening/awake/`).
- **The faults, made on purpose, in Izzie's words:** large and light "falsetto?"; breath from low down "the person is very ill"; too heavy "very strained"; a throat of 1.62 "Alvin and the Chipmunks"; a pitch that never moves "off during train, but sounds good in the 'some to' part"; irregular folds "fry/strain"; vowels that do not belong together "something in their throat"; wide resonances with a strong fundamental "their throat is twisted".

## A vowel that was suspected [M]
"Way of the basement" was "a little robotic/twisted", in a small throat like "something in their throat". The line is "whale in the basement store". Two explanations failed:
- The vowel EY closed too far: resonance 1 goes from 493 to 398 Hz in men and from 545 to 445 in women within 80% of it [7], ours went to 310. That is true, and mended by `ends` in `src/plan.js`, but the version with it "still has the issue", in a blind comparison with one that had not.
- Livelier long notes: pitch and vibrato are the same in that word with and without them.

Then Izzie heard which word it was: "that may have actually been a correct yle and I thought something was wrong". So perhaps there was no fault. `ends` and `evens` (half of the level between syllables) are off in the radio: nobody has heard a reason for them.

## What lightness costs [M]
The setting turns down everything above the note, 3 to 5 dB between 2 and 8 kHz, and the voice was heard as "a little muffled". People lose treble too when they sing lightly, and a microphone and a studio give it back. So does `CLEAR` in `radio/v2/styles.js`. Twice what is lost won, and louder without it did not (`listening/clear/`).

## Other causes of strain that teachers name [T]
A larynx pulled up on high notes, false folds that close along (rough and hoarse), pressing (buzzy, against the rumble of weight), loudness, corners of the mouth [3]. Next to try if weight is not it: less effort on high notes (`inflect.effort`, `push`), and the top of her range (`TOP` in `radio/v2/styles.js`).

## Sources
1. A crash course on vocal transitioning, selenearchive.github.io/guide
2. Search summary only, the page itself refused: buymeacoffee.com/alyssavt, "how i correct vocal weight achieve fullness"
3. TransVoice Wiki, totalchaos05.github.io/TransVoice-Wiki: getting started, vocal weight, breathiness, false folds
4. Zhang, Zhang and Kreiman, "Effects of laryngeal manipulations on voice gender perception", Interspeech 2022. One vowel, a man's throat, computed voices
5. Search summary only: transcare.ucsf.edu/node/581
6. Liu and others, "Automatic classification of strain in the singing voice using machine learning", Journal of Voice 2025, abstract
7. Hillenbrand and others 1995, the published table (numbers, no sound), read by `experiments/singing/glide.py`
