# Consonants beside those of people

**What was heard of it** (blind page "Hiss and breath", the same evening): the singer who takes hardly any of the treble of the mix won both of its rows and is on (`SPARED`); a softer S on top of it lost ("chin becomes cin"); three amounts of breath could hardly be told apart; the consonants of `TONGUES` were not liked better and stay off.

Branch `say-clearly`, 29 December 2026, evening. Izzie: "maybe excessive simblance and a few consonant oddities". Every consonant of our singers (70 songs of the radio, each with another singer, 24 s each) and of our speech (177 texts) was measured by the same program as 768 clips of made-up people who read (`made-up-voices.md`; 256 bright women, 256 warm ones, 256 men). No recording of a singer was opened for this; what is said about real singers comes from the pooled numbers in `typical-singing.md`. [M] measured, [C] computed, [P] published, [G] guess. **Nobody has listened to any of the changes.**

## In short
1. **What hisses is the EQ of the song, not the singer** [M]. Alone, none of 70 singers has louder hisses than 95% of the people who speak. After the desk of their song it is 19 of 70. The treble of a genre (up to +3 dB at 11 kHz), of an artist (±5 at 6.5 kHz) and of a record (±3.4 at 9 kHz) add up to 6 to 7 dB, and S comes out as loud as the vowel beside it. With at most 1.5 dB of it for the singer it is 4 of 70.
2. **Breath has nothing to do with it** [M, C]. The dice for breath (`breathOf`, 1.1 to 4.3 in women) decide how much of the voice between 1 and 5 kHz is noise and how much is harmonics, over a range of 9 dB. The voice has the same loudness and the same treble with any of it: from .45 to 2 times the usual, no band moves by more than 1 dB.
3. **Everybody has the same S** [M]. Its middle lies at 8610 Hz in the warm women, 9270 in the bright ones, 6790 in the men, and no singer is further than 100 Hz from that. People of one sex differ by 1100 to 1200 Hz [P 1].
4. **M and N glide into the vowel instead of letting go** [M]. A recognizer that has to choose among rhyming words hears our "n" as M or L: 15% right, 86% before the new singers. The table of mouths is a mean over borders that an aligner finds within 10 ms, so its N opens slowly; in single clips .7 to 4 kHz rise by 13 to 25 dB within 20 ms, ours by 8 to 12.
5. **T, D and K are let go too softly** [M]: the first 10 ms of a T are 6 to 9 dB weaker than in people, over 3.5 kHz 7 to 10 dB, after an S 10 to 13. Same cause: a mean over moments that do not quite coincide.

## 1. The table
dB against the vowel beside it, middle half of the sound (stops: the first 40 ms after they open); people who speak: middle [quarters of the persons]; then ours minus theirs. "ear": how much of the loudness of a consonant lies elsewhere than in people, percent of the loudness of the vowel, for songs, and how far one person is from the middle of all. `beside.py`; errors (twice the standard error, persons drawn again) are 1 to 2 dB, 3 to 5 for JH, CH, TH in songs, which are rare.

