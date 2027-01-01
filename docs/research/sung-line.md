# How a sung line is made natural by the way it is written

Study of 2026-12-27, branch `sung-line`. Research and design only: no sound was changed and nobody has listened.
Text only: no recording, voice bank or project file was opened. Our own singers were measured with `experiments/singing/follow.mjs` (28 songs, 14 genres, 3,921 syllables).

## In short
1. **Our singer moves enough, but for no reason.** Bends go to 31% of the big leaps up and 31% of the big leaps down. Heavy syllables are at most 0.2 dB louder by rule, while dice move every syllable by about 0.5 dB.
2. **Users agree on few things, and most are about where, not how much.** Do not scoop every note. Scoop where the tune rises. Tremble only on long notes. Let phrases breathe out. Spend the effort on a few places.
3. **They do not agree on what matters most.** Pitch is named most often, then breath, consonants, colour, or the song itself.
4. **The best listening test is about time.** Letting notes start off the grid as a singer did raised naturalness from 2.67 to 3.45 of 5 [P1]. In 12 of our 14 genres every vowel starts exactly on its written time.
5. **Izzie's model holds, with one correction.** Two layers, long and small, are how speech science sees it too. But in a song the note takes up most of the room for pitch. A word shows mainly in length, then in loudness and brightness, and in pitch only at the edges of notes.
6. **Up is not down.** Five guides and two papers treat rises and falls differently: a rise starts late and from below, a fall is there early and dips past. Ours are mirror images.
7. **Mood** is best supported as more or less energy, badly as a certain feeling. Tempo and mode carry more of it than the singer can.
8. **Be warned:** tuning by experts made a line more *expressive*, not more *natural* (16 listeners [P2]). Ask both questions separately.
9. First three to try: syllables that count last longer; one goal for each phrase; up is not down.

## 1. What users do by hand
25 guides, blogs and interviews [T1-T25], all but two from Japan. They are craft knowledge: often one person's taste, for one voice bank, and hardly ever with numbers. I read them through a tool that summarises, so check a quote before using it.

| What | How many say so | What they say |
|---|---|---|
| Do not scoop every note | 6: T1 T2 T4 T5 T6 T9 | "annoying", "tiresome". Choose the start of a phrase and the notes that stand out in the chorus |
| Scoop on the way up | 5: T3 T4 T5 T7 T8 | from the note before if it is one or two steps lower, else from 1 or 2 semitones below. At most half of the note |
| Falls come early, rises late | 1: T8, quoting a book | see part 2, research agrees |
| Time to get from note to note | T4 | 100 ms rather than 140 in fast songs. Too short sounds like a machine, too long like bad singing |
| Vibrato on long notes only, never deep, never everywhere | 6: T1 T2 T3 T5 T18 T25 | "too deep is the main cause of a mechanical feel" (T2). It hardly ever starts with the note: default .25 s, later in slow songs (T21) |
| Louder start, softer second half, long notes fade | 5: T1 T2 T9 T16 T17 | some prefer a swell on important long notes in ballads (T17) |
| Breath out at the end of a phrase | 6: T10 T14 T16 T17 T20 T24 | a short "h", or breath that grows while the note fades. "Quite lifelike" (T14). Too long is unnatural (T24) |
| Fall or rise at the end of a phrase | 5: T2 T3 T6 T10 T20 | only at special places, "or the song cries too much" (T2) |
| Breath before a phrase | 7: T2 T3 T13 T15 T17 T22 T24 | "I cannot stress how important" (T17). Not evenly, not before every phrase (T22). A dense band hides it (T2, T3) |
| Longer consonants for weight or groove | 6: T1 T4 T6 T10 T12 T16 | a held consonant pushes the word. The vowel usually keeps its place |
| Vowels that change | 6: T1 T2 T3 T9 T14 T20 | "when people sing *o* it is close to *a*" (T14). In Japanese *u* and *i* vanish between voiceless consonants |
| Contrast: a few places get all the care | 4: T2 T9 T19 T22 | "to work equally hard everywhere sounds like no work" (T19). Accents on key words only (T9) |
| Same tune, other words, other timing | T23 | because consonants and vowels take different times |
| Do not copy the same tricks to every line | T18 | "boring" |
| A plain input can be enough | T7 T10 T13 | past a certain point the song matters more (T7) |

