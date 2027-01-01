# Words that somebody means (branch `work-lyrics`, 2026-12-28)

Izzie: "the lyrics can get very strange at times. Obviously a full emotional lyric building engine is a huge thing, but we can at least make the lyrics less contrived. I feel like half of them are about train stations and laundromat adjacent things."

**What singers sing in English and in languages of their own is now a story instead of a list of titles: 28 small situations, written by hand, told on the tune by rules and dice.** On for all artists who are found by name. The oldest artists, and the two ways of singing without meaning, are as they were. Written by reading (about 25 whole songs before, a hundred after); Izzie heard one pair and picked the stories: "Ohh this is cool". The second round, about pacing, is section 6.

## 1. What made them contrived

Read before the explanations, 12 whole songs:

- **Nobody is there.** Every line names a stranger by their job ("The Night Porter", "The Counter Clerk") and nobody says I or you: 2% of lines had a person in it who is not a job.
- **Nothing happens.** 34% of lines had a verb. The rest is a thing and a place: "Flask on the Far Bank".
- **Every line is a new subject and equally important.** Eight lines are eight pictures. Nothing follows from anything, so a verse could stand in any order, and the second verse in the place of the first.
- **The joke is told in every line.** "Folds the Towels into Swans" is a good title because an album has ten of them. Sung, there are fifteen in a song, and each asks to be noticed.
- **Always the same places.** 89% of lines had a word from the one world the band has for its whole career.
- The titles are not the fault. One of them in a song is an odd thing that somebody needs a reason to sing. So now there is a reason: "They gave me a weather balloon as thanks / and the boss will say: oh dear".

## 2. How it works now

`radio/v2/stories.js` has the words, `radio/v2/fitted.js` (`teller`) puts them on the tune, `radio/v2/record.js` picks the stories of an album.

- **A story** is somebody who speaks, somebody spoken to, a situation and a feeling: somebody moved out; a telephone and not calling; two people leaving town at night; an apology that takes more than one try; the last day in an office; a night without sleep; neighbours after the river came up; a dog, who is also the one it is sung to; the ghost of the house. 28 of them, 1587 pairs of lines in all with those about places.
- **Lines come in pairs** that were written together: one sentence over two lines, or a line and its answer, mostly with a rhyme. That is what ties a line to the one before it. Rhyme with the old lines was impossible (`try-words.md`, section 4).
- **Verses go on.** Some pairs only open a first verse, some belong to the second, when time has passed ("The plant you left is doing fine / I water it, it's almost mine", then "The plant has grown up to the light / I think that we'll be all right"), some to the bridge.
- **The chorus belongs to the title.** Each story knows what to say about a thing, a place, a time or a person: "You left the first snow behind", "Meet me on the scales at four", "Tell the whole back row I'm fine", "After the vans leave, you'd have laughed". What somebody does in a title is done by the singer too: "The Newsreader Lets It Ring" becomes "I let it ring", and the next time "You let it ring". Around it go two lines that answer, or a plain line without the title ("You could still come back"). A chorus still goes round in the way that each singer had before, most often with the title in every other line.
- **A line said twice with one word changed**, in about a fifth of the songs, where a word is marked for it: "I was wrong, you know / I was wrong, I know".
- **Moods choose.** Every story has a place on light, drive, near and unease; singers have favourites on top; no story comes twice on an album. Songs on the same theme tell the same story, and the later one begins where time has passed.
- **The world of the album** is left in the title, and in about one song in ten in the first two lines of a verse, in plain words ("I swim my length, I touch the wall / I turn around, and that is all").
- **Length.** A line has several readings ("I [still] buy the bread you like"), and the pair is chosen by dice among those that sit well. Two or three notes on their own are now sung together with their neighbours as one sentence with a stop in it.
- **Understanding.** 1638 different words, nearly all everyday ones. The other words, which are those of the title, avoid notes under .24 s and like those over .4 s.
- **Languages of their own** translate the same lines. "I've", "I'm" and "I" are one word now, "went" is "go", small words are short, not is a word, and every clause is put in order by itself: "Lac djolfe lum" / "Tadjan col acit" is "The snow doesn't mind / What it leaves behind".
- The page says what a song is about ("It is about somebody who should be asleep by now").

**How words become sounds:** every word needs an entry in `spoken.js`. With one unknown word a line used to be dropped without a word about it. That is still so, and now `test/stories.test.js` and `node experiments/lyrics/words.mjs` say which word is missing. The new entries (`EVERYDAY`) are only used for stories, so nothing that was sung before changes. They know a third kind of syllable beside heavy and light: I, you, not, all, which take a strong note as gladly as a weak one.

## 3. Numbers

`node experiments/lyrics/count.mjs 200` and `... 100 tongue`: songs of artists who can be met in the radio, each line of a song counted once, the same songs before and after.