| women | all of it | speech | songs | over 6 kHz | speech | songs | ear |
|---|---|---|---|---|---|---|---|
| S | -12 [-15, -9] | +2.7 | +1.6 | -12 [-15, -10] | +3.0 | +1.9 | 5 of 11 |
| Z | -12 [-14, -8] | +2.1 | +1.8 | -13 [-16, -10] | +2.8 | +2.5 | 8 of 14 |
| SH | -8 [-11, -5] | -1.1 | -1.9 | -14 [-17, -11] | -.2 | -1.3 | 5 of 19 |
| CH | -9 [-11, -7] | -3.7 | -1.5 | -15 [-17, -13] | -2.5 | -.5 | 18 of 17 (10 cases) |
| JH | -6 [-9, -4] | -1.4 | -5.5 | -18 [-21, -14] | +1.9 | -1.3 | 8 of 21 (11) |
| F | -24 [-28, -20] | +3.9 | +.8 | -27 [-31, -23] | +3.6 | +.8 | 7 of 11 |
| V | -16 [-20, -12] | +3.4 | +2.1 | -29 [-34, -25] | **+6.7** | **+5.2** | 12 of 15 |
| TH | -25 [-30, -20] | +3.5 | +.5 | -31 [-37, -25] | **+7.5** | +4.1 | 6 of 13 (13) |
| DH | -10 [-15, -5] | +2.3 | +1.9 | -30 [-33, -27] | **+4.4** | **+4.4** | 10 of 16 |
| HH | -10 [-13, -7] | 0 | -2.8 | -29 [-32, -26] | -1.0 | **-10** | **23 of 21** |
| T | -13 [-16, -9] | -2.7 | -4.4 | -21 [-29, -17] | +1.4 | -.2 | 5 of 18 |
| D | -6 [-10, -2] | -4.1 | -4.7 | -27 [-32, -22] | -.8 | -1.3 | 9 of 21 |
| K | -14 [-18, -11] | -1.1 | -1.8 | -27 [-32, -24] | +2.8 | -.7 | 7 of 18 |
| G | -6 [-9, -4] | +.4 | 0 | -27 [-30, -24] | +3.1 | +2.1 | 19 of 19 |
| P / B | -16 / -5 | -1.3 / -.5 | -4.9 / -2.0 | -33 / -33 | +1.2 / +2.4 | -1.3 / +.1 | 4 / 6 of 18 |
| M / N / NG | +1 / 0 / 0 | -.3 / -1.1 / -.7 | -.6 / -1.7 / -2.3 | -44 / -42 / -42 | -2 / -3 / -1 | -7 / -7 / -3 | 12 / 13 / 18 of 19 |
| L / R / W / Y | -1 / -1 / -3 / -1 | -1.6 / -.4 / +.8 / -1.2 | -2.2 / -1.3 / -.6 / -1.6 | -32 / -32 / -38 / -27 | -4 / -3 / -4 / 0 | -8 / -7 / -10 / -7 | 10 / 13 / 11 / 16 of 22 |

| men, where they differ from that | all of it | speech | songs | over 6 kHz | speech | songs | ear |
|---|---|---|---|---|---|---|---|
| S | -8 [-11, -6] | -2.2 | -1.9 | -11 [-13, -8] | -2.1 | -1.9 | 9 of 16 |
| TH | -20 [-24, -14] | +1.8 | +3.0 | -24 [-29, -19] | +2.6 | +3.9 | 14 of 15 (9) |
| T | -10 [-14, -7] | **-7.1** | **-6.2** | -21 [-26, -17] | -2.3 | -1.6 | 6 of 19 |
| HH | -6 [-10, -3] | -3.7 | **-6.6** | -28 [-31, -25] | -7.6 | **-12** | **22 of 23** |
| M / N | 0 / -1 | -.9 / -1.7 | -4.1 / -3.7 | -42 / -40 | -4 / -5 | -2 / -4 | 6 / 5 of 16 |

- **By kind, women are two groups.** Bright ones have S and Z 4 to 5 dB and F, TH, V 6 to 8 dB above their people, warm ones S as people and TH, V, DH 5 to 6 above. `hiss: 1.2` is 1.6 dB of it. **`much` in `says` does nothing for the new singers:** `hissing()` divides by it. Only `times` counts.
- **In songs, against real singers** (`typical-singing.md`, 6; 16 to 51 of them): loudest 5 ms, ours / theirs, dB: S -7 / -7 [-12, -1], SH -7 / -4, CH -7 / -6, T -9 / -9, K -10 / -8. So the level of our hisses is right for pop. S lasts 102 ms / 152 [128, 170], SH 138 / 140. K is silent for 80 ms before it opens / 55 [36, 77], T 64 / 55.
- **Published:** consonants fall behind the vowel when people sing: plosives 23 dB under it instead of 16 (trained singers) [P 2]. In the mean spectrum the third of an octave at 8 kHz lies 19.8 dB under all of it in ordinary speech and 27.8 in singing [P 3]; ours: 23 to 26 in speech, 28 to 30 in songs, the made-up people 23.5 to 25. So neither our speech nor our singers have more treble than people. S: middle at 8079 Hz +-1120 in women, 6649 +-1234 in men, 185 to 204 ms in single words; SH 3582 +-406 and 3327 +-405 [P 1]. Closure and release in talk: P 70 and 48 ms, T 49 and 51, K 55 and 58 [P 4].