**What sounds "tuned":** scoops everywhere, deep vibrato, vibrato on short notes, slow slides in fast songs, a pitch line that stays far from the note, the same accent on every word.
**Where they disagree:** early or late. Some start hissed consonants 30 to 50 ms earlier, others push notes back because the program is already early [excerpts only]. One says never move notes at all, only sounds (T23).

## 2. What research says

| Finding | Test | Source |
|---|---|---|
| Notes that start off the grid as a singer did: 2.67 -> 3.45 of 5 | 14 listeners, 27 phrases, with a click | P1 |
| Expert tuning, and curves from real singing, are more expressive than rules with random points. Naturalness: no difference | 16 listeners, 3 songs | P2 |
| Curves chosen by context (neighbours, place in the phrase) against the mean of the style: a small gain, clear for two of four singers | 22 listeners | P3 |
| Of four small movements of pitch, going past the note counts most, then vibrato and a dip before the change | 6 listeners, one song on "a", no words | P4 |
| Right movements of pitch help more than the right colour (.41 against -.11) | 10 listeners | P5 |
| Going past the note belongs to falls, and grows with the interval. In rises it is under a semitone. Heard as better by 7 of 20 on a rise, 2 of 20 on a fall, worse by nobody | 20 listeners | P6 |
| "If the pitch changes are not completed at vowel onsets, the synthesis sounds strange" | experts at KTH | P7 |
| Rises start with the first consonant, falls end where the vowel begins | rule of a working system | P3 |
| Scoops make a note seem less in tune: none 5.9, at the start 4.8, at the end 4.0, both 3.1 | 110 listeners in three tests, short melodies | P8 |
| Timing that wanders with a memory beats independent dice, 64 to 36 | 39 listeners, two pieces of one song | P9 |

**Rules with numbers, from KTH (P7).** They come from classical singing and informal listening, "preliminary" in their own words.
- 3 dB louder an octave higher. Tones that are remarkable in their chord up to 2.6 dB louder and 9% longer.
- The last tone of a phrase 40 ms longer, and fading from 80% of its length. The last one of a part inside it ends 80 ms early.
- Notes under .6 s are shortened by up to 17 ms and are up to .8 dB softer: short gets shorter.
- In pairs of short notes the one on the beat may be up to 22% longer, taken from the next.
- Consonants are taken from the vowel *before*, so vowels stay in time. After a short vowel or a rest they are longer (not P T K).
- Swell on notes over 1.2 s: up to 4 dB, highest at 80%. Vibrato gets faster at the very end.

P8 speaks against scoops and part 1 for them. They answer different questions: "is it in tune" and "is it alive". Both can be true: few, short, and with a reason.

## 3. Izzie's model: long vectors, and little ones on top

> "think of the song as having melodic vectors that are more long in length up and down, and then the words within the singing have little intonation vectors in various directions"

**Is that what speech science says? Yes, about speech.** Fujisaki's model adds two movements: one for the phrase and one for each accented word [P10]. With its usual values the phrase peaks after a third of a second and fades within about one second. An accent needs about 200 ms to get there (my arithmetic). Accents of .2 to .5 in its units (from memory) are 3 to 9 semitones.
**For singing the same idea was rebuilt** with notes in place of accents, and a second layer for what the singer wants: slides and vibrato [P11].

**Where the model needs correcting**
- **A spoken accent is as large as a step of the tune.** In a song that room is taken. A little vector of three semitones would be another tune.
- **The small movements of pitch in singing are not the words.** Dip, overshoot and fine wavering come from changing notes and from the throat (P4, P11). They take 50 to 100 ms and sit where notes change, whatever the syllable means.
- **When singers show which word is heavy, they use length.** In two experiments heavy syllables were lengthened, by an amount that added to the lengthening on strong beats. Loudness showed the word in neither; it followed the beat in one [P12].
- **In speech, listeners go by loudness and length,** "fundamental frequency lends little" [P13, abstract].
- So the little vectors are real, but they point mostly along *time* and *effort*. I found no test that asks listeners about inflection in sung words.

**Where there is room in a sung note**

| Where | Room | Who uses it | Limit |
|---|---|---|---|
| Length and timing | 5 to 15% of a syllable, 10 to 40 ms (my estimate) | singers (P12), listeners (P1) | vowels too late sound slow, consonants too early sound rushed |
| Loudness | 1 to 3 dB | listeners in speech (P13); singers for beat and phrase | our tests: 5 dB over the middle vowel is the end |
| Brightness | comes with loudness (`push`) | mood, effort | E and I on high notes hurt |
| Pitch, start of a note | 1 to 2 semitones for 60 to 100 ms, on rises | users | P8; slides into a new vowel were heard as fry |
| Pitch, end of a note | the last 100 to 150 ms, only before a rest | users, as a special effect | listeners mind it more than at the start (P8) |
| Pitch, middle of a long note | nearly none, the ear takes the mean | - | sounds out of tune |
| Pitch, notes under .2 s | free, nobody hears the exact note (guess) | rap-like tuning (T13) | - |
| Breath | the last 150 to 200 ms, and before a phrase | users, mood | all over the voice was "wheezy" |

