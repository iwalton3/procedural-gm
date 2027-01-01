# Version 2 — a musical review

**My verdict.** The best idea here is that a song can belong to somebody. An artist can have a recognisable way of beginning a phrase, a favourite movement of the bass, a tendency to leave things unresolved, and a history of changing their mind. That is a much more interesting undertaking than generating an endless supply of pleasant music.

The composition is surprisingly sophisticated. Its weakness, I think, is that it is much better at making a satisfactory musical decision than at making one decision create a need for another. I would spend the next substantial effort on that distinction.

**Evidence.** I use **Read** for the implementation, **Run** for computed results, and **Judgment** for musical predictions and preferences. I haven't listened to the audio. I use no outside project information. File references are relative to `radio/v2/` unless prefixed with `../`.

## 1. How it works

- **Read.** A word seeds many separate repeatable streams of random numbers. Changing the choice of drums needn't change the tune. `theory.js:12–19`, `compose.js:49–56`.
- An artist has preferences with different strengths, playing habits, and opinions about individual patterns. Some preferences persist and others change with each album. `artist.js:61–84,93–135`.
- A career can include a change of genre, a hurried debut, a quiet record, or a return. Mood has both a centre and a spread, and moves with some memory of its previous direction. `career.js:16–24`, `temper.js:12–22`.
- An album assigns jobs to songs, places them in order, chooses related keys and sometimes distributes one theme across several songs. `record.js:151–169,182–205`.
- The genre and its particular variety supply rhythms, chord sequences, possible section orders and instructions for the players. `genres.js:29–38`, `compose.js:50–68`.
- There are five modes, meaning five different patterns of steps around a home note. Chords can borrow notes from outside them. `theory.js:5,22–45`.
- Usually a motif, a short identifiable musical idea, begins as two bars of rhythm. The composer tries 160 shapes of rising and falling notes, scores them and chooses among the best six. `melody.js:26–41`.
- It builds longer phrases by repeating, moving, turning upside down, stretching or breaking up that idea. `melody.js:44–81`.
- Alternatively it starts from a repeating bass figure or a chain of chords whose moving notes supply the tune. `ways.js:53–60,81–119`.
- The song's section plan determines where the chords repeat, where they come home and whether the final chorus changes key. `compose.js:68–78`.
- Voice leading, the movement of individual notes between chords, is planned across the song by keeping twelve promising alternative paths. `theory.js:49–59`.
- A second search chooses actual melody pitches across a phrase, balancing the intended shape, chord membership, awkward jumps, clashes and the desired ending. `melody.js:84–102`.
- Genre-specific players write their parts. Artist habits, deliberate disturbances, timing changes and the album's mood further alter the result. `compose.js:97–123`, `../band.js:30–82`.
- A cover can recover a tune from another finished score. A later album can inherit the first album's theme and the artist's taste at the time. `record.js:37–76`, `catalogue.js:31–39`.

## 2. What I would protect

1. **The separation of rhythm, shape and actual pitches.** It makes a tune adaptable while giving it something to retain. In particular, the same pool of shapes can meet different rhythmic expectations in different genres. `melody.js:35–41`.

2. **The care over chord movement.** The search considers the whole succession, discourages cramped low notes and avoids some especially exposed clashes. **Run:** over C–G–A minor–F–C, the four upper parts came out as G-C-E-G, G-B-D-G, A-C-E-A, A-C-F-A, G-C-E-G. Each is an intelligible little line. `theory.js:50–59`.

3. **Chords that do real musical work.** **Run:** `bctvb8 4 3` puts B-flat, B diminished and C minor in succession, with the bass actually walking B-flat–B–C. The middle chord occupies just half a bar. That little acceleration and upward squeeze earns the arrival on C minor. `../harmony.js:44`.

4. **Different ways of discovering music.** In `ways.js:81–115` a melody can emerge from whichever note in a chord moves. In `pulse.js:42–52` another player can pick out a tune resulting from two patterns slipping past one another. These are particularly fertile ideas because the parts have a reason to belong together.

5. **The understanding that rhythm includes absence.** The house arrangements admit and dismiss players individually, sometimes remove the drums for a single bar, and sometimes introduce the bass figure high up long before the bass itself arrives. `mixer.js:6–14`, `house.js:36–44,126–140`. This is good dance-music thinking.

6. **The different shapes of post-rock songs.** One threatens an explosion that never happens. Another starts at maximum force and gradually loses players and notes. **Run:** `9cusv8 1 3` saves its A major seventh chord for the sudden arrival of the full band, following four isolated counts. The harmony and arrangement agree about the event. `postrock.js:90–102,122–141`.

