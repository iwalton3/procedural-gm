# The voices: an open review

Marks: [run] I measured it, [read] I read it in the code, [research] from a source I opened (links at the end), [memory] from knowledge I did not look up, [taste].
I cannot hear. Everything about sound here is measurement plus reasoning, so the listening comparisons matter.
"The sample" is 400 invented artist names; 103 have a singer, giving 429 sung songs with 73,714 sung notes (`work-voice/pop.mjs`).

**Not quite fresh:** my session started with project notes in it, including one listener's remark about the voices that points the same way as points 1 and 3 below. I used it for nothing, but do not count my agreement with it as independent. The numbers are.

## 1. How it works

1. A tune is written first. If the artist has a singer, the tune is fitted into one fixed range, MIDI 58 to 77 as sounded (B flat 3 to F5) (`radio/words.js:9`, `radio/v2/compose.js:97`).
2. The singer is thrown once per artist: one of two voices, one of four ways with words, a throat size within 2.8%, a seed (`radio/v2/singers.js:14`).
3. `lyrics.js` lays words on the finished notes. `fit()` (line 12) looks for the best match of heavy syllables to heavy notes, and a syllable may be held over several notes. The words are titles from the album's world, in English or in an invented language with its own sounds, endings and word order (`language.js`, `spoken.js`), or they are syllables that mean nothing.
4. `plan()` (`src/plan.js:66`) turns phonemes and notes into curves with one value per millisecond: three formants (resonances of the mouth, which make an "ah" an "ah"), voicing, breath, noise in six bands, pitch, loudness. The vowel lands on the beat and the consonants come before it.
5. Pitch is a slightly springy glide from note to note with late vibrato and slow drift (`plan.js:89-93`). `alive()` (line 53) makes each note a little different.
6. `pulseVoice()` (`src/pulse-voice.js:43`) makes the sound. For each cycle of the vocal folds it computes the spectrum that should come out (source times mouth), adds a matching phase, and stamps one pulse. This is not a chain of filters.
7. Breath is noise painted with the same mouth shape and pulsing with the folds (`pulse-voice.js:95-99`). Consonant hiss and the breath before a phrase are painted beside it (`src/hiss.js`).
8. `stream.js:75` cuts the song into breath groups and renders each one just before it is heard: mono, in the centre, some room and echo.
9. An older engine, a filter chain in the style of the Klatt synthesizer (`singer.js:14`), is still there for two voices that version 2 does not use.

## 2. What it does well and should not lose

1. **The vowel is on the beat.** Vowel onsets in a rendered song sit within 5 ms of the beat, consonants before it [run, 16 notes]. Many simple singing programs get this wrong and sound late.
2. **The way pitch moves is right.** The glide (`w: 31, z: .46`, `src/index.js:64`) is almost the model Saitou and others fitted to real singers (34.8 and 0.54) [research]. Its small overshoot is a large part of why it sounds sung and not played. Held notes sit within about 20 cents (hundredths of a semitone) of the target.
3. **Stamping pulses from a spectrum is the right engine.** Everything one hears is directly adjustable, nothing whistles or folds back, and it is quick: 25 seconds of voice took about one second, start-up and composing included [run].
4. **It avoids the usual electric buzz on purpose.** Regions of the sound drift separately in level and phase (`pulse-voice.js:20-32`), the treble is scattered (line 18), and noise comes from the same mouth as the tone.
5. **Louder is also brighter** (`push`, line 85). Many synthetic voices only turn up the volume.
6. **Restraint.** Vibrato only on notes over 0.8 s, about 0.4 semitones either way, and breaths about 22 dB under the vowels [run].
7. **The invented languages.** The same idea is always the same word, the sound inventory follows what real languages do, and the page can translate. I know nothing like it. It also sidesteps the hardest problem, being understood word for word.
8. **The mix leaves room.** The voice stands 3 to 13 dB above the band everywhere from 250 to 4000 Hz in three songs [run]. The band is not hiding the singer, so it does not excuse her either.

## 3. What could be stronger, most audible first