**One vector for each syllable.** This is a design, the numbers are starting points of mine.
- **Weight** 0 to 1: word stress .35, place in the bar .25, length .2, being the goal of the phrase .2. Dice of the singer add or take up to .15.
- **Direction:** heavy points up (longer, stronger, brighter, reached from below), light points down (shorter, softer, smaller mouth). The last syllable points down if the thought ends there, and stays level if the line goes on.
- **Size and tilt** come from the mood and the singer. Some lean on time, some on loudness, some on scoops: three shares of their own, so there is no single formula.
- The dice belong to the *words*, not to the position: the same line has the same inflection until the song wants another.

## 4. What decides: rules with a chance in them

| Technique | More likely when | Hardly ever when | Chance |
|---|---|---|---|
| Longer syllable | heavy, on a strong beat, last before a breath, the goal | light, inside a quick run | always a little, size by dice |
| Later start | after a long note, calm genres, second time | hard dance genres, quick runs | a slow wander for each phrase |
| Reached from below | rise of 1 to 7, heavy, first of a phrase, the goal | falls, repeated notes, light syllables, just after another one | 1 in 2 where all fits, 1 in 5 overall |
| Falling pitch at the end | last heavy syllable of a loud line, before a rest | soft styles, long notes, open endings | 1 in 6 |
| Vibrato | notes over .8 s at the end of a phrase, more at the end of a section | notes under .6 s, inside a line, uneasy songs | 3 in 4 at the end, 1 in 4 inside |
| Swell | long note on the goal in a slow song | quick songs | 1 in 2 |
| Breath out at the end | open vowel, long last note, thin band, soft styles | belts, before a quick entry | 1 in 3 |
| No breath in | short gap, same thought | after more than 6 s of singing | by the gap |
| Smaller mouth | light syllable under .3 s, little words | first or last of a phrase, highest note | nearly always, a little |
| Harder consonant | heavy syllable at the start of a line in a chorus | whisper, haze | 1 in 3 |

## 5. Mood
From a review of 104 studies of speech and 41 of music (P14, its table 11), 14 trained singers with one phrase of Schubert (P15), and opera singers (P16, read about only).

| | Tempo | Loudness | Changes of loudness | Treble | Ends point | Starts | Vibrato in singing (P15) |
|---|---|---|---|---|---|---|---|
| Happy | fast | medium to high | - | medium | up | sudden | yes; short last vowel |
| Sad | slow | low | small | little | down | slow | none; long, soft |
| Tender | slow | low | small | little | down | slow, regular | not tested |
| Angry | fast | high | large | much | up | sudden | yes, wide |
| Afraid | fast | low | large | little | up | very irregular | nothing clear |

**What is weak.** Energy is heard well, the kind of feeling badly: angry and happy look alike, sad and tender as well. The measures explained 60 and 67% of what people heard as angry and sad, but 24 and 23% of happy and afraid (P15). A study in which singers were trained for it reports 48% right answers [excerpt]. Nearly all singers were classical. In a small test with a synthetic singer tempo and mode decided, and sad words were not heard as sadder than neutral ones (50 listeners, a student thesis, P17). No study I found looks at pop singers.
So the singer can support a mood, not make one. A mood nobody hears in the band will not be heard in the voice.

**Our four axes** (`temper.js`), to be used as size and tilt of the vectors. The directions follow the table, the sizes are guesses.

| Axis | Voice | How sure |
|---|---|---|
| `drive` up | vectors 1.4 times as large, starts more sudden, 1 to 2 dB brighter, shorter ends | good (energy) |
| `drive` down | vectors .7, slow starts, syllables joined, longer last notes | good |
| `light` up | more scoops on rises, ends level or up, short last vowels | weak |
| `light` down | ends that sink, slower steps, no vibrato before the end | fair for sad |
| `near` | softer, breath at the ends, smaller mouth, less vibrato | one or two users, plausible |
| `unease` | straight tone, irregular lengths, thin treble, a rest that comes too early | a guess, taken from "afraid" |

