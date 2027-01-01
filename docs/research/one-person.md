# Is a singer one person, and is it a woman or a man?

Branch `one-person`, 2026-12-27. The question: a clip of ours (`told85-1-6`) sounded "almost like a male voice trying to sing higher than it will go and sound nice". Published papers and tables, and our own singers; no recording was opened. **[M]** measured, **[G]** a guess. **Nobody has listened to the clips yet.**

**Heard, 2026-12-27:** neither `SURE` nor `body: 'woman'` won (the beta won twice, a body once, "very subtle"). The man was liked, the woman had "a lot of fry": that was `creak`, two thirds of this singer's phrases, not the body. Then Izzie's own reading of it all: a local minimum, reached by repairing the opera sound, "a more male-ish in falsetto kind of singer". `experiments/singing/drift.mjs` agrees about the direction. Section 1 compares each number with women by itself and finds nothing odd; what it missed is that a large throat, low notes and light folds together are a man in falsetto.

## In short
1. **Not the throat [M].** The vowels of this singer disagree about the length of the throat by 4.7%. Real people: women 7.4% [5.6, 9.2], men 6.2 [4.5, 7.9]. The singers that were liked: 5.3 to 8.3. This one is the *most* consistent of all.
2. **Not throat against folds [M].** The throat is that of an average woman (1.19 times a man's, women 1.07 to 1.29), the folds are light (5.8 dB, women 3.1 [-2.6, 6.9]), but five liked singers have 1.8 to 6.8.
3. **What does stand out is the pitch [M].** 83% of the vowels in the clip begin over 80 cents too low, in the middle 1.5 semitones, and 46% of the notes are still over 25 cents flat in their middle. Liked singers: 0 to 50% and 3 to 30%. No singer of 28 on the radio begins as low as often. Every note is reached for. That this is what was heard as "higher than it will go" is a guess [G].
4. **Against that guess:** two songs in Voice test 4 with 67 and 82% low beginnings (`told26`, `told77`) drew no such remark, though nobody asked. In `tune` (75% low against repaired) Izzie could not tell the two apart. And the remark was about harmonics.
5. Three settings, all off: `SURE` (notes that are there in time), `body` (`woman`, `between`, `man`) and, inside it, `grown` (vowels that differ from a man's vowel by vowel). Clips: `listening/one-person/`.

**After the merge, the same day [M]:** in the meantime every singer leans on words (`inflect`), which reaches upwards only before rises. That alone took the low beginnings of `told85` from 83 to 21% and its flat notes from 46 to 8%, into the range of the liked singers; the middle of the radio is 24%. `SURE` adds nothing to that by itself (21%), with half the `reach` it is 0%. The numbers below are from before. So "All of it" in Voice test 5 already asks whether it was the reaching, and the clips here are sung as the beta sings now, with one thing changed. Sections 3 and 5 say `SURE`: in the clips it is `SURE` with `reach` .5.

## 1. What people hear a voice's sex from
| Cue | How much it weighs | Source |
|---|---|---|
| Pitch | most, just ahead of the throat; alone it rarely changes the answer. Both together change it in 82% of sentences | [1]*, [2]* |
| Length of the throat | in *singing*, 3 semitones of throat moved the answer twice as far as 3 semitones of pitch (1.04 against .55 of 6 steps) | [3] |
| Which cue when | pitch is used when the rest is ambiguous | [4] |
| Vowel by vowel pattern | nearly nothing: vowels of a man, a woman, a boy and a girl, brought to the same pitch and length, are hardly told apart by sex (0 to 8% of the variance, not significant, 10 listeners) | [5] |
| Folds (1st partial over 2nd) | small (.11 against .75 for pitch), but where pitch lies between men and women, folds that do not fit it make listeners unsure | [6] |
| Steep treble | says "woman" only if the throat is short as well | [7]* |
| Breath | mixed: no steady effect in [1]*, some in others | [1]*, [8] |
| Melody of speech | small | [8] |
- **They conflict:** the pitch of a woman with the throat of a man is a weak woman, the other way round it stays a man [9]*.
- **The same note, alto and tenor** (2 and 2 singers): the timbre differs a lot. Only resonance 4 was always different, higher in altos, so resonances 3 and 4 lie closer together in tenors; and altos have the stronger fundamental, because they sing low in their range and tenors high in theirs [10]. In children's singing, too, resonance 4 went best with the answer, which was right in 66% [11]*.
- **Falsetto:** 1st over 2nd partial 11 to 34 dB, chest 3 to 15 (`voice-faults.md`). Ours are at 2 to 10: none is in falsetto.
- **Not found:** any test of countertenors against altos with listeners; any test of whether a singer whose vowels do not fit each other sounds like several people; any link between notes reached from below and strain. Known is only that such beginnings count in how well in tune a note seems (110 listeners [12]).

**Women against men, in percent**, two published sets: one language, 45 men and 48 women [13] / six languages [14].

| | IY | IH | EH | AE | AA | AO | UH | UW | AH |
|---|---|---|---|---|---|---|---|---|---|
| resonance 1 | 27 / 7 | 13 / 11 | 23 / 19 | 14 / 27 | 22 / 17 | 22 / 11 | 10 / 3 | 21 / 6 | 22 / 18 |
| resonance 2 | 19 / 21 | 16 / 22 | 14 / 18 | 21 / 17 | 17 / 12 | 16 / 6 | 9 / 12 | 10 / 1 | 20 / 18 |
| resonance 3 | 12 / 13 | 14 / 18 | 13 / 20 | 14 / 18 | 12 / 15 | 12 / 13 | 16 / 18 | 16 / 23 | 14 / 16 |

So the suspicion is right that people do not grow evenly. But the two sets disagree with each other as much as with an even 15%.

## 2. The tool
`node experiments/singing/person.mjs` (5 s, 10 processes), `... song <code>` by vowel and by height, `... '{"body":"woman"}'` with a setting. Resonances are read from the settings, everything else from the sound. "People" come from `bodies.py`, which reads the published measurements of [13].

| | told85 | liked (5) | radio (28) | people |
|---|---|---|---|---|
| throat, times a man's | 1.19 | 1.16 to 1.31 | 1.10 to 1.36 | women 1.07 to 1.29 |
| resonances disagree, % | **4.7** | 5.3 to 8.3 | 4.7 to 9.4 | 7.4 |
| resonance 4 over 3, Hz | 1094 | 992 to 1358 | 795 to 1364 | women 1159, men 1045 |
| folds, dB | 5.8 | 1.8 to 6.8 | 1.9 to 10.2 | women 3.1, men 0 |
| notes that are nearly one partial, % | 29 | 0 to 54 | 0 to 69 | - |
| begin over 80 cents low, % | **83** | 0 to 50 | 0 to 75 | first notes only |
| over 25 cents flat in the middle, % | **46** | 3 to 30 | 0 to 55 | miss both ways |

- **Does it separate liked from disliked?** The numbers about the body do not. The two about pitch do, with one disliked clip against five liked ones, picked out of 15 numbers after the fact. That is a lead, not proof.
- The cleanest comparison: `gmeed3-1-2` has nearly the same throat, folds, breath and middle note as `told85`, and nobody heard a man. It begins low on 19 to 23% of its vowels.
- With only the first set of tables an I seemed to come from a man's throat (16 cm, A 13). With both it does not. The per-vowel lengths are no better than the tables behind them, and for the Japanese-like vowels those are neighbours, not the same vowels.
- **The clip that won `closedown` was the one with everything on trial,** not the plain style. So `gmeed3` counts as liked in that form; its throat and folds are the same in both.
- Speech tables are used for singing. Women singing pop open the mouth further.

## 3. The settings (`src/styles.js`)
| | Does | Measured |
|---|---|---|
| `singer: { clean: SURE }` | two parts of `CLEAN`, stricter: a note is there when its vowel begins, one in ten is still reached from below | low beginnings 83 -> 13%, flat 46 -> 8%; worst radio singer 75 -> 22% |
| `singer: { body: 'woman' }` | throat 1.08 to 1.30, everybody keeps their place; folds moved two thirds of the way to 2 dB an octave (the liked singers that are not `typical` have 1.6 to 3.5, `told85` 5.8); vowels `grown` | folds 5.8 -> 3.8 dB, disagreement 4.7 -> 2.7% (radio 7.1 -> 6.0). [i] glares more: -20 -> -12 dB |
| `body: 'man'` | an octave lower, throat .93 to 1.07, folds .4 | folds in the middle of the radio 6.0 -> 3.0 dB |
| `body: 'between'` | throat 1.02 to 1.12, folds 1.2 | - |
- `grown` alone, with the same tables of I and O as before, changed nothing (radio 7.1 -> 7.3). The gain comes from leaving out the `vowels` that the voices bring for I and O. With [5] that makes it the first thing to throw away if clip C of `whole` does not win.
- Without them every voice is bit for bit what it was (`tools/same-voices.mjs`: 0 of 30 differ).
- **Left alone:** resonance 4. Averaged over the vowels ours fits a woman already. The high light voice: it was picked four times, and `body` makes its E glare more (-4 -> -2 dB). Do not give it one.

## 4. One kind of singer, or several?
Today every voice is meant to be high, with throats of 1.1 to 1.36. A man and somebody in between are cheap now: the same songs, an octave or three semitones lower. My proposal [G]: draw the kind first, once for a whole career, and everything else inside it, instead of a wider spread of single settings. For the radio that needs a range for each kind in `rangeFor` (`radio/v2/styles.js`) and a line in `VOICE` (`singers.js`). It is not built, because nobody has said yet that they want men on this radio.

## 5. The clips (`listening/one-person/`)
| | A | B | C |
|---|---|---|---|
| `whole` | `SURE` only | unchanged, sample by sample the clip of last time | `body: 'woman'` only |
| `another` (`body124-1-2`, dance pop) | as on the radio | both | |
| `warm` (picked three times) | `body: 'woman'` | unchanged | |
| `kind` (`body401-1-1`, synth pop) | in between, 3 semitones lower with the band | a man, an octave lower | a woman |

How to read `whole`: A better means it was the reaching. C better means it was the harmonics after all. Neither: both guesses are wrong.

## Sources
\* = only an abstract, a summary by a tool, or told by others. The rest was read, at least the tables and results used here.
[1]\* Skuk and Schweinberger 2014, https://doi.org/10.1044/1092-4388(2013/12-0314). [2]\* Hillenbrand and Clark 2009, https://doi.org/10.3758/APP.71.5.1150. [3] Marchand Knight and Deroche 2026, https://doi.org/10.3389/fpsyg.2026.1755303 (the question was high or low voice, from bass to soprano). [4] Pernet and Belin 2012, https://eprints.gla.ac.uk/81325/ (abstract and methods). [5] Smith, Walters, Patterson 2007, https://www.pdn.cam.ac.uk/system/files/documents/SWPjasa07.pdf. [6] Zhang, Zhang, Kreiman 2022, https://par.nsf.gov/servlets/purl/10491471 (computed voices, one man's throat, 11 listeners).
[7]\* Neuhaus 2020, thesis, 23 listeners, https://etd.ohiolink.edu, bgsu1586535654035042. [8] A review of 2025, https://pmc.ncbi.nlm.nih.gov/articles/PMC12539971 (read by a tool). [9]\* Coleman 1976. [10] Ågren and Sundberg 1978, as Sundberg tells it in 1979, https://www.speech.kth.se/qpsr/1979/1979_20_1_001-048.pdf. [11]\* Mecke and Sundberg 2010, https://pubmed.ncbi.nlm.nih.gov/21117770. [12] Larrouy-Maestri and Pfordresher 2018, https://doi.org/10.1037/xhp0000550 (abstract and discussion).
[13] Hillenbrand et al. 1995, https://github.com/santiagobarreda/hillenbrand_et_al_1995 (measurements, no sound). [14] Fant 1975, https://citeseerx.ist.psu.edu/document?doi=3331589b1d9d8d29dbcdb918a0c8c4bf002804fd (scan). Folds of 21 men and 22 women: Hanson and Chuang 1999, https://graphics.stanford.edu/~echuang/glottal.pdf, table X.
