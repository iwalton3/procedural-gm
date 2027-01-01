# How the hard consonants work, what arrives at best, and whether to model the mouth

30 December 2026, branch `consonants-how`. [R] read in the source, [S] only seen in a search result, [M] measured here, [G] a guess.

**In short.** Consonants at the end of a syllable are hard in good speech, harder when sung, hardest under a band. But that is not what holds ours back: made-up people who *say* lines nobody can guess, over the same band and not louder than our singers, are written down nearly right by the recogniser (29 of 32 words), ours are not (5 of 32), and not much better alone. A model of lips and tongue is not the next step; finding out what those people do that ours do not is.

## 1. What moves, and what the ear uses
Last column: right answers of native listeners for clear, released consonants at the end of a syllable, in babble as loud as the voice, and what they said instead (table II of [1]) [R].

| sound | what happens | what tells it | people hear it right |
|---|---|---|---|
| P B | lips shut, 100 to 150 ms with the way there [G]; nothing in front of the noise, so it is soft and wide | bend of the resonances downwards, a dull burst | P 50 % (T 16, K 14), B 35 % (V 15, D 10) |
| T D | tongue tip shuts behind the teeth | bright burst over 4 kHz | T 77 %, D 43 % |
| K G | tongue back shuts, further in front before EE | burst at the second resonance, 1 to 3 kHz, and a longer one | K 63 % (T 13, P 11), G 35 % (V 14, D 9) |
| F TH | lower lip at the teeth, tongue at the teeth: weak wide hiss | hardly the hiss, mostly the resonances beside it | F 45 % (TH 13), TH 19 % (F 31) |
| M N NG | nose open, mouth shut somewhere; the nose opens already in the vowel [2] | the bend into it, little else | M 56 % (NG 14, N 12), N 60 % (M 13, NG 10), NG 35 % (N 25) |
| L R | tongue tip or whole tongue, slow (100 to 150 ms [G]), never shut | second and third resonance | L 71 %, R 84 % |
| T + R | one movement of one tongue: the hiss of the T is made while it is curled already; native listeners are slower to recognise "train" without that hiss [3] | hiss that sinks, low third resonance | near 100 % in quiet |

- **P T K against B D G is hardly ever lost by people:** B as P 1 %, D as T 3, G as K 1 [R]. Their vowel is longer before B D G and the voice goes on [G for why]. Ours lose it: in the eight lines heard today "cart" was "card", "cub" "cup", "bag" "back", "ride" "right". That is our fault and not the ear's; the length of a vowel is given by its note, so the voice while the mouth is shut has to say it alone.
- **Movements overlap.** A stop's movement takes 50 to 100 ms, a vowel's about twice that [S, a review of task dynamics]; one model gives stops 12, hisses and L N 10, vowels 6 swings a second [4, R]. Tongue tip, tongue back, lips and nose do not wait for each other.
- **"Sing on stage"** needs NG, S, T, EY, JH, H in a row, four changes of place. In 142 ms for three of them nobody could say it; the notes are frozen.

## 2. Sung, and with a band
- Listeners wrote down 72 % of the words of songs of twelve kinds; pop near all, the loudest metal none; how loud the singer stands, syllables per second and reverberation decide [5, which quotes the study, R]. Those words had their context. Without it 10 of 16 last stops, as today with `between`, is not bad.
- Single words, sung and said by the same people: about seven times the errors when sung, three quarters of them in consonants [S].
- P T K between sung vowels: 57 to 81 % right on low notes, P down to 18 % high up (then heard as T). **Strong bursts 91 %, weak ones 76.** A mouth shut for 260 instead of 60 ms helps in a hall (about 10 points), hardly in a dry room; noise takes 10 to 45 points. Singers are shut for 75 ms, talkers 85, reciters 94, and up to 300 when it matters [6, R].
- L M N V: 70 % before a vowel, 57 % after one; a man 70, a woman 57; 200 ms instead of 20 gives up to 25 points, a band takes up to 40 [7, R].

**What follows for us:** more burst and more silence are right when sung, even over what talkers do, as long as the burst belongs to its vowel ("louder and less joined"); M N L V after a vowel should get time before anything else; the voice in a shut B D G matters more than we thought. **What we cannot expect:** last B D G, TH, NG and M against N without context, with a band, in every line.