## 2. What is sibilant
Loudness over 5 kHz, sone, of the loudest 20 ms of S Z SH CH JH, middle of a song (`mixed.py`):

| 70 songs | the voice alone | after the desk | added to the band | over 95% of people (3.4 sone), after the desk |
|---|---|---|---|---|
| radio, middle / 90% | 2.6 / 2.9 | 2.5 / 4.0 | 1.9 / 3.2 | **19 songs** |
| with `SPARED` and `TONGUES` | 2.5 / 3.1 | 2.4 / 3.2 | 1.8 / 2.5 | **4 songs** |
| vowels, radio | .46 / .65 | .49 / .96 | .15 / .48 | 6 songs |

- The rise of the hisses follows the EQ (`fx.tone`, 5 to 10 kHz against 1 to 3: `trebleOf()`), roughly (r = .65; rooms and cuts in the bass add to it): +6 to +7 dB of EQ make +3 to +10 dB of S. Three dark songs lose 13 dB and more.
- Where the treble of a singer comes from, per syllable: long vowels 63%, S 14%, F T R L V DH 1 to 3% each. In speech S has 16 and vowels 37%.
- `hiss` .8 / 1.2 / 2: an S of 188 / 237 / 304 (thousandths of sone x s), so 20% less and 28% more.
- Glue and level of the voice (`vox`) move hisses and vowels together and change nothing here.

## 3. Consonants that do not arrive
**The rhyme test** ("the neep again", `rhymes.mjs`, `letters.py`), percent heard as itself, the singers of before (`clear-speech.md`: other people, and speaking pace as well) / the radio now (three people of every kind, long and short notes); N and M were sung again by the singers of before in this very test, N 90, M 65:
- worse: N 86 / 15 (heard as M), JH 67 / 13 (CH), G 75 / 35 (D), D 96 / 67; at the end of a word B 76 / 22 (L), P 93 / 44, D 81 / 33 (T), G 44 / 19, SH 62 / 42; S + K 93 / 3 and S + P 61 / 0 (both heard as "st"), T + R 82 / 50.
- better or the same: K 65 / 80, F 75 / 89, M 57 / 80, R 83 / 96, W 73 / 100, Y 59 / 81, S, T, P, L, V, TH, DH; clusters together 50 / 61.
- Z is called S as before (the recognizer does that to a published synthesizer, too).

**In 41 English songs** 44.0% of the words are wrong; of the words that begin with N 75%, L 64%, R 60%, K 67%, with an S at the end 64%. **In speech** 10.6% (177 texts); P at the beginning 25%, S at the end 24%, K at the end 21%, NG 19%. Made-up people who read such texts: 1 to 2%.

**Times:** after S + stop the voice is back at once in ours, in people 20 (T), 13 (P) and 30 ms (K) later; after B D G at once, in people 8 to 22 ms. T between two words before a vowel ("got it"): people touch the tongue for 25 ms and the voice goes on, ours is silent for 60 ms, in songs for 110. S rises in 40 ms, in people in 20. Our closures are silent to the last bit; nobody will hear that in a song.

## 4. Switches (all off; without them every sample is as before)

