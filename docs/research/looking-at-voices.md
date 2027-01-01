# Looking at voices: what gives ours away in a picture

2026-12-28, branch `look-voice`. One pair of eyes on spectrograms of women who sing pop, beside the bright women of the radio ("radio") and the voice whose settings a search had found ("found", `listening/throats/make.mjs`). The wall of `typical-singing.md` holds: numbers are the **middle of singers, one vote each**, and nothing here is about one person. Pictures of recordings stay in `refs/`.

- **People**: two numbers, first 36 women from the pop collections (students and amateurs, simple microphones), then the 22 trained women of CoVox singing pop (quiet studio). What holds against only one of them is said so. Ours: 16 and 16, the same 16 songs, dry.
- **AUC**: how often one of ours has more of it than one of the people. .5: cannot be told apart, 0 or 1: always. Given as radio, found against the first group / against the second.
- **Every number was measured a second time with ours disguised**: a person's noise between the partials, a small room, the hiss of a real recording's pauses. Unless noted, the difference stays (the first line is filled up by the disguise itself).
- What a word of the listener has to do with it is always **a guess**.

**Later the same night**, version 2: `python3 -I tools/typical/away.py <folder of ours-now.mjs>` prints all of this for our voices beside the people, from `looking-at-voices.json`, without recordings (16 voices in 9 s). **Two things below were corrected by it: 3 (the colour of loud notes) and 7 (which vowels).** The tables here are the radio before its lighter folds.

## What gives ours away, in the order in which I saw it
| | people | radio | found | AUC | seen in round |
|---|---|---|---|---|---|
| **1. Breath in the wrong place.** Voice over noise at 1-2 kHz, dB | 22 / 36 | 43 | 42 | 1.0, 1.0 / .98, .96 | 1 |
| noise at 5-7.5 kHz over noise at 1-2, dB | -15 / -10 | +2 | **+9** | .99, 1.0 / .97, 1.0 | 1 |
| everything at 5-8 kHz against the whole voice, dB | -39 / -36 | -37 | **-27** | .64, .98 / .32, 1.0 | 1 |
| **2. A note stands still.** Colour, start against end of a note, dB | 5.0 / 4.0 | 2.9 | 2.8 | .01, .01 / .13, .13 | 2, 4, 5, 11 |
| pitch slower than 2 semitones a second, share of the time | .27 / .37 | .46 | .46 | .94, .94 / .78, .79 | 2, 4, 8 |
| **3. Everything equally loud.** Share of a phrase within 3 dB of its loudest | .34 / .23 | .68 | .77 | 1.0, 1.0 / 1.0, 1.0 | 1, 2 |
| loud third of the notes over soft third, dB | 5.7 / 5.9 | 2.5 | 2.5 | .02, .02 / .02, .02 | measured only |
| **4. The curtain.** 2.5-5 kHz against 1-2.5 kHz, dB | -10 / -8 | **-3** | -7 | .95, .81 / .97, .71 | 5, 10 |
| **5. Switched off, not let go.** Voice before a consonant, from -3 to -15 dB, ms | 25 / 31 | 5 | 5 | .02, .02 / .01, .01 | 1, 7 |
| lost between .3 and .06 s before the end of a phrase, dB | 5.5 / 8.3 | 1.6 | 1.3 | .08, .03 / .05, .03 | 7 |
| pitch moves in the last 50 ms, cents | 71 / 51 | 23 | 23 | .11, .06 / .14, .12 | 7 |
| **6. The treble trembles as one.** Partials at 2-5 kHz together, dB | .9 / .8 | 1.25 | 1.2 | .93, .94 / .96, .97 | 1, 2 |
| loudness, 6 to 20 times a second, dB | .37 / .40 | .59 | .50 | .92, .88 / .89, .80 | 2 |
| **7. The radio is another woman on every note.** 1st over 3rd partial, high notes minus low notes, dB | -1 / 2 | **+13** | 2 | .85, .49 / .87, .39 | measured only |
| **8. M and N have a hole.** 1-2.5 kHz against the vowels beside it, dB | -15 / - | -32 | -37 | 0, 0 | labelled pictures |

