# Why the singers sound like a soprano, and ways to sing that do not

Study of 2026-12-26, branch `try-voice`. Everything built here is switched off (`globalThis.STYLES = true` turns it on, `SINGERS` as before). The voices `clear` and `natural` are the same sample by sample.
Nobody has listened yet. What is measured says how close something is to real singers, not whether it is good. **Guess** marks what no source says.

## In short
1. **The church is made on the high notes.** The engine puts the lowest resonance of the mouth on the sung note (`fn * 1.03`). Trained sopranos do exactly that. The note is then nearly a pure tone: in finished songs `natural` spends 26 to 30% of its sung time with the 2nd harmonic more than 20 dB under the 1st, above 415 Hz half of the time. Women singing pop: 7 to 8%. The same women singing opera: 17%.
2. **The songs lie too high.** The middle of our tunes is G4 (260 songs), 28% of them lie above A4. The same 22 women chose about F4 for pop and C5 for opera. The higher our song, the more operatic it measures (correlation .90, partly because pitch is one of the traits).
3. **It is not the vibrato.** We have less of it than pop singers, and no deeper: 53 to 60 cents from top to bottom, pop 51 to 67, opera 134.
4. Held syllables did start again on every note: 884 of 8106 notes in 56 songs. Now one movement of the mouth, if the note says `held`.
5. **All singers are one or two people**, that is measured too: from one tune to another a computer finds a real woman again in 50% of the cases, ours in 14% (chance: 5%). With persons of their own: 86%.
6. The hall is as loud as the voice in shoegaze (+1 to +4 dB) and close in post rock (-5 to 0 dB).

## What was measured, and against whom
56 finished songs, four singers in each of 14 genres, alone and dry; 56 others were kept back until the styles were done, and all numbers under "with a style" come from those. `tools/style.py` uses the same yardstick on everybody. Recordings, measured only, ignored by git:

| Corpus | What | Licence |
|---|---|---|
| CoVox (Bruder & Larrouy-Maestri 2025) | 22 women, the same two tunes as opera, pop and lullaby | CC BY-NC-SA (readme), BY-NC-ND (its page) |
| Dagstuhl ChoirSet | soprano and alto of a choir, own microphones | CC BY-NC-SA |
| vocadito, URSing, LM-SSD | amateurs singing pop songs | CC BY |
| VocalSet, JSUT-song | trained singers in many techniques; Japanese children's songs | as before |

CoVox is the best of them: same woman, same tune, same microphone. From pop to opera (44 pairs) what changes most reliably is: 175 Hz higher (all of them), vibrato most of the time (95%), S and T 8 dB softer (all), a stronger fundamental (91%), bigger loudness steps between notes (84%).

| | opera | choir | pop, trained | pop, amateurs | today `natural` / `clear` | with a style |
|---|---|---|---|---|---|---|
| middle of the voice, Hz | 521 | 378 | 344 | 230-287 | 374 / 382 | 322 / 342 |
| 1st harmonic over the 2nd, dB | 7.7 | 5.7 | 1.7 | 2.4-3.9 | 7.3 / 1.7 | 0.8 / 2.7 |
| time as a flute (2nd 20 dB down) | 17% | 7% | 8% | 4-5% | 26% / 20% | 4% / 3% |
| 5-10 kHz against the rest, dB | -33 | -33 | -31 | -28 to -32 | -40 / -35 | -35 / -31 |
| singer's formant, dB over its neighbours | 10 | 1.4 | 7 | 1-2 | 5.4 / 1.1 | 6.2 / 3.6 |
| voice over breath at 1.5-5 kHz, dB | 17 | 16 | 16 | 8 | 16 / 14 | 12.5 / 12.6 |
| vibrato, share of the time of long notes | .91 | .50 | .42 | .62-.69 | .30 / .29 | .29 / .21 |
| notes reached from 50 cents below | 12% | 10% | 12% | 17-38% | 4% / 5% | 23% / 19% |
| notes off their place, cents | 19 | 18 | 17 | 21-25 | 12 / 12 | 17 / 18 |
| slides that go 60 cents too far | 39% | 24% | 16% | 24-29% | 42% / 57% | 17% / 19% |
| last 6 dB of a phrase, ms | 100 | 54 | 122 | 97-190 | 31 / 35 | 97 / 95 |

