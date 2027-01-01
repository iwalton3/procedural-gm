# How ordinary people sing, in numbers, and where ours differ

Measured on 2026-12-26, branch `measure-singing`. A wall runs through this: whoever wrote this page measured recordings and builds nothing, whoever builds the voices reads this page and never opens a recording. So every number is pooled: **median [lower quartile, upper quartile] over singers**, one vote each. Nothing is about one person, nothing is a setting for the engine, and no voice was taken out of finished music.

**Read this with `try-voice.md`, "The third round":** built to these averages the voice had fry and a wheeze. Parts 4 and 5 describe recordings as much as singers.

## In short
1. **High notes: the truth lies between muffled and shouty, near the 1.5 version.** With the mouth at 1.03 times the note our 2nd partial falls about 3 dB short of women's at B4-D5, with 2 times it is 12 dB too strong.
2. **One syllable, several notes: loudness is not the problem any more, the pitch is.** Ours takes 41 to 45 ms for every step, small or large. People take 50 ms for 1 or 2 semitones, 75 for 3 or 4, 102 for 5 to 9, and vary a lot.
3. **"Speaking instead of singing": L, R, M and N cut holes.** At 1 to 4 kHz they are 3 to 13 dB deep in people and mostly 13 to 29 dB in ours. And ours sings all notes about equally loud: 4 dB between loud and quiet ones, people 8.
4. **"Robotic mouth": too clean, too still, moving in blocks.** Between the partials at 1 to 2 kHz ours is at least 16 dB cleaner than any kind of recording, and a held vowel moves less than half as much.
5. **"Keep" for "cheap": our CH is shorter than our K.** In people it lasts 1.7 times as long as K. Ours is half as long as theirs and 6 to 10 dB too soft. S and SH are half as long as well.
6. **`clear` has a smaller throat than 95% of the women**, and is cleaner than nearly all of them.

## Who was measured
| Collection | Singers, minutes | What | Licence |
|---|---|---|---|
| N20EMv2 | 31, 115 | students singing English pop, no effects: "raw" | CC BY-SA 4.0 |
| vocadito | 29, 14 | amateurs, 17 of 40 clips in English: "raw" | CC BY 4.0 |
| LM-SSD | 2, 8 | singer-songwriter covers: "raw" | CC BY 4.0 |
| URSing | 22, 87 | pop covers, a third in English; pitch corrected, compressed, a little room: "treated" | CC BY 4.0 |
| MUSDB18, only tracks marked Creative Commons | 24, 44 | songwriters, rock and pop: voice tracks as in the finished record, the band apart: "studio" | CC BY-NC-SA |
| RAVDESS, sung part | 23, 36 | actors singing two sentences, used for K and S only | CC BY-NC-SA 4.0 |
- 108 singers without the actors. 52 count as women, 35 as men, the rest as unknown: most collections do not say, so a line through pitch and throat decides (96% right on 45 people who are known). URSing does not say who sings what, so its 65 songs share 22 votes.
- Ours: 14 genres, two songs for each voice, 26 s each, alone and dry, `clear` and `natural`, as today ("now") and with `STYLES` ("styled"). Where a range stands for ours, it spans the medians of the voices.
- Which notes share a syllable was read by a speech recognizer (within 20 ms, checked on our voices), never guessed from loudness. It knows English only, so songs in other languages are left out of parts 2, 3, 4 and 6.

## 1. Muffled or shouty
2nd partial against the 1st, dB. 1.5 and 2: `natural` with the other mouths of the listening test. Empty: too few.

| Note | women | men | natural 1.03 | natural 1.5 | natural 2 | clear now | clear styled |
|---|---|---|---|---|---|---|---|
| G3-A#3 | -4.9 [-6.6, -1.4] | -2.2 [-5.6, 0.4] | | | | -0.9 | 0.0 |
| B3-D4 | -4.9 [-7.5, -1.8] | -2.3 [-6.1, 2.3] | -0.4 | -1.4 | 2.5 | 0.5 | -0.7 |
| D#4-F#4 | -3.7 [-6.8, 1.1] | 0.1 [-5.2, 1.0] | 0.0 | -0.6 | 3.9 | 3.2 | 0.0 |
| G4-A#4 | -4.2 [-8.4, -1.9] | | -5.3 | -5.2 | 7.7 | 0.1 | -0.1 |
| B4-D5 (11 women) | -9.1 [-15.7, -0.8] | | -12.4 | -5.8 | 3.6 | -5.6 | 4.2 |
| D#5-F#5 | too few | | -21.3 | -7.1 | -8.7 | | |
- **Loudness changes it more than height.** Women, soft / middle / loud: B3-D4 -7.5 / -4.0 / -3.3, D#4-F#4 -8.3 / -3.2 / -0.7, G4-A#4 -7.7 (6 women) / -4.6 / -2.9. Ours has too few soft or loud notes to compare.
- **Our low notes are heavy.** At B3-D4 the 3rd partial is 13 dB [9, 18] under the 1st in women, 1 in `clear`, 4 in `natural`; the 4th 23 [16, 27] against 15 and 14.

