# Moods people inhabit, and careers that move (branch `try-mood`, begun 2026-12-26)

**Built into version 2 on 2026-12-26**: `radio/v2/signature.js`, `career.js`, `singers.js`, `lyrics.js`, `language.js`, `temper.js`, `uneasy.js`. The prototypes named here (`experiments/persona/`) are in the history, last at commit `24f6b6f`; `curve.mjs`, `shares.mjs`, `kinds.mjs` and `perceived.mjs` measure the real thing now. What Izzie heard: `TODO.md`.

Izzie: "moods people inhabit: some artists are more cherry, some are psychological, some sad, others an eclectic mix", "some artists careers have moods that shift over time, such as being sad at first, melancholic, then more content later".
Asked whether to prototype mood and careers now, switched off and with clips: "Yes I think it would be worthwhile to start the research now, keep the two pages frozen since I still need to go through them."

**Scope**: mood and careers. Skill and looser albums come later, only notes here. An exploration: nothing is switched on in the radio, songs without the option stay identical.
**Frozen until Izzie has answered**: the pages Rework test and Artist test, and the beta. New clips get a page of their own.

**State (2026-12-26, evening)**: built as a prototype, switched off, measured. Five groups of clips are on a private page and nobody has listened yet: https://claude.ai/artifact/93vf68nnrJDN9J88ZghTCK (`listening/mood/`, clips from `listening/try-mood/`).

## In short
- In real music about 28% of how bright a song is belongs to the artist, 12% to the album and 61% to the song (inside one genre). In version 2 it is 13, 0 and 88%. With a temperament: 26, 7 and 66%, and all songs together spread as much as before.
- Two artists sorted into two piles: 44% right today, 57% by mood, 66% by taste (`try-persona.md`), 74% with both. The two are different information and add up.
- Eight ways to be uneasy, two or three of them an artist's own. No broken rule in 1,700 uneasy songs. Whether they sound uneasy or like a mistake is for ears: that is the group `ways`.
- Careers walk, with a memory of their direction. 39% of artists stay about where they began, 12% move by more than a quarter of the scale from dark to bright.
- Switched off, 200 of 200 songs and 400 of 400 albums are identical. Switched on it costs no time.

