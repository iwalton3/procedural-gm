# Better tunes, better endings: eight ideas (2026-12-26)

Izzie, after reading the summary of the outside reviews: "It may be worth it to hand an agent the music quality findings and come up with some concrete ideas for improving."
The first five ideas are built (`radio/v2/craft.js`). **Switched on by dice since the blind test** (all answers: `HISTORY.md`, Tunes test); two songs in three still do none of it. With `globalThis.CRAFT = false`, 200 of 200 songs are identical to what they were.

| idea | heard as | now |
|---|---|---|
| a hook with its own notes | "catchy and memorable"; in a slow, dark song "interesting from a compositional standpoint", the old way was liked better there | more often (27%, was 22%) |
| a hook with its own steps | "the plain one" | rarer (6%, was 10%) |
| a note that waits, up to three times in eight bars | "somewhat catchy", the pick | twice as often (14%) |
| the same once | "pleasant and slightly sweet" | 18% |
| one note kept for the end | "a nice touch, but not all songs should do this" | 15%, as planned |
| other chords under the last chorus | no pick: "artistic choices that I think would be suitable to apply" | 15%, as planned |
| chords half a beat early | "feels like it stumbled" | 5%, was 12%; and repaired, see below |

**Why it stumbled:** in that chorus the band came early in bars 2, 4 and 8 and not in bar 6, where the tune was in the way. A push that is missing once is a stumble. Of 60 songs only 26 pushed in the same bars every time. Now all of them do: the same bars in every eight of every chorus, or none. Twice in a bar and late chords were never heard and have become rarer as well (3 and 2%).
Two kinds of songs are left alone since then: dub house, which has one chord, and the shoegaze whose every chord gives way to the next. Tests found both. What follows was written before the test.

## What the ears said first, and what follows from it

The main proposal of the outside review was to write smoother tunes: choose the tune with the most steps, hold it to its shape harder, let strong notes lean on the chord. Izzie heard three pairs blind, and **it did not hold up**.
Easy listening: today's "feels more smooth and natural", the changed one "feels like listening to a repeating motif that has things done to it". Sovietwave: today's gives "that 'longing' feeling more". Dance pop: the changed one, "a borderline guess".

- **Why.** Izzie saw it: "B has a note repeated and A does not." The changed tunes repeat the note before 10 times instead of 2, and 14 instead of 6. The reviewer had counted "repeated or a step" as one gain. My own test agrees: holding tunes to their shape two to four times as hard adds only 2 to 3 points of steps (34 to 36%) and adds repeated notes as well (13.6 to 15.4%).
- **What it does not refute.** Leaning notes were never tested alone; those pairs changed everything at once.
- **So the rule for all ideas here:** the tune is written exactly as today. Then one idea changes one place that has a name, and nothing else. Repeated notes are counted on their own and must not grow.

My first version of the leaning notes made the same mistake as the reviewer's (it solved the whole phrase again). It is in the history of this branch and not in the code.

## How a song decides

Each song is asked four questions, like the ones about beginnings and endings: does the tune lean, how does the hook return, what does the last chorus have, when do the chords move. Most answers are "as usual".
The odds belong to the genre (none at all in pulse and acid techno, nearly none in ambient and house), to the mood (dark songs lean more, driven ones push more) and to the artist, who has a favourite answer to each question, which may be "never". One song in four is left alone whoever wrote it, and nobody does more than two of these at once.
On a station two songs in three do nothing of it, in anime openings about half.

| idea | songs that can do it | odds, all songs | of the tune, unchanged | what it measures: today → every song that can |
|---|---|---|---|---|
| hook, its own notes | 39% | 6% | 91% | phrases that return with the same notes: 5% → 26% |
| hook, its own steps | 36% | 3% | 91% | the same steps from another note: 2% → 18% |
| other chords under the last chorus | 51% | 5% | 100% | last chorus with the first one's tune over other chords: 0 → 50% |
| a note that waits (once / up to three times in eight bars) | 66% | 14% | 97 / 93% | strong notes beside their chord: .5% → 5 / 11%, 99% of them give way by a step |
| one note kept for the end | 53% | 4% | 99% | last chorus higher than all others: 24% → 59% |
| chords half a beat early | 52% | 2% (twice in a bar 2%, late 1%) | 100% | chord changes beside the bar line: 1% → 12% |

