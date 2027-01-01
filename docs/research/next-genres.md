# Which genres next (branch `next-genres`, 2026-12-27)

## Summary

1. **Alternative rock first.** The guitars are there and liked, and real bands of the kind play without a singer. It must be several kinds of song: the numbers hint that "quiet verse, loud chorus" is not even the rule.
2. **City pop second**, built on its instrumental twin, Japanese fusion. The harmony is in our tables already. Missing: a slapped bass and a player for sixteenth-note guitar.
3. **Hardstyle and hardcore third.** Needs no singer. Its hardest sound, a kick that plays the bass line, exists: the sliding 808 does it, measured below. The least work of the five, and the one most likely to tire a listener.
4. **Traditional jazz fourth, but test its one hard part now.** The band exists and a whole jazz album in `songs/third-set/` shows it. Nobody in the radio can improvise. Without solos it is the swing of `easy` again.
5. **The studio pop of 2000 last, and only with singers.** Its sounds are built and approved. But 7 of the 8 songs of our album are sung, and without the voice it falls between `trance` and `anime`. One cheap sorting test can prove me wrong.
6. Math rock and surf were looked at as extras. Both are better as kinds of song inside alternative rock.
7. Nobody has heard anything for this page. Three cheap tests come before any genre code: sort the album without its voice, slap or no slap, one improvised blues.

**Where a claim comes from:** [M] measured here. [P] numbers that others published, pooled by me. [n] a source I read, [n*] seen only as a search extract. [G] my guess.
"Small" work: a function or a few settings. "Medium": a new player or sound. "Large": a study of its own with listening rounds. A genre file of version 2 has about 180 lines, and a test beside it.

| | Lives without a singer | New sounds | New players | Closest to | Verdict |
|---|---|---|---|---|---|
| alternative rock | yes, four kinds of five | spring reverb (wish) | riffs, tapping: medium | post rock, shoegaze | do it |
| city pop | yes, as fusion | slap bass: medium | guitar in sixteenths: small | easy listening, house | do it |
| hardstyle, hardcore | yes | none needed, one small change to the desk | the kick's player: medium | trance, breakcore `rage` | do it, in small doses |
| traditional jazz | yes, always did | brushes: small. No saxophone | an improviser: **large** | `easy` swing | test the solo first |
| studio pop of 2000 | hardly | none | port from the album: small | trance and anime | wait for singers |

## True for all five

- **Tempo, by an algorithm** [P]: AcousticBrainz [1] analyses for songs of a few artists each. It often errs by 2:3 or 1:2, artists are few, and two songs in three had no analysis. Read it as a rough map. "Changes" is how far loudness strays from its mean, in dB [2*].

| songs | tempo: quarter, middle, three quarters | changes | minutes |
|---|---|---|---|
| alternative rock, 77 by 6 bands | 110, 127, 150 | 2.7 | 3.4 |
| math rock and instrumental rock, 39 by 3 bands (one of them sings a little) | 112, 124, 139 | 3.6 | 4.5 |
| city pop, 52 by 4 singers | 102, 120, 132 | 4.0 | 3.6 |
| Japanese fusion, 68 by 3 bands | 105, 122, 134 | 3.9 | 5.1 |
| studio pop, 113 by 5 singers of one studio | 112, 129, 140 | 3.0 | 4.8 |
| anime singers, 72 by 3 | 115, 140, 155 | 3.1 | 4.5 |
| hardstyle, 8 by 2 | 149, 150, 150 | 4.5 | 4.7 |
| hardcore, 43 by 3 | 19 songs at 160-185, 13 near 116, which is 2:3 of 174 | 2.7 | 4.5 |

- **Bars of 5 and 7 beats work today** [M]: with `bar: 5` or `7` and rhythms of that length, `compose()` wrote 40 of 40 songs with a tune. Only patterns for the band are missing.
- **Computing time is no obstacle** [M]: two jazz songs of the library take 2.4 and 3.6% of real time, two of the studio album 3.6 and 4.1%. (`easy` swing took 13% at its loudest place, on a shared machine. Look at its strings.)
- All five fit into one batch, letter `c`.

## 1. Alternative rock