| | what it does | before / after |
|---|---|---|
| `globalThis.SPARED` (`radio/v2/styles.js`) | the singer takes at most 1.5 dB of the treble in `fx.tone` (`fx.spare.voice`), more or less; the band keeps it | songs over 95% of people 19 → 4 (with the next) |
| `globalThis.TONGUES` | all of the following with the numbers of `tongues(kind)` | 44.0 → 41.5% of words wrong in 41 songs (with `tongue: 1`) |
| `mouths.jumps` | M N NG L keep the mouth of their middle and let go at once | rhyme test: N 15 → 38, L 80 → 91, M at the end 30 → 73; with `hum: 3`, songs 44.0 → 41.8, N at the beginning 75 → 55, M 31 → 14 |
| `mouths.hum` | dB less over 1 kHz in M N before a vowel | N 38 → 44 (5 dB), 51 (10 dB), but M and N are darker than people's already: no more than 3 |
| `mouths.click` | T D K P louder for 16 ms, low and high apart | T against people -8 → -4 dB, after S -10 → -4; in speech .8 points fewer words wrong with twice as much, which was too much for the ear (T 24% too loud) |
| `mouths.trim` | single hisses, dB | V TH DH over 6 kHz +5 / +4 / +4 → 0 / -1 / +1; S of women +1.9 → -.1 |
| `mouths.tongue` | everybody an S of their own: 1 = +-10%, +-1 dB; `TONGUES` has 1.5 | from the lowest to the highest of 8: warm women 300 → 1340 Hz, men 140 → 1390, bright ones 120 → 290 (the measure ends at 11.5 kHz) |
| `mouths.holds` | ms until the voice is back after a stop | S + K 6 → 30% heard; for B D G it was worse (D 80 → 62), so only for S + K |
| `says.links` | T D between words before a vowel as a touch of the tongue | recognizer: no difference (39.7 / 40.4). By itself, not in `TONGUES` |

- The recognizer is uncertain by about 1.3 points on 1399 words; the same settings with other hisses gave 39.7 to 42.2. That N, L and M arrive is certain, how much the rest helps is not.
- Tried and left out: shorter closures (`closure: .8`: 41.2), jumps in speech (.7 points more words wrong, so speech needs only `click` and `trim`).

## 5. Open
- **S + P** is still heard as "st" always, S + K two times of three. B, G and JH are as bad as before.
- **H is much too soft**: 25% less loud than people's, 10 to 12 dB over 6 kHz in songs. It was made so on purpose, because the louder one was "a walkie talkie"; the words with H arrive. Not touched.
- S is 50 ms shorter in our songs than in real singers.
- Not known: how loud, long and high V, TH, DH, HH, Z, F, L, R and the nasals are in real singers in songs; pooled numbers exist only for K T CH SH S. How B D G begin in songs.
- Whether 95% of people who speak is where an ear says "sibilant" is a guess. A published limit in dB was not found, only that listeners notice 4 to 6 dB at 8 kHz, some 1 dB [P 3].

## 6. What people misheard, and a cure (the night of 29 December)
Twenty single sung words, each of which could be one of two ("Which word?", `listening/pairs`): Izzie heard 12 right, the recogniser 6. **N was heard as M in 5 of 6, J as CH in 2 of 2, G as D in 1 of 2; S + K, S + P, B, D and D at the end were all right**, so the recogniser is too strict there. `TONGUES` did not help N.
- **Why:** where M or N opens, the second resonance of ours was already where the vowel wants it ("knee" 1950 Hz, "me" 1865), and in "night" it lay still at 1640. In people the way from the place of the tongue to the vowel is heard in the first 40 to 60 ms after the opening. In our speech a part of it was there; the slow mouth of the singers (`slow`) rubbed it out.
- **`mouths.loci`**: a vowel after M N NG B D G begins where the tongue was, by published locus equations (Sussman, McCaffrey and Matthews 1991). With `jumps` and `hum: 3` for the nasals and J a quarter shorter and 3 dB softer it is `exact` in `radio/v2/styles.js`, on since 30 December (`globalThis.PLACED = false`: without).
- **21 pairs, three singers** (`pairs.mjs`, `pairs.py`), percent right, first / second sound: N, M 33 / 88 -> 83 / 96; G, D 42 / 83 -> 75 / 100; G, B 33 / 100 -> 100 / 100; B, D 33 / 100 -> 56 / 100; J, CH 87 / 27 -> 100 / 47.
- **41 songs:** 44.1 -> 40.0% of the words wrong, with N at the beginning 74 -> 46, DH 36 -> 26, M at the end 51 -> 35, L 55 -> 48; F at the beginning 56 -> 63 is the worst loss, within the error.
- **People, a second time** (`listening/pairs2`, all of them with it, CH a fifth longer and 2 dB louder as well): J 3 of 3, G 3 of 3, K and T 3 of 3, N 2 of 5 (nut and nose arrived; net, need and nail were still heard with M), CH 0 of 2: the longer CH was heard as SH and is out again. Two whole songs with and without it sounded the same.
- **What an N and an M hum with** (`edges.py`, `HOW=raw`): in people M is 9 to 12 dB louder than N at 1.4 kHz and N 3 to 4 dB louder than M at 2.2 kHz, a difference of which ours had about half, and ours are 5 to 12 dB darker over 1 kHz. `NASALS` in `radio/v2/styles.js` (`globalThis.HUMMED`) gives them those colours. 11 pairs before front vowels, percent right N / M: 52 / 97 without anything, 91 / 88 with `exact`, 88 / 91 with the colours, the two sounds a little farther apart (9.1 and 10.0). In songs there is no difference beyond the error (40.0 and 41.3% wrong). Whether a person hears it is the question of `listening/pairs3`. M and N of 90 instead of 60 ms: better alone, worse in songs (42.9%).
- **CH in one stroke** (`tune.tip` with `d: 0`): in people the hiss climbs out of silence to its top within 26 ms and falls from there; ours is a T, a dip of 10 dB and then an SH. The recogniser hears no difference, people do: chop, chair and chew arrived in `listening/pairs3`, of two with the old one only cheap. In `exact` since then.

