# Words that fit the tune (branch `try-words`, 2026-12-26)

Izzie on the singers: "there's some oddities like the number of syllables in words not aligning with the melody", and three questions: what makes a song catchy when it isn't in your language, how does someone fit words to a melody, should word choice rhyme between phrases.
**Found: the words were cut by rests, stretched over notes, and ended somewhere else than the tune. A new way to choose and place them is built (`radio/v2/fitted.js`), and since the Singers test it is what singers sing.** Nobody has listened yet. I can't hear; everything below is counted.

## 1. What was wrong

100 songs for each way of singing, with a steady tempo, beside the songs of the library whose words were set by hand and approved (3 English, 3 Japanese, 7 dance pop). `node experiments/singing/misfit.mjs 100`, with `FIT=1` for the new way, `hand` for the library.

| | own language | English | like Japanese | like English | by hand |
|---|---|---|---|---|---|
| joints inside words that a rest cuts, % | 14 -> 0 | 25 -> 0 | 23 -> 0 | 37 -> 0 | 0 |
| pauses of the tune that fall inside a word, % | 14 -> 0 | 10 -> 0 | 59 -> 0 | 17 -> 0 | 0 |
| syllables held over several notes, % | 13 -> 3 | 15 -> 2 | 0 -> 0 | 0 -> 2 | 0 |
| notes struck twice to make room, % | 3.2 -> 3.0 | 2.9 -> 2.0 | 0 -> .3 | 0 -> .4 | - |
| stress against the beat, % of pairs in a word | 20 -> 21 | 16 -> 21 | - | 3 -> 10 | 19 (English) |
| lines that run into the next one, % | 11 -> 7 | 8 -> 3 | 9 -> 4 | 11 -> 4 | 0 to 9 |
| vowels left with under .07 s, % | 1.4 -> .8 | 1.3 -> 1.2 | .1 -> 0 | 2.6 -> .9 | 1 to 10 |
| faults a minute of singing, all together | 28 -> 16 | 24 -> 10 | 22 -> 1 | 17 -> 5 | 1 to 14 |

- **What a listener would notice first is the word that breaks**: "Promp - (pause) - ter". Then the syllable pulled over three to five notes. Notes under .15 s are no problem (.1% at most), and lines never end in the middle of a word by construction.
- **Stress is not the difference.** Songs set by hand have as many clashes as ours. The new way is a little worse than today here, because it puts the count of syllables first.
- It is the same in all genres. Worst: breakcore, liquid and house, whose tunes are full of rests (26 to 83% of joints cut).
- **Causes.** The old search never asks whether there is a rest between two syllables. Lines were cut where a motif begins, so a run into the next phrase got the end of the last word. Artists' habits (turn, pickup, stutter, sigh) add notes that no word was meant for. And a line was a fixed phrase of 8 or 9 syllables, whatever the notes.

**Two outside findings, checked.** *A held syllable starts its vowel again on every note*: true, and Izzie: "the single most jarring thing I noticed". See the next section. *The reviewer of `lyrics.js`* (`claims.mjs`, 100 songs a way, rests over .2 s): words torn 14, 22, 20, 35% (reported 18, 22, 25, 35). Their one extra term brings the first two to 7 and 9% (reported 10 and 9), choosing by rests from the start to 0.
Long English notes on a short vowel 45% with real words and 27% with nonsense, so 36% together, as reported; new 38 and 21%, because the words of the titles are what they are. "Ee" and "oo" were as common on the highest notes as on the lowest: true, now less often (kana 33 -> 13%, own language 37 -> 31%). The most repeated line came 2.4 to 2.9 times: true. Whether a syllable is heavy is now passed on (`heavy: 1` or `0`).

## The vowel that starts again: which of two cures matters more?

15% of all notes in own languages and 17% in English go on with the syllable before, 19 and 21 times a minute of singing, up to six notes on one "no". In the sound of the singer alone (`restarts.mjs`, 28 songs):

| at the new note | loudness dips | spectrum moves | second resonance jumps |
|---|---|---|---|
| vowel starts again, gliding vowel ("die-eye-ling", a fifth of them, only in English) | 2.4 dB | 4.4 dB | 315 Hz |
| vowel starts again, plain vowel | 2.0 to 2.2 | 2.8 to 3.2 | 41 to 60 |
| the same notes with `held` | 1.4 to 1.6 | 2.5 to 2.7 | 6 to 32 |
| middle of a long note, for comparison | .6 to .8 | 1.3 to 1.5 | 3 to 13 |