**What makes it.** Guitars that "blast out power chords, pick out chiming riffs, buzz with fuzztone and squeal in feedback" [3]. Straight 4/4 on real drums, near and dry [G]. Verse, a lift, chorus; one famous song has 8, 8 and 12 bars, and then a guitar solo of 16 bars that says the sung tune again [4].
- **Harmony**: in 100 rock songs IV is the commonest chord after I (23% of all chords), then V (16), bVII (8), VI (7). In the 20 songs of the 1990s, bIII, bVI and bVII make up 17% [5]. So triads and bare fifths, borrowed from minor, hardly any sevenths. Our `POP` table has these chords; new loops of two to four are needed.
- **Loud and quiet**: "quiet verses with wobbly, chorused guitar, followed by big, loud hardcore-inspired choruses" [4]. But in the table above these bands change as little as hardcore does. I read that as: many songs simply stay loud. Mastering may be part of it.
- **Bass and tune** [G]: the bass plays eighths on the root and carries the quiet verse. The tune has few notes, a small range, and repeats.

| Kind | Tempo [G] | What it is |
|---|---|---|
| `burst` | 100-126 | bass, drums and one clean guitar with chorus; then two walls of fifths. The solo says the tune again |
| `jangle` | 118-150 | no wall. Two clean guitars with open strings that interlock, the tune in the upper one |
| `twinkle` | 96-140 | bars of 5 or 7, or a beat missing. Hammer-ons and tapping, busy drums, no fifths. This is math rock and Midwest emo |
| `slack` | 72-100 | one low riff on two strings, tuned down, loose and late, ends in feedback |
| `highway` | 132-164 | one or two chords for a long time, drums that never stop, a tune in tremolo with the arm. Surf and its grandchildren |

**Without a singer?** Yes. Pell Mell tried out singers and "found that their songs sounded better without vocals" [6]; a large label released them in 1995 as instrumental rock [7*]. In math rock many well-known groups have no singer at all, and Japan is one of its homes [8]. What carries the tune there: one guitar line, a riff instead of a chorus, two guitars that answer each other. `burst` misses the voice most.

**What we have** (checked in the code)
- `axe` (six takes, palm mute, strings tuned down, hammer, pull, slide, dead), `strokes()` in `radio/guitars.js` (every hand its own timing and amplifier), `crunch`, `clean`, `endless` with `feed` for feedback, `tremolo()` in `sixstring.js`, the arm (`n.arm`).
- `fx.chorus` works on any instrument, so also on `clean`: that is the verse guitar of 1991. `ebass`. The `acoustic` kit with an owner's tuning and a smaller room (`how.room`).
- `voicings()` and `progression()` in `src/frets.js` look for open strings. `gestures()` in `radio/hands.js` does hammer-ons.

**What is missing**
- **A riff writer** (medium). In the radio the loud guitars play fifths on the root (`guitars()` in `genres2.js`) or strum. `riff()` and `chug()` in the album's `studio.mjs` play riffs, but a person wrote the notes. `makeRiff()` in `ways.js` invents bass riffs for two genres and is the place to start.
- **Strumming with open strings** (small). `SHAPES` in `sixstring.js` is still off. In the blind test shapes came second, well ahead of what we had.
- **Tapped figures** over odd bars (medium), and drum patterns for them (small).
- **Spring reverb** (small to medium, only for `highway`). `halls.js` has hall, back, bloom and gate, no spring. Published models are a chain of allpass filters in a loop [9*]; ours could be one computed response.

**Danger: post rock and shoegaze.** `rush` is loud and fast already. To keep apart: no climb, no hall longer than a second, no arm in the chords, no tune that floats. Drums in front, songs of 2 to 4 minutes, a riff you can tap.
**Biggest risk:** a chorus with nobody in it, a backing track. **Cheapest test:** eight quiet and eight loud bars, written once by hand with `studio.mjs`, three ways: the tune as single notes, the tune in octaves with a second guitar, a riff and no tune. Ask "is somebody missing?".

**Only Izzie can answer:** 1. Which should come more often, the one that breaks open, the bright one or the crooked one? 2. How dirty may the guitars be before it is tiring on earphones? 3. Do 5 or 7 beats feel alive or like a mistake?

## 2. City pop, and the fusion next to it