7. **Uneasiness as a separate dimension from sadness.** A familiar chorus returning with one chord changed, or without the bass, can be unsettling in an otherwise bright song. That makes emotional combinations available that a happy-to-sad slider would miss. `uneasy.js:11–28`.

8. **Musical inheritance.** An artist's little figure evolves through small edits. An album theme can survive a different speed, accompaniment and metre, meaning the grouping of beats into bars. **Run:** `lake1` carries the same six opening note positions from a 138-beat-per-minute acid track on album one to a 60-beat-per-minute ambient farewell on album five. `signature.js:31–42`, `record.js:28–39,67–71`.

## 3. What could be stronger, in order of likely audible benefit

**Run — basis for the numbers.** I printed 15 different artists in 15 genres using `run/song.mjs`, then examined the first 51 selections of `track("listen", n)` programmatically. Two selections repeated, leaving 49 distinct finished songs. I unpacked notes stored together as a line and collapsed simultaneous copies of the same note in different octaves. These are observations about that selection, not population estimates.

### 1. Give the second half of a phrase a reason to exist

**Read.** `compose.js:85–94` restarts the same named random choices for each eight-bar stretch. Verses reuse their plan. Longer choruses usually switch to `AGAIN`, then keep using it. `melody.js:59–69`.

**Run.** In 25 of 48 comparable adjacent eight-bar pairs in verse-type sections, the tune repeated exactly in pitch, start and length, rounding time to a quarter beat. In `patnyv 7 2`, the first 32-bar drop has four blocks of 31 tune notes. Their pattern is **A B B B**. The bass repeats all four times. The drums do change.

**Judgment.** There is a difference between wanting the hook again and knowing exactly what the next twenty seconds will contain. The current system risks both being true at once.

**Try.** Give each statement a job. Establish the idea, repeat it, let another player take the last half, then recover the original with a changed destination. Keep the first two bars almost sacred. Make changes depend on what has already happened.

**Test.** Compare the long sections blind, asking where attention wanders and whether the hook can still be sung afterwards. **Medium effort, high confidence.** I'd withdraw this if the repeated versions consistently hold attention better, particularly in dance music.

### 2. Let the melody disagree with the chords on purpose

**Read.** `melody.js:89–97` makes a long or strongly placed note outside the chord very expensive. `record.js:79–83` subsequently shortens or removes some remaining clashes.

**Run.** Of 5,134 tune notes lasting at least 0.9 beat, 5,094, or **99.2%**, belonged to the named chord at their start. Even among shorter notes it was 88%. The chords themselves often contain four or five different notes, so this still permits considerable colour.

**Judgment.** The melody has little opportunity to lean against the harmony, make us wait and then give way. That is one of the great sources of expression available to a tune.

**Try.** Extend the excellent exception in `sixstring.js:14–20`. Allow a note from the previous chord to last half a beat into the next, then fall one step to a chord note. This is a suspension. Also allow an occasional accented neighbouring note that immediately returns. Reward the complete gesture in the search.

**Test.** Add one or two such moments per verse in selected styles. Compare the pull into the following note and count unresolved clashes separately. **Medium effort, high confidence.** I'd be wrong if the present accompaniment already supplies enough tension or the new passages sound consistently fussy.

### 3. Compose the climax backwards

**Read.** `compose.js:87–94` asks the last stretch to aim two scale steps higher when `climb` is reserved. The pitch search may change that result. Other parts of the song have already been free to use the same heights.

**Run.** Seven distinct songs explicitly said they had saved the highest tune notes for the final chorus. Only one surpassed the highest earlier tune note there. In `hp8p6y 1 2`, the introduction already reaches D6, the eventual ceiling. In `u5h3wa 7 7` the intended rise works.

**Judgment.** A real opportunity for release is being spent early. A louder or busier final chorus may still succeed for other reasons.

**Try.** Choose the climactic note and its chord first. Reserve the top two or three available notes for that phrase, and approach the chosen note differently on its previous appearance. If the instrument cannot go higher, reserve a longer sustained note or a sudden clearing around it instead.

**Test.** Check the finished pitches, then ask listeners to locate the peak without seeing section names. **Medium effort, high confidence in the mechanism, medium in the benefit.** A compelling climax at the same height would justify keeping that particular song unchanged.

### 4. Give the chords a more independent rhythm

**Read.** Chord text allocates one word per bar, with `+` dividing a bar equally. Longer durations usually come from repeating words. `theory.js:38–45`, `compose.js:69–77`.

**Run.** 382 of 408 chord-bearing sections had exactly as many chord entries as bars. Many entries repeat the previous chord. There were only 39 entries beyond that basic allocation across the selection.

**Judgment.** Even with lively playing, a listener can often predict *when* the harmonic scenery will move. `bctvb8 4 3` demonstrates the benefit of an exception.

