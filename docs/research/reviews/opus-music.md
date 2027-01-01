# The music of version 2: a review of direction

Marks: **[run]** I measured it with a script, **[read]** I read it in the code, **[research]** a source, **[taste]** mine. I cannot hear; every sentence about sound is a conclusion from notes and levels.
Two yardsticks: *v2* = 340 songs of one invented station, 20 per genre. *Rock* = 200 sung rock songs, transcribed by Temperley and de Clercq (public "rock corpus" 2.1, downloaded into my work folder). Rock singers are not trance leads, so the direction and size of a gap matter, not the last percent.
Paths are inside CODE; `v2/` is `radio/v2/`. Scripts are in `experiments/reviews/music/`.

## 1. How it works

- A word becomes an artist: tastes, habits, equipment, a figure of 4 to 6 notes, a mood that wanders over 3 to 9 albums (v2/artist.js:61, signature.js:46, temper.js:12). Every question has its own dice, named after it (v2/theory.js:13), so changing one thing leaves the rest as it was.
- An album gives each song a role ("single", "slow heart", "climb"), and from it light, drive, closeness, tempo, key, form (v2/record.js:151, 182-206). Some songs share the theme of the first one, over other chords.
- A song begins with a *motif*, two bars of tune: a rhythm from a table (v2/melody.js:5-25) and the best of 160 random contours, counted in steps of the scale (melody.js:29-42). Some songs begin with a bass riff, a chain of chords or one changing bar (v2/ways.js), others with a process (pulse.js, ambient.js, postrock.js).
- Eight bars are built from four treatments of the motif: again, a step higher, upside down, cut in half, "brought home" (melody.js:60-69).
- Chords come from tables of idiomatic progressions by genre and mode (radio/harmony.js, or the genre's file). A search picks four-note *voicings* (which octave each chord note lies in) so that every voice moves little (v2/theory.js:59).
- `fit()` (melody.js:87) then turns the contour into keys: the cheapest path through all notes, where long and strong notes must belong to the chord.
- The form is a row of sections, mostly 4, 8 or 16 bars. `play()` of the genre says who plays what in each. One thing is kept back until the last chorus (v2/compose.js:29).
- Afterwards: signature, unease, mood, haste, playing technique, and a text about what happened (compose.js:119-123).

## 2. What it does well and should not lose

1. **The whole tune is solved at once, and it is clean.** Only 0.1% of long tune notes lie a half step from a held chord note [run]. Most generators cannot promise that. It is the right place for the changes below.
2. **Artists are really different people, also in their tunes.** Among 10 artists of one genre, a simple program names the maker from the tune alone (steps, rhythm, height) in 44 to 62% of songs, and in 45 to 51% if it only knows their *other* albums (chance 10%; six genres, about 155 songs each) [run].
3. **Named dice** make honest comparisons possible: one change, everything else identical. My listening pairs cost nothing because of it.
4. **The progressions are well chosen.** Real idioms, borrowed chords, a bridge that goes elsewhere; 20 songs of a genre use 12 to 18 different chorus progressions [run]. Harmony is not the bottleneck.
5. **Several ways to begin a song.** Riff first, chords first, one bar that mutates, a tape that wears out: form that follows from a process, not a template with other sounds. This is the most original part [taste].
6. **Albums have musical logic:** themes tested for whether they stand on new chords (record.js:58-61), related keys between neighbours, roles, arcs of light.
7. **A signature with a budget:** a favourite answer is capped so that it does not become a formula (signature.js:22-26).
8. **It takes things away** (holes, missing bars, one player alone) as readily as it adds. Good arranging instinct.

## 3. What could be stronger, the most audible first

**1. Tunes are written in steps and played as broken chords.**
- *Now:* `motif()` judges a contour before `fit()` bends it onto the chords (melody.js:40 against 87-102). The contours are 56% steps; what is played is 27% steps, and thirds rise from 11 to 34%. Only 47% of all intervals come out as written [run, 1,500 tunes over chorus chords of eight genres]. In finished songs:

| from note to note | repeated | step | third | fourth or more |
|---|---|---|---|---|
| v2 [run] | 12% | 35% | 27% | 25% |
| rock singers [run] | 31% | 41% | 18% | 9% |

- *One hears:* tunes that run up and down the chord, busy and hard to sing back. "The Wooden Crate by the Knife Grinder" (stone 1 2), its drop: D E E A D A, D G G A B G.
- *Instead:* choose the contour by what is **played**. Take the best 24, run `fit()` on each over the song's own chords, keep the one with most intervals as written and fewest leaps. `firmest()` (signature.js:70) already does the reverse for one case. Also raise the weight of the contour inside `fit()` (melody.js:97, .55 to about 1.2).
- *Tried [run]:* with point 2, steps rise from 28 to 47% and intervals as written from 47 to 78%, at 16 ms a tune. In 93 finished songs the gain is smaller (repeats and steps 47 to 55%), because my test skips artists' figures and album themes. No new half-step rubs.
- *Tell:* six pairs are in `work-music/listen/` (`NNN-genre-as-it-is.wav`, `-changed.wav`, 24 s from the first chorus). Hear one twice, wait a minute, hum it; which one comes back?
- Effort small to medium. Sure: 85% that the cause is right, 70% that listeners prefer it. *Wrong if* the pairs come out even, or the leaps are what people like about the instrumental genres. Trance and chip leads may keep more of them.

**2. The tune never leans on a chord.**
- *Now:* a strong or long note outside the chord costs 60, far more than any bend of the contour could save (melody.js:95). Result: 0.2% of the notes on beats one and three are outside their chord; in rock 35% [run]. v2 counts sevenths and ninths as chord notes and so has some colour, but colour is not a pull. Exceptions: the tune of the "voices" songs, and `sighs()` (sixstring.js) in post rock, shoegaze and sovietwave, which holds an old note over a new chord now and then [read].
- *One hears:* everything agrees at every moment, pleasant and a little without need. A note that is "wrong" on the beat and then gives way (an *appoggiatura*) is the cheapest way to make a tune ache. Sloboda 1991 found such notes in many passages that people named as moving them to tears [research, seen in summaries only].
- *Instead:* let a strong note outside the chord cost about 2 **if** the next note comes soon, lies a step away and is in the chord. Prefer downward resolution, keep a price on half steps against held notes. Better still, make the number of leaning notes a taste: some artists none, some one in every phrase, more in choruses and dark moods.
- *Tried [run]:* 0.3 to 6.4% of strong beats in real songs, rubs unchanged at 0.1%. That is still cautious.
- Effort small: five changed lines in `work-music/try/radio/v2/melody.js`. Sure: 75%. *Wrong if* people call the leaning notes mistakes; then try whole-step leans only.

**3. The hook is a rhythm, not a tune.**
- *Now:* where the text says "stated again" or "repeated", only 26% of restatements have exactly the same steps, 58% of steps survive [run, 2,016 restatements with equal rhythm]. In "The Lifeguard and a Swimming Cap" (ember 1 2) the phrase told as "a step lower" starts on the same C and goes elsewhere: C A♭ F C B♭ F B♭, then C A♭ F A♭ F E♭ F.
- *One hears:* something familiar each time, but one cannot join in, because the notes are new.
- *Instead,* two honest kinds of repetition. (a) Same steps, moved: choose the transposition, and if needed the chords, that keep all intervals; `A.best` does this today only for artists' figures (artist.js:135). (b) **Same keys, while the chords move underneath.** Pop does this all the time; Temperley (2007) calls the independence of tune and chords the "melodic-harmonic divorce", found mainly in verses with five-note scales [research, abstract]. It works in 33% of the songs as they are, and in 68% if one may choose among ten progressions, without a long half-step rub [run].
- *Tell:* share of exact restatements, and the humming test. Effort medium. Sure: 80%. *Wrong if* the exact version is called boring sooner on a third listen.

**4. Every phrase lives in the same two-bar box.**
- *Now:* motif = 2 bars, plan = 4 × 2 bars, rhythm tables start in the first beat. 56% of phrases start in beat one; in rock 28%, spread evenly over the bar. Phrases longer than 1¾ bars: 4% against 16% [run]. The habits "pickup" and "early" help, but they are ornaments on the box.
- *One hears:* tidy question-and-answer, never a long breath, never a line that runs over the seam.
- *Instead:* a few plans with other proportions: 3+3+2 bars; 1+1+2+4 (short, short, longer, long); one four-bar line said twice; a motif that starts on beat 3 or 4 and lands on the one. Tie one plan's phrases over the middle, where nothing ends today.
- Effort medium. Sure: 70%. *Wrong if* dancers lose the one; keep the box for house, trance and phonk.

**5. The last chorus is hardly a summit.**
- *Now:* it is 0.3 dB louder than the first (median, 51 songs rendered; post rock is the exception). It reaches a new top note in 24% of songs, and its first eight bars of tune are those of the first chorus in 68% [run]. Whatever is new in it lies about 10 dB below the rest (15 songs, -5 to -17) [run]. The text announces "kept back until 3:02", and it is a faint layer.
- *Instead:* spend the surprise on structure, one big thing instead of six small ones: the tune's top note moves to a new peak in its **last** phrase; or the chorus is told a second time with another end; or the bar before is empty and the chords change under the same tune; or the counter-melody becomes the main voice for eight bars. Lower the choruses before it a little too, a summit needs a valley.
- *Tell:* play three choruses in random order and ask which is the last. I expect near chance today in synthpop, trance and shoegaze. Effort medium. Sure: 75%.

**6. One chord a bar, on the bar line, always.**
- *Now:* 0.7% of bars hold a second chord, 95% of changes fall on the bar line; in rock 21% and 72% [run]. `chords()` can split bars ('+'), but the tables rarely do.
- *One hears:* the harmony is a slow clock. Nothing presses towards a chorus, nothing arrives early.
- *Instead:* a small operator after the progression is chosen: two chords in the last bar of a phrase, twice the rate in the second half of a lift, a chorus chord that arrives half a beat early for **everybody** (now only some chord players push, band.js:59), and sometimes one chord held through the whole verse as a contrast.
- Effort small. Sure: 75%. Leave ambient, dub and pulse alone; their stillness is the point.

**7. The mood stops at the door of the tune.**
- *Now:* within a genre a song's light goes with mode (-0.67 with minor) and height (+0.37), its drive with tempo (+0.47). The shape of the tune knows nothing: size of steps 0.07, falling 0.05, number of notes -0.02 (640 songs, 1 would be a perfect link) [run]. Shorter notes need light **and** a separate die, "crisp" (record.js:101, 201).
- *One hears:* a sad song has the tune of a cheerful one in another mode, lower.
- *Instead:* mood as a third voice in the choice of contours, as `R.like` is for a style: dark = narrower, falling, longer notes, more leaning notes; bright = wider first leap, upward ends, detached. Articulation, register, tempo, mode, loudness and tone colour are cues that add up (Eerola, Friberg and Bresin 2013 [research]); contour and interval size are weaker, from memory.
- Effort small. Sure: 65%. *Tell:* same song, two moods, tune alone on a piano; do people sort them?

**8. Bass and drums are drawn from separate hats.**
- *Now:* in most genres kick and bass line are independent picks (genres.js:12 and 17; lofi.js the same). Kicks that fall beside the beat are joined by the bass in 12% of cases in lofi, 26% in liquid, 32% in anime [run]. Synthpop songs that begin with a riff lock the kick to it (ways.js:60).
- *One hears:* two good patterns, not one groove. Straight kicks do not suffer, broken beats do.
- *Instead:* choose the pair together: score all combinations by shared off-beat strokes plus holes that both leave, pick among the best few. Effort small. Sure: 65%. *Wrong if* the lofi player likes the bass lazy and beside the kick; a chance for a taste.

**9. Not coming home is the rule, so it says little.**
- *Now:* 9% of choruses before the last end on the keynote, 72% of last ones [run]. "Only at the very end" is a fine idea for one song.
- *Instead:* a trait of the song: some land every time (anthems, dance pop, easy listening), some never. Effort small (`end:` in compose.js:93). Sure: 55%, mostly taste.

## 4. Directions, ranked by gain against cost

1. **Write many, keep one.** A song takes 47 ms to compose [run]. Write twenty drafts and judge the finished notes, not the plans: does the motif survive, can the tune be sung, is there one summit, is this unlike the artist's last three songs? Today every decision is taken once, early and alone, and nobody reads the result. Points 1, 3 and 5 become scores instead of special cases. Risk: a judge that always wants the same; so rate only what is plainly bad or plainly good, and let the dice choose among the top five. Cost medium, gain large.
2. **One curve of tension that everybody reads.** Now a section has a fixed level by its role (compose.js:28), and each genre translates it into more layers. Instead draw one line over the whole song, with a single highest point, and let it steer dissonance in the tune, register, speed of the chords, length of phrases and density. Post rock already does this for loudness, and it shows: its choruses are 10 to 16 dB over the verses. Cost medium, gain large.
3. **A tune that has a life.** Let the "one bar that changes a note at a time" idea (ways.js:124) loose on ordinary songs: the verse as an early form of the chorus tune, the bridge as its fragments, the last chorus as the version that has found its end. Now verse and chorus share a contour now and then, and the bridge is mechanical (upside down, half speed). Cost medium to large.
4. **A listener inside** (the unusual one). Keep a simple memory of what this song has played so far and how surprising each new chord and note is. Then dose it: surprise where the song has made a promise, familiarity where it has just confused. Cheung et al. 2019 found chords pleasant when expectation is firm and then broken, or vague and then fulfilled [research, summary]. No training data needed, the song is its own memory. Cost medium, gain uncertain, a good experiment.
5. **Two real voices.** Answers are now the first notes of the motif in the gaps (compose.js:99), the counter-melody one note per chord (melody.js:108). Solve tune and second voice together, or let the bass carry the second tune for a verse. Best for easy, sovietwave, shoegaze, ambient. Cost medium.

**Tempting, and I would not:** more of the same material, that is more genres, chord tables, traits. Artists can already be told apart and progressions are plentiful, while every new genre passes through the same `fit()`. In the same spirit I would not train on real songs or tune the numbers to the rock table: it is a thermometer, not a goal, and matching it would sand off what is odd and good here.

## 5. What I would cut or simplify

- **Fewer peculiarities at once.** A song has a median of 5 from habits, signature and unease, up to 10 [run]. Nobody hears ten. At most three, chosen to suit each other, and each allowed to be louder.
- **Three systems do the same jobs.** Seven-bar phrases, open endings and the unsteady tape can each come from two places (artist.js:67 and uneasy.js:13; signature.js:17 and uneasy.js:13), each with its own odds. One list of deviations with one budget would be simpler and easier to balance.
- **`finger`** in artist.js:29 is kept only so that old dice stay still.
- **The story should report what sounds.** "Repeated a step higher" describes the plan. Count it in the finished notes, as other sentences already do, or say it more loosely.
- The section tables, voicing search and named dice I would leave exactly as they are.

## 6. Not looked at, and only for ears

- Not read, or only skimmed: breakcore, phonk, sovietwave and shoegaze from inside, genres2.js, genres3.js, scenes, sixstring beyond its idea, the station page. I read 13 printed songs of 11 genres and measured 340. Instruments and singers I left to others.
- My comparisons favour song-like genres. For house, dub, pulse and ambient, points 1 to 5 matter less, and I would change little there.
- Phrase and tune measurements rest on rules of mine (a phrase ends where two beats pass without a new note; the tune is the instrument with most tune notes). Other rules move the numbers, hardly the size of the gaps.
- Only ears can say: whether the changed tunes are better or only smoother; how many leaning notes are too many; whether a restated tune with exact notes is a hook or a nuisance; whether the low layers of the last chorus are felt although nobody could name them.
- Notes about this project stood in my context when I started. I did not use them.

**What I would do first:** listen to the six pairs. If "changed" wins, build points 1 to 3 together as "judge what is played" in `fit()` and around it. Then the last chorus.

Sources: [rock corpus](https://rockcorpus.midside.com/), [Temperley 2007, abstract](https://www.icce.rug.nl/~soundscapes/BEAB/abstracts/beab0490.shtml), [Cheung et al. 2019](https://pubmed.ncbi.nlm.nih.gov/31708393/), [Eerola, Friberg and Bresin 2013](https://www.frontiersin.org/articles/10.3389/fpsyg.2013.00487/pdf), [Sloboda 1991](https://scilit.com/publications/28754222606c17abaae30191e67bc59d).
