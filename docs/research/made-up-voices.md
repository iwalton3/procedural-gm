# Our singers beside many made-up natural voices

2026-12-28, evening. Izzie's idea: a text-to-speech model that makes up a new person for every description ("Moderately high pitched singing voice, natural, pleasant") has "good higher pitched tonality without any obvious defects", with "zero falsetto issues". "Each voice design voice is another person, but sounds natural, so it gives a good probability distribution to grade our singers against."

**What it is:** Qwen3-TTS VoiceDesign (Apache 2.0), run on Izzie's computer, offline. 96 clips, 8 descriptions of adult women with a high voice, two sentences, each clip another person (`experiments/made-up/voices.py`). They belong to nobody, so whoever builds may open them. For the radio only the pool counts, never one voice as a goal, and nothing of them is kept in the project. Four are on a private listening page beside ours, at Izzie's suggestion (below).

**What it is not:** singing. They speak, at 230 to 500 Hz, which is where our high singers sing. The model may have habits of its own (its treble over 9 kHz, how clean it is), and those would be learned as well. **The ear decides; nobody has heard the result yet.**

## How the grading works
`ours.mjs` has our singers sing the same two sentences on notes at the same heights, alone and dry. `beside.py` reads both in the same way: steady frames, every partial by itself, in three heights (255 to 330, 330 to 415, 415 to 540 Hz). For each trait: middle and spread of the made-up people, and in how many spreads ours lie off. A control of 32 other made-up people lies within one spread everywhere.

## Where ours lay outside [M]
| | made-up, middle [5, 95%] | J-trance `small` | first round ("falsetto") | bright women |
|---|---|---|---|---|
| ups and downs of the partials, .9 to 5.5 kHz, dB | 5.9 [5.1, 7.8] | **7.9** | 8.4 | **8.4** |
| step from one partial to the next, dB | 5.9 [5.2, 6.9] | **7.6** | 7.0 | **7.7** |
| 1st partial over the 2nd, 330 to 415 Hz, dB | 1.8 [-6, 12] | 8.4 | **13.8** | 11.1 |
| voice over noise, 3.5 to 5.5 kHz, low notes, dB | 8 [4, 15] | **16** | **17** | **18** |
| voice over noise, 1 to 2 kHz, low notes, dB | 22 [15, 27] | **31** | **31** | **32** |
| 5.5 to 9 kHz of all, dB | -34 [-42, -29] | -41 | **-44** | **-42** |
| quick changes of the partials, dB | 1.4 [1.0, 1.8] | 1.0 | 0.9 | 1.0 |

And the mean curve of tone: ours have a hump at 3 to 4.5 kHz, 7 to 10 dB over the others, and behind it a hole of 10 dB at 5 to 6. The others fall evenly.
- Izzie had said of three of our voices: "something strange going on with harmonics that I can't quite pinpoint, I'm inclined to blame throat dimensions, larynx, or nasal resonance". The first two rows are the best candidate: resonances so narrow that one partial is lifted and its neighbour lost, and which one changes with every note [guess, until heard].

## The search
`fit.py` turns 24 knobs of the voice (throat, folds, widths of the resonances, breath, the upper resonances, how freely things move) with a cloud of tries that moves and shrinks: 32 tries a round, 12 rounds, about 6 minutes. The grade is the mean squared distance in spreads, capped. Checked on four people and notes that the search never saw:

| | grade, new people |
|---|---|
| as she is | 1.51 |
| throat free (it chose 1.45) | **0.54** |
| throat held to 1.26 to 1.345, which was liked | **0.57** |

What both chose: resonances 1.4 to 1.5 times as wide (the third 2), upper resonances spread out (`crown.even` .7 to .9), breath from 1100 Hz up, freer partials (`stir` .7 to .9), a mouth that opens a little more (`jaw` 1.4 to 1.5), some sheen. **The throat is not what matters.** Still off afterwards: quick changes (-2.6 spreads on low notes) and 3.5 to 5.5 kHz (+1).

**Against it:** wide resonances with a strong first partial were "their throat is twisted" and "a nose" before, and breath from far down "the person is very ill" (`weight-and-size.md`). Those were other folds and one knob at a time.

## Men and warm women [M]
48 made-up people each (`voices.py ... men`, `warm`), graded lower down (`BINS`).

| | as in the radio | fitted | what was farthest off |
|---|---|---|---|
| men | 2.26 | **0.66** | far too clean (voice over noise at 2 to 3.5 kHz 21 dB, people 6), 13 to 15 dB too little over 5.5 kHz |
| warm women | 5.83 | **0.89** | far too clean above 3.5 kHz, the 1st partial 5 spreads too weak on low notes, partials as uneven as the others' |

