# What the small reader learned about reading aloud

2026-12-31. `src/reader.js` has two small networks that read any text aloud ([how they came to be](small-reader.md)). Here the first one was asked like a person in a phonetics laboratory: sentences that differ in one thing, 14 to 30 words in every frame, 20 readings each by three kinds of voice (`experiments/reader/probe.py`). Then the same questions went to the made-up readers it had learned from (`people.py`), and what came out was written down as rules with numbers (`formula.mjs`). **Heard blind the same evening:** rules against network 3 : 2 in five texts, so no worse; the two mended questions ("or", "at what time") lost 0 : 2, which looked as if a question had to go up to be one (it does not: [what is taught](#what-is-taught-to-people-who-learn-english-and-what-listeners-said)). Second page: the network won 5 : 0 against its own lengths with everything else from the rules, whose dice do not know the words (a leap of 11 half steps on "first", a pause in "take your shoes | off"); and questions with who, where, why that go up won 3 : 0. So the network stays, and `asks: true` of `made()` makes all its questions go up (off until heard).

**In short.**
- **The sign at the end decides everything about a question; the order of the words next to nothing.** (.2 half steps or less, three frames.) "The coffee is in the kitchen?" goes up like a question, "Is the coffee in the kitchen." falls like a statement.
- **About half of the tune is rule, half is dice**, and the dice are as plain as dice can be. Of the lengths 85 % are rule, of the loudness two thirds.
- **37 numbers for the tune explain three quarters of the network's mean reading**, the older rules of `score()` 47 %. For a single made-up person: network 23 %, new rules 20 %, older rules 13 %.
- Its rules are those of the readers it learned from, nearly number for number. What got lost is width, a few pauses and the "or" question. That one can be mended without learning anything again.
- With their own dice the rules read as well as the network for one of two judges; for the other they cost words, and that comes from the lengths.

A half step is one key on a piano. All heights are against the middle of the reading, because the network never saw how high a whole reading is: if questions are higher altogether, it cannot know. ± is the error over the words or texts.

## The rules
All of them measured. "Same in people": the made-up readers do it too, on the same kind of text.

| | rule | size | how sure | example |
|---|---|---|---|---|
| 1 | **The sign makes the question.** With ? the end goes up, whatever the order of the words | end +2.7 half steps instead of -4.9; 73 % of readings go up, with a full stop 5 % | very; order of words: .2 or less. Same in people (58 %, network 64 % on their texts) | You moved the ladder**?** |
| 2 | **Who, what, where fall** like a statement, but only because the network gets a sign of its own for them. Statement with that sign: -4.7, "where ..." with the yes/no sign: +2.5 | end -4.9 | very; same in people | Where is the ladder? |
| 3 | **A question is one from its first word on**: it begins lower and softer and does not come down on the way | first heavy word up to 3 half steps lower and 1.6 dB softer; nearly all of the rise is in the last word | sure; how much hangs on the sentence (.4 to 3) | **Is the coffee** in the kitchen? |
| 4 | **Start high, go down, end low.** Every sentence starts again at the top, so does what follows a comma, less so | first heavy word +4, last -1.5, end -5 | very; same in people | **Nobody** opened the window. |
| 5 | **It knows how long the sentence will be.** Longer ones start higher, all end equally low | +1.2 ± .1 for twice as many syllables, up to about 15; the end moves by .1 ± .1 | sure; people 1.2 ± .2 | The baker sold the clock to a sailor. |
| 6 | **The first heavy word is the peak**, not the last one. The last one is long instead | highest in 72 % of readings (last: 4 %); longest is the last in 48 % | sure; people 58, 9, 45 % | The **sailor** sold the piano. |
| 7 | **What stands before a sign is long**, and the sound at its very end most | last syllable: vowel times 1.7, consonant times 1.5, the very last one 1.9; whole word 400 ms in the middle, 450 before a comma, 510 at the end | very; same in people | ... they bought the **hat**. |
| 8 | **A word with stress is only a little higher.** Mostly it is longer | +1.2 half steps, +1.5 dB, 82 % longer than all other vowels | very; people 1.0, 1.5, 82 % | The **lib**rary is **o**pen. |
| 9 | **Some words are heavy by what they mean**: no, never, nobody, nothing, very, first, numbers. Others are light though they have a stress: then, one, went, came, brought; and "said" behind somebody's words | +.7; -1.0; -2.6 half steps | sure (same in people), but the lists come out of our texts | **Nobody** went. |
| 10 | **Silence hangs on the sign, not on the sentence**: comma 330 ms in 8 of 10 readings, full stop and question mark 650 ms always. Without a sign 1 border in 80, 110 ms, most often before "or" (3 in 10) and "and" (2 in 10) | only 4 of 10 commas are heard before a single syllable | very for signs | We need bread, soap and a rope. |
| 11 | **Loudness goes down with the sentence** | -3 dB from beginning to end, behind the last stress another -3, last syllable another -2.5 | very | The parcel is in the **cupboard**. |
| 12 | **An exclamation is not higher, only more pressing**: "to" and "is" shorter, the middle louder | -10 %; +1 dB; end +.6 | sure, small | Move the ladder! |

More, smaller:
- **Comma**: the word before it falls (-1.9 at its end), with a comma missing it stays up (+.5). In 2 of 10 readings the voice goes up there; people do it in 3 of 10.
- **List**: every thing but the last starts at the same height (+1 to +2) and falls 1 to 2; the last is 2.5 lower and ends at -4.5. 20 to 30 % of the middle ones go up. The second last ("bread **and** soap") hardly gets a pause: 40 ms.
- **Clause before or after the main one**: no difference beyond the comma. "But", "because", "so", "and", "while" are alike too; before "or" the voice stays 2 half steps higher.
- **Several sentences**: the first begins .8 higher than the others, the last ends 1 lower than those in between, and between them nothing goes down.
- **Numbers and codes** go down word by word, 4 7 2 9 8 9 from +2.9 to -4.1, with the last digit 60 % longer. **Names** are treated like things. Calling somebody at the end ("The door is open, Peter.") is low, at the beginning high and open.
- **Little mechanics of a throat** are in it: behind P T K S F H a vowel is .5 higher, IY and UW are higher than AA (.4), a vowel is a quarter longer before B D G V Z in its syllable. All three are textbook facts.

## The dice
One reading is the mean plus this, and a few numbers describe it (`dice.py`):
- **A person**: slower or faster (one number, ± 9 % of all lengths; it explains 98 % of how long a reading takes) and a wider or narrower tune (± 25 %). How strongly loudness moves is hardly used.
- **A walk**: every vowel lies 2 half steps off the mean, and .4 of that goes on into the next one, .15 into the one after. The same in every place, only ends of clauses vary more (2.5, in yes/no questions 3). An ordinary bell curve: no rare big leaps, no two or three ways to say a sentence between which it chooses.
- **Loudness follows the tune**, .46 dB for every half step, plus 1.4 dB of its own.
- **Lengths**: every sound 20 % longer or shorter, on its own.
- **People's dice are the same with larger numbers**: 2.9 half steps, .37 into the next vowel. Two people who read one text agree in 31 % of the tune, two readings of the network in 48 %.

## What it did not learn
How far a word goes from its vowel to its end, in half steps, unless something else is said.

| | in English | people it learned from | network |
|---|---|---|---|
| **"Tea or soup?"** | rises before "or", falls at the end [1] | +2.6 before "or", **-1.6** at the end, 29 % go up | +1.7, **+1.3**, 55 % go up: **lost** (difference 2.9 ± .7) |
| **"At what time does it open?"** | falls | not asked, too few | goes up in 79 %: `read.js` looks for who, what, where only at the beginning of a clause, so it gets the yes/no sign |
| **A word said again** gets weaker | shorter and less clear [2] | hardly: .4 ± .2 dB softer and .4 ± .2 half steps lower than the network (218 words) | **no change at all**: .0 ± .1 half steps, .1 ± .1 dB in four frames |
| **Contrast**: "THIS one is mine, THAT one is yours" | the two words stand out | THIS 1.1 dB louder and 15 % longer than in the network, THAT .8 dB and 10 % | less than people |
| **A list goes up on every thing but the last**; going up at a comma | often, says the textbook | hardly: 26 to 28 % go up, on the mean it falls | 18 to 20 %: never there, and a little less |
| **A paragraph sinks**, first sentence to last | reported [3] | not asked | no |
| **Pauses inside long stretches** | at borders of thoughts | 3.3 % of all borders | 1.2 %: **lost** |
| **Yes/no questions** | mostly low, then up [4] | 58 % go up | 64 %; low, then up, as in [4] |

**Three things to mend in `src/`.** Built the same day; 1 and 2 were heard, lost, and are gone from the code (commit 0339ad1 has them); 3 is `seams: true` of `made()`, off:
1. *"Or" questions.* Give the network its yes/no sign up to the word before "or" and the who/what sign from "or" on (in `tokens()`): +2.7 before "or", -5.5 at the end. No learning, probably one line. Measured on 24 sentences.
2. *"At what time", "in which room"*: `clauses()` could look behind a small word in front.
3. *The seam in long texts.* After about 70 sounds `made()` starts anew and puts a pause of 420 ms there; the network itself would take 630, people 660. So roughly every third or fourth full stop is a third too short.

**Beyond its schooling:** half of the texts it learned from have fewer than 30 sounds, 99 of 100 fewer than 88. What it does in a long sentence it learned from very few. Comma, semicolon, colon, dash and brackets are the same sign to it.

## The formula
`experiments/reader/formula.mjs`: `read(text, { kind, seed, person, dice })` gives what `made()` gives without the mover, and `utter()` can say it. Every line of its tables is a rule in words with its number, written there by `fit.py`. Numbers: **36 for length, 37 for tune, 27 for loudness, 14 for pauses, 22 for the dice**, and three short lists of words. Fitted to the mean of 60 readings of each of 1,200 texts.

Share of the network's mean that is explained, and the rest:

| on texts held back: 300 like those it learned from / 60 ordinary ones | rules | older rules, `score()` |
|---|---|---|
| length of every sound | **.77 / .77** (off by 24 %) | .63 / .66 |
| tune, middle of the vowels | **.74 / .76** (off by 1.0 half steps) | .47 / .48, as it is .39 / .42 |
| tune from vowel to vowel | **.69 / .66** | .45 / .41, as it is .12 / .08 |
| how high a clause ends | **.60 / .74** | .52 / .62, as it is .10 / .52 |
| loudness of vowels (all sounds) | **.70 / .72** (.85 / .85) | says nothing |
| pauses, how long on average, at signs | **.76 / .77** | .73 / .77, but 430 instead of 650 ms at a full stop, 160 instead of 330 at a comma |

("As it is": without stretching the older rules to fit best. For the new ones there is no difference.)

- **What is left of the lengths** is pairs of sounds: which three sounds stand together explains half of it. Every further rule brings about .2 %.
- **What is left of the tune** is single words and combinations. Before the three word lists went in, words alone were a fifth of it.
- **Beside one made-up person** (394 readings held back), explained by the network's mean, the rules, the older rules: length .66, .52, .43; tune .23, .20, .13; loudness .45, .32, nothing.

**With dice it varies as the network does:** spread of the tune 2.6 half steps (network 2.8, people 3.0), two readings apart 2.4 (2.2, 2.9), end of a statement -4.5 ± 2.9 (-4.2 ± 2.8), yes/no questions go up in 60 % (59 %), comma heard in 80 % (81 %). The rules are laid on 12 % stronger than fitted, because they know only three quarters and would be too flat.

**Two judges**, 90 clips, 30 texts, three voices with our own mouth, so that only the reading differs:

| | surprise of a speech model, lower = more like people, ± .03 | words a recogniser gets wrong, noise about 1 % |
|---|---|---|
| the network | 1.52 | 3.6 % |
| **the rules with dice** | **1.51** | **5.0 %** |
| the rules without dice | 1.43 | 4.5 % |
| older rules | 1.59 | 3.6 % |
| the network, tune, loudness and pauses from the rules | 1.54 | 3.9 % |
| the network, lengths from the rules | 1.65 | 5.5 % |

- **Tune, loudness and pauses can come out of the rules** without either judge noticing.
- **Lengths cannot, quite.** They cost words. With the network's own dice of 20 % on every sound the rules went to 1.61 and 6.3 %, so `each` is 5 %, and two readings of the rules have more nearly the same lengths than two of the network (.11, .23). That 5 % was chosen on these same 30 texts.
- This judge has always liked means, and a mean lost by ear before. The row without dice is no recommendation.

### Beside eSpeak
eSpeak reads by rules alone ([its description](https://github.com/espeak-ng/espeak-ng/blob/master/docs/intonation.md), and nine sentences measured in version 1.48; nothing of it is in our code). It has four tunes, one for each of . , ? ! and the sign alone picks one: "Who forgot the knife?" goes up like every other question, "Is the ferry running today." falls. Ends: -4 half steps with a full stop, 0 to +1.5 with a question mark. So rule 1 is its rule too, and rule 2 is not: that one a listener turned down in ours.

Otherwise it is a stair: the first stressed syllable is high, up to four stressed ones go down step by step, every light one hangs a little below the stressed one before it, and the last stressed syllable of the clause carries the tune of the sign. In a longer clause the stair starts again lower down (0, 63, 38, 13, 0 % of the way up). It has no dice: two readings are the same file.

From that, `steps: true` of `read()`: dice for a clause, its way down and its heavy words (`STEPS`) instead of every vowel. From vowel to vowel it goes 2.0 half steps (network 2.3, dice for vowels 2.6, no dice 1.8), and leaps of more than 6 are in 2 of 100 places instead of 6. The network has as many leaps as the dice for vowels, so it is where they fall that sounds odd, not that they are there. Both program judges find no difference (1.51; 5.1 % of words wrong). **Heard blind, with lengths of its own: 3 : 2 against the network, one draw.**

### What is taught to people who learn English, and what listeners said
A listener who had picked rising questions 3 : 0 turned them down 0 : 3 in the network (`asks`), and described what was better: "garden has a downward intonation vector while the question still has an upward vector in general". That is a rule of the textbooks. What they and two counts of real talk say:

| | taught | in real talk | made-up people here (`questions.py`) |
|---|---|---|---|
| **where** | the melody turns on the stressed syllable of the last important word and goes on from there to the end [a, b] | | |
| **who, what, where** | rises onto that syllable and falls from it ("2-3-1") [a, b] | 80 of 100 fall; 86 of 100 have a high accent on the question word itself [c] | 89 of 100 fall; the question word 1.8 half steps over the rest |
| **yes/no** | goes up [b] | 80 of 100 a *low* rise: the stressed syllable is low, then up; 11 a high one; 6 fall (410 questions) [d]. An older count of 29 in debates: two thirds fall or stay level [c] | 52 of 100 go up, from .7 below the middle to 4 above it |
| **lists** | up, up, up, down [b] | | as taught |

What was wrong with `asks`: it lifted the end and left the stressed syllable where it was, so a high one went higher still ("garden": 4.9, then 7). Drawing again until a reading went up also brought readings with other faults: a pause inside "Is there any soup | left?", a "when" 1 half step high instead of 7.5. And in the pairs that rising had won, the falling version hardly moved at all (3.6 to 2.2 on "open"): flat had lost, not falling. So **`asks` stays off, and "every question goes up" is wrong**; what to try is the shape: who-questions high at the question word, up onto the last stressed syllable, down to the floor; yes/no questions low there and up after it.

[a] [Levis, Teaching pronunciation, ch. 9](https://iastate.pressbooks.pub/teachingpronunciation/?p=488); [b] [Sabbadini, Using intonation, British Council](https://www.teachingenglish.org.uk/professional-development/teachers/knowing-subject/using-intonation); [c] [Hedberg & Sosa 2002](https://www.cs.columbia.edu/~julia/papers/hedberg-sosa02.pdf), 73 questions; [d] [Hedberg, Sosa & Görgülü 2014](https://www.sfu.ca/~hedberg/Hedberg_Sosa_Gorgulu_2014.pdf), 410 yes/no questions. [a] and [b] read whole, [c] and [d] their results and tables.

**Built and heard the same evening:** `taught` has those two shapes (`TAUGHT`; the last word that matters, not "today", "left" or "them" behind it). Five texts against the network, once its quiet phrases were mended: 2 : 1 for the rules, two draws, and no remark about odd intonation any more. So the pages read by these rules now: `src/reader-rules.js`, `recited()`; 1,500 words take 67 ms instead of 9.8 s, and the page is 971 KB instead of 1,560.

### Loudness: two faults of the voice, not of the readers
- **A whole phrase 8 to 15 dB too soft**, 12 of 219, whenever less than 150 ms of silence followed: the mean over the vowels of a phrase took in the first vowel of the next one. Mended (`test/level.test.js`, `experiments/reader/quiet.mjs`). Rounds before 31 December, 22:00 were heard with it.
- **The mouth network has a will of its own about loudness:** from one vowel to the next it is 1.7 dB off what the reading asks (one in twenty over 5.2), and "Last week" came out with 10 dB between its words where 2 were asked. With `level: true`, which only Warm has, .5 dB and 1.7. Unheard in the other three voices.

## The second network, one look
How far does the mouth go for a vowel, from the middle to where it goes for a long stressed one (`vowels.mjs`, 500 texts, three voices)?

| | under 40 ms | 40 to 60 | 60 to 90 | over 90 |
|---|---|---|---|---|
| with stress | .55 to .76 | .73 to .80 | .91 to 1.04 | 1 |
| without | **.36 to .44** | .81 to .93 | .91 to 1.07 | .96 to 1 |

**It is time, not stress, that takes vowels to the middle**: from 60 ms on they arrive, whoever has the stress. Published for people long ago (Lindblom 1963, from memory). In a smaller set with other words the shortest came to 0 to .2, so that number hangs on the words. AH, which most weak vowels are, is left out: it is the middle. How far neighbours pull was not worked out; the sound behind a vowel says more about its second half than the one before it.

## What singers could use
Only rules that hold whatever the notes are. Nothing is built, and what our singers do already was not checked. All sizes are from reading; that they fit singing is a **guess**.
1. **Loudness over a line**: 3 dB down from first to last syllable, 3 more behind the last heavy word, and the last syllable another 1 to 2.5.
2. **A question keeps its end up**: with notes that cannot rise, loudness can. It begins 1 to 1.5 dB softer than a statement, is .8 louder from the middle on, and behind the last heavy word it loses nearly none of the 3 dB.
3. **Which words are heavy**: no, never, nobody, nothing, very, first and numbers .7 dB more; then, one, went, came, brought less; a heavy word straight behind another heavy one less.
4. **Lengthening at the end**: where a note leaves room, the last consonant takes more than its share (1.5 to 1.9 times), and only the last one before a pause.
5. **Exclamation**: "to" and "is" 10 % shorter, heavy words in the middle 1 dB louder, not higher.
6. **Consonants before a heavy vowel** 2 dB louder and a quarter longer; T and D between vowels only a tap.
7. **Vowels under 60 ms** need not arrive.
8. **Breath** at every full stop, at 8 of 10 commas, seldom before a single word.
9. **Louder where it goes higher**: about half a dB for every half step above what one expects.

Not for singers: everything about height.

## How sure
- Sizes in the table rest on one to three frames each and nouns of our own. Rules 1, 2, 4 and 8 came out the same three times: in the frames, in 1,200 texts, and in people.
- Fitted to people instead of to the network (`fit.py people`, 1,120 texts), 29 of 33 rules of the tune get the same number within the error. In the other four people do the same, but less: the first syllable behind a sign is 1.9 low instead of 2.3, a stress 1.2 high instead of 1.5, and a stressed last syllable falls about half as far in two of them.
- "People" are a speech model's made-up readers. Where they differ from textbook English (lists), that may be the model.
- Either/or in people rests on 86 texts, THIS and THAT on 49, "even" on 44.
- The word lists were read off texts the rules were fitted to; on held back texts they still help.
- Judge and recogniser are programs; the judge is a relative of what the network learned from.

**Published:** looked up today, in abstracts and summaries only: [1] [Pruitt & Roelofsen 2013](https://projects.illc.uva.nl/inquisitivesemantics/assets/files/papers/PruittRoelofsen2012_LI.pdf) for the final fall (the rise before "or" is only the usual textbook statement); [2] [Fowler & Housum 1987](https://bibbase.org/network/publication/fowler-housum-talkerssignalingofnewandoldwordsinspeechandlistenersperceptionanduseofthedistinction-1987); [4] [Hedberg, Sosa & Görgülü](https://www.sfu.ca/~hedberg/Hedberg_Sosa_Gorgulu_2014.pdf), 410 questions; for rule 5 [Yuan & Liberman 2015](https://www.ldc.upenn.edu/sites/www.ldc.upenn.edu/files/speechcommunication2015-declination.pdf): longer sentences start higher and end as low, though others found no such thing. From memory, not looked up: [3] Lehiste 1975, Sluijter & Terken 1993; what is called textbook above.

## Again
`experiments/reader/`: `lab.py` (the network with many dice at once, the same numbers as JavaScript), `probe.py`, `people.py`, `gather.py`, `fit.py`, `dice.py`, `formula-judge.mjs`, `vowels.mjs`; the first line of each says how. For ears: `formula-clips.mjs <folder>`, six short texts, network and rules, same voice and person, equally loud, and two with `signs`.