### 1. Breath in the wrong place
- **What one sees.** In people a grey cloud lies around the lines wherever a resonance is, most of it from 1 to 4 kHz. Over 3 kHz the lines often dissolve in it. It moves with the vowel, and between the resonances the paper is white. In ours the lines from 1 to 4 kHz stand on white paper, and over 5 kHz there is an even drizzle. In the found voice it is as dark as the voice itself.
- **Found against both others:** noise at 5 to 7.5 kHz 46 dB under the low partials; people 54 / 54, radio 57. People's voices sink or have a gap near 5 to 6 kHz. In the found voice that gap is filled up.
- **On loud notes it gets worse:** loud against soft notes, 5 to 8 kHz against the low part: people -1.6 / -1.0 dB, radio +0.8, **found +6.7** (AUC .95 / .92).
- In the trained women what lies over 5 kHz pulses with the folds: it is voice (1.04 on a scale from 0, steady, to 2). Ours .67 and .65, more like steady noise (AUC .03, .02). The first group has .57, with its room noise.
- **When:** through every vowel, from its first to its last moment.
- **What a body does:** breath leaks between the folds, then passes the same throat and mouth as the voice, so it has the colour of the vowel and comes and goes with the push. Noise that is strongest over 5 kHz arises at a narrow slit, as in S. Heard through a whole vowel, that is somebody in whom something is in the way.
- **Guess:** "a lot of breath noise", "too much breath", "wheeziness", and "something stuck in their throat". This is the only thing I found that the found voice has and both others do not.

### 2. A note stands still
- **What one sees.** Blocks. In ours every line is ruled, and a block has one darkness from edge to edge. All change happens in a short steep step beside the consonant. In people the lines lean and bow, the resonances bend through the whole vowel, and the pitch goes on moving through M, N and L into the next vowel.
- This was the last thing left. With pitch, loudness, treble, noise and trembling hidden, .3 s of the partials 1 to 7 were still enough: 14 of 16 right.
- **When:** from about 80 ms after a consonant to the next one. Right after a consonant people are 52 / 48 cents away from where they will be 100 ms later, ours 34.
- **What a body does:** jaw and tongue are always on the way to the next sound and arrive late or never. The folds are never held at one tension.
- **Guess:** "vocaloid-ish", "strange", and "something still feels missing".

### 3. Everything equally loud, and louder is only louder
- **What one sees.** The loudness of people is a row of hills: 10 / 13 dB between the loud and the quiet tenth of the voiced time in a phrase, ours 4.5 and 4.1. Ours is a table with cuts in it.
- **Loud against soft notes**, 1 to 2.5 kHz against the low part: people +3.2 / +4.5 dB, while over 2.5 kHz little changes. Radio -0.3: no change of colour at all. Found +5.1, but also +4.5 and +6.7 over 2.5 and over 5 kHz: everything sharp comes with it.
- **Corrected: with the vowel held equal** most of the gain at 1 to 2.5 kHz is gone. Loud syllables have open vowels more often. What 1 dB more loudness does to a region, dB:

| | 0-1 kHz | 1-2.5 | 2.5-5 | 5-8 |
|---|---|---|---|---|
| note to note, same vowel and height: first group (20 singers) | .98 | 1.04 | .82 | .73 |
| radio now | .84 | .99 | **1.30** | **1.28** |
| inside a note: first group / CoVox | 1.00 / .90 | .98 / 1.10 | .76 / 1.33 | .64 / 1.04 |
| radio now | .83 | 1.07 | 1.42 | **1.54** |
- So louder makes ours sharper over 2.5 kHz, amateurs a little duller, trained women sharper up to 5 kHz only. Room noise makes the last two numbers of the first group too small.
- **When:** from syllable to syllable, more than inside notes (inside a note 2.7 / 3.0 dB, ours 2.2 and 1.9).
- **What a body does:** more push from the lungs makes the folds close faster: the 2nd partial grows, in trained women also what lies up to 5 kHz. Weak syllables get hardly any push.
- **Guess:** "when more exerted it is androgynous or strange": the tone does not say that there is effort, or says it in the wrong region.

### 4. The curtain between 2.5 and 5 kHz
- **What one sees.** In the radio a dark band from 2.7 to 5 kHz with a sharp upper edge hangs in every vowel, darker than the region under it. In a spectrum it is a table only 10 to 25 dB down, then a cliff.
- Against the whole voice: people -25 / -17 dB, radio -14, found -18. So against trained women only the relation to 1-2.5 kHz is wrong, not the level.
- **When:** all vowels, soft and loud notes alike (radio -13 and -13 dB against the low part, people -25 and -24).
- **What a body does:** a strong region there is what classical men and belters make on purpose, with a narrow throat over the folds and folds that shut hard. Women who sing pop have less of it.
- **Guess:** "androgynous" in the radio's voice, "vocaloid-ish".