Today no mood reaches the singer: `mooded()` in `record.js` changes `song.notes` and never `song.words`.

## 6. A tune that suits a synthetic singer
| Advice | Source | Ours |
|---|---|---|
| Leave room for a breath, so that a person could sing it | T15 T24 | fine: half of our stretches last under 2.8 s, 95% under 6.3 |
| Stay out of the weak range of the voice | T14 T16 | done, ranges in `radio/v2/styles.js` |
| One note a syllable, gaps instead of endless sixteenths | songwriting sites [excerpts] | done (`fitted.js`) |
| Open vowels on long and high notes | acoustics, `try-words.md` | done (`SING`) |
| A single highest note, and a word that deserves it | craft of tunes; guess for voices | 65% of lines have a single one; 49% of the highest notes carry a heavy syllable of .3 s or more |
| No wide leap onto a light syllable | guess, from part 3 | 52% of our leaps of 5 or more land on one |
| Few bare long notes: slow songs forgive nothing | sites about human singers [excerpts] | 36% of notes are long enough to tremble. Give them to ends of phrases, a second voice or a swell |

What hides weaknesses (doubling, a denser band, quick words) is known to every user, but I found no test of it.

## 7. Mapped to our engine
Checked in the code of this branch. "Dice" means that neither word, beat nor tune is asked. T, W, L: the three ways our singers sing now (typical, warm with a style alone, light with no style).

| Technique | Do we have it | Dice or music | Missing | How sure | Work |
|---|---|---|---|---|---|
| Heavy syllables longer | no | - | all of it | measured (P12, P7) | small |
| Off the grid | `late`, only croon: phrases begin 50 ms late and catch up. `sloppy`, only double takes | neither | a wander for each singer | measured (P1, P9) | small |
| Louder heavy syllables | `stress`, T only: .4 dB, of which .2 is left after levelling | music | size, W and L | speech yes, song weak | small |
| Loudness from note to note | `live`: dice of .9 dB, more than all rules for the word | dice, plus height, length and a steady sinking (`climb`, `alive()`) | a goal; less dice | several users | small |
| Phrase softer at its end | the sinking: about 1 dB is left. `sigh` 3.5 dB on the last note, T only | music | rise to the goal | several users, our measurement of people | small |
| Reached from below | `bend`; `scoop` at the start of phrases | dice, more often on first and long notes | direction of the tune, weight, never twice in a row | several users | small |
| Falls early, rises late | `stride` and `lead` treat both alike. A fifth up or down still misses 1.1 to 2.3 semitones when the vowel begins | - | direction | measured (P3, P6), users | small |
| Past the note | yes, 18 to 136 cents, the same up and down | music (size of step) | more down, less up | measured, small effect | tiny |
| Dip before the change | none | - | all of it | one group, no words | small, not worth a test alone |
| Vibrato on long notes, late, growing | `long`, `delay`, `grow`; `wave` is the share | dice: 67% at ends of phrases, 59% elsewhere | place in the phrase | several users | tiny |
| Swell, fade in a note | `arc`, `fade` by style | fixed | goal, tempo | several users | tiny |
| Fall at the end | `drop` | dice, 14% of the ends | kind of ending | several users | small |
| Breath out at the end | no. An `HH` after the last vowel does work in `plan()`: 75 ms, already faded | - | length, level, when | several users | small |
| Breath in, or not | `gasp`, `quiet`, `hold` | music (gaps, lines), then dice | louder after long lines | several users | tiny |
| Vowels of light syllables | invented languages turn some into a schwa. Else all vowels are full | the word | smaller mouth, shorter | several users | medium, see `clear-speech` |
| Consonants held for weight | no. `haste` shortens them in quick notes | music | longer on heavy ones | several users | small, see `clear-speech` |
| Verse against chorus | written level, halved by `level`: .9 dB is left. Second takes in some choruses | music | size of the vectors | two users | small |
| Second time different | seeds go by position: 28% of the bends change, loudness by .7 dB | dice | a reason | one or two users | small |
| Mood | none | - | all of it | energy good, rest weak | small |

**Two things found on the way**
- `heard()` in `fitted.js` already works out how strong the beat and how weighty the note is (`s`, `w`). `put()` throws both away. Passing `w` on, through the word list in `stream.js`, gives `plan()` most of what part 3 needs.
- **Stress does reach the singer in invented languages** (100% of syllables marked) and in both kinds of English. Only the words like Japanese have none (0%). The unmarked song in `inflection.mjs`, `choir101-1-2`, is one of those. There the first beat of every noun and verb could be marked: `kana()` knows which words are little ones.

