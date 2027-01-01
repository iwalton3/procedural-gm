# Taste, a life's work, a language of one's own (branch `try-persona`, 2026-12-26)

**Built into version 2 on 2026-12-26**: `radio/v2/signature.js`, `career.js`, `singers.js`, `lyrics.js`, `language.js`, `temper.js`, `uneasy.js`. The prototypes named here (`experiments/persona/`) are in the history, last at commit `24f6b6f`; `curve.mjs`, `shares.mjs`, `kinds.mjs` and `perceived.mjs` measure the real thing now. What Izzie heard: `TODO.md`.

Izzie asked for three directions: artists who can be recognised without a voice, discographies with an arc, and an invented language per singer.
**All three work on paper; nobody has listened. Build the taste first, then the arcs, then one language for one singer.** Everything is a prototype in `experiments/persona/`; the radio is unchanged (200 of 200 songs identical without the option).

## Why artists are hard to tell apart today

An artist has 3 to 7 of 14 habits, loaded dice for patterns and chords, equipment, and 3 to 9 albums (settled, onward, departure, home) that move twelve numbers. An album has a shape, a theme, roles, moods and visits to other genres. Measured in songs from real albums (`census.mjs`, 60 artists):

- **A habit says little.** 27 to 63% of all artists share it, and it changes 28 to 76% of their songs. So hearing one gives about .4 bit of evidence. The figure of four notes, meant as a fingerprint, comes through in 27% of the songs that should have it.
- **Many are not where one listens.** Five of the 14 change only 2 to 17 bars of a whole song, in the drums, the bass or a silence, and 0 to 4 bars of a clip of 25 s.
- **Albums drown what is left.** Three songs each by two artists are sorted into the right piles in 40% of tries (10% is chance). The older study said 68 to 91%, but its songs had no album around them: roles, moods and keys now differ more than artists do.
- Doing every habit in every song would only give 51%.

## 1. Taste as a narrowed distribution (`persona.mjs`)

Every song is asked six questions the composer does not ask today: which chord move, which figure in the tune, who begins, does the tempo hold, how is it mixed, how does it end. For everybody the usual answer is "as always", and now and then one of 8 chord moves, 6 ways of bending the tempo, 8 mixes, 2 openings, 4 endings. An artist answers with
`p(x) ~ wide(x) * exp(pull)`, where only their favourite has a pull. The pulls come out of one budget, `focus` (nats), dealt unevenly: one or two questions nearly settled, some leaning, the rest as open as for everybody. A favourite with a pull of 5.5 is there in 90 to 95% of the songs and gives about 3.3 bits a time, eight habits' worth.

| five genres, ten artists each, 450 songs | right piles (chance 10%) | nearest song is theirs (8 to 10%) | two songs of one artist apart (two songs of today: 1) |
|---|---|---|---|
| today | 40% | 30% | .94 |
| every habit always | 51% | 36% | .91 |
| focus 0: the wide distribution, no taste | 28% | 17% | 1.28 |
| 3 / 4 / 5 | 41 / 55 / 68% | 30 / 39 / 52% | 1.30 / 1.29 / 1.27 |
| 6 / 8 | 75 / 84% | 58 / 71% | 1.24 / 1.20 |
| **3.5 to 7, each artist their own** | **70%** | **54%** | **1.25** |

- **There is no knee; variety hardly suffers.** Songs of one artist are more different from each other than today, because the space itself got wider. What ends the curve is taste, not a number: at 8 two or three things happen in every song. I recommend 3.5 to 7, so that some artists are nearly plain and some are characters.
- One question alone at 6: ending 57%, mix 55%, figure 49%, opening 46%, chord move 44%, tempo 43% (today 40%). It is the sum that does it.
- **The figure** is 4 to 6 notes in a bar, a rhythm with steps. It makes the first bar of the chorus or of the verse, or the theme of the album. The progression is chosen out of ten on which its steps survive. It is then said 14 to 34 times a song with its rhythm exact, 80 to 90% of the steps in the right direction, 40 to 47% of them exact.
  From album to album one thing changes (a step, a beat, a note more or less, rarely upside down or backwards), and an album that goes "home" has the first one again.
- **Honest limits.** The program that sorts knows what kinds of things to look for. By tune, chords and groove of one clip alone it is 35% today and 43% with taste; by the rendered sound alone 33 to 50% in synth pop and 40 to 39% in dance pop. So this is recognised by what happens in a song, not by its colour.
- Rules: 272 songs in 17 genres, none broken, no more long half steps than today. The figure played alone at the start may lie beside the first chord, which is not there yet. Composing takes 47 ms instead of 42.
- Left out: tempo in breakcore and liquid (pieces of a record would leave holes); chord moves in the nine genres whose chords go round or are told.

## 2. A discography with an arc (`arcs.mjs`)

There today: four kinds of step and small drifts. Missing: anything a listener would call a story. The genre never changes, no album is rougher or quieter than another, none looks back.

Now each album is thrown with odds that depend on where somebody is, how restless they are and what came before. A third of all artists have no story. New kinds:
**rough** first album (half of them) and a later one with few players; **polished**; **pivot** to a neighbouring genre, which lasts until a **return**, whose first song has the theme of the first album; **remix**, five to seven real songs of the last two albums played by other bands; **quiet**, more likely late.

    The Second Bowls Club Auxiliary                         Three Swimming Teachers and a Bicycle Lamp
    1. The Long Table under the Awning     first, in a hurry   1. The Harbour Pilot Comes Up for Air    first, in a hurry
    2. Parents' Evening under the Awning   a step further      2. The Long Exposure for the Dome Mech.  everything sits
    3. The Last Night in the Prompt Corner everything sits     4. The Long Table under the Skylight     fewer players, first takes
    5. Slow Orbits                         first takes         5. The Projectionist's Holiday           they play liquid now
    6. Other People's Hands                remixes of 4 and 5  6. A Hedge with a Door in It             breakcore again, with the first tune