**Try.** Give selected progressions a second rhythm. Hold the opening chord for six beats, move for two, keep the next for four. Let the bass anticipate a change half a beat before the upper parts. Occasionally delay the expected home chord by two beats.

**Test.** Keep the chord order and tune fixed initially and compare alternative timings. Check whether listeners anticipate the arrival more strongly. **Medium effort, medium-high confidence.** Regular timing may win decisively in styles built around a steady loop.

### 5. Make answers into conversations

**Read.** `compose.js:99–101` fits a few notes from the beginning of the motif into available gaps. `melody.js:106` counts a long note as leaving room after 1.5 beats. There is no guarantee of a suitable opening.

**Run.** `d5awnj 1 2` reserves an answering voice but has no answer events in any chorus. `patnyv 7 2` goes from none in its first drop to precisely 16 in each eight-bar block of its last one. The arrangements are otherwise quite different.

**Judgment.** The answer can disappear or become another continuous occupation of the available space.

**Try.** Decide on two exchanges before writing the lead. Let the first player leave a short question unfinished. Give the second player its last two notes, then let the first player repeat the answer in the next phrase. Leave some other gaps absolutely empty.

**Test.** Count actual exchanges and compare whether listeners can follow the two players independently. **Small to medium effort, high confidence.** I'd keep the existing method where the answers work better as a background pattern.

### 6. Let the rhythm section negotiate one shared accent

**Read.** In much of the ordinary writing the bass, drums and chord strokes are chosen separately from compatible patterns. `../genres.js:106–113`, `house.js:55–65`. The bass-first method already does something more interesting in `ways.js:53–60`.

**Run.** In `3gz7qg 4 7`, the first six bars of “Everything” have a kick on each beat. The bass repeatedly enters half a beat after beats one and two, and the chord strokes regularly meet it halfway through beat two.

**Judgment.** That meeting is a useful identity for the groove, the repeating relationship between the players' timing. It deserves to develop.

**Try.** Choose one characteristic offbeat for the song. First give it to bass alone, then reinforce it with chords, later let a drum take it while bass rests. Keep the main pulse steady. Give artists preferences for how much the parts coincide.

**Test.** Compare recognition and the urge to move using just drums, chords and bass. **Medium effort, medium confidence.** I'd abandon it if the independent choices give more natural variety or the coordinated version sounds over-arranged.

### 7. Save the strongest ending for one place

**Read.** `compose.js:71–74` normally gives both the final chorus and the ending a fresh route home. `../harmony.js:40–41` supplies a short menu of cadences, the chord movements that signal an ending.

**Run.** Excluding explicitly open and looping cases left 43 songs. All 43 had the same last chord in those two sections. In 33, the last **two** chord names matched as well.

**Judgment.** Returning home twice can work beautifully. Doing so by almost the same route risks making the ending feel appended.

**Try.** Choose which arrival matters. Sometimes let the chorus stop one chord short and let the ending finish it. Sometimes arrive fully in the chorus and let a single held bass note support a departing fragment of the tune. Borrow the range of exits in `postrock.js:162–197`.

**Test.** Compare the last 30 seconds and ask where the song first felt finished. **Small effort, medium-high confidence.** The second arrival earns its place if listeners regularly find it more satisfying.

### 8. Protect what the listener actually remembers across albums

**Read.** `record.js:37–39,67–71` reconstructs a representative statement at a standard pitch and range, then fits it again. This is thoughtful, but the representative statement can differ from the one the album actually played.

**Run.** The first theme statement of `lake4 1 1` begins G–F–C–G–E-flat–C. The return on `lake4 6 1` begins E–B–C-sharp–E–F-sharp. The first five attack times survive, but the distinctive leap has moved and changed size. Even the two statements within the debut differ substantially.

**Judgment.** A rhythm can carry a family resemblance. A listener returning after several albums may need one stronger clue.

**Try.** Recover the original's most exposed two bars with the existing `heard()` machinery. Preserve their rhythm and one characteristic jump exactly on the first return, allowing the surrounding chords to accommodate them. Let subsequent returns be freer.

**Test.** Ask listeners to match a returning tune to one of three earlier songs by the same artist. **Medium effort, medium confidence.** If recognition is already reliable, keep the freedom.

### 9. Give artists different beliefs about what an album is

**Read.** `record.js:151–169,182–198` offers several album shapes, but their emotional and structural landmarks are remarkably consistent.

**Run.** I inspected the plans of 95 non-remix albums by the 15 artists. All 95 put the designated biggest song last or next to last. All 83 containing both “night” and “centre” put night first. All 65 containing a single put it among the first three tracks.