## 8. What to try, in this order
Each is one clip against the same song without it, in the way of singing that won for that voice, equally loud. Earlier answers to small changes were "subtle" and "hard to tell". So add a third clip with 1.6 times the amount. Ask twice: which is more *alive*, and which is more *like a person*.

1. **Syllables that count last longer.** Heavy ones 10% longer, at most 40 ms, taken from the light one after. The last one before a breath 40 ms longer. Each phrase wanders by up to 15 ms and remembers half of the wander before it; half as much in machine-driven genres. Consonants stay before the vowel.
   *Why first:* the largest effect in any listening test I found, length is what singers use for words, and we have none of it. *Listen for:* does she lean on some words, or type them all?
2. **One goal for each phrase.** The goal is the highest heavy syllable of .3 s or more, else the last heavy one. Effort rises by 2 dB towards it and falls by 4 after it, heavy and light differ by 2, the dice shrink from .9 to .3. Brightness follows by itself. No vowel more than 4 dB above the middle one.
   *Why:* this is Izzie's long vector and half of the little one. *Listen for:* do you know which word the line is about?
3. **Up is not down.** The same number of bends as now, but only on rises to heavy syllables, first notes and the goal, never twice in a row, 1 to 2 semitones, 60 to 90 ms. Falls start 40 to 60 ms earlier, so that they are there when the vowel begins.
   *Why:* the point on which most users and most papers agree. *Listen for:* does it sound sung, or slid?
4. **Four ways to end a phrase.** Long and closing: straight, then trembling, fading, with 150 to 200 ms of breath. Short in mid thought: a clean stop. Open: level. Loud last word: a fall, one in six.
   *Why:* six users name the breath, and we end nearly every phrase alike. *Listen for:* the last word of each line only. Risk: "wheezy", so nowhere else.
5. **Small words are small.** Light syllables under .3 s: vowel 30% of the way to a schwa, less open, consonants a fifth shorter.
   *Why:* six users change vowels, `try-voice.md` lists it as not done, and Izzie's remark about "less mouth openness" in fast songs points the same way. *Listen for:* speech rhythm, and whether words get lost. After `clear-speech`, with the recognizer.
6. **The chorus is bigger, and the second time is another time.** Verse: vectors .6, no vibrato inside a line. Chorus: 1.2. Dice by the words, so a line that comes back is the same, except for one thing: a longer end, a bend on the goal, or another word as the goal.
   *Why:* contrast is what users miss in beginners. *Listen for:* 30 s with both parts.
7. **Mood as size and tilt** (part 5), for `drive` and dark songs first. Same song, two moods, band unchanged.
   *Why so late:* it multiplies vectors that must exist first, and the evidence for more than energy is thin. *Listen for:* which singer is tired, which one is keen?
8. **The words choose better notes.** In `set()`: a leap of 5 or more onto a light syllable costs something, a heavy syllable on the highest note gains something. Goal: 52% down to 25, 49% up to 75.
   *Why:* costs nothing at run time and helps 1 to 3. By itself it may not be heard.

**Build once, use often:** the weight of part 3 serves 1, 2, 3, 5 and 6. Let singers differ in the three shares (time, effort, scoops), for instance .5 to 1.5 each, once a clip has won. 1 to 3 touch `alive()`, `manners()` and `strides()`, but `clear-speech` is changing `plan.js` too: merge that first.

**What earlier listening tests already say**
- No gaps between the notes of a line, although some guides ask for them: clip C of "quick little notes" was "way too broken up", another sounded "like someone speaking words instead of singing them".
- No large accents: 9 dB over the middle vowel was "too pronounced", 13 "like getting shocked".
- No long slides into a new vowel: they were heard as vocal fry. So bends stay short, and nothing like the "bull's roaring onset" of KTH (11 semitones).
- No breath all over the voice ("wheezy").
- Finer pitch steps alone were "very similar": so overshoot and the dip before a change get no test of their own.
- The warm voice won three times with a style alone, the high light one three times as it is. Try each change on all three ways, and expect different winners.