| Notes G3-F#4, dB against everything | women raw / treated / studio (17, 12, 8) | natural now | clear now | natural styled | clear styled |
|---|---|---|---|---|---|
| 0.25-0.5 kHz | -4 / -3 / -5 | -5 | -7 | -6 | -7 |
| 0.5-1 | -6 / -7 / -6 | -4 | -2 | -4 | -3 |
| 1-2 | -15 / -16 / -10 | -19 | -18 | -19 | -15 |
| 2-3 | -24 / -27 / -20 | -24 | -28 | -22 | -26 |
| 3-4.5 | -25 / -32 / -20 | -23 | -21 | -22 | -20 |
| 4.5-7 | -33 / -36 / -29 | -39 | -29 | -36 | -32 |
| 7-10 | -41 / -36 / -32 | -45 | -42 | -43 | -41 |
- A finished studio voice has 9 to 13 dB more at 7 to 10 kHz than ours, and 5 to 9 more at 1 to 2. `natural` also lacks 7 to 10 at 4.5 to 7 kHz. That may be as much "muffled" as the 2nd partial is.
- **From note to note** (women / men / ours): loudest against quietest tenth 7.5 / 8.3 / 3.9-4.4 dB; an octave higher is 5.6 / 7.3 / 1.3-2.4 dB louder. **In a phrase**, vowels only, against its middle: last fifth 1.6 / 2.1 / 0.4-1.0 dB softer and 1.6 / 2.6 / 0.8-1.8 darker, first fifth 0.8 / 1.1 / 0.4-0.7 louder.

## 2. One syllable, several notes
Without studio voices: two takes on top of each other look like breaks. 39 singers with held syllables, 55 with new ones.

| | people, held | ours held, now | styled | people, new with M N L R W | ours, now |
|---|---|---|---|---|---|
| dip in loudness, dB | 1.4 [0.7, 1.9] | 1.8-2.2 | 1.2-1.3 | 2.7 [1.7, 4.2] | 5.9-8.9 |
| dip above 1 kHz against below, dB | 2.2 [1.1, 2.8] | 2.1-2.2 | 1.2-1.3 | 5.0 [3.9, 7.1] | 12-14 |
| quickest rise within 20 ms, dB | 2.0 [1.6, 2.3] | 1.6-3.0 | 2.0-2.1 | 3.5 [2.6, 4.5] | 6.3-9.7 |
| 15 to 85% of the way, ms | 62 [47, 90] | 45 | 44-47 | 61 [50, 75] | 40 |
| past the note, cents | 36 [24, 70] | 56-65 | 25-26 | 37 [26, 52] | 63-67 |
- **There is no new onset** in a held syllable: the voice does not break off, and dips over 3 dB are rare. A new syllable with B D G dips by 20 dB, with S T K F P by 24.
- **Time by size of the step:** 1-2 semitones 50 [45, 62] ms, 3-4: 75 [52, 102], 5-9: 102 [75, 142]. Ours now 42-45, 42, 41-44, styled 45-49, 45-47, 44-55. **Inside one singer** the upper quartile is 1.95 [1.64, 2.38] times the lower one, ours 1.2, styled 1.3.
- With "the vowel goes on" (clip A of the test, where Izzie heard o-o-o-o) our dips are 1.2 to 1.4 dB, as in people, but time and overshoot did not change. That the pitch is what is left to hear is my reading, not a measurement.