## 7. How an N opens
In the third round (`listening/pairs3`) need, neat, net, nail and knit were all heard with M, with and without the colours above; the recogniser had them all right, so it is no judge of this. About 200 Ns and 200 Ms of made-up readers before IY IH EY EH, dB against the same region 60 ms after the opening (`experiments/consonants/opening.py`):
- **5 ms before the tongue lets go** N has 5 to 10 dB more than M above 2 kHz (4.3 to 6.5 kHz: -10 against -17). In ours the two were alike.
- **10 ms after it** the vowel of people is all there (-1 to 0 dB at 3 to 6.5 kHz). Ours lacked 4 to 8 dB for 30 ms, for two reasons: the third resonance was pulled too far and too long by `loci`, and a note began 5 dB down and swelled over 80 ms, which leaves the hum before it too strong.
- **`opens()`** in `radio/v2/styles.js` (`globalThis.HUMMED`, off): treble for N alone (`hum`), more in its last 12 ms (`lets`), a quicker way to the vowel (`swift`), no swell behind a consonant (`brisk` in the tune). Measured, it is then within about 3 dB of people. `listening/pairs4` asks whether it arrives.

## 8. The sound that was sung and the one that was heard, by the same made-up person
Branch `consonants-built`, 30 December 2026. 18 made-up adults (six of every kind; two of each were asked to half sing, slowly) said 40 lines out of a table of what was misheard (not in the public repository) twice: as sung and with the word that was heard ("all the floors", "all the vores"; `twins.py`). 1373 of 1436 lines say their text by the recogniser and were used; "a choke" (8 of 18) and "I mead it" (10) are the worst. For every pair `traits.py` asks which of 16 measures tells the two apart in the same person, and on which side of the border between them ours lies. All [M]. **Heard blind the same day** (six sung passages, one listener): three for the changes, two against, one undecided. "frost", "stations" and "carriage" arrived with their last consonants; but last stops sounded wrong: a strange T in "frost", a K after "band", "late" as "slick", a K in "joke" that comes too late. So it stays off until those are right; why they were wrong: [consonants-mouth.md](consonants-mouth.md).