Repeated notes: 13.6% today, 12.9 to 13.6% with any of them. Composing takes as long as before (43 to 54 ms today, 47 to 51 with them). Rules: 680 songs with everything on, none broken, no strong note beside its chord that does not give way.

## The ideas, the best first

**1. A hook that really comes back.** *Both reviews; the way to do it is mine.* When the first line of a chorus returns, today only its rhythm does, with new notes, because the chords have moved on. So let the notes stay and the chords make room: a chord takes in the note it lacks, or a relative steps in for it.
*"The Boy Who Draws Trains Holds the Railing", dance pop, bars 3 and 4:*
```
the phrase  B♭m    A♭      D♭ F D♭ F G♭ F F   | E♭ F E♭ F G♭ F
before      G♭     D♭/F    G♭ D♭ E♭ F G♭ D♭ B♭ | D♭ F E♭ F G♭ F
after       E♭m    D♭/F    D♭ F D♭ F G♭ F F   | E♭ F E♭ F G♭ F     (the phrase itself)
```
A second kind moves the whole phrase to another note and keeps its steps. Who: dance pop, trance, arcade, synth pop, phonk; bright and driven songs. Not where a tune is a pattern or a loop. Code: `plan()` and `hooked()` in `craft.js`. Built.
*Could go wrong:* it bores sooner. So two songs in three let it return only once. *By ear:* wait a minute, then hum it (`hook`, `back`).

**2. The same tune on other ground.** *Mine.* The last chorus has the tune one knows, note for note, and other chords under it. Nothing is louder or faster, but the same words mean something else. After six bars the old chords return.
*"The Ghost Light under the Stage", sovietwave, last chorus:*
```
tune        A E F G B♭ B♭ B♭ F F F     | G D E G C C C E E E     | A F G A B♭ B♭ B♭ F F F
before      F      B♭                  | C      C                | F      B♭
after       Dm     Gm                  | Am     F                | Dm     Gm
```
Who: anime, arcade, dance pop, shoegaze, sovietwave; more in dark songs. Code: `plan()`, `change` in `compose.js`. Built. It also works for songs that have the theme of an album.
*Could go wrong:* minor chords under a happy tune may sound like a mistake instead of a memory. *By ear:* which one would you want at the end (`ground`)?

**3. A note that waits.** *Both reviews, but alone and small this time.* A long note first stands a step beside where it belongs, for a quarter of a second up to nearly a second, and then gives way. It is the smallest gesture there is for longing.
*"The Test Card", easy listening, bars 1 and 2 of the tune:*
```
before      Gm9  D  A   | Am7  C . . A
after       Gm9  D  A   | Am7  D→C . A
```
Where the note before is already the waiting one, it is held over and not struck again. Who: easy listening, post rock, sovietwave, lofi, shoegaze, anime; dark and calm songs. Some artists never. Code: `leant()`. Built.
*Could go wrong:* taken for a wrong note, above all where a piano plays the chord loudly. Then only waiting notes a whole step away. *By ear:* `wait`, as it is, and with 2 and with 5 notes that wait.

**4. One note kept for the end.** *Both reviews.* In the last eight bars one note goes higher than everything before it, and has time. The reviewers wanted all earlier tunes to stay lower; I would not, because that changes the whole song for one moment.
*"The Chess Club Talks to Nobody", synth pop, bar 12 of the last chorus:*
```
before      C  G E C E | D♭  A♭ -
after       C  G E C E | D♭  D♭ (a fourth higher) -
```
Who: synth pop, trance, shoegaze, anime. Not where songs are made to be mixed. Code: `raised()`. Built. *Could go wrong:* a leap nobody asked for. At most an octave. *By ear:* `peak`.

**5. Chords with a rhythm of their own.** *Both reviews; early together is the one I trust.* Today every chord comes on the first beat of a bar. Three small exceptions: in the choruses everybody comes to some chords half a beat **early**; the chords move **twice** in the last bar of a phrase; or a chord comes **late** and stays for two beats only.
*"The Lost Glove for the Boy Who Draws Trains", anime, a chorus:* `before | Em | A | E | Em |`, `after | Em ·A| A | E ·Em| Em |` (guitars, bass, pads and kick, all together).
Who: driven songs in anime, synth pop, arcade, easy listening. Never where a steady loop is the point. Code: `late()`. Built. *Could go wrong:* it stumbles in songs with a straight kick, so there the kick stays. *By ear:* `early`.