## 3. Speaking instead of singing
| Between two vowels | people: ms | ours | people: depth, dB, raw / treated / studio | ours |
|---|---|---|---|---|
| L | 10 [0, 60] | 52-60 | 7 / 8 / 6 | 13-18 |
| R | 0 [0, 0] | 20-85 | 3 / 3 / 4 | 6-15 |
| M N | 70 [10, 127] | 75-85 | 13 / 10 / 7 | 23-29 |
| W | 80 [5, 128] | 47-55 | 14 / 10 / 11 | 14-17 |
| B D G | 102 [75, 125] | 75-85 | 30 / 18 / 15 | 38-41 |
| S, F | 150 [123, 180], 140 [105, 166] | 81-90, 74-75 | 21, 28 / 15, 18 / 9, 13 | 22-26, 34-37 |
| T, K, P | 70, 96, 98 | 90-115 | 25-39 / 7-14 / 7-13 | 99-104 (digital silence) |
- L to G: how long the sound at 1 to 4 kHz is more than 6 dB down (0: usually never), and how deep. The others: how long the voice is off, and how far the loudness falls. 48 raw, 8 treated (5 to 8 a row), 24 studio singers.
- **It is not too little vowel.** The voice sounds during 80% [74, 86] of a phrase in people and 88 to 90% in ours. It breaks off 1.3 times a second, ours 0.7 to 0.8, for about equally long (110 and 100 ms). 27% [20, 40] of neighbouring notes are joined by voice, ours 39 to 45%.
- In syllables over half a second people stay within 6 dB of the vowel for 73% [65, 78] of the time, ours for 84 to 87%: theirs swell and fade, ours stand.

## 4. The robotic mouth
Held vowels with nothing else in them. 39 raw and 7 treated singers; studio voices are left out because of double takes.

| | raw | treated | now | styled |
|---|---|---|---|---|
| partials 2-4 / 5-10 / 11-20 wander, dB | 1.3 / 2.6 / 4.0 | 1.9 / 3.8 / 4.8 | 1.1 / 2.2-2.4 / 3.5-3.8 | 1.1 / 1.7-1.9 / 3.2-3.4 |
| neighbours among 5-10 wander together, 1 = in step | .16 [.02, .25] | .27 [.17, .45] | .40-.45 | .53-.55 |
| voice over what lies between, 0-1 / 1-2 / 2-4 / 4-7.5 kHz, dB | 39 / 21 / 17 / 13 | 39 / 25 / 19 / 12 | 49-51 / 46-49 / 24-28 / 25-26 | 46-47 / 41 / 20-24 / 21-24 |
| jitter, %; shimmer, dB | .13; .12 | .13; .14 | .04; .08-.09 | .05-.06; .11-.12 |
| pitch moves within the vowel, cents | 13 [10, 15] | 16 [14, 20] | 8-10 | 8-9 |
| vowel, first against last third, dB | 2.7 [2.1, 3.3] | 2.8 [2.2, 3.7] | 1.1 | 1.1 |
- **Widths of resonances**, notes under 220 Hz: the first 145 Hz [115, 173] in women, 119 [100, 155] in men, 73-75 in ours sung nine semitones lower; the second 205 / 161 / 122-142; the third 230 / 227 / 295-300. Rooms widen them, so trust the direction more than the size.
- Hiss and room of a recording lie between the partials too. But studio voices have 19 dB there at 1 to 2 kHz, no more than raw ones, so it is not only noise.

## 5. Something stuck in the throat
Spacing of resonances 3 and 4 (larger = shorter throat): women 1159 Hz [1123, 1201], nine in ten between 1080 and 1225; men 1045 [1017, 1086]; `clear` 1298, styled 1262; `natural` 1175, styled 1117. On ours this yardstick is within 5% of the truth.

| | women | clear now | natural now | clear styled | natural styled |
|---|---|---|---|---|---|
| throat smaller than 95% of the women | 5% | 95% | 12% | 58% | 22% |
| voice over breath at 1.5-5 kHz, dB | 7.2 [4.9, 9.4] | 14.0 | 15.7 | 11.4 | 13.4 |
| slope 0.5-6 kHz, dB per octave | -10.8 [-11.4, -9.7] | -10.3 | -11.4 | -9.9 | -10.1 |
| small throat (top third) and clean (top fifth) | 11% | 100% | 53% | 50% | 26% |
| weak 2nd partial (lowest third) and clean | 1% | 14% | 24% | 0% | 9% |
- Small throats have the same slope as others (-10.8 and -11.0) and the same 2nd partial: **a light voice is not a small one.** What does go together is a weak 2nd partial and breath (rank correlation .44). Light and clean at once hardly occurs.