**Judgment.** The artists have individual musical tastes yet share a rather strict education in sequencing records.

**Try.** Let some artists peak immediately and spend the album recovering, alternate two moods, bury the single, or put the quietest song last without recalling anything. Allow a career change to alter this preference.

**Test.** Compare uninterrupted albums by several artists, asking listeners to describe their shape and predict the next track's energy. **Small to medium effort, high confidence about sameness, medium about preference.** The existing consistency may be valuable if albums are mostly encountered one song at a time.

## 4. Larger directions, ranked by listener benefit against cost

| Rank | Direction | Benefit and cost |
|---|---|---|
| 1 | **Give a song a memory of what it has already played.** Track the highest exposed note, the most repeated phrase, the longest silence, the chords still unheard and which player last asked a question. Let these influence later choices. | Very high benefit, medium cost. Several improvements above can share this work. |
| 2 | **Let the existing one-bar method onto records.** `ways.js:124–158` grows an entire composition through small changes to one bar. I ran it directly with `fern` and synth pop. Its opening C–E–A–E became C–E–G–E, then C–E–G–A–E. The six sections lasted 8, 22, 11, 6, 20 and 7 bars. None of the 714 album song plans I examined selected this method. `artist.js:67` doesn't offer it. | High benefit, relatively low cost. Integrate its own form and duration into album planning first. Make it a speciality of a few artists. |
| 3 | **Write a duet before arranging the song.** Start with two melodies that make sense together, sometimes leading and sometimes accompanying. Derive the chords from their meetings. The existing chord-chain and pulse writers are good starting points. | High benefit, medium to large cost. A new source of memorable relationships between parts. |
| 4 | **Let one song change the next.** Carry over an unfinished bass movement, a rhythm with a missing beat, or the last three notes of a tune. Resolve it in the next song in a different musical setting. | High benefit for album listeners, medium cost. The album gains events that only make sense in order. |
| 5 | **Give artists a musical apprenticeship.** Let two artists share an early rhythmic habit, then develop it in opposite directions. Let a later collaboration reunite those branches. | Potentially wonderful for regular listeners, large cost. Worth doing once artist recognition has been demonstrated by listening. |

**A direction I would decline:** a much bigger encyclopaedia of exotic scales and complicated chords. The present five modes already support a wide range of relationships, including borrowed chords and changes of home note. Another fifty scales would expand the menu while leaving the principal habits of phrasing and arrival intact. I'd rather hear what these musicians can do with three chords and one unresolved note.

## 5. What I would cut or simplify

- **Reduce the number of places that independently enforce good behaviour.** The pitch search, artist's second search, chord clearing and later note removal overlap. `melody.js:87–102`, `artist.js:135`, `record.js:79–83`. Keep a final safeguard, but let deliberate tensions carry an explicit intention to resolve.
- **Stop assigning a compulsory special event to every ordinary final chorus.** Allow “nothing extra” as a real choice. A return to precisely the opening arrangement can be the payoff after a sufficiently different middle.
- **Separate the musical explanation from the intention.** Claims about the highest note or an answering player should be made from the finished events. That would also make the explanations useful instruments for improving the composer.
- I would keep the handwritten genre rules. They contain much of the musical intelligence of the program.

## 6. Limits and listening priorities

**Run.** My initial printed selection covered synth pop, arcade, trance, shoegaze, lo-fi, house, anime, phonk, liquid drum and bass, Sovietwave, dance pop, pulse, post-rock, easy listening and breakcore. I followed selected album themes separately. My first invocation used zero-based album numbering and failed. The subsequent runs used the catalogue's one-based numbering.

**Read.** I concentrated on the common composer, the album and artist machinery, house, pulse and post-rock. I sampled the inherited genre writers. I haven't studied every genre, the station experience over long periods, or the musical consequences of enabling singers. I left instrument synthesis and vocal quality aside.

**Research.** No external research or project notes were used. The musical judgments here draw on ordinary theory and compositional practice. The distinction between stating an idea, repeating it and developing it owes something to Schoenberg's *Fundamentals of Musical Composition*, recalled from memory, without quotation.

**Only ears can decide** whether these tunes stick, whether the players sound like they are attending to each other, whether silence feels charged, and whether an artist can be recognised without a name on the screen. Counting notes establishes none of that.

My first listening experiment would be a dozen matched pairs of existing songs and versions with just two changes — one purposeful disagreement between tune and chord, and one later phrase that responds to an earlier one. Keep the instruments, tempo and levels identical. Ask people which version they want to hear again tomorrow.

That is the standard I would use for the next stage. The program already knows how to fill an extraordinary amount of time with organised music. Its most interesting prospect is making particular moments in that music difficult to forget.