**6. Come home once.** *From Astra's review.* In 45% of songs the last chorus and the ending close with the same two chords, so the ending says something that has been said. Let the chorus stop one chord short and the ending finish it, or let the chorus arrive and the ending only fade.
*"Monday, 8:58", synth pop:* today `chorus … E F♯ G♯m`, then `ending C♯m D♯ G♯m`. Instead `chorus … E F♯ E`, then `ending C♯m D♯ G♯m`: one arrival, eight seconds later.
Who: a third of all songs that come home at all. Code: `closed` in the sections of `compose.js`, and the sentence about the keynote. Not built; small. *Could go wrong:* the chorus sounds cut off. *By ear:* when did you first feel it was over?

**7. An answer that listens.** *Both reviews.* The second player fills gaps with the first notes of the motif, whatever has just been sung. Let them take the last two or three notes instead, somewhere else, twice in a chorus and not more, and leave the other gaps empty.
*"After the Vans Leave", dance pop:* the tune ends `F♯ A♭` and `F♯ E♭`; today the answer is `E♭ A♭` both times. Instead `F♯ A♭`, then `F♯ E♭`, an octave higher.
Who: easy listening, synth pop, sovietwave, two players who are clearly different. Code: `answer()` in `compose.js`. Not built; small to medium. *Could go wrong:* an echo effect with an instrument in it. *By ear:* do you hear one player or two?

**8. People who disagree about what an album is.** *From Astra's review; checked, and stronger than it said.* I planned 200 debut albums: the biggest song is last or next to last on 200 of 200, night comes before the quiet centre on 182 of 182, the single is among the first three on 170 of 170. That is the cliche Izzie feared.
*Before:* opening, single, night, interlude, trip, centre, **climb**. *After, for somebody who peaks at once:* **climb**, night, trip, single, centre, interlude, opening as an afterthought.
Three or four beliefs (peak at once and recover; one mood throughout; two moods in turn; as today), one an artist, changed by a career now and then, and never explained on the page. Code: `SHAPES` in `record.js`. Not built; medium, because themes, lengths and keys hang on the order. *Could go wrong:* heard song by song on a station, nobody notices.

## What I would not do

- **Choose tunes by a score for smoothness,** or raise the weight of the contour. See above.
- **Write twenty drafts and keep the best** (first direction of the Opus review), for now. The judge would have been the one that lost against Izzie's ears.
- **Longer and uneven phrases** (3+3+2 bars). A good idea in itself, but it needs new tunes from the ground up, and today's are liked. Later, as a kind of song of its own.
- **Make the last chorus louder,** or give every song a special event. The reviewers are right that it is hardly a summit; a study of rebuilds before a last chorus guesses that they occur in "as many as one in eight pop or rock songs" ([Carter 2025](https://theory.esm.rochester.edu/integral/?p=9827)). One in eight is a good size for any trick.
- **End exact repeats in dance music.** Astra counts identical eight bars in half of all verses. In trance and house that is the music.
- **A chord held through a whole verse** (Opus). I had it in the first version and took it out: today's tunes are written for chords that move, so it would mean other tunes.

## What only ears can say

Whether 2 is a memory or a mistake, whether 3 sounds like longing or like a wrong note, how often is too often, and whether 1 is a hook or a nuisance on the third listen. If one of them loses, delete its line in `WIDE` and the rest stays as it is.
Tests: `radio/v2/test/craft.test.js`. Numbers: `experiments/tunes/` (`yard` the yardstick, `touched` what stays, `odds`, `pace`, `show` before and after as notes, `same`).
In `radio/rules.mjs` `beside` counts every strong note beside its chord, `lost` those that do not give way by a step, and `stray`, the fault, is `lost` in songs that lean on purpose and `beside` in all others.
Known: in some post rock endings, where notes fall out by chance, a waiting note changes which ones do.