Both searches also chose wider resonances (1.2 to 1.9), breath from 800 to 1000 Hz and spread upper resonances. For men it wanted a throat of 1.12; the one Izzie picked is .92 ("I think C is the best", the longer throat). So hold it there before anybody hears that. Settings: `experiments/made-up/found.json`.

## One person at a time
Izzie: "If you try to fit a particular voice clip with our parameters too, I can tell you by listening the kind of voice it is and where it sounds wrong compared to the reference too." `alike.py`: finds every sound of the clip (`tools/typical/phones.py`), has ours say the same sounds at the same times with the same pitch curve and loudness (`alike.mjs`), and searches for the settings that bring the partials nearest, moment by moment. Page: "Side by side", `listening/beside/`.

| typical one of | distance as in the radio | fitted | what no setting could mend |
|---|---|---|---|
| high women | 9.3 | 6.5 | 3.2 kHz 5 dB too loud, 1 kHz 5 too soft |
| warm women | 9.1 | 5.8 | **3.2 kHz 12 dB too loud**, 800 Hz 6 too soft |
| men, lighter | 7.9 | 7.0 | 4 kHz 8 dB too loud |
| men, deeper | 10.9 | 7.2 | **2.5 kHz 14 dB too loud** |

All four have a hollow somewhere between 2.5 and 4 kHz that ours cannot make: a resonance less, or a hole beside it. That is the next thing to build if Izzie hears it there.

## The rubber tube
Izzie on "Side by side" and "Voice clinic 8": fitted ones "raspy", "crunchy", and in all of ours "tube pipe", like "a rubber silicone tube, with air going through it, and a few servo motors that push different parts of the tube around". Better grades were not better voices. What the grade does not see, in 16 people of each kind and ours with the same words at the same times [M]:
- **The cut-outs on that page were our own fault** (`alike.py` let go of the voice before 70% of the consonants). Joined up, M and N are as strong as in people (`gaps.py`), and B D G V Z of women now close 14 to 20 dB *less* than theirs.
- Our mouth is not slow: the way from one sound to the next takes 15 to 30 ms, theirs 15 to 32 (`moving.py`). But a man's vowels are 20% less unlike each other and move 24% less inside, and where R L W meet a consonant all regions move within 5 ms of each other, in people within 20.
- **Vowels (`vowel-shapes.py`):** AH gets -.15 to .4 of the way from the mean vowel to where people have it, UH .2 to .7, a man's OW .66. The clear ones (AA, UW, IH) get there.
- **Above 4 kHz** a man of ours has 7 to 16 dB too little, and what there is is even noise that does not move with the mouth. In people there is voice up to 9 kHz, in bands that bend with every sound. The searches lifted that noise: "raspy". Warm women have 8 to 11 dB too much at 2 to 3.2 kHz.

`swap.py` exchanges the parts, so that the ear can say where the tube is; page "Which part is the tube?" (`listening/tube/`).

**Answered: it is in the shapes of our mouth.** All four clips with our shapes have it, two of them with the folds and the breath of a person ("almost like someone talking through a strange muffled thing"). The two with a person's shapes and our folds do not: "surprisingly decent actually, I at first thought that might have been the human sample". What is left there is a buzz in the consonants. The shapes as pictures (`listening/spectra/`): the 3rd, 4th and 5th resonance of ours are level stripes that no sound moves, those of people dive, cross and merge all the time.

## A mouth out of what many have in common
Izzie: "If we can get our singers with the general distribution of mouth shapes from the Qwen TTS voices, I think we might have genuinely cracked this." Everything here is a mean over many made-up people; no track, no table row belongs to one.

1. **480 people, six sentences** (`sentences.json`, 219 voiced sounds, all sounds of English but two). `phones.py` cut half of the high ones wrongly (it hardly knows voices that high): they are played to it slower now, and it may not hear silence where somebody is loud. 48% bad clips became 2%.
2. **`mouths.py`**: the shape of every sound at five moments, without the partials.
3. **`tracks.py`**: one set of tracks for all who say a sentence: seven resonances with widths, a hollow, and what is left over. A person only adds a size, a colour and small shifts. As near to the people as their plain mean (5.1 to 5.4 dB), but sharp and moving. It came out like a textbook without having seen one: "ee" of the warm women 367, 2875, 3281 Hz, "ah" 826, 1408, 2951.
4. **`rules.py`**: what a sound wants, and how much its neighbours pull at it at each moment. On sounds left out it misses the first five resonances by 1.9, 1.8, .8, .5, .4 half steps; with a fixed place for every sound 2.1, 2.0, .8, .5, .4; with the mean of all 5.6, 4.3, 1.9, .5, .4.
5. **`src/mouths.js`** makes tracks for any word out of it. A long note holds its middle. N M L V DH Z snap, beside stops the way goes on until the border. `level.py` takes off the colour that our pulses and breath add.