**What makes it.** Writers agree that it has no clear musical definition [10*]. Named again and again: soft rock with funk, disco and boogie, chords and arranging from jazz with major sevenths and diminished chords, and machines beside session players [10]. Tempo 100 to 120 [11, weak], middle 120 in the table.
- **Harmony**: chains of falling fifths that avoid the keynote. The best known song goes 4m9, b7 with b9, 5m7, 1m7 in its verse, at about 104 [12]. A guide says 110 for the same song.
- **Bass and guitar**: a tight, syncopated electric bass, clean guitars with chorus, hats in sixteenths, soft extra strokes on the snare [11, weak]. In fusion a slapped bass gave it funk [13].
- **Form** [11, weak]: a hook, a lift, a wide chorus, a solo, a bridge in another key, a fade.

| Kind | Tempo [G] | What it is |
|---|---|---|
| `boogie` | 108-122 | octave bass, guitar in sixteenths, brass stabs, strings that answer |
| `midnight` | 92-106 | drum machine, digital keys, long chords, a lonely lead |
| `seaside` | 98-114 | congas and timbales, clean guitars, trumpet, major |
| `fusion` | 118-140 | lead synth and guitar in unison, stops for the whole band, a solo each, slapped bass |
| `slow` | 66-82 | electric piano, brushes or a soft machine, one tune |

**Without a singer?** Yes, because the twin exists: two Japanese fusion bands, both listed as city pop too, are mostly instrumental. One is best known for the Formula One theme of Japanese television, and played for *Gran Turismo* and *Mario Kart 8* [13, 14]. It has a saxophone or wind synthesizer and a guitar in front [13]. Worth it. The sung kind would gain most from singers later.

**What we have**
- Chords: `LOOPS.major` in `radio/harmony.js` already contains `4M9 37#5 6m9 5m9`, which I know as a common loop of the genre [G], and `JAZZ` has the chains of fifths. A last chorus in another key (`held: 'key'`).
- `keys` (two sines, the digital piano), `epiano`, `fx.chorus`, `warm`, `stringer`, `brass`, `trumpet` and `trombone`, the machines `linn` and `gated`, congas and timbales in `hands`, `ebass`, `fmbass`.
- `clean` with `touch: 'dead'` is gone after 100 ms (-64 dB) [M]: the scratch between funk chords works already.

**What is missing**
- **Slap and pop** (medium). `ebass` knows fingers and a pick. Struck hard it has only -24 to -31 dB of its energy above 3 kHz in the first 0.2 s, a hard clean guitar -16 [M]. A slapped string hits the frets; the published model is a limit on how far a string may swing [15*]. A first try: `ebass` with a second, clipped copy and a metallic click. It also needs dead notes, which `ebass` has not.
- **A guitar player for sixteenths** (small): two or three upper strings, most strokes dead, accents that move.
- **Two horns as one section** (small): `trumpet` and `trombone` in short chords, `brass` behind them. No saxophone, and none is needed if synth and guitar have the solos.
- **A lead that breathes** (small): `vowel` or `comet` with a swell on long notes, in place of the wind synthesizer.

**Danger: easy listening** (bossa, rumba), then house `soulful` and lofi. Izzie on the tune of a house song: "has a kind of elevator music feel to it". So here electric piano, flute and vibraphone never have the tune (`never` in `cast.js`), and the bass is the second most important player.
**Biggest risk:** pleasant music for a shop. **Cheapest test:** eight bars, same chords and tune, three rhythm sections: `ebass` as it is, a slap prototype, `fmbass` with a machine. If the first wins, the genre needs no new sound at all.

**Only Izzie can answer:** 1. Is it the night drive or the seaside that you like in it? 2. Does the slapped bass sound like a hand or like a toy? 3. Is the instrumental fusion side city pop to you, or something else?

## 3. Hardstyle and hardcore

**What makes it.** The kick is drum, bass and sometimes tune at once: it can play the bass line alone [16], or follow the melody [17]. It is built from a click, a body and a distorted tail that is tuned to the key, with an equaliser before every distortion [18*, 19].
- **Tempo**: hardstyle 140 at first, now 150 to 160 [16, 18]. Hardcore 160 to 200 [20]. Happy hardcore 160 to 180 [21*].
- **Form**: intro of about 32 bars, kicks come in, a long break with a tune of its own, the climax, the way out mirrors the way in [22]. In one well-known track the climax comes after 3:17 [23], about bar 123. Our songs must do that in a third of the time.
- **Harmony** [19]: minor, 1 b6 b3 b7 or 1 b7 b6 b7, now and then major in the break. Tunes in steps with jumps of an octave, few notes.