## 3. How much arrives when a person says it
Eight new lines in the manner of `between` (same tunes, same kinds of last stops), said by made-up adults (`ceiling-say.py`, 288 takes, 233 with every word right for the recogniser, so choosing among them flatters them little), one take each in the place of our singer: same desk, room, band (`ceiling.py`, `ceiling.mjs`). Voice over the band: 5.7 to 12.6 dB, ours 6.5 to 13.4. The recogniser, words that carry the line, of 32, and letters wrong:

| | with the band | alone | ours without tune, at the height of talk, alone |
|---|---|---|---|
| people, talking | 29, 11 % | 30, 9 % | |
| ours as in the radio | 5, 56 % | 3, 41 % | 9, 33 % |
| ours with `between` | 5, 62 % | 7, 33 % | 11, 32 % |

- The band is not what hides our words from the machine, and the tune is only a part: at the height of talk ours are still at a third of what people reach. Consonants alone cannot be it, since vowels go wrong as well ("fig" "tick", "bite" "bag", "shed" "shad").
- **Mind:** it is a machine that learned from talk; a listener got 10 of 16 last stops from lines of this kind, of which it gets next to nothing. It says where to look, not how bad it is. People here talk or half sing, not on the notes; as a whole they were made up to 20 % slower or faster, words were not moved: half of the vowels lie within 55 ms of their note, the worst (m1) 360 beside it. Their sound ends at 12 kHz.
- **A listener, blind, four lines each:** people 15 of 16 of the words that carry the line and every last stop; ours (with `lasts` and `runs`) 7 of 16 words and 8 of 16 last stops. "Like they arrived more like gestalts than things to untangle." So the machine exaggerates, but it points the right way.

**The next step this points to:** the made-up person's own timing in our voice, then their mouth in our timing (`experiments/made-up/given.py` can do the second), the same eight lines, one thing at a time: which of them brings the words back?

## 3b. Where the words get lost: the timing
The same eight lines, three seeds, dry, 96 words that carry them, how many the recogniser writes down (`steps.mjs`, `ladder.mjs`, `ladder.py`; error about 5) [M]:

| | words |
|---|---|
| made-up people, talking, in the room of the song | 94 % |
| our reading voices: small model / rules / rules, as slow as the song and on one note | 86 / 72 / 80 |
| our singer, as in a song | 24 |
| the same at the height of talk, no tune | 36 |
| ... and without what a singer has over a talker (`spoken()`) | 48 |
| our singer at the height of talk, **every sound timed as our reading voice times it**, in the same time | **74** |
| the same, but every vowel begins on its note | 53 |
| **sung, tune and all, vowels on their notes, consonants as long as in reading** | **39** |

**On 40 other lines the gain is smaller (section 5): sung 34 → 40, at the height of talk 40 → 49 on the notes and 66 off them. The eight lines here flattered it.** Still, the same voice says far more of the words when only the timing is changed. In a song our consonants keep the length they have in quick talk, whatever time there is ("fig": F 115 ms, where a reading as slow as the song has 265, N of "knot" 63 against 229), and the vowels take all the rest. Before and after the vowel both count (43 and 44 with one of them, 53 with both). About a third of the way back to reading is the fixed rhythm of the notes and cannot be had. It is a machine that learned from talk, and nobody has heard any of this.

## 4. A layer of movements?
**What there is.** No lips, teeth or tongue anywhere. A sound is a goal of 32 numbers (seven resonances, widths, colours) learned as means and spreads of made-up people, leaning on its neighbours by learned shares; between goals the way is a straight line, smoothed. Hisses are one spectrum for each sound and kind of voice; only S and SH differ between singers. Stops are timed pieces: silence, a coloured burst with its course, breath. Pressure and folds are levels. On top lie single rules with their own times: `loci` (40 to 55 ms), `bends` (50), `runs`, `joined`, `fades`, `needs`, `swell`. Good for vowels and single sounds, weak where sounds overlap, for nothing knows that two of them use the same tongue.

**The idea.** Lips, tongue tip, tongue back, jaw, nose and folds as damped springs, each told where to go and when, free to overlap; the narrowest place and the pressure behind it give the noise, the places give the bends. Six springs and one pressure at 1 kHz cost nothing beside the voice.