| [M] | people | beta | without `ring` | new mouth |
|---|---|---|---|---|
| shapes, dB from the person, own colour taken off (person to person: man 7.9, warm 7.4, high 8.0) | | 8.7, 8.4, 8.9 | 8.9, 8.6, 9.2 | **7.7, 7.2, 7.4** |
| movement at 2 to 3.5 kHz, dB: man, warm, high | 10.3, 10.7, 11.2 | 4.6, 8.4, 12.0 | 10.5, 13.1, 15.6 | **9.2, 11.2, 10.3** |
| 150 traits of held notes, middle distance in spreads | | 1.1, 1.5, .9 | | **.7, .75, .5** |
| words a recognizer gets wrong: man, warm, high | | 16, 9, 16% | | **7**, 8, 18% |

- **`ring`** was half of the tube: "the ring near 3 kHz that trained voices keep on every vowel", a stripe that no mouth moves. All singers have it.
- `clear` 1.2 (every sound 20% farther from the middle) and `wide` .7 give back what a mean over people takes away. Chosen by the movement, not by ear.
- Still too clean and too steady (`voice over noise` of a man at 2 to 3.5 kHz +5 spreads). Left alone: the fitted voices had more noise and were "raspy".
- **A swish** in a vowel: the regions of our treble flicker together (.3 to .5 in men and warm women, people .1), also with every random movement off, because the upper resonances only rode on the lower ones (`swish.py`).

## What exactly made the third row so good?
Izzie on the new mouth: it won for both women ("one of the most natural voices we have yet"), lost for both men (buzz, "a bit of a rubber pipe sound"), and the third row of "Voices as pictures" was still better, "especially for women". That row: the shapes of one made-up person, measured every 4 ms, press themselves on our folds and breath. `ladder.py` takes one thing away at a time, dB from the person in voiced sounds (warm, high, man) [M]:

| rung | | | |
|---|---|---|---|
| 1 every shape of the person, every 4 ms | 5.1 | 5.5 | 4.8 |
| 2 only in voiced sounds, S T K ours | 5.3 | 5.6 | 4.9 |
| 3 five moments of every sound, straight lines between | 5.6 | 5.8 | 5.1 |
| 4 the five moments as the mean of all who say it | 7.8 | 8.9 | 9.0 |
| 5 our rules, from text alone | 11.0 | 10.8 | 10.7 |

So five moments are enough, and the mean is the loss: 24 mouths on top of each other are nobody's. The page "Where does it break?" asks the ear.

**Mended on the way:** the air of H K T P ended at 5 kHz, 30 to 45 dB too little above ("a walkie talkie "over" signal"); a treble that repeats itself from turn to turn (alike .63 at 5 to 7 kHz in our man, people .45, the third row .34; `turns.py`) is the buzz of the men and the rasp on her high notes.

## Do people who speak higher have smaller throats?
Izzie: "Helium is a bad interaction between what is a reasonable speaking pitch and bad anatomy." `throats.py`: in this pool hardly. An octave higher goes with resonances 3% higher [-1, 7], correlation .15; throats differ by 9% to either side at any height. But all of them were asked to be high, so it says nothing about high against low voices. The reading was tried on ours with known throats: it gets their order right and 60% of the distance.

## The space of the people (night of 2026-12-28)
Izzie: "my guess is there's a pattern between that various params that holds between voices, but a simple average causes out-of-distribution issues". Asked of 2,304 made-up people who read 96 texts of our lyrics (768 men, warm, high; `lines.json`), tried on 696 people and sentences left out; each person is guessed from every other word, the rest foretold. `space.py`: rules for every sound (what it wants, pull of the neighbours by class, moment and length, pitch, loudness) plus R directions in which people differ. [M] = measured by the scripts named.
- **There is a pattern, and it is small and simple** [M]: peaks in the right place .49 with the mean of all, .51 with 2 numbers a person, .53 with 4, .55 with 8, .56 with 24 (1 = exactly). People shift all their sounds alike: directions of their own for every sound add nothing (.55 with 8 as well).
- **The average is out of the distribution, also in a fit** [M]: fitted straight to the spectra, the rules came closest in dB (5.9) by making every resonance wide (the third 2,700 Hz); peaks stood out 1.6 to 2.1 dB at 2.5 to 4 kHz, in people 3.8 to 4.9. A wide peak is never quite wrong. **dB must not be the judge.** Now every sound first gets a sharp mouth of its own, and rules and persons learn from those mouths: widths 150, 180, 240, 370, 430 Hz, peaks .79 as strong as in people (`agree()` in `space.py`).
- **Formulas can carry it** [M], dB from the person in voiced sounds, warm / high / man (`between.py`, sentence and people never seen): measured moments 5.1 / 5.2 / 4.7; the same moments as 32 numbers of the page 5.8 / 6.0 / 6.0; rules from text + eight numbers for the person 7.7 / 8.3 / 9.1; rules + network 7.2 / 7.9 / 8.8; the mean of all 8.2 / 9.4 / 10.2; the rules of the engine 10.2 / 10.2 / 10.2. (B D G are ours here, so these differ a little from the ladder.)
- **What a sound does of its own** beyond rules and person [M] (`beyond.py`): 2.6 half steps in the first resonance, 2.1 in the second, most of it for the whole length of the sound, neighbours only a little alike (.2 to .35), the resonances independent of one another. A network of 331,000 numbers that sees three sounds before and after foretells 13% of it. Part of it is our measuring. Rolled with dice for every sound at full size it breaks words ("jailers" for "chairs" is there without it too, "stars were ferly" only with it).
- Found on the way: scripts read only the first digit of a text's number; the zero of a space without a centre is not the mean (a first "9.0 to 5.9 dB" was wrong, the honest mean had 6.5).