| | English before | after | own language before | after |
|---|---|---|---|---|
| lines with a verb | 35% | 92% | 20% | 87% |
| lines with a person in them (I, you, they, nobody) | 2% | 77% | 2% | 68% |
| tied to the line before by a word, a person, a rhyme or "and" | 6% | 53% | 4% | 45% |
| lines with a word of the album's one world | 89% | 18% | 89% | 19% |
| different lines a song | 16.7 | 16.6 | 16.1 | 15.4 |
| stress against the beat inside words | 17% | 20% | 22% | 26% |
| heavy syllables on beats 1 and 3 | 54% | 49% | 59% | 54% |
| light syllables on beats 1 and 3 | 26% | 22% | 36% | 32% |
| words cut by a rest | 0 | 0 | 0 | 0 |
| notes held over from the syllable before | 3% | 7% | 3% | 5% |
| notes added for words | 2% | 6% | 3% | 6% |
| faults a minute of singing (`misfit.mjs`) | 9.5 | 12.4 | 17.1 | 20.6 |

These are the numbers after the second round (section 6), on today's tunes. After the first round the faults in English were 7.1 against 9.3. They went up on purpose for the most part: `misfit.mjs` counts every added note as a fault, and "change -- the | bulb" adds one. In a minute of singing that is 6.7 of the 12.4.

"Tied" misses the pairs that hang together by sense alone, so it is too low for both. Verbs and people are found by lists of words, and I checked them only by reading.

Stories: each of the 28 has 1 to 7% of the songs. Before, the words in most songs were under (43%), night, room, behind, between; now they are know (about half), don't, your, it's. The title is sung in 152 of 160 English songs and in 140 of 160 in own languages.

**Heard by a recognizer that does not know the words** (first round, 12 songs, first verse and first chorus, voice alone, same singer and tune; `experiments/lyrics/understood.mjs`): words of the text that were heard **27 -> 40%**, letters wrong 45 -> 38%. One recognizer, few songs. It knows common words better than rare ones, and so do people, but how much of the gain is that, I can't say.

Composing takes as long as before (first round). The page grew by about 145 KB (8%) in the first round and a little more in the second.

## 4. What did not work, and what I am not sure of

- **Pairs that fit best came back in every song.** At first "I saw a bird fly" was in all songs of its story, because few pairs had five and six syllables, which is what most lines of our tunes have. More pairs of that size and dice among all that sit well brought it down, but within one story a pair can still be in 6 or 7 of 10 songs. A listener meets the same story about every 28th song that has these words.
- **"And" in front of every second line** made more room and was tiresome after two songs. Now it is rare outside of choruses.
- **Dropping the I** ("Know the tone") reads like an order. It is left to a list of past tenses ("Found a sock behind the clock").
- **Many short rhymed pairs in a row** ("I'm up, I'm dressed / I did my best") can sound like a nursery rhyme. A price in the choice keeps them apart, but tunes with four notes to a line get more of them. That is my first doubt when it is heard.
- **Own languages sit worse** on their notes than titles did (20.6 faults a minute against 17.1), because sentences need more syllables. Twice as many notes are added for them.
- **Verses of the same song are not a plot.** Pairs belong to one story and to early or late in it, but which of them come is thrown, so nothing is set up in one line and paid back three lines later, except by luck.
- A few choruses have no title where the tune begins with four notes and the title has nine syllables.
- Sad stories can meet a bright tune where the album has used up the better ones, and a song on the theme of the album keeps the story of the first one, whatever its own mood is.
- Found, not changed, because it is in titles: `agree()` in `record.js` writes "The Stewards Misse the Connection", also Presse and Copie, for people in the plural. The story sings it correctly or not at all.

## 5. What the next ones would be

1. A rhythm for a throat in the tunes (section 7, built, waits for a pair).
2. A story that is planned: one object chosen in the first verse that must come back in the last. Now it only may (section 6).
3. Lines for the intro and the outro, and for songs whose tune has only two or three notes at a time.
4. Different stories for different genres, then different words (Izzie: later).

## 6. Pacing (the second round, same day)

The stories won their pair ("it's more of a story than a bunch of descriptions"). Izzie on `radio-0-n69`: "pacing of the singing and the high Es and "made" are a little odd, but generally pleasant".

**What was odd there.** Four things, and all four are in most songs:

- **Small words on the longest notes.** Its chorus has three quick notes and three long ones, and every note got the next syllable: "we change THE (1.0 s) bulb", "the moon was twice AS (1.0 s) big", and those were the highest notes, too. In speech and in songs small words are short, and stressed syllables sit on the long and the high notes.
- **Words that matter beside them on the shortest ones**: "you sang TOO (.77) high (.26), you made (.26) us cry". "Made" stood right after the end of a clause, on a quick note, with no time to stop.
- **Two rhymes in one breath.** Its verses have 9 to 12 notes to a line, the stories had hardly any sentence of that length, so both lines of a pair went on one: "we sat by the stream, we shared an ice cream", eight times in a row. The clause ended wherever the count of notes put it.
- **Rests in the wrong place**, mostly in other songs: "we've had / that / sofa / all / these years".

**How often** (`node experiments/lyrics/pace.mjs 80`, as the radio sings them, with tunes for a throat; by hand: the three English songs of the library whose words were set by hand and approved):