- **Vowels** are not darkened: ours are as far forward as those of trained singers in belting, only O is a little darker.
- **Which part does what** (each alone, on the held-back songs, on a line where 0 is pop and 1 is opera; today -.04): lower tunes -.33, the mouth -.11, pitch habits -.08, colour and breath -.06, all together -.49 with an early version, -.34 to -.37 with the final one, whose singers tremble more. The line was learnt from CoVox and places a woman it has not heard correctly in 98 to 100%. The mouth matters more than its number: it alone takes the flute from 41% of the time to 10% above 415 Hz.

## The claims of the two reviewers
- **The mouth is tuned to the note: confirmed.** Factor 1.5: `natural` 30% -> 10%, `clear` 15% -> 3%. Factor 2 goes too far (the fundamental 9 dB *under* the 2nd harmonic at 470 Hz, real belting about even). It gets brighter: +3 dB at 1-5 kHz, +3 dB above. `air`, `light` and `husky` bring treble and breath back within 2 dB; 4 dB more at 1-5 kHz remain, that is the thing itself. My version stops at 1.5 times the vowel's own resonance, so I and U keep some flute at D5.
- **Bouncy glides: confirmed, but not by as much as proposed.** 44 to 50% of our joined changes are 60 cents past the note after 50 ms. The model fitted to a real singer (34.8 and .54, Saitou 2004, opened) gives 22% on my yardstick, which is where pop singers are (16 to 29%). `w: 39, z: .68` gives 0 to 1%: stiffer than anybody measured. Opera singers overshoot more than pop singers, so ours leaned towards opera.
- **The scoop is over before the vowel begins: confirmed.** 2% of phrases start more than 50 cents low, 15 ms into the vowel.
- **Vibrato only over 800 ms: confirmed** (16% of the notes), and it is the opposite of an opera trait. **Breaths: confirmed**: 58% of all breaths fall inside a line of text, 19% inside a word. Not church, just wrong.
- **Throats within 2.8%: confirmed.** Listeners need 4 to 7% for syllables, 7 to 17% for vowels (Ives 2005). **Phrases end the same way: confirmed**: -6 to -20 dB in 35 to 40 ms, real pop singers 170 to 220, and from phrase to phrase very different.

## How singers of these genres do it
Abstracts were opened unless it says otherwise.
- Opera against musical theatre: theatre singers have a weaker fundamental, higher formants and no cluster of formants 3 to 5 (Björkner 2008). Belting tunes the first resonance to the 2nd harmonic up to C5, the classical-like "legit" does not (Bourne & Garnier 2012). Sopranos put it on the note itself (Joliveau 2004; Garnier 2010).
- Six opera and five pop women: listeners hear dark with strong vibrato against light, bright, without; pop reaches above 5 kHz, with a higher larynx and firmer folds, "closer to the speaking voice" (Frič 2021). Pop singers have no singer's formant but a peak near 3.5 kHz (Borch & Sundberg 2002). Choir singing: more fundamental, less singer's formant than solo (Rossing 1986). One singer's pop and jazz lie between neutral and flowing folds, classical is flowing (Thalén & Sundberg 2001).
- Jazz against opera: vibrato 53 cents against 145, 1.2 s against 2.6 s, less regular, equally fast (Manfredi 2015, women, table read).
- J-pop, 168 songs: sliding up into notes is the most frequent technique, then vibrato, bends and falls; some singers hardly use vibrato (Yamamoto 2022, read).
- Timing, 88,357 songs: singers are about 1% of a beat *early* on beats 1 and 3 (TISMIR 278, page read by a tool). So no lying back, except in crooning (**guess**).
- Reverb: a mix whose room is 9 dB under it is "too reverberant" (Benito & Reiss 2017, slides, citing others).
- House, trance, phonk, sovietwave, shoegaze, lofi, ambient, post rock, liquid: **I found no measurements.** Their styles are guesses from neighbours: lullaby for soft ones, belting for loud ones, straight tone for cool ones.

## The styles
`src/styles.js` holds six ways to sing, `radio/v2/styles.js` says which genre uses which, in what range and how much room.