### What the ears said, and what came of it (night of 2026-12-29)
Izzie, blind: measured > the same as formulas >> rules from text >>>> rules of the last page (warm); the same order in the high voice, with the dice last; in the man measured > old rules > new rules. "A bit more natural than A, mainly the fundamentals of the harmonics". So formulas carry it, and what is lost is lost between the text and the mouth.
- **The fundamentals** [M] (`partials.py`): the lowest partial moved .69 (warm) and .80 (high) as far as in the person and with .65 and .61 of agreement; the formulas had .83 to .91 and .80 to .83. It follows how loud and how high the voice is at that very moment, swelling or fading, and every person does it a little differently; the rules knew one value for a sound. With pitch, loudness, their slopes, stress and the place in the phrase at every moment, and rules of their own for a vowel before R, L, M, N (space.py, 16 numbers a person): .86 and .75 in the warm clip, over all people .66 and .70; 6.4 dB, peaks in place .59.
- **The dice are right** [M] (`dice.py`): 696 people drawn for each kind have the same means and spreads of partials 1 to 8 and of the treble as the people, and are as unusual as they are (middle 2.6 against 2.6, one in a hundred 5.0 against 5.6). The "bonzi buddy" of the page was a heavy voice at the pitch and with the melody of a very light one: pitch foretells 5 to 21% of a person and is now part of the dice.
- **"Static breath"** ("a walkie talkie") [M] (`breathy.py`): between two sounds with voice people's voice goes on through an H (93% of its time in warm women, 100% in men), ours was switched off (27%, 7%) and the hiss was 6 to 10 dB too loud over 3 kHz; the burst of a sung K was 8 to 16 dB too loud at 1 to 3 kHz and 7 to 13 dB above. My earlier mend, more treble for that air, was the wrong way. Now `murmur` in `plan.js` and K at .6 instead of 1.4.
- **A new person in every phrase**: the dice of the new mouth took the seed of the phrase. "Raspiness from 9-12 seconds" began with the second phrase, at 8.6 s. A singer needs one seed.
- **In the engine** (`mouthIn()` in `src/mouths.js`; table of `table.py`, tint of our folds taken off by `colour.py`; the same numbers as space.py: `same.py`): 8.9 / 8.4 / 8.8 dB from the person, all of it from text (the last mouth 10.2). In songs a recogniser that does not know the text gets 30% of the words of a warm woman wrong and 34% of a man's (beta 44 and 43; `sungwords.py`, six verses), whoever the dice draw; her partials lie within .7 spreads of the people (beta up to 2.1; `within.py`).

**Somebody new** (blind, 2026-12-29): the space of the people won all three songs against the beta, "B!!!!", "the best male voice I have heard so far from the engine"; spoken, the parametric person from text was "pretty good, a promising one to build on", a woman of the dice "really good". Left: "a plugged nose" (warm women), "buzzy in the throat" (man, the high voice singing low). What was found [M]:
- **Buzz**: I had taken the chest resonance out (half a dB nearer to the people), and with it what keeps the treble from snapping together: the treble of the warm voice pulsed .77 to .89 deep once a turn, people .54 to .56, with the chest .50 to .60 (`turns.py`). From 1 to 5 kHz every turn was too like the last one (man .89 at 2 to 3.5 kHz, people .76): people have breath there, men from 1 kHz on (`AIRY`).
- **Resonances a little too wide**: a mean over many mouths blurs. Peaks stood out 6.2 dB at 200 to 700 Hz in the warm voice, 7.1 in people (`peaks.py`); a wide first resonance is the mark of a nasal voice, and wide ones die away between two turns, which is buzz: with .65 of the width the man pulses .49 .55 .58 .65 below 5 kHz, people .49 .56 .64 .67 (`NARROW`).
- **M and N too soft**: against their vowels +3.5 and +2.0 dB in warm women, ours -2.2 and -2.3; high women 2.9 dB too soft in M; men were right (`bysound.py`, without the loudness being copied). `tune.loud`; their noses are open, so M and N no longer press the folds shut (`SHUT`).
- The recogniser: 34 and 37% of words wrong with all of it (30 and 34 before, beta 44 and 43; about 3% of chance).