I first looked only at the control tracks and thought that plain vowels were fine. The sound says no: each note has a dip and a swell of its own.

| a minute of singing, own language / English | today | (a) the vowel goes on | (b) words chosen to fit | both |
|---|---|---|---|---|
| notes on which a vowel starts again | 19 / 21 | 0, a smaller dip stays | 3 / 3 | 0, a smaller dip stays |
| notes that share a syllable | 19 / 21 | 19 / 21 | 3 / 3 | 3 / 3 |
| words cut by a rest | 7 / 7 | 7 / 7 | 0 | 0 |
| words of English songs that a recognizer hears (18 songs) | 36% | 38% | - | 43% |

**(a) cures the sound, (b) cures the cause.** With (a) alone one syllable still runs over up to six notes, and the words are still torn. With (b) alone six of seven restarts are gone, and the rest needs (a). By the numbers (b) matters more, but they can't say which one the ear minds: group `held` asks. Both are in this branch: (a) is the voice study's commit `62f094e`, merged. It reads the flag `held: true` that the new words set; today's words do not set it, so they sound as before.

## 2. How does someone fit words to a melody?

- **One syllable, one note, heavy ones on strong beats.** The rules written down for English: stress on strong places, no long stretch without a new syllable, no syllable squeezed, ends of phrases together [1]. They contradict each other, and good settings break the weaker one. So the program weighs them and does not forbid, except one: no word across a rest.
- **Measured in 679 pop songs** [2]: stressed syllables sit on beats 1 and 3, on longer notes and on peaks of the tune; little words sit on weak places; short vowels get short notes. Singers also lengthen what is stressed in speech or in the bar [3].
- **Syllables held over notes are rare.** One study of Dutch folk songs counts 4.5% [4, from a search excerpt]. Our library: 0 to .3%.
- **Where to cheat** comes from translators of songs: add a syllable where one is held over several notes, take one away where a note is repeated, because neither hurts the tune [5, quoted in a Turkish paper]. The new way does this: repeated notes and ornaments give way first, then a long note is struck twice.
- **Japanese**: one beat of a word, one note, in older songs nearly without exception; newer ones put two on a note more often [6]. In an experiment with a birthday song, a closing *n* got a note of its own in 82% of cases [7]. Our singer can't do that: every note needs a vowel.
- **Melody first**: writers sing filler syllables until the tune is right, then keep their accents and vowels [8]. That is our order, too.

## 3. What makes a song catchy when it isn't in your language?

- **Coming back.** Number ones of 1958 to 2012 had simpler and more repetitive words than songs that never got past place 90 [9]. In an experiment with unknown pop songs, choruses were rated as better hooks than verses, and more after more listening [10]. This is association or small effects, and no study I found asks about songs in unknown languages. **That part is inference**: who does not understand has only sound, and sound sticks by repetition.
- Songs that stick are a little faster, with ordinary contours and one odd leap [11, abstract].
- **Simple syllables**: a study of nonsense syllables in songs found many of the shape *la, na* and unexpectedly many l and r; counting rhymes in 51 languages like *pif paf* pairs, high vowel first [12, excerpts only].
- **Open vowels where it is long or high**: singers' reason and an acoustic one. With "ee" and "oo" the lowest resonance of the mouth (about 300 Hz) lies under most notes of our singer (233 to 698 Hz), so there is less to hear (from memory and from `src/plan.js`).
- **Built**: the chorus grows out of a hook, the whole title or a piece of it, 5 to 6 syllables. Today the first line of a chorus carries the title in 85 to 91% of songs, but one note a syllable in only a fifth of them. New: 89 to 93%, and one note a syllable in two thirds.
  The hook returns by the shape of a chorus that each singer prefers (every other line, twice, first and last, or once), so lines repeat within a chorus in 25 to 40% of cases (today 1 to 5%). Some singers cry *la la* or *hey* on the last line.
- **Nonsense made of words.** Both ways without meaning now have a stock of about 30 words a singer and lines built from them with little words between. Words come back in every song, and the nonsense like Japanese has the few line endings that Japanese has. That may help against the feeling of a gimmick, but only Izzie can say.

## 4. Should word choice rhyme between phrases?

**In English a little, in Japanese hardly, and repetition is the better glue here.**