| Style | Genres | Mouth | Breath | Pitch | Range (middle) | Based on |
|---|---|---|---|---|---|---|
| belt | dance pop, house | 1.5, open | little | some scoops and falls, creak | G#3-D#5 (D#4) | theatre and belting studies, CoVox pop |
| idol | anime, breakcore | 1.45, forward | little | many scoops, lively glides | A#3-F5 (F4) | J-pop corpus, JSUT |
| cool | synth pop, sovietwave, phonk | 1.45 | some | straight, creak, few scoops | F#3-C#5 (C#4) | **guess**, straight tone |
| croon | easy listening, liquid | 1.35 | more | slow slides, late, trembling | F3-C5 (C4) | jazz study, partly **guess** |
| whisper | lofi, ambient | 1.3 | half | nearly none | F3-C5 (C4) | CoVox lullabies |
| haze | shoegaze, post rock, trance | 1.35 | half | slow, level | G3-D5 (D4) | **guess** |

- New numbers in the engine, each doing nothing unless set: `jaw`, `keep`, `air`, `from`, `mouth`; `bend`, `drop`, `creak`, `wave`, `off`, `arc`, `fade`, `firm`, `late`, `vary`. Notes: `held`, `quiet`.
- **A person** (`person(seed)`): throat ±3 to 9%, own mouth shape, folds, breath, onsets, tremble, and up to 2 semitones higher or lower. Everybody is kept away from the middle. The colour of 22 of ours now differs by 3.4 dB, of 22 real women by 3.1 (today 1.4).
- Two more takes in the chorus for dance pop, anime, synth pop, shoegaze, post rock. The big computed rooms get 6 to 7 dB less voice, the common one a ceiling per genre.
- Costs no more computing time (2.2% of real time with and without).

## What else is less natural than a person
In order of how far outside eight groups of real pop, trained and Japanese singers we are:
1. The flute on high notes, 1.1 widths outside: fixed by the style.
2. Notes too exactly in place, 1.0: fixed (`off`).
3. Too dark above 5 kHz, .9: fixed (`air`: more voice, not more breath).
4. Loudness too even within a phrase, .5: **not fixed**. A studio evens it out as well; cost: one number, but it needs ears.
5. Too little tremble on long notes, .4: still a little too little.
6. Not measured, probably next: no change of register within a song, no swallowed or late consonants, vowels in fast notes as clear as in slow ones. A day each.

## Recommendation
1. `held` for every singer, with or without a style. The lyrics study sets the flag; until then `joined()` finds the notes.
2. The mouth at about 1.5 as part of the styles, if group `mouth` says so.
3. Persons. `singers.js` draws only 900 different seeds, so twins happen (2 among the first 22): draw from more.
4. Lower ranges and the smaller hall. A lower tune changes the melody a little, which only matters while singers are off.
5. The other habits together, as styles. If one annoys, take it out by name.

## Listening round
`node listening/try-voice/make.mjs`: `held` (synth pop), `mouth` (dance pop: 1.5, today, 2), `people` (house), `room` (shoegaze), `jpop` (anime). Singer and mix are equally loud within a group.

## Limits
- I cannot hear. The styles were set by numbers, and earlier rounds showed that numbers miss what ears catch.
- The line from pop to opera knows 22 classically trained Brazilian women, and there pitch and style come together. Amateurs' recordings have room noise, so their breath is overrated.
- A speech recognizer reads the open mouth somewhat worse (49 to 50% wrong letters against 39% in one clip) and held syllables about the same (56 and 61%). It is poor at singing altogether.
- Only female corpora, because both voices are high. `low` and the first engine have the same rule (`singer.js`, 1.02) and were left alone.
- `radio/v2/test/sound.test.js` fails for 6 songs, without these changes as well.

## The second round: what most people do (2026-12-26)

`typical()` in `src/styles.js`, off. Built only from the pooled numbers in `typical-singing.md`; no recording was opened, and `tools/typical/mine.py` measures nothing but our own singers. Before: singers in the style of their genre. After: the same, typical. 56 stretches of songs, 14 genres.