**Tried on paper** (`gestures.py`, no sound): fifteen timings that were measured in made-up people, one set of speeds.
- With numbers from books and guesses 6 of 15 come out, with the best of 3,500 sets 11: tongue tip 10.6, back 10.8, lips 9.6, hisses 6.4, R 4.2, folds 4.1 swings a second, all believable.
- **Fall out by themselves:** ways after a release (58 ms), the R that takes 130, bursts that do not depend on how long the mouth was shut (pressure is there within 25 ms), the voice dying in B D G within 50, one release for "used to", the hiss of F 36 ms before the voice stops, SH that swells where T jumps.
- **Do not, in any set:** the late voice after T + R (69 ms, people 94 to 118) and its longer hiss; D after N as strong as after a vowel (it comes out 10 dB softer: there is no time for pressure); F creeping in behind a T.
- It has fifteen numbers for fifteen facts. That it can be fitted proves little.

**It would replace** `joined`, `bends`, the times of `loci`, `runs`, `fades` and `swell`, about half of the single rules. **It cannot** give colours and levels (still tables), nor which sound gets time in a quick line (`needs`), nor how long a stop is held; and "sing on stage" stays as it is.

**The smallest honest trial:** last stops and T + R only, about 200 lines behind the switch, moving what `between` and `runs: 2` move now; two or three rounds of a helper like tonight's and one listening page, against those two and not against the radio.

**Against it.** The rules that it replaces have been fitted and heard one by one; three facts still need rules of their own; everything approved would have to be heard again; and by section 3 the timing of last consonants is not where most of the words are lost.

**Verdict: leave it.** Take two things from it: rules may ask which part of the mouth a sound uses, so that sounds with the same tongue share a movement and others overlap; and one table of speeds instead of a time in every rule. Come back to it if the timing of the made-up people, put into our voice, turns out to bring the words back.

## 5. What else lies between singing and reading: not the singer's manner
Forty lines nobody can guess (10 men, 18 warm, 12 bright), two seeds, half of them kept aside, dry, 336 content words, how many the recogniser writes (`singerly.mjs`, `heard-well.py`; error about 3) [M]:

| | consonants as now | as long as in reading, vowels on their notes | timed as in reading, off the notes |
|---|---|---|---|
| sung | 34 % | 40 | |
| the tune moved down to where they talk | 35 | 42 | |
| at the height of talk, no tune | 40 | 49 | **66** |
| the same, without what a singer has over a talker | 41 | 42 | 65 |

- **On five times as many lines the timing is worth less than in 3b:** 6 points sung and 9 at the height of talk (there 15 and 17). Leaving the notes gives 17 more, the tune costs 7 to 9, its height only 1 or 2.
- **Nothing that makes them singers costs words.** Taken away one at a time from the sung line (`effort starts slow opens longer front throat climb alive breath sung`): between -2 and +1 points, in both halves; all together -2. Put back one at a time at the height of talk: 0 to +4, all together +7. That talk without them was better in 3b (48 against 36) was the chance of eight lines. So a gentler form beside consonants has nothing to win, and was not built. `effort`, `starts` and `slow` were asked for by ear (blind, four songs of four), `breath` was set by ear, the places of the resonances came from measurements.
- **Room and desk** (40 lines, 168 words, `roomy.mjs`): dry 36 %, alone in the room of the song 32, without its echo 34, without the common room 33, without filters 30: at most a few points. **With the band 14**, whatever of the effects is taken away. People lose nearly nothing to the band (30 to 29 of 32 words): it takes what was doubtful before.

## 5b. What in the rhythm costs the words
The same forty lines (336 content words, two seeds; error of a difference about 3), every way with the singer's own voice, only the times of the sounds differ (`rhythm()` in `singerly.mjs`) [M]:

| vowels | consonants | sung | talk height |
|---|---|---|---|
| all on their notes | as long as in reading, the vowel takes the rest | 41 % | 45 % |
| all on their notes, light ones short, then a pause | as long as in reading | 40 | 44 |
| **all on their notes** | **the whole syllable of the reading stretched to its note** | **49** | 48 |
| light ones up to 40 ms beside their note | stretched | 52 | |
| up to 80 | stretched | 55 | |
| **heavy on their notes, light ones where a reading puts them** | stretched | **59** | 57 |
| light on their notes, heavy ones free | stretched | 51 | 58 |
| heavy on their notes, light syllables short and leaning on the next | as in reading | 51 | 51 |
| only the first and the last on their notes | stretched | 60 | 63 |