| Kind | Tempo | What it is |
|---|---|---|
| `offbeat` | 140-150 | the early way: a dry kick, and a distorted bass between the kicks |
| `anthem` | 150 | a break with piano and pads, then the kick plays the bass line under a wide lead |
| `raw` | 150-160 | little tune, screaming synths, kicks that change every two bars |
| `happy` | 165-178 | major, piano, break beats beside the kick, bass between the beats |
| `hammer` | 170-200 | hoover, a kick like a hammer, no break longer than 8 bars |

**Without a singer?** Yes. The lead has the tune, and calls are short. `shout` could give those.

**What we have.** I rendered 16 kicks at 150 bpm over the roots F, G sharp and D sharp [M]:

| | tail after 0.3 s, against the start | pitch follows | 0.5 to 2 kHz | over 4 kHz |
|---|---|---|---|---|
| machine kick, driven as in `rage` | -20 dB | no, always 49 Hz | -16 to -18 dB | -28 dB |
| `sub808` as in phonk | -1 dB | yes: 43.7, 51.9, 38.9 Hz | -8 to -11 | -35 |
| `sub808` with `knock: 2.4, dirt: 3`, driven harder | -1 dB | yes | -8 to -12 | -22 |

So the kick exists as a first draft. It has what a small loudspeaker needs, 0.5 to 2 kHz. Whether it sounds like *that* kick I cannot say.
Also there: `hoover`, `hyper`, `acid` and `wire` for screams, `gust`, the nine-o-nine family `nine`, `piano`, chopped breaks, `fuzz`, ducking by any note (`duck.by` takes `sub808.29` too).

**What is missing**
- **A player for the kick** (medium): follows chords or tune, cuts tails short, rolls before a new part, changes its pattern every few bars. This player is the genre.
- **An equaliser before the distortion** (small): `Drive` in `src/fx.js` filters after it, and before it only for guitars.
- **A screaming lead** (small): `wire` or `acid` with `vowel` settings, distorted, short.

**Danger: trance** in the breaks and **`rage`** in the drops, then phonk `drive`. The difference has to be audible in one bar: here the kick has the notes, and nothing else plays bass.
**Biggest risk:** tiring, or "that generic kind of EDM sense", as Izzie said of one phonk song. The sound test allows -15 dB at most, real tracks are far louder, so the force must come from the tail and the gaps. **Cheapest test:** 16 bars of climax twice, equally loud: the kick plays the bass line, or a normal kick with a rolling bass. Ask "which one do you feel?" and "one more, or enough?".

**Only Izzie can answer:** 1. Is the kick a drum with a note, or a buzz? 2. Happy, anthem or raw: which would you leave on while working? 3. Phone and earphones: is there still a kick on the phone?

## 4. Traditional jazz

**Which one?** "Trad jazz" is New Orleans. "More traditional jazz" may just mean a real combo instead of easy listening. Both can be kinds here, but Izzie should say which one they meant.

**What makes it**
- **Form**: a tune, solos over its chords, the tune again. The commonest plan is 32 bars, AABA [24*]; or a blues of 12.
- **Improvised lines** [P]: published statistics of 51 solos, every ninth of the 456 in a database [25]: tempo 128, 160, 229 (quarters), 4.2 notes a second, 31 of 51 on a saxophone, 14 on trumpet or cornet.
- **Swing is not one number.** Soloists play 1.4 : 1 in the middle (quarters 1.2 and 1.7), 1.65 at 120 to 180, 1.2 above 240 [25]. The drummer's ride goes from nearly 3.5 : 1 in slow pieces to 1 : 1 in fast ones [26]. At medium tempo the drummer is above 2, the soloist below [27].
- **The soloist is late on the beat and on time beside it**, about 30 ms at medium tempo. Musicians were 7.5 times as likely to call that swinging [28*].
- **New Orleans**: cornet, clarinet and trombone play three tunes at once over guitar, bass and drums. Stop-time and breaks [29].

| Kind | Tempo [G] | What it is |
|---|---|---|
| `hot` | 100-200 | three horns at once, two beats in the bass, breaks |
| `basement` | 130-220 | trumpet and trombone, piano, bass, drums; solos and trading four bars with the drummer |
| `cool` | 110-160 | vibraphone and piano, light, two lines at once |
| `late` | 56-72 | a ballad: piano, or a clarinet very near, brushes |
| `three` | 120-180 | a waltz, or five beats |

**Without a singer?** It never needed one.