**Nose and throat** (blind, 2026-12-29): the repair won one pair of four ("noticably better", the pillow song) and lost three (raspy, more rubbery, more robotic); the man's buzz "may honestly not be pathalogical". The same words were wrong in every version: bed, left, there, know, always, I, down. Izzie: "I'm beginning to suspect that the process that converts vowels into harmonics is not working right in some of these", then "interrogate the contours and harmonic shapes in the Qwen voices vs our parametric fit especially for vowels", then "when we try to adjust the pitch something else needs to change for the voice to stay natural?". What was found [M]:
- From the table to the sound: the partials that come out are those the table wants, mostly within 2 to 3 dB. The conversion works.
- The shape: what 32 numbers leave over in the middle of 9,600 vowels stays under 1.5 dB in every region, without a pattern (`shapes.py`). The formula can draw them.
- **The pitch**: a part of the voice goes with the number of the partial, not with Hz: with it the second partial is missed by 5.0 dB instead of 5.7 (man), 5.5 and 5.9 (warm), 5.6 and 6.3 (high) when people are a third of an octave and more off their usual pitch (`withpitch.py`). The folds move with the note, the mouth does not. Now seven numbers of a mouth are the folds, at the partials 1 2 3 4 6 9 14 (`folds()` in `space.py` and `src/mouths.js`). In people and texts never seen the gain is modest: at half an octave and more above the usual pitch the second partial is off by -.4 dB on average instead of -1.1, the scatter is the same (`offpitch.py`).
- **Two vowels under one name**: "one" and "the" are both AH in our dictionary. People: 766 1639 Hz long and stressed, 546 1809 in "the" (warm women); the rules made 786 1852 of the first: "one long hair" was heard as "wen won him". Now AH and AX. Long sounds also teach the rules more.
- In songs a recogniser gets 33% of the words of the warm woman wrong and 31% of the man's (beta 44 and 43).
- A ladder from speaking to singing with one and the same measured mouth (`tosing.mjs`, `given.py`) waits for Izzie's ears.

**From speaking to singing** (2026-12-29): one measured mouth on five rungs from speech to song. The nose was plugged on the first rung already, spoken, with the mouth of the person ("sounds like nose is plugged"), while the same kind of mouth pressed on finished sound had been "nearly as good" as the person. So engine against filter, sound by sound [M]:
- **The veil**: `veiled`, a constant breath of the old voices, hissed whatever the mouth did: 8 to 9 dB too loud over 5 kHz in M and N, 4 to 7 in L R W Y, 3 to 6 in vowels, in every singer of the last pages. Without it 0 to -3 dB. The space has its breath from `aired()`, so `veiled` is 0 there now.
- With it out the engine misses the vowels of the person by 5.4 to 6.0 dB, the pressed one by 5.1; chest and random walks make up the rest.
- The recogniser on six sung verses: 27% of words wrong (warm woman), 32% (man); beta 44 and 43.
- The pitch adds a second fault ("pitch shifted", "strange on the higher notes"): real singers are being measured for it.

**Under the cloth** (blind, 2026-12-29): the veil was not it, with and without it "identical"; the same mouth pressed on finished sound was free of the plugged nose. Averages over whole sounds were the same within 1 dB, so partial by partial [M]:
- **The valleys were filled.** In the N of "down" the table wants the third partial 39 dB under the first, the person has 40, the engine gave 26 (second 15 instead of 22 to 24). A pulse whose folds open slowly (`swing`, `phase`) begins before its zero, and all but 64 samples of that were cut off, for every voice without `folds`. With 400 samples 38 dB. The tint of the table had been set with the cut pulses and had to be measured again. The singer of "One long hair" has `folds` and so always had whole pulses: when I compared table and sound in her alone, all was well, and I took it for true of everybody.
- **The time within a turn**: in warm women the lowest region sounds .70 ms before 400 to 900 Hz and the treble together with it, ours .16 after it and half a millisecond late; high women nearly right, men between (`when.py`). `late()` in `src/mouths.js` turns the phases; not judged yet.
- At the borders of M N L jumps or straight lines make no difference in numbers; straight lines now, as they need less code.