- The approved Japanese songs do not rhyme: neighbouring lines end on the same vowel in 22 to 23% of cases, by chance 22 to 25%. The approved English ones do, loosely: 31% against 15%.
- Published: more rhyme went with higher peak places in one UK chart study, but not with staying longer [13]. Pop songs have their own traditions of imperfect rhyme [14]. That Japanese songs hardly rhyme is said by musicians and by linguists writing on rap; I found no count.
- **Rhyme with our real words is not possible as they are**: each of the 20 worlds has 27 different last words, and on average .9 pair of them rhymes. Asking for rhyme moved neighbours with a common last sound from 4% to 4%. More endings per world would be needed.
- With invented words it works: 16 -> 28% in a language of one's own, 21 -> 36% like Japanese, 10 -> 18% like English.
- **An invented language rhymes by itself**, because its endings repeat: without asking for it, 16 to 19% of neighbours have a common last sound, in English 3 to 5%. So languages should rhyme by their grammar and by the taste of the singer (0 to .8), not by rule.

## 5. Should the tune give way?

- **Yes, a little, and only in what is sung.** 1 to 2% of the notes are left out, ornaments become a held syllable or stay with the instruments (each singer has a preference), long notes may be struck twice. The instruments keep the tune, and the note list of the song is unchanged.
- **No need to write the tune around the hook.** I tried it: the motif was thrown again until a piece of the title fitted. The first line was then clean in 68% instead of 66% of the songs that have a hook (160 songs), for a different tune in a third of them. A title has enough pieces for nearly any motif. Removed again.

## Is it easier to understand?

A recognizer that does not know the words (`understood.mjs`, 18 English songs, voice alone): 36 -> 43% of the words, letters wrong 42 -> 37%. A small gain, on other words, so take it as "not worse".

## What holds

With the trial off, 240 of 240 songs are the same to the last bit, also after the merge. New words run together with the styles of the voice study. With styles on, 93 notes in 48 songs lie below the rule's lowest key for a singer (55), the same with today's words: that is the range of the styles, and for the voice study to settle. With it on: 180 songs, no rule broken; composing takes 45 to 53 ms on this machine (today 41 to 58). Same idea, same word; chorus words return; no rude lines; meaning on the page. The built page gives the same words as the modules. Tests: `radio/v2/test/fitted.test.js`.
**Turning it on**: `who.record.lyrics.fit = true` for one song, `globalThis.FITTED = true` for all, `node radio/build.mjs singers fitted` for a page.

## Recommendation, in this order

1. Adopt `fitted.js` instead of `lyrics.js`, if Izzie prefers it in `held` and `sound` (`listening/try-words/`).
2. Keep `held` in the engine whatever happens to the words: it costs nothing and removes what jarred most. `heavy` is there for the voice to use.
3. Set how much returns by Izzie's answer to `back`. At 5 to 7 times a song it may be too much.
4. Rhyme as a taste of some singers, not for all; more endings in the worlds only if Izzie likes `rhyme`.
5. Later: more lines in the English worlds (short vowels on long notes, few rhymes, a limited stock: about 250 lines).

## Limits

- "Faults" is my own sum of seven counts. The new way was tuned on the same kind of songs that it is measured on, though the counts are read from the finished song. The library's 13 songs are few, and the stress of some hand-set words was guessed.
- An invented language still has 16 faults a minute, mostly stress against the beat, which nobody can know in a language that nobody speaks.
- Tunes whose notes all stand alone get lines of held notes. Titles are cut ("Cheap Rate" without "the").
- Not looked at: tone languages (none of our languages has tones), rap, choirs, second voices.

Sources: [1] Halle and Lerdahl's model and its successor, brucehayes.org/Textsetting (read; the 1993 paper not). [2] Nichols, Morris, Basu, Raphael, ISMIR 2009 (read). [3] Palmer and Kelly 1992 (abstract and tables read). [4] Leiden thesis on text setting. [5] Low 2005, p. 197, in dergipark.org.tr/en/download/article-file/4421471 (read there, translated).
[6] Kodaira, tsukuba.repo.nii.ac.jp/record/9378 (read in part). [7] Taniguchi, icu.repo.nii.ac.jp/record/2000016 (read in part); Starr and Shih, Glossa 2017, find syllables more often than thought (abstract). [8] izotope.com on dummy lyrics (read). [9] psychologytoday.com/us/articles/201507/hit-me-baby-one-more-time, on Nunes, Ordanini and Valsesia (article read, paper not).
[10] psypost.org on Nixon, Hamden and Byron (article read). [11] Jakubowski and others 2017. [12] Arleo 1999 and 2009. [13] phys.org, November 2022 (article read). [14] Bauer 2008, nzlingsoc.org (abstract).