## 1. The yardstick: whom does a mood belong to?
`python3 -I tools/mood/yardstick.py refs/mood`, output in `tools/mood/yardstick.txt`. Only published tables, no recordings:
- [FMA](https://github.com/mdeff/fma) (Defferrard and others 2017), metadata file from its university host: album, artist, genre and Echo Nest's estimates of valence and energy for 13,129 songs, 8,111 of them on albums by one artist
- [Deezer's mood data](https://github.com/deezer/deezer_mood_detection_dataset) (Delbouys and others 2018): valence and arousal of 18,644 songs from what listeners tagged, no albums
- [Million Song Dataset](http://millionsongdataset.com/), list of years: 16,936 of those songs have one

Shares come from pairs of songs (of one album, of two albums, of two artists), which is unbiased for small groups.

| inside one genre | song | album | artist |
|---|---|---|---|
| valence, FMA | 61% | 12% | 28% |
| energy, FMA | 48% | 9% | 43% |
| acousticness, FMA | 50% | 12% | 38% |
| tempo, FMA | 88% | 6% | 7% |
| valence, Deezer (genre not taken out) | 71% with album | | 29% |

What else it says, and what became of it:
- **Tempo is nobody's signature**, energy is. The first version of the prototype had 41% of the tempo with the artist; now the tempo follows the song.
- **Who lives far out is narrow.** The darkest and brightest tenth of artists spread .64 and .68 of all songs, those in the middle .94. So width shrinks towards the ends. A clipped scale does some of this by itself, and both data sets have one.
- **Brightness and energy are independent between artists** (r .09), and hang together a little inside one (.29). So sad and driven is as common as sad and slow.
- **Brightness drifts, energy does not.** Two songs of one artist differ as much as .69 of two strangers in the same year, .77 after three to five years, .84 after eleven to twenty; arousal stays at .74 to .77. Half of what is somebody's own brightness is gone after about 15 years.

Not decided: whether some artists really have two centres. Tags come in lumps, which looks the same.
Noise in the estimates counts as "song", so the real share of artists is rather higher. FMA is mostly independent music, and few of its artists have several dated albums (17 to 32 per step), so its curve of careers is rough; the one from Deezer rests on 160 to 1,800 artists a step.

## 2. What carries a mood
- [Eerola, Friberg and Bresin 2013](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2013.00487/full) varied six cues one by one, 200 examples, four emotions. Table 1, checked in the paper: *happy* is major (sr2 .48), fast (.12), high (.09). *Sad* is minor (.54), slow (.21), a little long and dark. *Peaceful* is slow, soft, dull in tone. *Scary* is mostly **which piece it is** (.33), then low (.15), minor and loud (.08 each); its tempo hardly matters. Cues add up, without interactions.
  So sadness is a matter of mode, chords and tempo, and unease one of composition.
- [Farbood 2012](https://bpb-us-e1.wpmucdn.com/wp.nyu.edu/dist/f/11865/files/2020/08/Farbood_2012_Musical_Tension.pdf): felt tension follows loudness and the height of the tune (weight 3), tempo and onsets (2), harmony and bass (1). [Farbood and Upham 2013](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2013.00998/full): harmony is heard over about 20 s, everything else over 1 to 4 s. So one strange chord needs a context that is not strange.
- [On film music](https://www.scientificamerican.com/article/how-composers-make-horror-movie-music-sound-terrifying/), reporting Trevor and others 2023: what terrifies is loud and dense, what makes anxious is varied and may be quiet. Techniques named there and [here](https://theconversation.com/what-makes-a-film-score-frightening-expert-explains-the-techniques-that-build-tension-and-make-us-jump-216121): harmony that does not resolve, an expected thing that does not come, dropped notes and lopsided bars, bass drones, old recordings that warble, something familiar made strange.
- Chords: Cohn 2004 ("Uncanny Resemblances") on two triads without a common note, C and A flat minor, as the sign of the uncanny; [Murphy 2006](https://mtosmt.org/issues/mto.06.12.2/mto.06.12.2.murphy.html) on two major chords a tritone apart in science fiction films. Read about, not read in full.

## 3. The prototype (`experiments/persona/temper.mjs`)
**Temperament**: a middle (light, drive, near, unease) and a width. `record()` asks it where each song lies: middle + width x (what its role and the arc of the album want) + dice. Then
- a narrow artist is surer of the mode, and visits the quiet genre next door only when a song is calm enough. The dark song of a bright band is only a little less bright
- progressions lean to minor or major chords, because mode alone left a sad artist with half of their chords major
- kinds of song have moods of their own, **measured and not labelled** (`kinds.mjs`, `kinds.json`). It finds what one would say: lofi `night` dark and `morning` bright, breakcore `toy` the brightest, sovietwave `orbit` dark and `summer camp` bright. Artists lean to the kinds that suit them
- 15% have two moods and hardly anything between them

**Careers**: every album moves the middle by a step that remembers the last one. How far is a trait (30% hardly move). `settled` moves half as far, `departure` almost twice, `home` goes back halfway to the first album, so what the page says about an album stays true. Brightness and unease walk, drive hardly. And every album is a little its own.

**Unease**: a degree (tune a step or two lower, dry, a little sharp) and one to three of these:

| | what happens | where |
|---|---|---|
| `beside` | two bars of the chorus go to a chord from no key | songs with a motif of their own |
| `twin` | when the chorus comes back one chord has changed from major to minor or back, and the tune with it | with a chorus of plain chords |
| `pedal` | the bass stays on the keynote under the verse | everywhere |
| `open` | it does not come home (existed already) | not the last song |
| `seven` | phrases of seven bars (existed already) | songs with a motif of their own |
| `tape` | chords on a tape that does not run straight | not in arcade |
| `unsaid` | some phrases stop one note before their end, and so does the song | everywhere |
| `absent` | the chorus comes back and drums or bass do not, for four bars | not in ambient |

Only one of the three with chords at a time. One song in 25 by everybody else has something of it too.
Not built: beats that drop out, tremolo, a note that is repeated regardless.

Hooks in `radio/v2/`: `artist.temper` in `record.js`, `who.persona.text` in `compose.js`. Neither does anything unless somebody brings one.

## 4. Checks
- **Shares** (`shares.mjs`, 3,852 finished songs, heard through the weights of Eerola): valence song 66, album 7, artist 26 (today 88, 0, 13). Energy 74, 6, 20 (today 84, 2, 14), less than in reality, where production is part of it. Tempo 94, -4, 10. Spread of valence .42 before, .44 after.
- **Sorting** (`temper-curve.mjs`, 17 genres, chance 10%): today 44, mood 57, taste 66, both 74. Looking only at mood: 40, 61, 43, 64. The listener is a program that knows what to look for.
- **Sound** (`temper-sound.mjs`, the same songs by four temperaments): from bright to sad the tune goes from MIDI 73 to 68, the middle of the spectrum from 730 to 600 Hz, 126 to 116 beats a minute, major chords from 74 to 46%.
- **Careers** (`careers.mjs`): two albums next to each other differ by .19 of two strangers, eight albums apart by .41; drive .12 throughout.
- **Rules** (`temper-rules.mjs`): 0 broken in 1,700 very uneasy songs. A pedal adds a few long half steps (5 in 128 songs).
- **All v2 tests** pass.

Weak points: `beside` and `twin` are often asked for where the song has no room for them (18 of 56, 53 of 134), and then nothing happens. Titles do not know about moods. `says` on an album page ("the darkest one") was written for today's roles and is too strong for a narrow artist. A bright artist and one in the middle are closer together than a sad one and the middle, because most genres are bright already.

## 5. If it gets built
After Izzie's answers, together with taste, since they add up. Then: into `artist.js` with dice of its own, so that who somebody is does not change; the moods of kinds as a table in `genres.js` with a test that they still hold; `says` that looks at the song; the ways that sounded like a mistake left out. It changes nearly every song of version 2, so before that is frozen.

## For later, not built here
- **Skill** as two numbers: command (timing, balance, voice leading) and sophistication (chords, form, what becomes of a motif). Neither exists today. A low one has to sound like character.
- **Albums** that keep two or three things constant and let one change, and never say what they are about. All albums share ten roles now, which is the cliche Izzie fears.