**The valley** (blind, 2026-12-29): whole pulses and earlier treble make no difference anybody hears. **Sing, not speak** (blind, same night) [M]:
- **Phases are innocent.** The harmonics of a made-up woman, turn by turn as loud as hers, with the phases of our engine, or all in step: "no major problems", "excellent" (`phases.py`). The same sentence out of our engine with her own measured mouth: "the plugged nose". (On the page that clip was called her own voice by mistake.)
- **Where it can get lost** (`halfway.py`, how far the harmonics are from hers in vowels, dB at .1-.5, .5-1.2, 1.2-2.5, 2.5-4.5, 4.5-9 kHz): only five moments a sound .3 .8 2.3 3.4 3.8; as our 39 numbers draw them .4 1.6 3.1 4.8 5.1; out of the engine 1.6 2.5 4.6 7.3 8.0. In the treble the chest and the drift of the regions do most of that, under 1.2 kHz no single part does (`tint.py`).
- **Treble**: when people speak higher or longer theirs stays where it is within 1 dB, ours climbed; with the dice and the EQ of the song on top one singer had 18 dB too much over 6 kHz ("extremely raspy"). `level()` puts it where people who say the same words have it (`usual.mjs`, then `sungtreble.py` until it stays: within 2 dB in three songs).
- **Breath**: `sung` gives the likeness from turn to turn of real singers (women .95 .89 .60 against .95 .89 .58).
- **The EQ of the song** colours the singer: 5% of the songs with words add 7 dB at 7.5 kHz, 5% take 7 off (`tones.mjs`). The singer with the plugged nose had less at 250 Hz and more treble, the one without had the opposite.
- **All answers so far against measurements** (`verdicts.py`, 29 clips of women called nasal or plugged): weaker second partial, more at 2.5 to 6 kHz, less noise between the partials. Many numbers, few clips: leads.

