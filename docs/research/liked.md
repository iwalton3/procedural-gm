# What makes music catchy, or liked by many

2026-12-28. Izzie: "Should probably do research on what makes songs catchy or generally liked too, so the centroid of the distribution is generally desirable, without compromising mood or variety (and users can use custom radios or artists to tune based on what they like)".

Published work, read in abstracts, tables or full text as said, and our own songs measured from their notes. Nobody listened. Repeat the numbers: `node experiments/mood/songs.mjs <file> 90 && node experiments/mood/middle.mjs <file>`, half a minute (672 songs of 8 stations, 20 genres).

## In short
1. **How little can be known.** All that can be measured in a song explains about a tenth of how quickly it is recognised, a fifth at best of how it is remembered, and hardly anything of how high it climbs. Who sings it, whether one knows it, and luck explain more. So there is no recipe, and whoever finds one has found a year and a country.
2. **What holds best: something comes back,** note for note, soon, and again. Second best: **most of it is as one expects and one thing is not.** Third: rhythms that are neither straight nor broken.
3. **Our middle is all right in most things**: half of our tune is new and half has been there before, as in 52 famous songs; beats, tempo, length and small intervals lie where they should or where a genre wants them.
4. **It is off in one: our hooks come back as rhythms.** In the first eight bars of a chorus the rhythm of the first line returns in 79% of songs and its notes in 16%. That is the one thing I would move, and Izzie's ear has said the same: a hook with its own notes was "catchy and memorable".
5. A second, smaller one: in seven of twenty genres the middle song has no chord from outside the scale, so there is nothing in them that one does not expect.

## What others found
How sure: **wide** = several studies, more than one method or place. **market** = one chart, one time. **weak** = small, single or contested.