Are the claims true (`claims.mjs`, `quotes.mjs`, 45 artists)?

| claim | measured | other albums |
|---|---|---|
| in a hurry | 11 ms off the grid, 7.8 parts | 5 ms, 8.5 to 9 parts |
| a quiet one | 98 beats a minute, 14 notes a second | 130, 25 |
| they play X now | 76% of the songs are X | 66 to 75% are in the genre the artist lives in |
| the tune of the first album | 91% of its steps go the same way | 49% in the next song |
| remixes | 89% of the steps go the same way | about 50% |

What failed: the quote was not one at first (57%), because the theme was asked again with the taste of the later album. It needs the artist as they were then. A quiet album of an anime or phonk band is slow and sparse, but still anime.

## 3. A language for every singer (`language.mjs`)

**What the published ones teach.** Speaking in tongues uses the sounds of the speaker's mother tongue and is "only a facade of language", because nothing in it stands for anything [1]. One band's wordless singing is described the same way: no meaning, the sound of Icelandic [2].
Another group's language has content "but not word by word" [3]; a lyricist who first wrote mere sounds found that she needed a meaning behind them, and the language grew from there [4]. So the difference between a trick and a language is a dictionary.

A language is thrown from the singer's name, as real ones are distributed:
- **Sounds**: common ones first (share of 2,176 languages: m 96%, k 91, p 85, s 66, f 43, sh 34, ts 22 [5]), voicing as a whole (a third of languages have none, a third in stops, a few in fricatives alone [6]), nobody has v without f or z without s (90 and 98% in [5]), 3, 5, 6 or 7 vowels, in a quarter of them vowels that keep to one side of the mouth. One rare sound is made a favourite, and a few sounds do most of the work.
- **Syllables**: simple 13%, moderate 56%, complex 31% [7]. **Stress** first, second, last or last but one, or on closed syllables, or none [8]. English diphthongs and *th* are left out.
- **Grammar**: verb last, in the middle or first; endings for many, for who does it, for verbs, sometimes for objects; little words before or after.
- **Dictionary**: the same idea is always the same word, on all albums. Titles are translated, so the hook is the title: `Tisoa ži parasaenma žatu`, The Night Cleaner Knows the Ending. Nobody has to write pronunciations: it works for all twenty worlds of names at once, which the real phrases do not.

| | |
|---|---|
| a line is given to the right one of 20 languages | 99% (chance 5%) |
| taken for the Japanese-like or English-like nonsense of the first trial | 0 of 1200 lines |
| words in 16 lines of an album that were heard before | 48% |
| letters that a recognizer turns into English words of four letters or more | real phrases 43%, three languages 0 to 3%, a fourth 25% (it has *sh*, *s* and *ee*) |

Before anybody else hears it: the recognizer heard a rude English word once. A real version needs a list of syllables to avoid in several languages. Sounds the singer lacks that would help most: *ng* (64% of languages), *ny* (42), a rolled r (46), nasal vowels, a rounded front vowel. Propose, do not change the old ones.

## Recommendation, in this order

1. **Taste** instead of more habits: focus 3.5 to 7. Drop four habits that hide in the drums and bass (hole, rest, walk, fill) or keep them as spice. Start with figure, chord move, ending, opening and mix. Tempo last: it was the weakest.
2. **Arcs**, all kinds, with the page saying only what `claims.mjs` can prove. The remix album is the cheapest and most visible.
3. **One singer with one language**, if the clip convinces, and the meaning shown under the line on the page. Real phrases stay for singers who sing English.

Not worth building: every habit in every song (all the cost in variety, half the gain); more equipment.

## Only Izzie can answer (`node listening/try-persona/make.mjs`)

- Do you find the two by the same artist, by the tune or by how it begins and ends? The program does. Is it character, or a tic by the third song?
- A figure that changes by one note an album: do you hear a family?
- Is a rough first album charming, or just worse? Would you follow a band into another genre?
- Does the invented language sound like somebody who means something? Would you like to read what it means?

## Files a real version would change

`artist.js` (the questions, own dice names), `compose.js` (one line, here already and off), `record.js` (one word, `shape`), `catalogue.js` (kinds of albums, `maker` is exported here), `edition.js` (remixes are covers of finished songs), `page.html` (what an album is, translations), `band.js` or the last step for tempo, tests.

Sources: [1] Samarin 1972, quoted in en.wikipedia.org/wiki/Speaking_in_tongues. [2] en.wikipedia.org/wiki/Sigur_Rós. [3] en.wikipedia.org/wiki/Magma_(band). [4] en.wikipedia.org/wiki/Loxian. [5] PHOIBLE 2.0, github.com/phoible/dev (counted here, one inventory a language). [6] wals.info/chapter/4. [7] wals.info/chapter/12, sizes from chapters 1 and 2.
[8] wals.info/chapter/14 for the first two; the shares of "last" and "last but one" are from memory. The word order shares and the quarter with vowel harmony are guesses too. Wikipedia was read for [1] to [4], not the originals.