| | before | now | by hand |
|---|---|---|---|
| long notes on a small word | 19% | 6% | 5% |
| highest notes on a small word | 28% | 21% | 16% |
| words that matter squeezed beside a long small one | 4.6% | 2.2% | 1.4% |
| lines whose clauses run into each other | 11.5% | 4.4% | 4.9% |
| words apart that belong together, of all joins | 2.0% | .5% | 0 |
| one word alone between two rests | 7.2% | 3.0% | 0 |
| highest and longest notes on "ee" and "ay" | 13.4% | 11.4% | 0 |
| lines more than 1.7 times as fast or slow as the last | 7.9% | 8.5% | 1.3% |
| lines that run into the next one | 2.9% | 3.5% | 0 |

Long: over .8 s, or over .55 s and 1.3 times the middle note of the line. Small words: articles, prepositions, "and", "is", "it" and their like (`SMALL` in `spoken.js`).

**What was done**, for stories only:

- The search that puts syllables on notes (`set` in `fitted.js`) knows what each word is to its sentence. Small words cost something on long notes and on the highest one, words that matter on the shortest. The end of a clause wants a longer note or a rest. A rest inside a sentence costs little between two words that can stand apart, much after one that leans on the next ("the", "my", "I'm", "to"), and more if it leaves one word alone.
- **A small word may come in at the end of a long note**, as somebody would sing it: "change -- the | bulb". The word before is held, and "the" gets the last quarter of a second.
- **139 pairs of long lines** (nine to eleven syllables, one sentence each): "I still buy all the things you used to like / and throw them out again on Friday night". Two rhymes share a breath only where none of these fits.
- Notes that repeat are no ornaments any more: in tunes for a throat they are talking.
- "Ee" and "ay" cost a little on the highest and on long notes.

**Not better:** a recognizer hears no more words than before (30 songs, voice alone: 48% before, 44 now; on the words that both have, 42 and 41). So this is about how it sounds, not about how much is understood. Measured a few small changes before the end. And syllables are held over notes more often (8% of notes as the radio sings them, 7 and 5 in the table above), because a word that matters is held where a small one stood. Izzie minded held syllables once, when the vowel still began again on every note.

**What the tune would have to offer.** The words can't cure the rest, because the tunes are not cut like sung ones. In ours 38% of the stretches between two rests have one or two notes (by hand 4%), and after a long note comes another long one in 41% of cases (by hand 13%). English has a light syllable after nearly every heavy one, so a sung line wants long and short in turn, or a quick note before the long one. The rhythm of a motif is thrown for instruments, and `throat.js` changes only its steps. A rhythm for a throat (`RHYTHM` in `melody.js`: no stretch under three notes, long notes followed by a short one more often) is the next thing I would try. The speed of a line against the last one (8% jump) hangs on the same thing. That is section 7.

**Also new:** a thing that was named wants to come back (words that few pairs of a story share draw each other: the plant, the coat, the balloon), and in about a fifth of the songs the last chorus ends on two other lines that say how it came out: "And I've walked back to the start / I sit with the bonfire / I know the way by heart".

