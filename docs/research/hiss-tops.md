# The top of a hiss: an air compressor and a hi-hat

31 December 2026. A listener about one warm, breathy voice: "a really hiss intense voice, like almost something sounding like an air compressor sprayer", and "some consonants also almost sound like hitting a hi-hat". On a page of eight pairs they had picked "the less harsh one"; in five of seven picks that was the one with less over 8 kHz, whichever way its hisses were made.

**The fault.** All our tables of hisses, bursts and breath come from made-up voices whose sound ends at 12 kHz. Over the last measured region (10.9 kHz) we had guessed 6 dB an octave. So S was as loud at 16 kHz as at 8, and T and K were level up to there.

**Real people** (Monson, Lotto and Story 2012, *Analysis of high-frequency energy in long-term average spectra of singing, speech, and voiceless fricatives*, JASA 132, table VII, https://pmc.ncbi.nlm.nih.gov/articles/PMC3460988; 15 singers who speak, 44.1 kHz, 60 cm in front of the mouth). Thirds of an octave, dB over the one at 8 kHz. The numbers were read out of a summary of the page; they were checked against each other: the thirds add up to the octaves given beside them, within .1 dB, in all eight cases.

| | 10.1 kHz | 12.7 | 16 | 20.2 |
|---|---|---|---|---|
| **S, women** | +.1 | -4.7 | -10.3 | -17.8 |
| ours, warm: before / `tops` | +1.2 / -.2 | +1.4 / -4.5 | -.3 / -10.6 | -6.4 / -17.5 |
| ours, bright: before / `tops` | +4.4 / +3.1 | +5.2 / -.4 | +3.5 / -6.4 | -2.6 / -13.2 |
| **S, men** | -3.6 | -9.0 | -13.4 | -19.8 |
| ours: before / `tops` | -1.3 / -3.6 | -3.0 / -9.3 | -4.7 / -16.0 | -10.8 / -23.6 |
| **SH, women; men** | -7.1; -4.7 | -9.8; -8.4 | -12.9; -12.6 | -20.1; -17.5 |
| ours, warm; men: `tops` | -3.6; -4.2 | -8.0; -8.2 | -12.5; -12.7 | -17.0; -17.2 |
| T, ours, warm: before / `tops` | -.3 / -.7 | -1.2 / -5.5 | -2.3 / -11.1 | -8.6 / -17.9 |
| K, ours, warm: before / `tops` | .0 / -.7 | +.5 / -4.9 | +1.1 / -10.9 | -3.6 / -18.3 |

**One law.** The men's curve is the women's a third of an octave lower, so the knee goes with the size of the mouth: 9.5 kHz x size ** .6 (men .82, warm 1.08, bright 1.13). Over it S falls by 17 dB in the first octave and more after that; SH has its knee at 7.6 kHz and 16 dB an octave. `TOPS`, `topped()` in `src/hiss.js`; it only ever takes away.

**`tops`** in `globalThis.SPELT`: S Z SH ZH CH JH by the published numbers, T D K G P B by the law of S, **which is a guess: nothing was found about bursts up there.** F and TH are left alone: in people they stay level up to 16 kHz. **On since that evening: six pairs of six, "much better" for the voice of the complaint.**

**Reading aloud.** The small network lays its colour over the sound after this, and its last band (10 kHz) went on for ever, so on the page that was heard the top of Bright and Deep came down only half as far. Now over the knee it may take off 3 dB more and add nothing (`roofs` of `lay()` in `src/reader.js`). S at 12.7 and 16 kHz: Warm -4.6, -10.3; Bright -4.9, -10.0; Deep -8.5, -14.1; Soft, whose S was dark already, -9.1 and -14.7. This last step nobody has heard.

**Open**
- **Breath** in vowels, H and the breath behind P T K have the same guess over 11 kHz, and nothing published was found for them.
- `rooms` ([hisses-in-the-mouth.md](hisses-in-the-mouth.md)) has a guess of its own over 11 kHz, 4 dB an octave.
- The recogniser hears nothing over 8 kHz. No count of words can say anything about this; only ears can.