### 5. Switched off, not let go
- **What one sees.** Walls. All partials of ours end in the same few milliseconds, at full strength, before a consonant as well as at the end of a phrase. In people the voice sinks while the consonant is already coming, and at the end of a phrase the pitch turns up or down.
- **Which partials go first:** in the trained women 2.5 to 5 kHz is gone 75 ms before the 1st partial, ours 10 and 5 ms. In the first group it is 0 ms, spread very widely (-100 to +25): breath and room noise go on there. So this part is not certain.
- With the disguise ours needs 10 ms instead of 5, still far from people.
- **Where the consonant is known:** before T K C P S F the voice goes in 27 ms in the first group, 10 in the radio now. Before B D G V Z the region from 1 to 5 kHz goes in 30 ms, in ours in 20. So the voiceless ones are the worse half.
- **What a body does:** the folds open before lips or tongue have closed, over 20 to 40 ms. At the end the lungs stop pushing first: treble goes, then loudness, and the last cycles are slack.
- **Guess:** "strange". Perhaps also why "room at the end sounded feminine": there something fades.

### 6. The treble trembles as one
- **What one sees.** Beads: from 3 to 5 kHz and near 6.7 kHz all partials of ours get dark and light together, every 50 to 100 ms, while the note stands. The loudness line is ragged at the same rate. In people the lines flicker too, but each for itself: neighbours in step .19 / .29, ours .46 and .45.
- One partial alone trembles as much as in the first group (1.9 dB) and more than in trained women (1.2).
- **When:** all through held notes.
- **What a body does:** nothing in a throat moves a whole region 10 to 20 times a second. That is a bleat. Real unsteadiness is slow (vibrato and below) or as quick as single cycles.
- **Guess:** "the harmonics feel off".

### 7. The radio is another woman on every note
| 1st over 3rd partial, dB | G#3-B3 | C4-D#4 | E4-G4 | G#4-B4 | C5-E5 |
|---|---|---|---|---|---|
| people, first group | 11 | 11 | 11 | 16 | too few |
| CoVox | too few | too few | 12 | too few | too few |
| radio | **0** | **2** | 12 | 19 | 29 |
| found | 15 | 14 | 16 | 15 | 15 |
- On low notes the 2nd partial of the radio is stronger than the 1st (-2 dB; people +4). Over C5 hardly anything but the 1st is left under 2 kHz, with the curtain above it. The found voice does not have this fault.
- I did not see this, the scale of the pictures hides it.
- **Corrected: which vowels carry it.** 1st over 3rd partial, dB: women singing pop (5 to 11 singers) / 9 trained women on scales / the radio now, on scales (- : too few):

| | ee | eh | ah | oh | oo |
|---|---|---|---|---|---|
| G#3-B3 | 29 / - / **17** | - / - / -3 | - / - / 2 | - / - / -7 | 28 / - / **13** |
| C4-D#4 | 30 / 36 / **20** | - / 12 / **4** | 3 / 0 / **-9** | 4 / 5 / **-3** | 24 / 19 / 16 |
| E4-G4 | 34 / 34 / 26 | - / 18 / 12 | - / -4 / **-11** | 10 / 7 / **-2** | 25 / 22 / 21 |
| G#4-B4 | - / 28 / 25 | - / 20 / 18 | - / 7 / **-5** | - / 21 / **13** | - / 24 / 18 |

| 1st over 2nd | ee | eh | ah | oh | oo |
|---|---|---|---|---|---|
| G#3-B3 | 6 / - / **-2** | - / - / 0 | - / - / 3 | - / - / -1 | 7 / - / **-5** |
| C4-D#4 | 12 / 17 / **6** | - / 0 / **-8** | 2 / 2 / -1 | 1 / -2 / **-9** | 10 / 11 / **2** |
| E4-G4 | 13 / 22 / 14 | - / 4 / **-7** | - / -5 / -4 | -2 / 2 / **-10** | 14 / 15 / 12 |
| G#4-B4 | - / 24 / **15** | - / 14 / **7** | - / -5 / -11 | - / 2 / -1 | - / 12 / 13 |
- **Up to D#4 every vowel is too heavy**, by 3 to 15 dB. So there it is the folds, or all mouths at once. Above that the 3rd partial is too strong in ah and oh at every height, the 2nd in eh and oh up to G4. oo is nearly right from E4 on.
- **The change with height is smaller than it looked.** On one vowel the trained women change with the note as well (oh +16 dB from C4 to B4, ours +16). Only ee and eh change more in ours (+5 and +14 against -7 and +8). The rest of the +13 comes from which vowels a song has on its high notes. CoVox has -2 on C4-D#4 for the same reason: two songs, few syllables there.
- **What a body does:** her folds stay thin and close gently down to the lowest notes, so the 1st partial stays on top in ee and oo and near the top in ah and oh. She does not open the mouth wider on low notes than on high ones.
- **Guess:** "part of it is feminine" and part is not: the heavy low notes are a man's. And "a bit like falsetto at times": the high ones.