## 9. What I could not find
- Any test that asks listeners about single techniques in a synthetic pop voice with words. P4 has no words, P1 changed all timing at once.
- How early or late a pop singer is in milliseconds, by syllable. The large study of 88,357 songs sees onsets of sound, so a consonant before the beat may count as early (my reading).
- Numbers from users. Most say "a little, by ear".
- Studies of mood in pop singing, and anything about "uneasy" singing.
- Not read: two sites refused the tool (a CeVIO wiki, a composers' forum), two papers on emotion did not load.

## Sources
**Papers.** Text read unless noted. P1 Saino 2006, isca-archive.org/interspeech_2006/saino06_interspeech.pdf. P2 Umbert 2013, mtg.upf.edu/system/files/publications/UmbertBonadaBlaauwSMAC2013.pdf. P3 Ardaillon 2016, isca-archive.org/interspeech_2016/ardaillon16_interspeech.pdf.
P4 Saitou 2004, isca-archive.org/speechprosody_2004/saitou04_speechprosody.pdf. P5 Saitou 2007, staff.aist.go.jp/m.goto/PAPER/WASPAA2007saitou.pdf. P6 Mori 2004, speech-lab.org/Publications_files/mori-odagiri-kasuya2004.pdf. P7 Berndtsson 1995, speech.kth.se/qpsr/1995/1995_36_1_001-022.pdf.
P8 Larrouy-Maestri and Pfordresher 2018, doi.org/10.1037/xhp0000550 (the numbers: its second experiment). P9 Hennig 2011, doi.org/10.1371/journal.pone.0026457. P10 Fujisaki 2003, isca-archive.org/wslp_2003/fujisaki03_wslp.pdf, and Kameoka 2013, isca-archive.org/interspeech_2013/kameoka13_interspeech.pdf.
P11 Ohishi 2012, isca-archive.org/interspeech_2012/ohishi12_interspeech.pdf. P12 Palmer and Kelly 1992, Journal of Memory and Language 31. P13 Kochanski 2005, doi.org/10.1121/1.1923349 (abstract). P14 Juslin and Laukka 2003, brainmusic.org/EducationalActivities/Juslin_emotion2003.pdf (tables).
P15 Jansens 1997, isca-archive.org/eurospeech_1997/jansens97_eurospeech.pdf. P16 Scherer 2017, doi.org/10.1121/1.5002886 (read about). P17 diva-portal.org/smash/get/diva2:724013/FULLTEXT01.pdf (skimmed). Review of the field: Umbert 2015, repositori.upf.edu. Vocal timing: doi.org/10.5334/tismir.278. The 48%: Hakanpää, trepo.tuni.fi/handle/10024/137696 (excerpt).

**Guides and interviews**, through the tool. T1 note.com/ut_synth_voice/n/n4c18be6fc80f (a student club compares nine older guides: the best single page). T2 core-ms.net/2026/07/16/vocaloid-tuning-natural-techniques (reads like a content site: little weight). T3 blog.ashcolor.jp/blog/dtm/vocaloid-lecture. T4 ameblo.jp/maiko3utau, entries 12427208132, 12427208146, 12621222321.
T5 note.com/aaaaa_hachinana/n/na1fd54749f7a. T6 note.com/moriwater/n/n72ce95e846c1. T7 note.com/if_hoshu/n/n3a689c37bb26. T8 mnkamn.hatenablog.com/entry/2021/01/07/212605. T9 gihyo.jp/lifestyle/serial/01/vocaloid/0003. T10 big-up.style/zine/article/column/20240906-28990. T11 spar-c.com/2024/04/02/vocaloid_adjust_voice.
T12, T13 plugplus.rittor-music.co.jp/hint/article/vocaloid/20th_mikitop and /20th_kanzakiiori. T14 mitchie-m.com/blog/vocaloid/voice-release-breath and vocaloid.com/creator/creator_002. T15 realsound.jp/tech/2023/03/post-1279359.html. T16 ameblo.jp/korakuone, entries 12124571837, 12126987263. T17 mikumaster.wordpress.com/individualtuning. T18 codytailor.tumblr.com/post/44282304727.
T19 note.com/yauta7577/n/n7d60aa60fbe8. T20 note.com/oct_composer/n/n65ede7b39f36. T21 note.com/hiryukaoku/n/n9ffe628ea4a4. T22 note.com/sakutoku/n/n17730344333f. T23 note.com/inuinu_/n/n74fbcc4b7f47. T24 kudoshun.com/2022/04/01/miku-nt-chosei. T25 music-hearts.com (a first course in tuning).
**Excerpt** means that only a search result was seen: forum.dreamtonics.com, vi-control.net, utaitebu.com, voimo.net, kogamusic.net and others.
