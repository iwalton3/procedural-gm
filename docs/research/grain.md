# Does the unevenness from harmonic to harmonic stand still in real singers?

Measured 2026-12-29 with a copy of `jagged.py`. Pooled: median [quartiles] over singers, one vote each. Ours: all clips of one voice together.

**Real singers have as much fixed grain on held notes as ours, trained ones more.** So "it stands still for 60 ms" is no fault, and not what tells ours from people. What does differ is narrower: the part of the grain that is the same whatever is sung.

## 1. dB off the neighbours, and how much stays after 60 ms
Regions: .3-1.2, 1.2-2.5, 2.5-4.5, 4.5-6.5, 6.5-9 kHz.

| women | dB off | stays 60 ms | stays 500 ms |
|---|---|---|---|
| **ours, warm, now** | 5.8 6.0 5.6 7.3 5.9 | .87 .82 .70 .50 .30 | .48 .46 .51 .37 .22 |
| ours, warm, no chest | 5.6 4.8 3.0 3.2 3.6 | .87 .76 .63 .21 .07 | .45 .24 .30 .24 .03 |
| pop songs, 22 singers | 6.2 7.5 6.7 7.2 5.8 | .81 .80 .75 .56 .40 | .53 .65 .57 .34 .15 |
| lullabies, the same 22 | 6.4 7.6 7.7 7.5 6.6 | .83 .69 .58 .37 .24 | .55 .57 .42 .25 .11 |
| classical, the same 22 | 13.6 11.6 10.5 9.4 8.5 | .88 .82 .75 .62 .44 | - .62 .55 .34 .21 |
| actors, sung sentences, 11 | 7.8 7.2 6.6 7.1 6.2 | .59 .50 .46 .33 .19 | - .22 .27 .14 .03 |
| trained, songs, 9 | 9.0 8.4 7.5 8.3 7.5 | .91 .88 .77 .60 .47 | .74 .75 .59 .41 .25 |
| trained, long held notes, 9 | 14.4 8.7 7.7 7.8 7.0 | .96 .84 .85 .72 .62 | .95 .80 .75 .63 .48 |

| men | dB off | stays 60 ms | stays 500 ms |
|---|---|---|---|
| **ours, now** | 2.8 2.4 4.2 5.1 4.8 | .87 .60 .45 .25 .07 | .62 .44 .36 .19 .08 |
| ours, no chest | 2.8 1.6 1.7 2.4 3.5 | .88 .44 .19 .01 .01 | .63 .17 .09 .01 .01 |
| actors, sung sentences, 12 | 7.0 4.8 5.7 5.7 5.3 | .64 .32 .20 .09 .05 | .24 .07 .06 .02 .03 |
| trained, songs, 11 | 7.8 5.6 6.8 5.8 4.9 | .89 .75 .60 .35 .24 | .77 .57 .40 .17 .08 |
| trained, long held notes, 11 | 9.1 8.2 9.7 7.8 7.0 | .95 .88 .76 .57 .44 | .92 .82 .64 .47 .28 |
- Quartiles of "stays" lie .02 to .08 to either side.
- **Straight / with vibrato**, stays 60 ms: pop .96 .96 .91 .73 .61 / .75 .73 .69 .50 .32; trained women's long notes 1.0 .97 .92 .84 .75 / .91 .79 .75 .61 .50; trained men's .99 .96 .89 .79 .63 / .91 .82 .67 .43 .30. Ours, warm .99 .91 .69 .52 .33 / .87 .81 .70 .48 .29. On a straight note people stand stiller than ours; with vibrato they lose more than ours do.
- **At the same notes:** women 260-370 Hz, ours 5.6 6.1 5.8 7.4 5.8 dB, stays .91 .82 .72 .51 .29; pop 6.6 6.7 6.2 6.7 5.6, .82 .72 .69 .51 .36. Men 100-160 Hz, ours 2.7 2.4 4.2 5.0 4.7, .83 .59 .43 .21 .05; trained songs 7.0 4.2 5.4 4.8 3.8, .83 .57 .32 .14 .08. Other notes in `grain.json`.
- **By the way:** below 2.5 kHz our man is much smoother than any man here (2.4 to 2.8 dB against 4.2 to 7.4 at the same notes).