## 6. "Keep" for "cheap"
| people / ours | burst until voice, or hiss, ms | loudest 5 ms against the vowel, dB | noise after the burst, dB | closed before, ms |
|---|---|---|---|---|
| K (43 singers) | 59 [45, 79] / 65 | -8 [-12, -5] / -8 to -11 | -15 / -14 to -16 | 55 [36, 77] / 44-52 |
| T (35) | 70 [44, 90] / 57 | -9 [-15, -6] / -12 to -14 | -16 / -14 to -16 | 55 [29, 72] / 44-51 |
| **CH (16)** | **101 [80, 122] / 50** | **-6 [-8, -3] / -12 to -16** | **-7 [-9, -6] / -14 to -19** | 38 [22, 44] / 41-45 |
| SH (45) | 140 [107, 165] / 72 | -4 [-6, -2] / -11 to -16 | | |
| S (51; actors 157 ms) | 152 [128, 170] / 76 | -7 [-12, -1] / -9 to -11 | | |
- **Where the sound lies is mostly right:** SH and S fit. Two exceptions: the burst of CH has 8 dB less at 2 to 3 kHz in people, where K is strongest, and the noise after K reaches higher (-16 dB at 7 to 10 kHz, ours -32 to -37).
- K, T, S before front vowels; CH and SH before any vowel, because CH is rare (39 cases, the thinnest number here). Ours: 20 made-up syllables, 10 throats for each voice.

## 7. Phrases, breaths, and the singer against the band
| | people | now | styled |
|---|---|---|---|
| phrases that begin 50 cents low; on pitch after, ms | 59% [41, 73]; 58 [33, 106] | 0%; 0 | 33-43%; 25 |
| start, -20 to -3 dB; end, -3 to -20 dB (raw / treated / studio), ms | 25 [20, 37]; 85 / 127 / 262 | 37-42; 37-40 | 39-45; 85-97 |
| the last note loses, dB | 7.1 [3.5, 11.7] | 0.8-1.0 | 2.9-3.9 |
| rests with a breath; its length, s; against the voice, dB | 75% [57, 87]; .43 [.32, .58]; -27 [-30, -25] | 100%; .29-.32; -23 | 100%; .28-.29; -21 |
- A breath ends .13 s [.05, .18] before the voice, ours .09 to .14. It is strongest at 1 to 2 kHz. That of `natural` has 16 dB too little below 1 kHz and 6 too much above 4.
- **Voice against band** while somebody sings (24 artists, loudness as in broadcasting): -2.6 dB [-3.8, -0.8], the 8 pop artists -1.9. Our songs: +2.5 [1.4, 4.9], so louder on average. But **the song of the rhyme test is at -10 dB**: Izzie was right that nothing could be made out. Ours stands out at 0.5 to 4.5 kHz and is 3 to 6 dB under the band at 7 to 10, where people are level with it.

## What is uncertain, and what was not found
- Numbers say what differs, not what would sound better. **No dance or electronic singers and no Japanese** under a plain licence: "typical" here is pop covers and songwriters. Hardly anybody sang above D5. N20EMv2 ends at 8 kHz and is missing from the bands. The recognizer misses a consonant now and then, so a few "held" changes are not. Pitch in URSing was corrected by its makers.
- **Waiting for Izzie. ccMixter** (some 6,000 a cappella uploads, many CC BY or BY-NC, also electronic) would be the best source, but it refuses downloads by programs: 20 to 30 tracks by hand, or a question to its operators. **GTSinger** (20 professionals, 9 languages, sounds marked by hand, CC BY-NC-SA) adds a promise to cover its authors' legal costs. **JVS-MuSiC** (100 Japanese) and the rest of **MUSDB18** / Cambridge ("educational purposes") have terms of their own. By form or account: NUS-48E, NHSS, M4Singer, OpenSinger, MedleyDB, DAMP, Freesound. No derivatives: ccMusic (Mandarin pop). The terms of JVS-MuSiC, Cambridge, NUS-48E, NHSS, M4Singer and OpenSinger are from memory: look before asking.
- Scripts: `tools/typical/`: `fetch.py`, `ours*.mjs`, `letters.py`, then one per question, `tables.py` prints everything above, `check.py` tests the yardstick on made-up tones.