### 1. High notes turn into a flute, and that is the classical way to sing them
- **Now:** when a note rises above the lowest mouth resonance, the program moves that resonance to 1.03 times the note (`pulse-voice.js:63`, same idea in `singer.js:23`). That props up the fundamental (the lowest partial) alone.
- **One hears:** on high "ee, oo, eh, oh" almost a pure tone, hooty, with little edge. In the first chorus of voice38 the second partial is more than 15 dB below the first on 52% of the notes and more than 25 dB below on 45%. That song sits high; in the lower wdvmhj and 6mm5ds it is 26% and 3% over 15 dB. Over the sample, the warm voice spends 24% of its sung time more than 20 dB apart, the light one 17% [run]. An "ah" next door is not like that, so the colour jumps from syllable to syllable.
- **Research:** tuning the first resonance to the note is what sopranos do (Joliveau 2004, Garnier 2010). Musical theatre singers put it near the *second* partial in belt, up to about C5 (Bourne and Garnier's slides). Frič 2021 compared opera and pop women: opera strengthens the first partial, pop stays near the speaking mouth, with firmer fold contact and more energy above 5 kHz. So the code has a classical rule in a pop singer.
- **Instead:** make the factor a property of the style: 1.03 choral, about 1.5 for pop, about 2 for belt, never above roughly 1050 Hz. I tried it in a copy (`work-voice/proto`). With 1.5, the time spent more than 10 dB apart falls from 36% (warm) and 28% (light) to 0%. With 2.05 the second partial leads on over 90% of the time.
- **Beware:** in that phrase my version also lifts everything from 1 to 8 kHz by 5 to 11 dB, breath included, because the levelling (line 75) turns the voice up once the fundamental loses its prop. `husky` and `crisp` need new values. Above about D5, "ee" and "oh" also move closer together.
- **Tell:** listen to `work-voice/wav/ab_voice38_R1_1.03.wav`, `_1.5.wav`, `_2.05.wav` at equal loudness. Measure the first two partials over the range.
- **Effort** small to try, medium to tune. **Sure:** very about the cause, fairly about the cure. **Wrong if** listeners find 1.5 shouty or nasal at any setting of the rest.

### 2. All 103 singers are one or two people
- **Now:** two voices with throat sizes 1.37 and 1.24, varied by at most 2.8% (`singers.js:30`). Same range, same scoops, same breath, nearly the same vibrato for all.
- **One hears:** the same woman on every album. People need about 8% change in throat length to notice it at a low pitch, and about 18% at 640 Hz for small throats (Smith 2005). The two voices are 10.5% apart. Twelve invented singers singing one phrase differ by 2.4 dB per third of an octave within a type and 4.1 dB between types, while one singer with two different phrases differs by 9.3 dB [run].
- **Instead:** draw a *person* from knobs that already exist: throat 1.0 to 1.45, lightness of the folds 0 to 6, breathiness, vibrato (rate, depth, when), scoop, glide speed, the resonance rule above, and **a range of their own**, with men an octave lower. In a quick try (`work-voice/six.mjs`) four such people were 6.7 to 17.6 dB apart from each other and from today's voices, though part of that is that two sang lower.
- **Tell:** play two phrases and ask "same singer or not?" Today I expect guessing within a type.
- **Effort** medium: `VOX` levels and the instruments in the singer's register must follow. **Sure:** very. **Wrong if** people already tell two artists of the same type apart.

### 3. Words are torn in the middle by rests
- **Now:** `fit()` weighs heavy and light but never asks whether there is a rest *inside* a word (`lyrics.js:14`). `sounds()` for the meaningless ways does not look at rests at all (line 53).
- **One hears:** "ci — ni", as if the singer forgot the rest of the word. Joints inside words with a rest over 0.2 s: 18% in invented languages, 22% in English, 25% in Japanese-like and 35% in English-like syllables [run].
- **Instead:** a penalty in `fit()` when a syllable that does not begin a word follows a rest; in `sounds()`, end the word at every rest. One added term (1.5) brought 18% down to 10% and 22% to 9% [run]. The remainder needs the tune to give way: hold the note before the rest a little longer.
- **Tell:** the count, and reading the lyrics along. **Effort** small. **Sure:** very that it happens, fairly that it is a main reason why words and tune seem not to belong together. **Wrong if** listeners do not notice in a language they do not know.

### 4. One way of singing for every genre and every section
- **Now:** a verse and the last chorus differ by 3.6 dB and about 3 dB of brightness between 2 and 4 kHz [run]. Every phrase starts with the same soft ramp and ends the same way: 27 dB down in 37 to 47 ms (`plan.js:93`, `release: .05`). The singer never leans on the beat, while solo instruments arrive 10 to 30 ms late on purpose (`radio/band.js:50`).
- **One hears:** a choir member who sings shoegaze, house and bossa alike. Phrases stop as if cut.
- **Instead:** a small sheet per style and section: firmness of the folds, resonance rule, breath, vibrato, scoop, **kinds of beginning** (soft, breathy, hard, a few cycles of creak) and **kinds of ending** (cut, 150 to 300 ms fade into breath, a fall in pitch), and timing (dance on the beat, soul and lofi 15 to 40 ms behind) [memory for the exact values]. Verse near and breathy, chorus firm.
- **Tell:** play only the voice of three genres and ask which is which. **Effort** medium. **Sure:** fairly. **Wrong if** a sheet with strong settings is no easier to place than today.

### 5. Always one dry take, dead centre
- **Now:** `stream.js:75` can sing extra takes and a second voice. No song in the sample uses either (0 of 429) [run]. The voice has 10 to 22 dB less at the sides than in the middle, room included, in the three songs.
- **One hears:** a demo, exposed, with every flaw in front. Two takes are a standard way to thicken a voice (Sound on Sound), and small differences between them hide small faults.
- **Instead:** verse alone; chorus with two quiet takes left and right (-9 dB); last chorus with a third or sixth below, from `B.under` (`compose.js:103`), which exists already. Let "Kept back until ..." sometimes be the second singer.
- **Tell:** `ab_voice38_R1_1.5.wav` against `ab_voice38_R1_1.5_takes.wav`. **Effort** small. **Sure:** very that it helps choruses. **Wrong if** the takes sound like a chorus pedal, because they share too much; then give them other seeds for drift and timing.

### 6. Sung words lose their stress and their best vowels
- **Now:** syllables know whether they are heavy, but `put()` (`lyrics.js:20`) throws it away, so the singer cannot stress anything. `fit()` looks at beat and length, never at pitch or vowel. In English, 36% of notes over 0.8 s fall on a short vowel ("Siiiix"). "ee/oo" is as common on the highest notes (38%) as on the lowest (39%) [run].
- **One hears:** flat, even reciting, and pinched high notes. This makes point 1 worse.
- **Research:** in real songs, stressed syllables gather on strong beats, melodic peaks and long notes, and short vowels on short notes (Nichols 2009). Strong syllables on strong beats also help understanding (Gordon 2011).
- **Instead:** pass `heavy` through: +1.5 dB, a slightly longer vowel, a small scoop; light syllables shorter, with the vowel pulled toward "uh". In `fit()` reward open vowels on high and long notes and heavy syllables on peaks.
- **Effort** small to medium. **Sure:** fairly. **Tell:** the two percentages, then a comparison at the same words. **Wrong if** listeners hear only a louder syllable and no more sense.

### 7. "Time" held over three notes is sung "tie-ie-ime"
- **Now:** a held syllable repeats its vowel on each note (`lyrics.js:20`), and `plan()` runs the whole diphthong (a vowel that moves, as in "time") every time (line 81). The tracks show it returning to "ah" on each note [run]. It affects 557 notes in 87 English songs.
- **Instead:** stay on the first half until the last note, and move only there. The same for "ay" and "oh". **Effort** small. **Sure:** very. **Tell:** the track of the second formant falls or rises once. **Wrong if** nothing: this is close to a plain bug.

### 8. Words that do not want to be sung again
- **Now:** titles are the lyrics: "The Tea Trolley in the Quiet Carriage". Good titles, but noun phrases, with no "you", "I", or cry. Rhyme is not looked for; neighbouring lines share their last sound in 12% of cases, by accident. The most repeated line comes 2.6 times in a song [run].
- **One hears:** pleasant syllables, little to hum. In a language one does not know, sound is all there is, so repetition and rhyme count *more* [taste, with this support: simpler, more repetitive lyrics reached higher chart places among 14,661 songs, a correlation only (Varnum 2021)].
- **Instead:** give each song a *hook*: two to four syllables on the motif, open vowel on its longest note, the same words every time the motif is stated in the chorus. Let the second and fourth line end alike: `pick()` needs one more bonus. Allow "oh", "na na", "hey".
- **Tell:** after one hearing, can somebody sing back any syllables? **Effort** medium. **Sure:** fairly. **Wrong if** sing-back does not improve.

### 9. Every consonant moves the mouth in the same way
- **Now:** formant tracks are fixed targets smoothed by a fixed window (`plan.js:86`). So all consonants but G lean on the vowel equally (slope 0.60; 1 would mean the consonant is wherever the vowel is) and all settle about 27 ms after release [run].
- **Research:** B leans much more (0.73 to 0.80), D less (0.33 to 0.55) (Stephens and Holt 2011, with Sussman's values). W and Y differ from B and D mainly by moving more slowly [memory].
- **One hears, probably:** "me" with a trace of "mwee", W and Y close to B and D, a slightly mechanical diction.
- **Instead:** two numbers per consonant: how far it follows the vowel (M, B, P, F, V: .8; N, D, T, S: .45) and how long it takes (W, Y, R, L: 80 to 120 ms; stops: 40). **Effort** small. **Sure:** very about the measurement, only half about how audible it is in a mix. **Wrong if** solo "mi, wa, ya, ba" pairs are not told apart any better.

Smaller: the overshoot grows with the leap, so an octave jump goes 2.3 semitones too high for a moment [run]. Cap it near 1. Leaps of a fifth or more are 7% of all steps.

## 4. Directions, ranked by gain against cost

1. **A production sheet for the voice.** Points 4 and 5 together: when is she alone, doubled, in thirds, answering herself, a wordless "ooh" under the bridge, silent? Most of the machinery exists. The largest gain for the effort.
2. **A cast instead of a preset.** Ten to twenty archetypes, then variation around them, each with a range, a few mannerisms (always scoops, never vibrates, swallows endings), and a tune fitted to *that* range. Let a voice age over the albums. Medium cost. It makes "artist" mean something to the ear.
3. **Write the hook together with the tune.** Today the words arrive after the notes are fixed. Let a chorus begin from a short sung cell, rhythm and vowels at once, and let the tune add or drop a note for the words. That is how many songwriters fit words: nonsense syllables first [memory]. Medium to large, because it reaches into the composer.
4. **Unusual: let the singer be what she is, a computed voice.** Where the genre allows, stop imitating a person. One throat singing a whole chord; a vowel that slowly becomes the pad; the last syllable frozen and played as an instrument; a voice sunk in the wall of guitars in shoegaze, vowels only. The engine can do things no throat can, and nobody compares those with a human. Cheap per idea. I would do shoegaze, ambient and house first.
5. **Half-spoken verses.** Same phonemes, but pitch falling through a phrase as in speech, on a few chord notes. It makes the sung chorus feel like an arrival. Medium cost, and risky: speech exposes bad diction more than singing does.

**Tempting, but I would not:** a truer physical throat (folds as springs, the tract as a tube of sections), or yet more measured irregularity. It suits the spirit of the project, and the code is already rich there. But the main weaknesses above lie elsewhere: a rule of style, the choice of words, the arrangement, the casting. A physical model would also take away what makes this engine good, that each audible quality can be set directly.

## 5. What to cut or make simpler

- `open` in `pulse-voice.js` is used by no voice, and its own comment says vowels are better without it. It can go, and `spread` can stand alone.
- `pop`, `idol`, `low`, `high` are not reached from the radio code I have. If no other page needs them, `tractVoice` in `singer.js` can go with the last two. The unused `light: 5.5` of `idol` is worth keeping as a setting for the cast.
- The way "words that sound like English and mean nothing": I would drop it [taste]. The ear hunts for a meaning, it is torn most often (35%), and the invented languages do the same job better.
- About thirty settings per voice describe a throat. Most of them could be derived from five that describe a person: size, firmness, breath, brightness, steadiness.

## 6. What I did not look at, and what only ears can decide

Not looked at: composing and instruments, except where they touch the voice; `shout.js`, `scrap` and `shade`; running time in a browser; intelligibility (no speech recognizer here). My sample covers first albums, at most six songs each.

Only ears can decide:
- which resonance factor sounds like "pop" and which like shouting, and whether it should differ by vowel;
- whether the level drop of about 15 dB above 5.5 kHz, partly from `hollow`, sounds natural or dull. Frič found pop voices strong up there, but my measure is not comparable with theirs;
- whether the voice is too loud: points 1 to 3 would bother less if she sat 3 dB lower;
- how much torn words matter in an unknown language.

**Order I would work in:** 7 and 3 (small and certain), then 1 with a proper retuning, then 5, then 2 and 4 together.

## Sources opened
- Joliveau, Smith, Wolfe 2004, soprano resonances (abstract, introduction): https://www.phys.unsw.edu.au/jw/reprints/Joliveauetal.pdf
- Garnier and others 2010, high soprano range: https://www.phys.unsw.edu.au/jw/reprints/GarnieretalISMA2010.pdf
- Bourne and Garnier 2009, belt and legit (conference slides only): https://www.nats.org/_Library/ICVT7/ICVT2009_final2.pdf
- Frič, Podzimková, Jelínková 2021, opera and pop women (Czech; I read the English abstract and parts of the text): https://digilib.phil.muni.cz/sites/default/files/pdf/144819.pdf
- Smith and others 2005, hearing speaker size: https://pmc.ncbi.nlm.nih.gov/articles/PMC2346562
- Saitou and others 2004, pitch in singing: https://www.isca-archive.org/interspeech_2004/saitou04_interspeech.pdf
- Stephens and Holt 2011, consonants and vowels: https://pmc.ncbi.nlm.nih.gov/articles/PMC3110698/
- Nichols and others 2009, lyrics and melody: https://archives.ismir.net/ismir2009/paper/000084.pdf
- Gordon, Magne, Large 2011: https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2011.00352/full
- Varnum and others 2021, simpler lyrics: https://pmc.ncbi.nlm.nih.gov/articles/PMC7806124
- Sound on Sound, double-tracking vocals: https://www.soundonsound.com/techniques/double-tracking-vocals