**In the night** (29 December, 02:44 to 03:20; measured, nobody has heard any of it) [M]:
- **A step under the voice.** `strength()` took 20 dB off everything under 90 Hz, at once. A pulse is only 23 ms long and cannot draw such a step: it rippled up into the lowest harmonics, differently on every note. Steady vowels (`steady.mjs`): first harmonic -1.1 and second +1.8 dB at 207 Hz, +.5 and -.3 at 246, in a man at 105 Hz the first -5.1. Without the step .2 dB. In every page so far, in all three kinds.
- **Folds that follow an averaged note.** How strong the harmonics 1 to 4 are goes with their number, but it was read from the pitch smoothed over 420 ms: after a leap of a fourth the first harmonic was up to 4 dB off for a fifth of a second. `mouths.near` reads it from the pitch itself.
- With both, the engine against its own formula in moving speech, warm women, harmonics 1 2 3: 1.4 2.0 2.6 dB before, .9 1.4 1.8 now; reading a known sound back misses .3 .6 1.0 already. The sentence of Halfway: 1.0 dB off below .5 kHz instead of 1.6, 2.3 instead of 2.5 up to 1.2 kHz (the formula: .4 and 1.6), above it as before.
- **`level` took too much.** Its goal came from people who speak the same words lower than our singers sing them. Vowel by vowel at the same pitch (`sungshape.py`, long vowels only) women had 3 to 4 dB too little from 2.5 to 4 kHz. Izzie on the clip that had `level` alone: "muffled". The goal is now moved until the difference is under 1 dB from 1.2 to 9 kHz in all three kinds. Without `level` the only big fault is 6 to 9 kHz: 7 to 10 dB too much.
- Single vowels that seem off by 5 to 8 dB (second harmonic of IH too strong, 3 to 5 of IY too weak) are mostly the mean of people whose resonances lie in different places against ours, which lie in one.
- **A grain that stands still** (`jagged.py`): in people who speak a harmonic lies 4 to 6 dB off the mean of its neighbours, and that changes all the time; in our held notes it stays. I took that for a fault. **Real singers have as much of it on held notes, trained ones more** (`grain.md`, 42 women, 23 men). What does differ is the part that is the same whatever is sung: over 4.5 kHz 5.3 dB in ours against 1.2 to 3.9 in women, 2.5 against .5 to 1.5 in men. The chest makes it, one fixed response that all our singers share. Now a lighter one for the new singers (`LIGHTER` in `pulse-voice.js`). Nor is it the plugged nose by itself: the songs of Somebody new had no chest and had the nose. (Of all women's clips Izzie judged, those called plugged had the more fixed grain from 1.2 to 4.5 kHz in 73 to 77% of 26 pairs, by very little: a weak lead.) The first version of `jagged.py` was wrong over 6.5 kHz.
- Buzz with the lighter chest: the treble pulses at 3.5 to 5 kHz .66 deep in warm women (people .56, the chest before .63, none .97), .71 in men (.67, .71, .99). Words wrong for three singers: with the chest of before 31.1 34.1 32.9%, none 30.9 31.8 32.6, lighter 31.0 32.7 32.7.
- Tried and taken out again: bands of 260 Hz that come a little early or late instead of a chest. No grain at all and exactly the pulse of people, but 2 to 3.6% more words wrong.
- **Held notes that move** (`mouths.alive`): resonances 1 to 4 wander by .2 half steps and sway with the vibrato as in real singers (height.md, 5). No difference to the recogniser.
- **TH** begins silent after a pause or a stop and opens at once, does not close after N, and dips only between vowels (`COURSE` in `plan.js`). **NG** was N everywhere (`ringing()`). In K after a vowel people fall silent 20 ms earlier. A recogniser gets 2 to 3% fewer words wrong with NG and the earlier end, nothing from TH.
- **All of it in the radio** (`HUMAN`, off): 14 sung verses in English, kind and person by the dice: 34.8% of words wrong and 14.8% of letters, beta 46.3 and 21.4. 21 singers of all genres: no outlier in colour, but the EQ of the songs still spreads the women's 6 to 9 kHz by 6.8 dB.
- **A machine instead of Izzie's ears does not work** (`machine_ear.py`): the layers of the recogniser on this disk, with a direction from "our engine speaks" to "a made-up person speaks", put the picked clip first in 46 to 64% of 71 blind pairs, depending on the layer; learned from the picks themselves and tried on other pages 46 to 63%. Chance is 50, give or take 7.

**One mouth for the pulses, the breath, H and a whisper** (29 December, Izzie's idea; measured [M]):
- **Open folds move the mouth.** Whispered vowels have their first resonance 37% higher in men and 30% in women, the second 9 and 8% (nine vowels, whispered and spoken: Sharifzadeh, Ardekani and McLoughlin, "Comparative Whisper Vowel Space for Singapore English and British English Accents", APSIPA 2015, tables I and II). A whisper with the resonances of the voice sounds like one with a squeezed throat.
- **H is the coming vowel, whispered** (`sighs.py`, 43 H for each kind, `mouths.sigh`). In people two H differ by 4 to 5 dB in every region, because each has the shape of its own vowel; painted from a table ours differed by 1 to 2. Through the mouth: 4 to 5, correlation with the people's from 1 to 4 kHz .7 (.4 before). After a voiced sound the folds never stop: under 600 Hz they are 5 to 10 dB softer in the middle of an H, over 1 kHz 10 to 20.
- **A throat does not end at its seventh resonance** (`mouths.crest`). Seven low passes in a row fall by more than 80 dB an octave above the last one; vowels stopped at 11 kHz. People of the speech model are as strong at 10 to 11.5 kHz as at 9 (their files end at 12).
- A fit region by region can be right on average and wrong at every moment: the whisper had the mean spectrum of a real one, and a bright band at 800 Hz that stood still under all vowels. Look at the picture too.
- **The folds gate only a part of the breath** (`against.py`, 14 people of each kind; `mouths.chink`). Power of the breath once a turn, people: .14 to .24 at 1 to 2 kHz in women, .35 to .58 in men, .55 to .9 over 7 kHz; twice a turn .02 to .05 low, .2 to .4 high, more than any plain wave has. That is a steady stream through a gap that never closes and short gusts through the rest. One wave of the same depth everywhere (`gate` alone) was too deep below 5 kHz in warm women and too round on top.
- **Breath hardly follows the voice**: from vowel to vowel a dB of voice is 1.2 to 1.4 dB of harmonics at 1 to 3 kHz and .3 to .7 of breath.
- What is left when harmonics are taken out is breath only above 1 kHz. Below, it is mostly their unsteadiness: our folds alone, without any breath, leave as much there as the whole voice.

**P, T and K** (29 December, 129 clips of three kinds, `bursts.py`, `closures.py`) [M]:
- **There are two K.** Before IY IH EY EH AE Y the click has its energy at 2.8 to 3.6 kHz (men 2.1 to 2.8), before other vowels at 1 to 1.5. One mean over both is noise everywhere: "the tongue parallel to the roof of my mouth". Before a sound without voice, or a pause, K and T are 6 to 10 dB softer.
- **A shut mouth is not silent.** After a voiced sound the low voice falls by about 10 dB in 10 ms and then stays at -45 to -50 dB. Without it: "a bunch of pressure building up right before the release".
- They open at .35 (T), .43 (K) and .54 (P) of the sound before a voiced one, at .6 to .75 before others; the voice is back at the border of a vowel, but 4 to 36 ms late in R L W Y.
- Resonances in a row multiply: where two of them meet the air came out 5 to 13 dB too loud when each was compensated by itself.

**Real singers instead of the speech model over 3 kHz** (29 December, `mouths.real`, `tools/typical/ourtop.py`) [M]:
- The speech model's people are 10 dB stronger at 9 to 11.5 kHz than at 6 to 8.5; that is so in 0 to 2% of real people, whose treble falls from 8 kHz on. And they lack the dip at 4 to 6.5 kHz that every real voice has. Everything that was fitted to them had both: women 13 to 15 dB too much at 4.5 to 5.5 kHz, men 15 to 19 dB at 8.5 to 11.
- A squeezed throat has the same fault: in the tube of `anatomy.md` it fills the dip at 4 to 6 kHz and makes the valleys above shallower.
- Noise is not what makes a treble unsteady: at 7 kHz the breath of real singers lies 2 to 3 dB under their pulses, which differ a little from turn to turn. Turning harmonics into noise from 4.5 kHz on (`mist`) made it grainy.
- One curve for everybody does not work: the dice throw our treble 13 dB apart, people differ by 4. Each singer is measured on twelve vowels and moved.

## The body finder, and what our singers lacked from note to note (29 December, evening)
Izzie: "There's something missing still in the vowels and notes changes in how they adjust the modeled voice." And: "Last, Bed -- sound odd", "chair, long hair, you're always -- these sound feminine, it could also be the frequency".
- **The finder** (`experiments/singing/finder.py`) runs a voice model backwards: length of the throat, upper resonances, widths and colour of a person, R1 to R3, slope and first partial for every 10 ms. On tube throats that never were R2 and R3 come back within .1 to .5 half steps, R1 within .2 to .5 up to 460 Hz and 1.2 above [Y]. On our own singers the 4th within 2%, R2 R3 within .3, R1 within .5 to .8 [Y]. Slope and first partial do not come back well.
- **Real singers in songs:** `bodies.md` (a helper behind the wall, 30 singers, ours on the same words and notes).
- **"last" and "bed" are the lowest notes of that song, "chair", "hair" and "always" the highest** [M]. On low notes R1 of our women lay 4 (EH) and 5 (AE) half steps higher than in women who sing, on high ones EH fits. And low notes were sung as hard as high ones.
- **R4 lies further over R1 to R3 in people than in ours**, in real singers and in the speech model alike: against the size that R1 to R3 ask for 4000 to 4100 Hz, ours 3640 (high), 3720 (men), 3800 (warm) [M].
- **New switches, all off** (`mouths` in `src/pulse-voice.js`): `effort` (dB more for an octave up: brighter, and part of it louder; `HARDER` in `src/mouths.js` holds what 10 dB do to the partials), `opens` (R1 goes with the note), `longer` (R1 to R3 of a longer throat), `throat` (R4 and the distance above it), `starts` (vowels begin strong), `slow` (the mouth takes longer), `front` (R2 of UW). `span`: low and middle key of the tune.
- **A recogniser, same 36 singers and verses, words wrong** (`heardwords.py`): beta 37.2%, lungs and slower mouth 35.8, with the places as well 34.3 to 34.6. Twice as much wandering in held notes (`alive: 2`, nearer to what was measured in people) cost 3.5 points and is left out.

## Talking from plain text (29 December, night)
- **Times** (`experiments/made-up/prosody.py`, 2,304 clips): a length for each of 39 sounds, times factors for stress (vowel 1.36, consonant before it 1.35), the last syllable of a phrase (2.6, less when stressed), small words (.82), clusters (.83). What the rule leaves: a factor of 1.5 up or down, much of it the borders of the aligner. People differ in tempo by 11%.
- **Tune:** the mean over many people is nearly flat (spread 1.2 half steps), one person moves by 3.5: people put their accents in different places. So a rule for the mean sounds dead. Built: a slope of 2.6 half steps down a phrase, a bump on 60 to 85% of the stressed words with a size out of the dice (middle 4, spread half), and an end. Against people: spread 2.7 (3.5), step from syllable to syllable 2.1 (1.9).
- **Ends** (480 more clips with questions, commas and exclamations), last syllable, half steps against the middle of the person: statement -4.6 [-7.8, -1.7], question with what or who -4.0, yes or no question +.9 [-3.1, 4.2] (only about three of four go up), comma -.9 [-4.2, 2.8], exclamation -4.3.
- **A recogniser**, 36 texts, words wrong: ours 9.6%, eSpeak 14.2%; the speech model itself 1.6% on 30 of them. Slower is clearer (rate .92: 11.2 against 11.9).