**What tells the two apart, and ours**
| sung → heard | what differs in people (in how many of them), sung / heard | ours, in the line that was misheard | with `SPELT` |
|---|---|---|---|
| floors → vores | ms without voice: 135 / 0 (18 of 18; fan, few, ferry 46 of 49) | 28: the F lasts 37 ms, "the" before it 80 | 60, still under the border of 71 |
| board → war | ms of silence: 76 / 6 (18 of 18); most dB gained in 10 ms 42 / 8 (18 of 18) | 8: B hums at -26 dB right after CH and lasts 37 ms | 38, and silent |
| chips → jokes | ms of hiss: 110 / 55 (14 of 17; jeep, cheap 12 of 13) | 30: CH lasts 64 ms | 53, still under the border of 69 |
| pipes → pucks, shops → shafts | the first 15 ms after P opens: over 4 kHz stronger by 6 / weaker by 13 dB (18 of 18): P opens straight into the S | -11: 40 to 50 ms of low noise between P and S | +9 |
| said → set, stood → stook | ms of noise where D opens: 18 / 43, 14 / 41 (13 of 17, 15 of 16) | 50, 45: D is let go for at least 50 ms whatever follows | 18, 18 |
| we're → they're | hiss beside W: -46 / -31 dB (17 of 18). After D or T people do not let go before W ("and we're": 17 of 18) | -21, -25: the D of "and" opens on the W | -51, -54 |
| seat → see | T over 2.6 kHz at the end of a line: -12 and -15 dB (seat, light), one in ten under -22 | -32, and none of the 27 last Ts of 85 songs over -22 (middle -30 to -37) | -17 to -19 |
| nose → nove | hiss of Z: -14 / -27 dB (17 of 17) | -27 | -15 |
| stow → stove, dough → dove | air after the voice: -44 / -31 and -45 / -25 dB (15 of 16, 14 of 14), 25 / 150 ms of it | -42 dB (-39 when "dough" was heard) and 78 ms: just this side of the border | -48 dB, 12 ms |
| good → your | the second resonance after G against the vowel: -1 / 0 half steps, it moves by 2 / 4 | +5, 6: our UH lies 3 to 6 half steps too far back beside G, D and ST | the same: not touched |

**Four causes**
1. **In a quick line the consonant paid for everything.** `leave` keeps 80 ms for every vowel, "the" and "a" as well, which people say in 40, and cuts the consonants before it down to a quarter. The listener's own answers say so: in the six lines, 12 of the 22 words with a consonant under .8 of `needs` were misheard, 28 of the 118 others (p = .005, but the lines were known when this was asked), and all five that had least: stops, went, five, floors, slow (`squeezed.py heard`).
2. **A stop before a consonant was let go as if at the end of a sentence**, with 50 to 70 ms of air: a D like T, a P like K or F.
3. **The last consonant of a phrase faded with the note**, by 9 to 15 dB. `keep` was meant to prevent it, `sink` came later and undid it.
4. **Breath after a last word.** In "gown" it begins on the N and covers its upper half; after OW it is the V of "stove". It is the only place where a breath is to blame: of 26 misheard consonants in songs one has a breath, in or out, within 150 ms (the first "we're" of "The left skate", 110 ms before it, at -35 dB) (`besides.py`).

**`spelt`** in `radio/v2/styles.js` (`globalThis.SPELT = true`, or a list of its four names), OFF: `needs`, seconds that a consonant keeps, about the shortest quarter of the fluent made-up people; first a small word gives up to half of its vowel, then all are squeezed alike (`keepRoom()` in `src/plan.js`; the form, a least time that nothing takes away, is that of Klatt 1979). `meets`: P T K open straight into an S, other stops click for 8 ms before a consonant and are not let go before one made at the same place, before W and where they are shut for less than 45 ms; B D G J are silent after a sound without voice. `finish`: last consonants do not fade, hisses 3 dB under the voice, stops 4 over it. `spent`: the last breath half as long and 2.5 dB softer. No note, word or beginning of a vowel moves; a tenth of the consonants change by more than 10 ms, one vowel in 20 gets shorter.

**85 songs, percent on the side of the sound that is sung, without → with** (`sides.py`; how many)
| | men | warm women | bright women |
|---|---|---|---|
| F | 92 → 92 (24) | 94 → 100 (63) | 98 → 98 (50) |
| CH | 17 → 17 (6) | 62 → 88 (8) | 0 → 14 (7) |
| B after a sound without voice | 0 → 60 (5) | 0 → 94 (17) | 0 → 89 (9) |
| W after D or T | 0 → 71 (7) | 0 → 100 (3) | 0 → 92 (12) |
| D before a consonant | 39 → 89 (18) | 53 → 84 (19) | 9 → 64 (11) |
| last T / S / Z | 0 → 83 / 100 → 100 / 100 → 100 (6, 2, 2) | 0 → 93 / 25 → 100 / 9 → 91 (14, 20, 22) | 0 → 86 / 12 → 100 / 22 → 83 (7, 8, 23) |