**Sources.** Stressed syllables on strong beats, on long and on high notes, small words on none of them, in 679 songs: [Nichols and others 2009](https://archives.ismir.net/ismir2009/paper/000084.pdf). Good settings weigh stress, length and the ends of phrases against each other: [Hayes, Textsetting as constraint conflict](https://www.jbe-platform.com/content/books/9789027289049-lfab.2.02hay) (abstract). Syllables are set by their natural length, in 2,371 English pop songs: [2022, English Language and Linguistics](https://www.cambridge.org/core/journals/english-language-and-linguistics/article/abs/syllable-weight-and-natural-duration-in-textsetting-popular-music-in-english/50F8885341914C37D6F1BD22A632A0B6) (abstract). The stronger a boundary, the longer the syllable before it and the likelier a pause: [Kentner and others 2023](https://user.uni-frankfurt.de/~kentner/KentnerFranzKnoopMenninghaus2023.pdf) (search excerpt). Sentences whose stresses miss the beat slow down what listeners do with the next word: [Gordon, Magne and Large 2011](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2011.00352/full) (abstract). I found no published count of syllables a second in pop singing, so the hand-set songs stand in for it.

**The pair:** `radio-0-n69` from 1:29 to 2:29, before and after, same tune and singer. Both clips have "The moon was twice as big / I wore your mother's wig" near the beginning. Commands in section 8.

## 7. A rhythm for a throat (the third round): off, waits for a pair

Section 6 ends with what the words cannot cure: the tunes are cut for instruments. `speaking()` and `spoken()` in `radio/v2/throat.js` cut them for somebody who has to say something on them. **On** since it won ("Voice clinic 5": without it "almost sounds like someone is randomly reading along with the song"). Off: `globalThis.SPEECH = false`, `who.speech = false` for one song, `speech: false` in the table of a genre or of a kind of song. Only where somebody sings, and only for artists who are found by name.

**The rhythm is not thrown anew.** It is the rhythm of the genre, the motif and the way to breathe, said as somebody would say it:

- **No loose notes.** Where a rest leaves one or two notes alone, the note before it is held up to the next one (rests up to 1.4 s). A line that gets longer than eleven notes by that breathes after its longest note instead. If it has no long note, the rest stays.
- **A short note after a long one.** Between two long notes (over .55 s) the first gives its last quarter or half beat away: "change -- the | bulb" is now in the tune. Each song has its own habit for that note: the same pitch once more, the next one already, or one in between.
- **Breath before the pickup.** Quick notes that lead into a phrase belong to it. Before, the voice stopped after them, right before the beat they led to.
- **A line does not end on two quick notes**: the last word gets the time of both.
- **Nothing faster than a voice.** In liquid and breakcore, notes closer than a fifth of a second were thrown out one by one until hardly any were left ("I / know, I / take it back"). Now the weaker of two goes and the other keeps its time.
- **One tune in ten means to be in pieces** and keeps its rests, and one long note in seven keeps its length. Notes of somebody's own figure are never touched.
- What happens to a note hangs on its neighbours and its place in two bars, so a motif that comes back does so with the same rhythm. Songs on the theme of an album say it alike.

| 120 sung songs (`node experiments/form/speech.mjs 120`) | without | with | by hand |
|---|---|---|---|
| stretches between two rests with one or two notes | 36% | 4% | 4% |
| long notes after which another long one comes | 42% | 29% | 13% |
| stretches that end on a note under .35 s | 16% | 5% | |
| stretches of more than eleven notes | 10% | 17% | |
| notes a second of singing | 2.02 | 2.08 | |
| the first bar of a chorus comes back within eight bars, as a rhythm | 84% | 83% | |
| the same, note for note | 50% | 50% | |
| different first two bars | 110 of 118 | 111 of 118 | |
| how alike the first two bars of two songs are (0 to 1) | .235 | .243 | |

So what makes a tune one's own stays. `tools/nine-in-ten.mjs` finds two things that moved: fewer songs in which most lines have four words or fewer (25 -> 19%), and slightly smaller steps from note to note. A colleague's seven ways to breathe are as frequent as before.

**What the words get from it** (`SPEECH=0` and `SPEECH=1 node experiments/lyrics/pace.mjs 80`):

| | without | with | by hand |
|---|---|---|---|
| long notes on a small word | 6.0% | 3.5% | 5% |
| words apart that belong together | .6% | .1% | 0 |
| one word alone between two rests | 4.2% | .2% | 0 |
| lines that run into the next one | 3.4% | 1.4% | 0 |
| lines that end on a note under .35 s | 8.1% | 5.9% | 0 |
| words that matter squeezed beside a long small one | 2.3% | 2.0% | 1.4% |
| lines whose clauses run into each other | 4.4% | 5.1% | 4.9% |
| highest and longest notes on "ee" and "ay" | 11.7% | 12.2% | 0 |
| lines more than 1.7 times as fast or slow as the last | 8.3% | 8.2% | 1.3% |

In own languages (50 songs) stress against the beat goes from 26 to 23% and held syllables from 5.2 to 4.4% of notes; notes added for words stay at 6%, so the faults a minute stay at 20.

A recognizer that does not know the words hears a little more of them: 45 -> 49% (30 songs, first verse and first chorus, voice alone), and 40 -> 43% of the words that matter among those that both versions have. The words differ between the versions, so read it as "not worse".

**Not reached:** lines of like speed beside each other (8.2%). Some of it is meant: a chorus that is said at half speed first, a busy bar and a quiet one. Long after long is at 29% and not at 13, partly because one tune in ten and one long note in seven are left as they were, partly because songs over a chain of chords bring their own rhythm, where only the rests are closed. And the three songs set by hand are few to aim at. Tried and taken out again: two or three quick notes instead of one after very long notes. Syllables over 1.6 s inside a line went from 1.5 to 1.1%, but lines differed more in speed (9.5%).

**In j-trance**, whose own rhythms already are fuller (2.7 notes a second), 40 songs: loose stretches 18 -> 2%, long after long 18 -> 11%, no rule broken. To switch it on there: `speech: true` in its table.

**What I'd fear:** a voice that never stops has no room for the band to answer, and stabs are a part of house and phonk. `nine-in-ten` sees as many answers as before, but only a listener can say whether something got busier than it should be.

Found on the way, and mended for everybody: since section 6, a sentence that sat very badly could be refused on every tune in pieces, and the singer cried "wo wo" instead (3.4% of lines in own languages, 1.5 now, as before).

**The pair:** `radio-0-n13`, the song that was marked word by word, from 0:12 to 1:08, same band and singer; both tell the same story, and the chorus answers with the same lines.

    SPEECH=0 NAME=without node experiments/lyrics/pair.mjs <folder> radio-0-n13 56 12
    SPEECH=1 NAME=with node experiments/lyrics/pair.mjs <folder> radio-0-n13 56 12

`CODES=radio-0-n69 node experiments/form/speech.mjs` draws the rhythm of a song without and with it.

## 8. Commands

- `node experiments/lyrics/read.mjs 12` prints whole lyrics, `OLD=1` as they were, `BOTH=1 SALT=note` the list below; `ONLY=<artist>-<album>-<song>` one song; `node experiments/lyrics/read.mjs 12 0 tongue` the translations.
- `node experiments/lyrics/words.mjs` after every new line: which words nobody can say yet.
- `node experiments/lyrics/pair.mjs <folder> radio-0-n13 60` one song of the radio with the old and the new words, same band and singer. For a single song in code: `fit: { told: false }` in `who.record.lyrics`; for all, `globalThis.TOLD = false`.
- `node experiments/lyrics/pace.mjs 80` the table of section 6, `... 40 worst` the lines behind it, `CODES=radio-0-n69` one song word by word with its seconds.
- Before and after of the pacing: `git worktree add <old> 6123e74`, then `ROOT=<old> NAME=before node experiments/lyrics/pair.mjs <folder> radio-0-n69 60 89` and `NAME=after node experiments/lyrics/pair.mjs <folder> radio-0-n69 60 89`. Both with tunes for a throat.

## 9. Sources

The shape of the stories is my own judgement from reading. Two published findings speak for it, neither proves it:

- Songs with more *you* in them did better in the charts and in experiments, because listeners think of somebody of their own: G. Packard, J. Berger, *Thinking of You: How Second-Person Pronouns Shape Cultural Success*, Psychological Science 2020, https://journals.sagepub.com/doi/10.1177/0956797620902380 (read as abstract and summaries).
- Songs with more repetition in their words are easier to process and reach the top more often: J. Nunes, A. Ordanini, F. Valsesia, *The power of repetition*, Journal of Consumer Psychology 2015, https://iris.unibocconi.it/handle/11565/3955321 (abstract).
- How words sit on notes: `try-words.md`. What is understood: `same-words.md`, `clear-speech.md`.

## 10. Ten songs, before and after

Chosen by dice, before I had seen them. A section that comes back with the same words is printed once.

### Low Season

Nine Stage Managers and a Trolley, Post rock, 89 beats a minute, light 0.14, drive 0.75 (`_nine_stage_managers_and_a_trolley-3-5`)

**Before**

*The tide* Low Season, Low Season / Hedgehog Burns the Toast / Low Season, Low Season / Ties a Better Knot / Gas Lamp in the Shower Block / Gate Closes at Ten / Low Season, Low Season / By the Water Tap

*The wave* Missing Peg behind the Dunes / Air Bed at the Camp Shop / Missing Peg on Pitch 40 / Morning After the Storm

*The hole* Follows the Smoke, Burns the Toast / Under the Flysheet / Neighbours in the Shower Block / Late Arrivals

*The wave* Third Night, by the Water Tap / Folding Table / The Third Night, behind the Dunes / Frisbee at the Camp Shop / Man with the Accordion / Wind from the Sea / Third Night, in the Shower Block / Damp Paperback

**After** It is about the day two people met.

*The tide* Low season, and then you came / And I can't sit down / Low season, and then we talked / And I love this town / Low season, and then you came / And my ears went red / Low season, and then we talked / I don't know what I said

*The wave* I'm not the kind who falls like that / I'm the kind who holds your hat / Your toothbrush stands right next to mine / I look at them all the time

*The hole* Slow down, I tell my silly feet / They're halfway across the street / It's six weeks now / I don't know how

*The wave* I met your dad / He's not so bad / You left me your key / Beside the tea / Is this a dream? / We've got ice cream / I think I know you now / Say that again

### The Camp Warden Burns the Toast (Return)

Nine Stage Managers and a Trolley, Post rock, 94 beats a minute, light -0.23, drive 0.09 (`_nine_stage_managers_and_a_trolley-3-6`)

**Before**

*Two guitars* Camp Warden, The Morning After the Storm / Sings after Eleven, Follows the Smoke / Camp Warden, The Morning After the Storm / Gate Closes at Ten, by the Water Tap

*Two guitars* Air Bed behind the Dunes / Air Bed on Pitch 40 / Gas Lamp on Pitch 40 / Air Bed on Pitch 40 / Air Bed on Pitch 40 / Air Bed behind the Dunes / Gas Lamp behind the Dunes

*Together* The Late Arrivals in the Shower Block / Forgets the Tin Opener, Burns the Toast / The Late Arrivals by the Water Tap / Ties a Better Knot, Follows the Smoke

**After** It is about the day two people met.

*Two guitars* The camp warden gave me your name / And I almost forgot my name / You smiled, and I missed my stop / And my tea went cold again

*Two guitars* The camp warden gave me your name / And I almost forgot my name / You smiled, and I missed my stop / And my tea went cold again / The camp warden burns the toast / You know my name by heart / We're back here at the start

*Together* What if I'd only stayed at home / I'd be there now, and fine alone / Slow down, I tell my silly feet / They're halfway down across the street

### A Weather Balloon and the Barometer

The Sunday Left Luggage String Section, Shoegaze, 156 beats a minute, light 1, drive 1 (`_sunday_left_luggage_string_section-1-8`)

**Before**

*Verse* The Dome Mechanic Turns with the Sky / Long Exposure under the Dome / Dome Mechanic Waits for the Clouds / The Second Moon / The Dome Mechanic Waits for the Clouds / The Red Torch on Plate 23 / Man Who Winds the Telescope / The Spare Fuse

*Chorus* Barometer, The Barometer / Cold Thermos behind the Main Mirror / Barometer, The Barometer / Writes Down the Wrong Year / Barometer, The Barometer / Cold Thermos behind the Main Mirror / Barometer, The Barometer / Star Chart on the Catwalk

*Verse* Partial Eclipse, on Plate 23 / Loses Count at Nine Hundred / Partial Eclipse, under the Dome / A Lens Cap / Partial Eclipse, at the Eyepiece / Two Hours of Clear Sky / Owl on the Roof in the Darkroom / The Shortest Night

*The hole* The Assistant Astronomer / Names It after the Dog / The Visiting Comet / First Light, on the Catwalk / Owl on the Roof Turns with the Sky / The Second Moon at the Eyepiece / The Red Torch under the Dome / The Long Exposure

*Chorus* Barometer, The Barometer / Cold Thermos behind the Main Mirror / Barometer, The Barometer / Writes Down the Wrong Year / Barometer, The Barometer / Cold Thermos behind the Main Mirror / Barometer, The Barometer / Star Chart on the Catwalk / Barometer, The Barometer / Cold Thermos behind the Main Mirror / First Light, on Plate 23 / Writes Down the Wrong Year / Barometer, The Barometer / Cold Thermos behind the Main Mirror / The Shortest Night

**After** It is about the last day in an office.

*Verse* My window hasn't opened since June / Somebody hums the same old tune / I hum, they stare / I do not care / I draw small boats on all the forms / One day they'll sail them into storms / My tie's too tight / My chair's not right

*Chorus* I still think of the barometer / And I nodded all these years / I still think of the barometer / It's coming out my ears / I still think of the barometer / I drew the boss a cow / I still think of the barometer / He's got it framed by now

*Verse* Walked out at noon, the sun was high / And I ate a pear, I watched the sky / I put my hat on / Left the light on / They gave me a card and a pen / And they spelled me wrong again / I'm out, it's four / I closed the door

*Chorus* I still think of the barometer / And I nodded all these years / I still think of the barometer / It's coming out my ears / I still think of the barometer / I drew the boss a cow / I still think of the barometer / I type, I yawn

*The hole* The man upstairs has sent us all a note / To say we're in the very same big boat / The man with the chart / Has a small paper heart / I know the carpet, I know it well / I know the lunch by the smell / I've written twenty mails / To say that something fails

*Chorus* I still think of the barometer / And I nodded all these years / I still think of the barometer / It's coming out my ears / I still think of the barometer / I drew the boss a cow / I still think of the barometer / I type, I yawn / I still think of the barometer / Somebody else can get the phone / They gave me a weather balloon / It's coming out my ears / I still think of the barometer / They called, I let it ring / I'm learning how to sing

### The Addressee Leaves a Card

The Swimming Teacher's Other Doorbell, Anime opening, 147 beats a minute, light -0.68, drive 1, unease 0.44 (`_swimming_teachers_other_doorbell-3-8`)

**Before**

*Quiet chorus* Rubber Band on the Morning Round / Dog at Number 12 at Counter Three / Rubber Band under the Doormat / Counter Clerk Leaves a Card

*Verse* Unopened Letter / The Brown Envelope / The Addressee in the Sorting Room / The Telegram in the Wrong Letterbox / Waits behind the Door / Second Delivery / The Heavy Parcel / The Postwoman Weighs It Again / Stamp with a Bird on It / Nobody Home, at the Bottom of the Sack

*Chorus* The Addressee Leaves a Card / Pen Pals at the Bottom of the Sack / Reads the Postcards on the Morning Round / Dog at Number 12 / Comes Back Unopened at Counter Three / Pen Pals at the Bottom of the Sack / Reads the Postcards on the Morning Round / Nobody Home

*Verse* In the Wrong Letterbox / Allow 28 Days / The Christmas Rush, in the Sorting Room / The Heavy Parcel under the Doormat / Postcard of Somewhere Else / The Brown Envelope / The Dog at Number 12 / The Counter Clerk Weighs It Again / Under the Doormat / The Telegram at the Bottom of the Sack

*Quiet chorus* The Postwoman Waits behind the Door / Christmas Rush, on the Morning Round / Last Collection 5:30 / At the Bottom of the Sack

*Chorus* The Addressee Leaves a Card / Pen Pals at the Bottom of the Sack / Reads the Postcards on the Morning Round / Dog at Number 12 / Comes Back Unopened at Counter Three / Pen Pals at the Bottom of the Sack / The Counter Clerk Waits behind the Door

**After** It is about old friends, and what they got away with.

*Quiet chorus* If I could have one day again / I'd take a dull one, us at ten / You said you'd live beside the sea / You said you'd live next door to me

*Verse* You're standing at the bar / I'd know you from afar / You sang too high, you made us cry / We had no money, and it was so funny / We sat by the stream / We shared an ice cream / Your mother gave us soup / She called us that stupid group / We lay down on the hill / A part of us lies there still

*Chorus* We ran from the addressee / And we had a leaking boat / And we shared a winter coat / You told me that you'd fly / And you climbed the roof in July / And we knew it all by heart / And we laughed at the saddest part / And you stole a sign

*Verse* We still know how it goes / We sing it through the nose / We say: next month. We know how it goes / And we hug too long in winter clothes / We wrote on the wall / And it's there, after all / You taught me to lie / With a look in my eye / We slept in a tent / And we never paid rent

*Chorus* We ran from the addressee / Nobody told us it was over / And we shared a winter coat / We knew it all by heart / And you climbed the roof in July / And we knew it all by heart / And we laughed at the saddest part / We knew it all by heart

*Quiet chorus* I broke my arm, you took my bag / And you wrote your name and drew a flag / You said you'd marry a star / You married a man with a car

*Chorus* We ran from the addressee / Nobody told us it was over / And we shared a winter coat / We knew it all by heart / And you climbed the roof in July / And we knew it all by heart / We laughed at the saddest part

### The Beekeeper, The First Frost

Society for Left Cups, Synth pop, 121 beats a minute, light -0.19, drive 0.66, unease 0.43 (`_society_for_left_cups-1-6`)

**Before**

*Verse* Bonfire under the Pear Tree / Leaves by the Hedge in the Greenhouse / Bonfire in the Potting Shed / A Late Tomato

*Verse* Rain Gauge behind the Water Butt / Bird Table under the Pear Tree / The Rain Gauge in Plot 31 / Woman from Plot 9

*Chorus* First Frost, Rain by Four / A Packet of Seeds / First Frost, Rain by Four / The Scarecrow Talks to the Beans

*Chorus* First Frost, Rain by Four / A Packet of Seeds / First Frost, Rain by Four / The Scarecrow Talks to the Beans / First Frost, Rain by Four / A Packet of Seeds / First Frost, Rain by Four / The Scarecrow Talks to the Beans

*Chorus* First Frost, Rain by Four / A Packet of Seeds / First Frost, Rain by Four / The Scarecrow Talks to the Beans / First Frost, Rain by Four / A Packet of Seeds / First Frost, Rain by Four / Neighbour's Cat Lets It Grow

**After** It is about leaving somebody, and taking the good pans.

*Verse* The beans came up, the beans fell down / I'm the worst gardener in town / My friends all said you're such good fun / I met the other one

*Verse* Some nights I miss it, just a bit / Then I remember all of it / The cat is on my side / She's seen how hard I tried

*Chorus* That was the last time / And I slept so well / That was the last time / The beekeeper

*Chorus* That was the last time / And I slept so well / That was the last time / The beekeeper can wash your shirts / That was the last time / And I slept so well / That was the last time / The beekeeper can wash your shirts

*Chorus* That was the last time / And I slept so well / That was the last time / The beekeeper can wash your shirts / That was the last time / And I slept so well / That was the last time / The first frost, the first frost

### The Chlorine Rota under the High Board, Again

Seven Understudies and a Spirit Level, Lofi hip-hop, 69 beats a minute, light -0.79, drive -0.28, unease 0.69 (`_seven_understudies_and_a_spirit_level-1-10`)

**Before**

*Tune* Chlorine Rota under the High Board / Big Clock by the Shallow End / Chlorine Rota under the High Board / Na na na na na na na na na

*With company* Lifeguard Goes under Again / Caretaker Comes Up for Air

**After** It is about a visit to the house where the singer grew up.

*Tune* You still have the chlorine rota / The clock is five minutes slow / You still have the chlorine rota / You say you already know

*With company* You stand and wave until I'm small / I know you're waving after all

### The Red-Eye under the Awning

Eleven Ferry Pilots and a Teaspoon, House, 122 beats a minute, light -0.32, drive 0.35 (`_eleven_ferry_pilots_and_a_teaspoon-2-4`)

**Before**

*Groove* Last Melon / Paper Bag / Fishmonger / Rain at Noon / Chalkboard / Lucky Coin / Pigeons on the Scales / Wooden Crate / Shouts the Price / The Pigeons / On the Scales / Last Melon / Rain at Noon / Saturday Only

*Everything* The Red Eye, on the Scales / The Red Eye, on the Scales / The Boy Who Holds the Ladder / Between the Crates / The Red Eye, on the Scales / The Red Eye, on the Scales / The Boy Who Holds the Ladder / At the Far End

**After** It is about somebody who has moved out.

*Groove* Your coat is gone / Your lamp's still on / I water down the wine / And I tell them that I'm fine / I eat too late / And I wash one plate / Kept the note, and you never wrote

*Everything* The sign says the red eye / The sign says the red eye / And I'm fine, I guess / I miss the mess / The sign says the red eye / And I'm fine, I guess / The sign says the red eye / I miss the mess

### The Morning After the Storm under the Flysheet

The Winter Pier Pavilion Ensemble, Dance pop, 130 beats a minute, light 0.42, drive 0.9 (`_winter_pier_pavilion_ensemble-2-3`)

**Before**

*Intro* A Tin of Peaches by the Water Tap

*Verse* Man with the Accordion Burns the Toast / A Tin of Peaches under the Flysheet / Ties a Better Knot, Follows the Smoke / Sings after Eleven at the Camp Shop / The Air Bed in the Shower Block / Tin of Peaches on Pitch 40 / Gas Lamp behind the Dunes / A Tin of Peaches at the Camp Shop

*Chorus* Under the Flysheet / Hedgehog Burns the Toast / Gate Closes at Ten / Morning After the Storm / Under the Flysheet / Hedgehog Burns the Toast / Gate Closes at Ten / Under the Flysheet / The Missing Peg at the Camp Shop

*Verse* The Camp Warden Ties a Better Knot / Missing Peg by the Water Tap / Third Night, at the Camp Shop / Neighbours on Pitch 40

*Chorus* Under the Flysheet / Hedgehog Burns the Toast / Gate Closes at Ten / Morning After the Storm / Under the Flysheet / Hedgehog Burns the Toast / Gate Closes at Ten / Under the Flysheet

*Chorus* Under the Flysheet / Hedgehog Burns the Toast / Gate Closes at Ten / Morning After the Storm / Under the Flysheet / Hedgehog Burns the Toast / Gate Closes at Ten

**After** It is about neighbours, after the river came up.

*Intro* It came at night, and it blew out the light

*Verse* The woman from the corner brought her bread / And gave us half of everything she had / My back is sore, my hands are red / You throw an apple at my head / The man from the shop gives bread for free / We're twenty round a pot of tea / She's eighty and she's strong / And she's telling us what's wrong

*Chorus* Under the flysheet / And the wind can blow / And we won't let go / I was under the flysheet / And the night was long / And we're wet right through / And I've still got you / I was under the flysheet / We dried the chairs out in the sun

*Verse* We painted numbers on every one / Your girl's asleep downstairs / She's on a bed of chairs / We go up together

*Chorus* And we won't let go / And the wind can blow / And we won't let go / I was under the flysheet / And the night was long / And we're wet right through / And I've still got you / I was under the flysheet

*Chorus* And we won't let go / And the wind can blow / And we won't let go / I was under the flysheet / And the night was long / And we're wet right through / And I've still got you

### The Whole Back Row Copies the Answer

The Understudy's Sunday Ladder, Dance pop, 120 beats a minute, light -0.84, drive 0.31 (`_understudys_sunday_ladder-1-4`)

**Before**

*Verse* In the Signal Box / Reads the Name Aloud / The Waiting Room / Is Running Late

*Chorus* Copies the Answer / In the Quiet Carriage / Copies the Answer / Looks at the Points / The Emergency Brake / Window Seat on Platform Nine / Copies the Answer / Leaves on the Line

*Verse* Stays On to the End / The Last Train but One / The Lost Glove at the Junction / Before the First One

*Chorus* Copies the Answer / In the Quiet Carriage / Copies the Answer / Looks at the Points

**After** It is about somebody who goes round the earth and waves.

*Verse* I count: three, two / And I think of you / They sent up a cake / And it floats while I wake

*Chorus* Tell the whole back row I'm fine / And the stars don't blink / Tell the whole back row I'm fine / It helps me think / Tell the whole back row I'm fine / And it's dark, it's day / Tell the whole back row I'm fine / I float away

*Verse* The line is bad / They ask if I'm sad / They say: one more year / They say: stay up here

*Chorus* Tell the whole back row I'm fine / And the stars don't blink / Tell the whole back row I'm fine / It helps me think

### The Rubber Stamp on the Fire Stairs

The Amateur Night Ferry Brass Section, House, 124 beats a minute, light 0.11, drive 0.66, unease 0.53 (`_amateur_night_ferry_brass_section-1-6`)

**Before**

*Everybody* Rubber Stamp, between Two Floors / Window Cleaner Takes the Stairs / Rubber Stamp, between Two Floors / New Tenant Gets Off Too Soon

*Verse* Service Key in the Lobby / Tenth Floor on the Fire Stairs / Service Key in the Lobby / Tenth Floor on the Fire Stairs

*Everybody* Rubber Stamp, between Two Floors / Window Cleaner Takes the Stairs / Rubber Stamp, between Two Floors / New Tenant Gets Off Too Soon / Rubber Stamp, between Two Floors / Window Cleaner Takes the Stairs / Rubber Stamp, between Two Floors / New Tenant Gets Off Too Soon

*Everybody* Rubber Stamp, between Two Floors / Window Cleaner Takes the Stairs / Rubber Stamp, between Two Floors / New Tenant Gets Off Too Soon / Rubber Stamp, between Two Floors / Window Cleaner Takes the Stairs / The Lift Attendant Stops for Nobody

**After** It is about somebody who goes round the earth and waves.

*Everybody* I can see your house from here / And the clouds are small and curled / I can see your house from space / Keep the rubber stamp for me

*Verse* There's ice around the door / I can't hear you any more / There's ice around the door / I can't hear you any more

*Everybody* I can see your house from here / And the clouds are small and curled / I can see your house from space / Keep the rubber stamp for me / I can see your house from here / And the clouds are small and curled / I can see your house from space / Keep the rubber stamp for me

*Everybody* I can see your house from here / And the clouds are small and curled / I can see your house from space / Keep the rubber stamp for me / I can see your house from here / And you're all out in the street / And I've got you at my feet
