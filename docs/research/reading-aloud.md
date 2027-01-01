# Reading aloud: what made our talking voices monotone

**It lost.** In a blind page of three texts (29 December, "Read to me") the older rules won all three; one of the new readings had "strange intonation". So `src/speak.js` reads by the older rules again, with the mended silence; the rules described here are in commit 13e7284. Nearer to the mean reader in every number, and still worse to the ear: what is missing is not in these numbers. Next: single readings by made-up people, side by side with ours.

2026-12-29, evening. Izzie about the pane that says any text: "somewhat monotone and unnatural whereas the singers are shockingly natural". The question was which part does it: lengths, tune, loudness, or the vowels. Measured against made-up readers (a speech model, 2,784 clips, 126 texts, every clip another person who does not exist; `docs/research/made-up-voices.md`); only means and spreads went into the rules, nobody in particular. A third of the texts and a quarter of the voices were held back; how well we follow the mean reader and what the network says is from those texts only, everything else from all of them. Scripts: `experiments/speaking/`. **Nobody has heard the result yet.**

## What was wrong
| | made-up readers | ours before | ours now |
|---|---|---|---|
| loudness from syllable to syllable, spread, dB | 3.4 | **1.5** | 2.5 |
| the last syllable of a phrase against the rest, dB | -2.4 | **-.2** | -1.6 |
| one reading follows the mean reader in loudness (1 = the same rise and fall) | .55 | **.20** | .47 |
| the same in tune | .44 | .42 | .45 |
| the rule alone, without dice, in tune | | .56 | .65 |
| the rule alone in the lengths of all sounds | .83 | .79 | .84 |
| pause at a comma, seconds | .36, none in 3 of 10 | **.16** | .30 |
| pause at a full stop or a question mark | .68 | **.43** | .65 |
| phrases that came out silent (a fault, see below) | | **7 in 100 clips** | 0 |

- **Loudness was missing.** Every syllable had the same strength. In people it falls through a phrase by nearly 4 dB, the last syllable by 2 to 3.5 more, a heavy syllable is 1 dB louder and the last heavy one 1.5, a word that was there before 1.6 softer when it comes last, and a reader who goes up also gets louder (.4 dB for every half step beyond the rule).
- **The tune was too regular, not too narrow.** Ours went up 4 half steps on nearly every heavy syllable and lay flat in between. In the mean reader a heavy syllable is only .7 half steps higher than its neighbours (1.4 at the last one that counts); the big jumps are single decisions of single readers, on weak syllables as often as on heavy ones, and what one syllable does goes on into the next (.43 of it, then .25, .15). The text decides only a fifth of the height of a syllable, 28% of its loudness, but 69% of its length.
- **Lengths** did not know their neighbours: a vowel before a vowel or at the end of a phrase is longer, before L or after W and Y shorter, and "for", "your", "the" are swallowed.

## Which part counts
Three judges, because none hears like a person.
1. *A small network* that gets only numbers, one sentence at a time, and says who read it (.5 = cannot tell): before, each part gave us away by itself (lengths .97, tune .99, loudness .97). Now lengths .97, tune .90, loudness .83, all together .98 (before .997). What is left there is mostly lengths: with those of a made-up reader and their tune .91.
2. *How surprised a speech model is* by our own voice reading the 30 texts (nats per 80 ms; its own readers .92, ours before 1.58, now 1.53). With one old part put back: **old lengths +.071 +- .016**, old loudness +.007, old tune -.003. So for this judge the lengths count most.
3. *A recogniser*: words wrong before 7.6%, now 7.5% of 3,064 (women 6.4 and 7.1, men 8.8 and 7.9). The new way of reading costs no words and wins none.

**What none of the three can say is "monotone":** a tune without any movement surprises the speech model no more than a real reader's (.049 against .055), only movement in the wrong place does (.097). For that there is only the ear.

**Most of what still tells ours from a person is not the reading.** With lengths, tune and loudness of a made-up reader our voice still surprises the speech model by 1.58, theirs by .92. The other way round, their voices with our reading: women 1.271 (before 1.296) against 1.257 with the reading of somebody else among them, men 1.303 (1.336) against 1.274. The rest is the voice itself and how sounds join.

## What it is now (`src/speak.js`)
- `marks()`: 19 things to know about a syllable (heavy, small word, how late in the phrase, first, last, last heavy one, a word that was there before, a comma or a question behind it, begins with "and" or "I", "here", "not" ...). One weight for each, for the height of the vowel, its slope, its bend and its loudness: `RULE`. `stretch()`: the same for lengths, 20 marks, `LONGER`.
- Dice (`DICE`): a slow walk over the phrase and something new in every syllable; most vowels stand nearly still, a few move a lot.
- `CLEAR` 1.2 and `CALM` .8: the rule a little stronger than in the mean reader, who is the middle of many, the dice a little calmer. Both together move as far as one reader, and the speech model finds that as likely as another person's tune (+.001 and +.005).
- Loudness goes into the gain of the voice, so that mouth, folds and breath follow it as they do in the singers.
- Options: `rate`, `lively` (times as much up and down), `loose` (times as much of what people do differently every time).

## Tried and left out, because it was worth nothing on held back texts
- Contrast ("on Monday ..., on Tuesday ..."), "only" and "all", verbs against nouns, two heavy words side by side, question words. In single sentences readers agree on such things (Monday, Tuesday and Sunday six half steps up), but they are rare, and the rules I had for them did not find them.
- Vowels without stress: ours go to the middle about as far as people's do (small words .78 of the way of a long heavy vowel, people .73). Not a cause. Short weak vowels in long words are even too neutral now (.27 against .67).
- Creak: one phrase in ten (women) or six (men) ends in it. Izzie dislikes raspy voices, so it stays out until somebody wants to hear it.
- More dice for lengths: readers hardly differ there beyond what the measuring itself is off by.

## Not proven
- That less regular is less monotone to an ear. That the dice sound like decisions and not like chance: they do not know what a sentence means.
- The readers are a model, and 96 of the 126 texts are lines of songs.
- The pitch of made-up voices is read by a program that jumps an octave now and then, so their widest leaps are partly its faults; the dice follow the middle half.

**The fault:** a T between two short vowels could be squeezed to less than nothing, and the whole phrase came out silent. It was in the page of 29 December, 18:41.