**Whole songs, the recogniser, words wrong:** alone 47.2 → 44.7% (85 songs, 2642 words; men 30.7 → 27.4, warm 51.2 → 47.7, bright 53.4 → 52.9), with the band 65.7 → 63.0% (41 songs, 1374 words; men 53.4 → 47.2, bright 75.6 → 74.1, warm 69.6 both). One by one in 41 songs: `needs` 41.8 → 40.5, `finish` 41.3, `spent` 41.7, `meets` 42.9, all four 39.2, the error is 1.3; it likes to hear a D let go. No number was chosen by it.

**What does not hold, or is not solved**
- **N and M:** none of the 16 measures tells them apart in more than 85% (night), 79 (net), 75 (need) and 68 (nail) of the lines of people, and ours lie now on one side and now on the other: this was the wrong microscope for them.
- **"said good" as one long closure** is not a rule: 11 of 17 people let the D go before G, softly (middle -28 dB, ours -23). Only the length of its noise is.
- A step in the glide of our OW (the first resonance falls within 25 ms, then stands still for 75) looked like the V of "stow". People have the same step without a V and with one (9 dB both): not the cause.
- **Louder last hisses** are the risk ("maybe excessive sibilance" was said of these singers once). The loudest hiss of a song lies 6.0 instead of 6.3 dB under the voice (middle of 85 songs), nowhere closer than 2.4, as before; one song has one 6 dB louder than its loudest was ("Clicks" as a last word).
- F in men and CH in bright women still have too little time or hiss in the quickest places.
- **UH beside tongue sounds** (good, stood) lies too far back in ours: 1190 Hz in a man, 1490 and 1530 in warm women, people in the middle 1400 and 1870 to 2130. A vowel, not a consonant; a lead for "good" → "your".
- The borders come from talk, which is slower than a quick line: an F of 60 ms may do in a song. Only ears can tell.
- To refute it: the same line without and with `SPELT`, blind, lines nobody has read (`squeezed.py where` lists them): if "chart", "frost", "between", "weeks from" and last T and Z do not arrive more often, the causes are others.

## How
`experiments/consonants/`: `times.py` (when people say what; the aligner is within 10 ms on our speech, where the truth is known, K 19 ms short), `sing.mjs` and `speak.mjs` (ours, with the truth), `parts.py` (one program for all; loudness after Zwicker, simplified: 20 ms, half barks, power .23), `beside.py` (tables; `budget=1`: where treble comes from), `edges.py` (moments around a border), `mixed.py`, `whole.py`, `heard.py`, `rhymes.mjs`; for section 8 `twins.py` and `twincheck.py` (two words, one person), `moment.py` (one moment of one clip, every 5 ms), `traits.py`, `tails.py`, `meets.py`, `besides.py`, `misheard.mjs` (the misheard lines and words by the singers they were heard from), `sides.py`, `squeezed.py`. The made-up people end at 12 kHz.

Sources: [1] Houle, Lerario and Levi 2023, *Spectral analysis of strident fricatives in cisgender and transfeminine speakers*, JASA, PMC10651311, tables V and VI. [2] Vurma and others, abstract 433 of ICPhS 2023 (only the abstract, from a search result). [3] Monson, Lotto and Story 2012, *Analysis of high-frequency energy in long-term average spectra of singing, speech, and voiceless fricatives*, JASA, PMC3460988, 15 trained singers, tables I and II. [4] Yao 2007, *Closure duration and VOT of word-initial voiceless plosives in English in spontaneous connected speech*, UC Berkeley Phonology Lab, table VI. Klatt 1979, *Synthesis by rule of segmental durations in English sentences*: only its formula, from papers that quote it; his table could not be opened and none of its numbers are used. Jongman, Wayland and Wong 2000 could not be opened, its numbers are not used.