| what | found | how sure | says about us |
|---|---|---|---|
| **Coming back, inside a song** | [Margulis 2013](https://collaborate.princeton.edu/en/publications/aesthetic-responses-to-repetition-in-unfamiliar-music/): copies of a passage put into atonal pieces, blindly, made them more enjoyable, more interesting and even "more artistic". [Van Balen and others 2015](https://archives.ismir.net/ismir2015/paper/000148.pdf): how much a tune repeats itself predicts how fast a piece of a song is recognised (.12, the strongest thing in the notes; 536 pieces of 99 songs). [Savage and others 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4517223/): short motifs that return in about 90% of recordings from all over the world | wide | our hooks |
| in words | [Nunes and others 2015](https://iris.unibocconi.it/handle/11565/3955321): each further chorus of the same words raised the odds of a number one by 14.5% against the bottom of the chart; too much slows a song down | market (US, 1958 to 2012) | for the lyrics |
| **As expected** | Van Balen: pieces with typical timbre, melody, harmony and range are recognised faster (.05 to .09 each), "very surprising and unusual" ones are not. [Jakubowski and others 2017](https://dro.dur.ac.uk/20274) on tunes that stick, 100 against 100: faster, with a common overall shape, **and** something unusual inside, leaps or more repeated notes than usual | wide in direction, small in size | shapes, below |
| **and one surprise** | [Gold and others 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6867811): liking is an upside-down U of how unpredictable a melody is (26% of the differences between pieces, 42% in a second group); the very unpredictable lose, the very predictable hardly do. [Cheung and others 2019](https://pubmed.ncbi.nlm.nih.gov/31708393/), chords of 745 hits: a surprise is pleasant where one was sure, a plain chord where one was not | wide; a [review](https://researchers.westernsydney.edu.au/en/publications/back-to-the-inverted-u-for-music-preference-a-review-of-the-liter/) counts 50 of 57 studies as compatible with the curve, others count 15 | chords, below |
| rare chords | [Miles and others 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8121146): the top quarter of the chart has rarer chords than the bottom one (5.5 against 4.8 bits), more so every decade | market, and by a company that sells this | chords |
| like the others, but not quite | [Askin and Mauskapf 2017](https://business.columbia.edu/sites/default/files-efs/pubfiles/25509/Mauskapf_productfeatures.pdf), 25,000 songs of the US chart: a little different from the songs of its year does best, too alike does worse than too odd; one spread more unusual keeps a song half a week longer in a chart run of eleven | market, tiny | variety costs nothing |
| **Groove** | [Witek and others 2014](https://doaj.org/article/743d9013fbde436999b78a244c718d37) and [Matthews and others 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6328141): medium syncopation is the most pleasant and makes one want to move. With real drum patterns [Senn and others 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6025871) find 1% for syncopation, 1% for density, and 12% for whether one likes the style | wide in the lab, small in life | in the middle already |
| tempo | groove is best at [100 to 120](https://doaj.org/article/087a169f341d4631a844e98cea7debf3) beats a minute; fast pieces are liked better than slow ones, whatever the mode ([Hunter and others 2010](https://sites.utm.utoronto.ca/sites/sites.utm.utoronto.ca.glenn_website/files/download/HunterEtAl2010.pdf), .43 of the variance in 49 students); US hits: [116 in the sixties, 89 in the late nineties, 100 after 2005](https://sites.utm.utoronto.ca/sites/sites.utm.utoronto.ca.glenn_website/files/download/SchellenbergVonScheve2012.pdf) | groove wide, the rest market | a matter of genre |
| major or minor | the same hits: 85% major in the sixties, 43% after 2005. Not liked more or less in itself (Hunter). UK songs that chart are [happier, more danceable and brighter in sound](https://pmc.ncbi.nlm.nih.gov/articles/PMC5990848) than those that do not, while all of them get sadder | market | nothing: sad is liked too |
| sad music | liked [because it moves](https://jyx.jyu.fi/jyx/Record/jyx_123456789_53318), more by people who are open and feel with others | wide in Europe | keep the dark ones moving, not dull |
| early hook | intros of US top tens [went from 20 to 5 s](https://news.osu.edu/has-music-streaming-killed-the-instrumental-intro/) between 1986 and 2015; the first chorus of pop comes [after 34 to 42 s](https://reports.hitsongsdeconstructed.com/articles/hip-hop-vs-pop-which-hooks-you-faster/) (a trade report). In the same author's second study it did not separate an artist's popular songs from the others | market | only the `single` |
| shape | phrases that rise and fall, or fall: [about 89% of recordings](https://pmc.ncbi.nlm.nih.gov/articles/PMC4517223/) worldwide; small steps 86%, phrases under 9 s 81%. The counting of shapes is [disputed](https://arxiv.org/abs/2604.13119) | wide, about what is usual and not what is liked | shapes, below |
| a voice | the strongest single thing in Van Balen (.14): singing in front | one large study | station and singers |
| simple | melodies of the US top five [got simpler in 1975 and 2000](https://www.eurekalert.org/news-releases/1049670), with more notes a second | market | nothing |
| **Knowing it** | liking grows with hearing, [28 times in four weeks](https://pmc.ncbi.nlm.nih.gov/articles/PMC5374342), whatever the complexity: twice as strong as complexity (15 listeners). In [Music Lab](https://www.princeton.edu/~mjs3/musiclab.shtml) the best songs rarely did badly and the worst rarely well, "any other result was possible" | wide | a radio whose regulars come back does more than any tune |

The same from another side: in `ear.md` 159 free recordings of ten genres were measured by their sound, and in lofi, house, phonk and sovietwave they return more exactly than ours do (.45 to .53, ours .19 to .45).

**How well can hits be told at all?** About [70 to 75% right from sound alone](https://pmc.ncbi.nlm.nih.gov/articles/PMC5990848) where a coin gets 50, and 85% once one knows whether the artist was on the chart lately. All of Van Balen's features together: 10% of the differences, with which song it is: 47%. One of the same group [says 20%](https://resources.illc.uva.nl/illc-blog/?p=789) for all that can be measured in the music.

## Where our middle lies

| | 10% | middle | 90% | genres | next to that |
|---|---|---|---|---|---|
| tempo | 74 | 126 | 171 | ambient 61, breakcore 178 | hits 89 to 116, groove 100 to 120 |
| length, s | 152 | 194 | 244 | | hits 177 to 257 |
| first note of the tune, s | 0 | 3 | 42 | pulse 56, house 30, lofi 24 | |
| first chorus, s | 9 | 56 | 114 | anime 10, dance pop 15, city pop and house 56, lofi 131 | pop 34 to 42 |
| two bars of the tune that were there before, note for note | .21 | **.45** | .64 | post rock .17, lofi .63 | [about half in 52 famous songs](https://collections.lib.utah.edu/ark:/87278/s6vh9t2p) |
| the same in rhythm only | .58 | .76 | .87 | | |
| the hook (first two bars) in a whole song: note for note / in rhythm | 1 / 3 | **3 / 12** | 8 / 26 | post rock 1, dance pop 4, phonk 6 | |
| tune notes on the half beat / on a quarter / held over the next beat | .21 / 0 / 0 | .39 / .06 / .15 | .55 / .27 / .40 | acid most, ambient least | medium, as it should be |
| the same note again / step / third / wider | | .10 / .31 / .27 / .25 | | | steps are most of melody everywhere |
| chord changes a bar | .23 | .81 | .99 | acid .17, lofi 1 | |
| time on chords from outside the scale | 0 | .05 | .27 | 0 in acid, alt rock, ambient, lofi, phonk, post rock, pulse; easy .28 | |
| songs with a singer | | 17% | | synth pop 63, anime 56, six genres none | |

And in 240 songs of four of those stations:
- the first line of a chorus comes back inside its first eight bars: **its rhythm in 79%, its notes in 16%**
- the second chorus is the first one again, note for note, in 68%
- lines of four bars: rising 31%, falling 27%, over the middle 20%, under it 19%. Of eight bars: 23, 36, 27 and 14

## What I would move
All of it with dice, and more or less of it by genre, mood and artist. The spread should stay as it is: too alike did worse than too odd.

| | now | to | how | why |
|---|---|---|---|---|
| **the first line comes back with its notes, inside eight bars** | 16% of choruses | 30 to 35%, light and driven songs 45%, slow dark ones as today | `hook: keys` in `craft.js` more often (.27 to about .45 where a genre has choruses; it is refused where chords cannot follow), or plans of eight bars whose third line is the first again (`question` and `same`, bars 5 and 6). Twice, hardly ever three times | the best evidence there is, and "catchy and memorable" against "the plain one" |
| **a chord that one does not expect, once one is sure** | none in the middle song of seven genres | in about every fifth song whose chords go round, one borrowed chord, in the last round of eight or sixteen bars and never in the first | `harmony`, no uneasy song; it can lighten or darken as well (`mood.md`) | Cheung: pleasant where one was sure. Izzie liked the odd chord, "puzzled", "in an interesting way" |
| lines that end higher than they began or dip in the middle | half of all lines of four bars | 40%, with dice over the plans and never by bending a tune | weights of plans, fewer `up` in the second half | usual all over the world, but nobody showed it is liked. **Weak: do it last or never** |
| first chorus of the song for the radio | asks for an early one already | under 45 s for `single`, the others as they are | `record.js` | market. Only for songs that are meant like that |

**What I would not move:** the share of steps (smoother tunes lost two of three blind pairs here and won one narrowly, and those pairs changed several things at once), tempo, length, how much is syncopated, how many songs are sad, how different two songs are.
**For others:** regulars that return are worth more than any of this (station). The words of a chorus the same every time, and the title in it (lyrics).

## Not known
- Nearly everything is about Western listeners, mostly students, and about songs that somebody chose to publish. Recognising is not liking, and sticking in the head is not either.
- I found no study of what is liked in instrumental music of these twenty genres.
- Read in full or in their tables: Van Balen, Askin, Schellenberg, Hunter, Gold (by a reader program), Savage, Miles, Senn. The others from abstracts or press texts, Jakubowski among them: I could not open the paper with its numbers.
- The 16% are counted strictly, every note and every time the same. A line whose last note is another one counts as new, and an ear may well take it for the same.