- **Nearly half of it costs no rhythm at all:** where a note is long, consonants have to get longer with it, not stop at the length of talk (+8, no vowel moves). 40 ms of freedom for light vowels: +10 to 11.
- **The rest is light vowels in their own place** (+18 in all, as much as leaving the notes). In 70 songs (962 lines, 6,408 syllables, `lightly.mjs`) 42 % of the syllables are light ones between heavy ones. Put where a reading has them, half of them come sooner and half later: 34 % of all syllables would move by more than 40 ms, 26 % by more than 80, 20 % by more than 120. That is another rhythm, to be heard as such [G], and only an ear can allow it. Held to 40 ms, nobody should notice [G].
- **People who half sing slowly do not give "the" its note** (`slowly.py`, 73 lines): from vowel to vowel a light syllable lasts .64 of a heavy one, .54 in the slowest quarter, and its vowel only 60 to 75 ms where the heavy one has 190 to 280. In our tunes it is .76.

## 6. One pressure behind the mouth
**The idea, a listener's:** the bursts look like nothing but shaped noise. The mouth is shut, pressure rises to that of the lungs, the mouth opens, noise follows the flow and falls by itself; the voice comes back when enough of the pressure is gone. At the end of a word the same, only that the folds stay open and the lungs let go.
**Tried** (`courses.py`: 1,793 stops of 18 made-up people, `burst.py`): fourteen constants for P T K at the beginning and at the end, the return of the voice, and the voice that dies while B D G are shut, 260 starts, three people and a quarter of the lines kept aside. dB off, kept aside:

| | one pressure, 14 constants | a table of the others' middles | one course for all sounds |
|---|---|---|---|
| noise of T, first / last | 0.7 / 1.9 | 0.2 / 2.2 | 2.6 / 3.4 |
| K | 1.9 / 2.4 | 0.9 / 2.2 | 2.2 / 1.9 |
| P | 3.1 / 6.9 | 1.4 / 4.1 | 1.2 / 5.9 |
| voice in a shut B D G, man / woman | 2.8 / 6.1 | 0.9 / 7.4 | 8.1 / 2.5 |
| voice back after P, T, K | 60, 38, 2 ms off | 60, 8, 10 | 55, 27, 3 |
| all | 4.6 | 3.5 | 4.5 |

- **What comes out of one set:** the long level hiss of a T and its fall at the end, the slower fall of a last K, the voice dying in B D G. The same constants do serve for the beginning and the end of T and K, as the idea says: only folds and lungs differ.
- **What does not:** that the voice is back after 43 ms in P, 53 in T and 81 in K (the model says about 80 for all; it needs a number for each); that K and P begin 5 to 10 dB stronger than they go on after 5 ms, and P has a dip there; that D after N is as strong as any.
- **The constants mean nothing:** three searches end equally well with quite different ones, and the best lets the back of the tongue open fastest, which in people is the slowest. Z and V only show the right direction (more pressure, less voice, more hiss) and need an opening and a level each.
- So it **repeats what the tables do, a little worse**, and is no better than one course for all with a level for each sound. No sound was built from it.

**What the measuring itself found, in all three kinds of singer:** at the beginning of a word our K is 6 to 9 dB softer in its first 5 ms than people's and our T 4 to 10, and after a K our voice is back after 47 ms (people 81). Bursts as strong as theirs (`mouths.click`, no change of time): +2 points sung with the reading times, 0 with ours (error 1). Too little to change anything without an ear; K was once heard as a walkie-talkie when its air was too strong.

## Sources
[1] Cutler, Weber, Smits and Cooper 2004, *Patterns of English phoneme confusions by native and non-native listeners*, JASA 116. Read (tables I, II).
[2] Cunha and others 2024, J. Phonetics (magnetic resonance films of N, ND, NZ in English). Read in parts.
[3] *All TRs are not created equal*, J. Linguistics 59 (2023). Read in parts; the words were recognised nearly always, only slower.
[4] A modelling study of German with a task dynamic synthesizer, ISSP 2014. Read in parts.
[5] A paper on writing down lyrics by machine, arXiv 1909.10200, quoting Condit-Schultz and Huron 2015, *Catching the lyrics*, which was not opened.
[6] Vurma and others 2024, ISAPh: how long the mouth is shut in sung P T K. Read.
[7] Vurma and others 2025, Interspeech: length of sung L M N V. Read.
Only seen in search results: Collister and Huron 2008 (words said and sung); the review of task dynamics (stops 8, vowels 4 swings a second in English); release speeds of lips and tongue. A film of one soprano says that the tongue takes longer to reach a sung vowel than a spoken one (abstract read, no numbers).