| | people | before | after |
|---|---|---|---|
| step of 1-2 / 3-4 / 5-9 semitones, ms | 50 / 75 / 102 | 44 / 47 / 45 | 50 / 65 / 97 |
| the same step, upper over lower quartile | 1.95 | 1.33 | 1.78 |
| CH, burst until the voice, ms; loudest, dB | 101; -6 | 50; -14 | 105; -7 |
| SH / S, ms | 140 / 152 | 72 / 75 | 142 / 135 |
| depth of R / L / M N, dB | 3 / 7 / 7-13 | 13 / 14 / 27 | 6 / 12 / 20 |
| loudest over quietest tenth, dB | 7.5 | 4.5 | 7.4 |
| neighbouring partials in step | .16-.27 | .53 | .26 |
| voice over what lies between, 1-2 kHz, dB | 21-25 | 42 | 29 |
| jitter, % | .13 | .05 | .13 |
| held vowel, begin to end, dB | 2.7 | 1.2 | 2.2 |
| 3rd partial against the 1st, B3-D4, dB | -13 | -3 | -11 |
| spacing of resonances, Hz | 1159 | 1196 | 1173 |
| last note loses, dB | 7 | 3.7 | 7.6 |

- **Understood by a recognizer** (`experiments/singing/clearer.mjs`, 40 of each): SH heard as SH 5 -> 33, CH as CH 0 -> 11 (as J 28 -> 17), T 34 -> 35, K 35 -> 30. English songs: 40 -> 39% of the words. So the consonants are righter, and the songs as a whole are not easier for it.
- **Not everything people do helps.** L, R, M and N as open as in people made "rate" into "late" (R heard 88 -> 20%). R is known by its low third resonance. So the mouth opens (first resonance), and the tongue goes where it has to: 75%. That is why L, M and N are still deeper than in people.
- Still outside: starts of phrases (54 ms, people 25), breath at 4 to 7 kHz, M and N, W.
- Without `typical` every voice and style is what it was, sample by sample: `tools/same-voices.mjs`.

## The third round: ears against averages (2026-12-26)
The second round brought the voice to the averages of 108 people, and blind listening took half of it out again (answers: `TODO.md`, Voice test).

| what the numbers asked for | what was heard | now |
|---|---|---|
| jitter .13% | "vocal fry", "shocked" | as before the second round |
| breath from 600 Hz up, more air | "wheezy" | as the style has it |
| wide resonances, a stronger fundamental | a "coloration like the word in": these two are what a nose does | gone |
| vowels that move | "metallic" when doubled, best without | gone |
| loud high notes, little levelling | "the As as in rate are too pronounced", "getting shocked randomly when singing Es" | levelled as in a studio, and vowels are equally loud to an ear (`fair`) |
| throat, mouth 1.25 times the note, long CH SH S, steps in their own time | liked, or no complaint | stay, and no throat is above 1.32 |

- **Why the averages misled.** Between the partials of a recording lie its room, its noise and its compression. The yardstick counted them as voice. And raw takes are not levelled yet, finished songs are. Numbers find where ours differs; whether the difference should go is a question for ears.
- **A number that does follow the ears:** how far the loudest vowel stands above the middle one (`experiments/singing/level.mjs`). 3 to 5 dB was fine, 9 "too pronounced", 13 and more "shocked".
- **And another:** the size of the throat. 1.40, 1.41 and 1.50 were heard as helium or chipmunks, 1.32 and 1.33 were not.
- The third page: `listening/voice3/`.

## The fourth round (2026-12-26, late)
| heard | cause, measured on our own clips (`experiments/singing/fry.mjs`) | now |
|---|---|---|
| "a bit of a fry" in the warm voice | not the deliberate creak (the singer called decent had most of it). One cycle differed from the next by -12 dB where vowels began, -19 in the style alone: with steps in their own time the pitch was still 2 to 4 semitones away when a new vowel started | a new syllable is on its note when its vowel begins, only held ones glide |
| "too loud Es" on high notes, twice | not loudness: 2 to 6 kHz had -4.5 dB of the whole in the worst tenth, -13.7 in the voice that won | `glare: -13`, a limit for that band |
| still helium at 1.40, best at 1.24 | size of the throat | at most 1.26 |
| "all three voices sound pretty similar", one "nasal" | limits had pushed everybody together; a style and a person both opened the mouth | `differ`: further apart in size and weight, less in the mouth |
| "rate" like "ate" | not found. A recognizer hears R less often with larger throats, Izzie heard "ate" only with the smaller one | R longer, and closed as before |