**What we have**
- `grand`, `upright`, `vibes` with one motor, `trumpet`, `trombone`, `clarinet`, `guitar`. The kit has ride, bell and hat foot. Harmony: `JAZZ`. Walking bass: `B.walk`.
- **`songs/third-set/swing.mjs`** has what the radio lacks: chords without root as a pianist holds them, comping that comes early, a ride that varies, ghost notes, a soloist 18 ms late on the beat and 6 beside it. Porting it: small to medium.
- `own` in a kind of song (`genres.js`) allows a form that is not verse and chorus.

**What is missing**
- **An improviser** (large): phrases of uneven length, chords spelled out on strong beats, steps into the next chord, one idea carried on, rests. Published way: a grammar learned from solos [30*]. Learning from other people's solos would go against the spirit of our rules [G], so rules and our own six songs are the material.
- **Swing for each player** (small to medium). Today tune, drums and bass all swing alike, 1.8 to 1.9 : 1 in 300 songs of `easy` swing [M], at any tempo.
- **Brushes** (small): `dusty` has a brush drawn round the skin, but through the old sampler of lofi. `acoustic` has none.
- **A saxophone** (large): leave it out, and choose bands without one. **Muted trumpet** (small [G]). No banjo and no tuba for `hot`: chopped `guitar` and `upright` can stand in.

**Danger: `easy`.** 23% of its songs are swing, at 108 to 148, and the tune goes from vibraphone to clarinet, flute, horn or cello over strings [M]. Nobody ever leaves the tune. Without solos a new genre would be that, minus the strings.
**Biggest risk:** solos that wander. A listener forgives a plain tune, not five minutes of noodling. **Cheapest test, and it could start now:** piano, bass and drums, two choruses of blues, three ways: a solo by rules, one written by hand as in the album, the tune with small changes. Blind. If the first is last by far, stop here.

**Only Izzie can answer:** 1. A small club band, New Orleans, or both? 2. Does the soloist seem to be saying something? 3. Do you miss a saxophone?

## 5. The studio pop of around 2000

**What it is.** The album is `songs/three-seconds-per-kilometre/` ("Three Seconds per Kilometre"), not `imaginary-singer`. Izzie said "That's it" about its style. `third-set` is the jazz album.
Sources are thin. An encyclopedia says: trance is the base, programmed sound, from pop to hard rock, dance, ballads and cute nonsense songs, with one member for the guitars [31]. I found no interview about instruments and no analysis.

**What it does that `anime` does not**

| | `anime` in the radio [M] | the album |
|---|---|---|
| tempo | 134 to 150 | 92 to 150, one song in half time |
| metre | 4 | one song has six quavers in a bar |
| form | 3 plans in 200 songs of normal length | a new one for each song |
| who plays | loud guitars, strings, bell pad and pluck in 100 of 100 songs | guitars in 4 of 8, dulcimer in 5, acid line in 2 |
| guitars | fifths on the root | also riffs on one string, and one riff mirrored |
| verse | the bass moves with the chords | in one, the bass never leaves its note, like a tunnel |
| build | risers; parts of 4 to 16 bars | also filters that open over 16 to 32 bars on riff, lead and acid |
| idea | a chorus | something one can name: an antenna with four bars, a canon at six beats |

Real ones agree about tempo: only 24% of 113 songs lie between 134 and 150, and 63% are slower [P]. So Izzie is right that it is something else, and `anime` is the narrower of the two.
Kinds, tempos guessed: `signal` (trance that turns into a song, 126-142), `heavy` (half time, a riff), `night` (88-104, three beats, dulcimer), `bright` (150-168, silly and fast), `relay` (an instrumental built on one trick).

**Without a singer?** Hardly. Seven of our eight songs are sung, and the originals are known by their singers. The eighth, the canon, shows the way out: the tune must be a game between instruments. That is one kind, not a genre.

**What we have:** every sound. Approved by name: `dulcimer` ("C is perfect!"), `halo`, `fantasy`, `crystal`, `hyper`. Beside them `wire`, `acid`, `pluck`, `crunch`, the `dance` kit, `hands`. The players in `studio.mjs` (riffs, chugs, two hammers, rolling bass) can move into the radio: small. The high, light voice has now been picked three times as it is on the radio.
**What is missing:** singers that are switched on. A writer who gives each song its one idea (medium). `craft.js` and `ways.js` are the beginning of that.