## 2. The part that does not depend on what is sung
The same singer on the same pitch (within 15 cents) in two different notes: another syllable of the same recording, or, on scales and long notes, another vowel in another recording. What both have in common, dB (noise adds nothing; below nothing is written as 0), and the correlation. This is where a chest, a room, or a part of the throat that never moves shows.

| | dB in common | correlation |
|---|---|---|
| **ours, warm, now** | 2.4 3.0 **4.6 5.3 3.5** | .21 .30 **.60 .54 .31** |
| ours, warm, no chest | 2.2 0 1.7 1.6 .9 | .18 0 .23 .19 .04 |
| women, pop, 22 | 3.3 3.1 3.8 2.9 1.6 | .26 .20 .30 .13 .05 |
| women, lullabies, 22 | 3.2 3.3 3.5 2.4 1.6 | .26 .20 .22 .10 .05 |
| women, classical, 22 | 0 5.5 5.9 3.8 2.6 | 0 .33 .41 .16 .10 |
| women, actors, 11 | 1.5 2.6 2.4 1.2 .7 | .04 .17 .13 .03 .01 |
| women, trained, songs, 9 | 5.3 4.9 4.5 3.6 3.0 | .46 .39 .38 .20 .14 |
| women, trained, other vowel, 9 | 2.4 1.9 4.2 3.0 1.9 | .07 .06 .30 .11 .05 |
| **ours, man, now**, 100-160 Hz | 1.3 1.8 **3.1 2.5 1.8** | .17 .40 **.42 .21 .12** |
| ours, man, no chest, 100-160 Hz | 1.3 .4 .6 0 .3 | .16 .05 .07 0 .01 |
| men, trained, songs, 100-160 Hz, 10 | 5.5 2.5 2.3 1.5 1.0 | .56 .31 .15 .06 .04 |
| men, trained, other vowel, 100-160 Hz, 8 | 1.8 1.4 1.6 1.0 0 | .04 .09 .06 .03 0 |
| men, actors, 160-240 Hz, 12 | 3.0 1.2 1.5 .5 .5 | .16 .06 .06 .01 .01 |
- **Over 4.5 kHz ours with the chest has more of it than any group:** 5.3 dB against 1.2 to 3.9 in women, 2.5 against .5 to 1.5 in men at the notes above. From 2.5 to 4.5 kHz it is at the upper end in dB, and in correlation above all of them.
- **Without the chest ours has less than people** from 2.5 to 4.5 kHz (1.7 against 2.4 to 5.9; .6 against 1.5 to 2.3) and is near the lowest groups above.

## What is sure, what is not
- **Sure:** on held notes and in songs people's harmonics are at least as uneven as ours and stay as long. Three collections, 42 women, 23 men.
- **A flaw in `jagged.py`:** partials over 9 kHz are set to zero before the neighbours are taken, so the highest harmonic seems 40 dB too strong, always. That made most of "stays" at 6.5-9 kHz: with that harmonic left out warm .30 instead of .64, no chest .05 instead of .70, man .09 instead of .38. The other regions do not change. The .41 of the speaking people in that region probably has the same cause. All tables here are without it.
- **Not sure: rooms.** No collection has an audible tail (from -5 to -25 dB in 20 ms on trained long notes, 44 in the pop and lullaby songs, 59 in the actors; ours 50). A near reflection from a desk or a music stand leaves no tail, but does leave a fixed grain. So part 2 is the most that people have by themselves, which makes the excess of ours over 4.5 kHz firmer, not weaker.
- **Not sure: how far this is grain at all.** On high notes a sharp resonance alone puts a harmonic off its neighbours. That is in both, and part of why classical singers have 10 to 14 dB.
- Noise and breath make "stays" smaller: the numbers of the actors are low partly for that, and because their notes are short and glide. Part 2 in dB is not touched by it.
- Whether 5.3 against 3 dB can be heard, and as a plugged nose, was not asked here.
- Sources: VocalSet (trained, CC BY 4.0), CoVox (pop, lullaby, classical, CC BY-NC-SA), RAVDESS sung (actors, CC BY-NC-SA 4.0). About a thousand recordings, the first 12 s of each.