### 8. M and N have a hole
- **What one sees.** From 1 to 2.5 kHz ours is white in M and N, sharply cut at both sides. In people one or two weak bars go through, near 1 and 2.3 kHz.
- With the disguise it is still -25 and -30 dB against -15. Recordings of trained women have no letters, so there is only the first group.
- **What a body does:** the nose and the closed mouth ring too. The sound gets duller, it does not get a window.
- **Guess:** "something stuck in their throat", a blocked nose. Weak: the radio has nearly the same hole and nobody said it there.

## The blind rounds
A script (`blind.py`) shuffled people and ours half and half, without labels. I wrote down a verdict and a reason for each, then opened the key. I had seen two labelled pictures before.

| Round | shown | hidden in ours | right |
|---|---|---|---|
| 1 | phrases, 1.6 s | room and hiss of recordings added | 16 of 16 |
| 2 | phrases | + a person's noise laid under, nothing over 5 kHz | 16 of 16 |
| 3 | .45 s in a note | the same, no curves of pitch and loudness (my first disguise had visible edges) | 15 of 16 |
| 4 | phrases, 1.1 s | + better noise, no trembling | 12 of 12 |
| 5 | partials as rows, pitch taken out | noise, trembling | 14 of 16 |
| 6 | the first .4 s of phrases | noise, treble over 5 kHz, trembling | **6 of 8** |
| 7 | the last .45 s of phrases | the same | 8 of 8 |
| 8 | .4 s around M, N, L | the same | 8 of 8 |
| 9 | .4 s around T K D P G B | the same | 8 of 8 |
| 10 | one spectrum in the middle of a note | noise | 14 of 16 |
| 11 | partials 1 to 7, .3 s in a note | also pitch and loudness | 14 of 16 |
| 12 | one spectrum under 2.4 kHz | noise, trembling | **10 of 16: guessing** |
- So **a single moment under 2.4 kHz is right. What gives ours away is time, and what lies above.** This fits the found voice: it was matched to averages, and an average has no time in it.
- Radio and found could be told apart in the first rounds (8 of 8, 6 of 8), by the drizzle over 5 kHz.

## What looked fine
- The tone of a single moment under 2.4 kHz (round 12).
- **Beginnings of phrases.** The treble follows the 1st partial after 17 and 15 ms, people 7 / 20. After a consonant without voice the voice is there in 5 ms, people 10 / 5.
- **L**: 11 to 15 dB down at 1 to 5 kHz, people 11.
- **M and N over 2.5 kHz:** -17 and -12 dB, people -17; over 5 kHz -15 and -15, people -13. In the pictures it looked as if hiss and curtain went on through a closed mouth. The numbers say no: they fall as they should, they were only too strong before.
- W and Y: the 2nd resonance bends in a curve, not in straight lines with corners. Seen, not measured: in ours it arrives within 80 ms and then stands, in people it often goes on for 200 ms and more. In ours the way out mirrors the way in.
- Bursts of T and K, and hisses, apart from what `typical-singing.md` says already.
- Partials that cross a resonance get stronger and weaker as they should.
- How far one partial sticks out over its neighbours (4.9 and 4.9 dB, people 4.4 / 4.7).

## What is uncertain
- **Seen and measured is not heard.** Nobody has listened to any of these differences alone.
- People's noise at 1 to 5 kHz is partly their microphones and rooms. The trained women in a quiet studio are the safer comparison: 36, 28 and 25 dB of voice over noise at 1-2, 2-3.5 and 3.5-5 kHz, radio 43, 36 and 34, found 42, 33 and 25. The tilt of the found voice's noise holds against both; under the disguise it is smaller (-5 against -15 / -10, AUC .95 / .87).
- The stillness of the pitch is half as clear against trained women as against amateurs.
- The women of the first group count as women because they sing no low notes. When a recognizer saw a letter is known within 30 ms, so the depth of M and N in people may be a little underrated.
- Ours is the dry voice of 16 radio songs, not the clips of the listening page, which had a room and a compressor. A compressor makes 3 worse, a room makes 5 milder.
- Rounds 6 to 9 have 8 pictures each. I learnt from round to round, so later rounds are not independent of earlier ones.
- Vibrato: ours has too few notes with it to compare how loudness and colour swing along.
- `looking-at-voices/ours.png` shows two moments, radio and found side by side: the drizzle over 5 kHz, the curtain, the wall at B and T, the hole at N, the beads.

Scripts in `tools/typical/`: `look.py` (reads everybody, draws), `blind.py` (the rounds), `beside.py` (people beside ours, labelled), `gives_away.py` (all numbers, many more than here), `away.py` (ours beside the pooled people; `away.py people` measures them again). Ours comes from `ours-now.mjs`.