**Danger:** `trance` (same leads, same pads, same tempo) *and* `anime`. This is the only candidate with two such neighbours.
**Biggest risk:** the third genre of the same family. **Cheapest test, a short script:** half a minute each of four album songs, voice muted, her tune on `wire`; two songs of `trance`, two of `anime`; no names. "Sort them into as many piles as you hear." A pile of its own means: build it now. If not: wait for singers.

**Only Izzie can answer:** 1. That sorting test. 2. Is it the synthesizers or the singer that you remember? 3. Should it replace some of `anime`, or stand beside it?

## Extras

- **Math rock**: the best argument for the new guitars, and mostly instrumental. Start it as `twinkle`. If Izzie loves it, it becomes a genre.
- **Surf**: half of it was always instrumental: a "wet" spring reverb, tremolo picking, the arm [32]. Too narrow for ten songs in a row [G]. Lives in `highway`.
- Not looked at closely: metal, country, blues. The guitars could play them. Nothing says that Izzie wants them.

## Order

| | Do | Why |
|---|---|---|
| now, side by side | three tests: sort the album, slap or not, one improvised blues | each can stop or change a genre before it is written |
| 1 | alternative rock | Izzie named it first, it uses what is best, and its five kinds really differ |
| 2 | city pop | fills an empty place between easy listening and synth pop, and its instrumental side is real |
| 3 | hardstyle, hardcore | least work [G], no singer, and between 150 and 164 the radio has only arcade, fast shoegaze and quick waltzes |
| 4 | traditional jazz, if the blues test is not lost | largest gain for the music, largest risk |
| 5 | studio pop, when singers are on, or if the sorting test finds a pile | everything exists except the reason to choose it over its neighbours |

Not worth it: jazz without solos, a saxophone only for these genres, studio pop as "anime with other settings", and `burst` as the only alternative rock.

## What I could not find out

- How alternative rock is mixed, or measured differences between its verses and choruses. The number "changes" is a whole-song average.
- Anything solid on city pop's tempo, bass or arrangement. [11] is unsigned; two sources disagree about the tempo of its best known song.
- How the studio of around 2000 made its sounds.
- The lengths of all parts in hardstyle. Eight songs by two artists are too few for a tempo.
- Whether any of our sounds is convincing here. I measured three and heard none.

## Sources

[1] acousticbrainz.org, with song lists from musicbrainz.org; 472 songs, live takes and remixes left out by title. Two other artists with the same names were found and left out. [2*] essentia.upf.edu, DynamicComplexity. [3] en.wikipedia.org, Alternative rock (it quotes the New York Times, 1989). [4] en.wikipedia.org, Smells Like Teen Spirit.
[5] de Clercq and Temperley 2011, A corpus analysis of rock harmony, tables 2 and 8, rockcorpus.midside.com. [6] en.wikipedia.org, Pell Mell (band). [7*] allmusic.com, trouserpress.com. [8] en.wikipedia.org, Math rock. [9*] Välimäki, Parker, Abel 2010; Abel and others 2006.
[10] en.wikipedia.org, City pop. [10*] a search extract whose page I could not pin down. [11] melodigging.com, City pop (unsigned). [12] hooktheory.com, Plastic Love. [13] en.wikipedia.org, T-Square. [14] en.wikipedia.org, Casiopea. [15*] Rank and Kubin 1997, a waveguide model for slap bass; Issanchou and others 2017.
[16] en.wikipedia.org, Hardstyle. [17] edmprod.com. [18] native-instruments.com, Hardstyle music. [18*] musicproductionwiki.com. [19] melodigging.com, Euphoric hardstyle (unsigned). [20] en.wikipedia.org, Hardcore (electronic dance music genre). [21*] masterclass.com and others. [22] lucidsamples.com. [23] emastered.com.
[24*] Wikipedia and textbooks on the 32-bar form. [25] Weimar Jazz Database, jazzomat.hfm-weimar.de, pages of single solos. [26] Friberg and Sundström 1999, acoustics.org. [27] speech.kth.se, Ensemble swing. [28*] Nelias and others 2022, Communications Physics 5, 237; the ratio of 7.5 also at ds.mpg.de/swing.
[29] nps.gov, A New Orleans Jazz History. [30*] Keller and Morrison 2007; Gillick and others 2010. [31] ja.wikipedia.org, I've. [32] en.wikipedia.org, Surf music.
