# What makes a voice sound faulty, and where it is in ours

Branch `voice-faults`, 2026-12-27. Text only: published papers and the pooled numbers of `typical-singing.md`; no recording was opened. Our own singers were measured with `experiments/singing/faults.mjs`: 28 songs of the radio, all 14 genres with both voices, alone and dry, 4,060 vowels. **Nobody has listened yet.**

## In short
1. **Clean by the numbers of a clinic:** jitter .2%, shimmer .16 dB, breath steady. What is wrong is slower: which notes glare, where the pitch is, how the mouth meets a high note.
2. **Worst: high and light singers (anime, breakcore) are a flute on one note and a shout on the next.** 21% of their time the note is nearly a pure tone (women singing pop: 7), and in the worst tenth of their vowels, mostly E and AE, 2 to 6.5 kHz lies only 6 dB under the whole. 14 was liked, 4.5 was "too loud Es".
3. **Then pitch.** Two singers of 28 miss a quarter of a tone on 24 and 28% of their notes, always from below, because three notes of four are scooped, and for longer than the note lasts. In one song a third of the vowels begin over a semitone off, which listeners called fry.
4. **Then fry on purpose.** Four of the six styles ask for it, at the start of 5 to 66% of phrases, by singer. It is the only strong roughness left.
5. **Then a slow vibrato:** a third of ours swings fewer than 5 times a second, which counts as "unacceptably slow".
6. `CLEAN` in `src/styles.js` has one setting against each, off by default. Flute 21 -> 2%, glare -5.7 -> -11.4 dB, quarter tones off 28 -> 7% in the worst song, late vowels 34 -> 0%, fry 2.6 -> .5%, slow vibrato 38 -> 0%. A recognizer understands 48 English songs as well as before.
7. **An old puzzle has an answer in print:** in 1990 wide resonances were heard as *nasal* in 80% of answers, and a fundamental 6 dB too strong in 56% [4]. Izzie heard "a coloration like the word in" when we did both.
8. Left alone, because ears voted against it before: too still, too clean, too little treble.

## 1. The faults
"Read" = our number for it. People's numbers are from `typical-singing.md` and `try-voice.md` unless a source is given. JND = the smallest difference that is heard.

| Fault | What causes it | On a spectrogram | People hear it from | Ours | Where in the code | What helps |
|---|---|---|---|---|---|---|
| **Fry, creak** | short thick folds, closed most of the time, few pulses; there are several kinds [5] | single upright stripes; between them the sound dies away | 70 pulses a second or fewer, each listener a limit between 40 and 80 [6]; a pulse must fall by 42 to 44 dB before the next [6] | .1 to 2.6% of the time | `creak` in belt, cool, croon, whisper: lets 1 of 3 to 6 pulses through | `creak: 0`; steps that are over when the vowel begins |
| **Pitch an octave down inside the note** | every second pulse weaker or late | extra lines halfway between the partials | 10 to 30% difference between neighbours [7], reads -26 to -15 dB | -32, worst song -23 | the same `creak` | the same |
| **Roughness** | pulses unlike each other; level swings 15 to 300 times a second | blurred partials, a grid | swings of 2 to 5% in tones [18]; jitter 2% [3][4], shimmer 1 to 1.4 dB [3][4]. Listeners agree about noise, but not about these two [3] | jitter .21%, shimmer .16 dB, swings .6 dB (6%) | `rough`, `stir`, edges of consonants | nothing needed; more was heard as fry |
| **Breath** | folds that do not close | treble turns to grey noise, partials end early | JND 3 to 14 dB, smallest in noisy and dull voices [2] | voice 13 dB over breath at 1.5 to 5 kHz (women 7, trained 16) | `husky`, `from` | nothing |
| **Wheeze** | breath through a narrow place | noise with a peak, longer than .1 s, usually over 400 Hz [19, excerpt] | no number | noise peaks 8 dB over its surroundings | `from`: earlier trouble came from breath down to 600 Hz | keep breath above 1.3 kHz |
| **Heavy or light folds** | thick folds close fast, thin ones softly | strong 2nd to 4th partial, or a strong 1st | 1st over 2nd partial: JND 6 to 7 dB, 2nd over 4th 5, 4th to 2 kHz 4 [1] | 6 dB with the mouth taken off, songs 2 to 9 | `light`, `less`, person `heavy` | right as it is |
| **Falsetto; a break in register** | only the edges of the folds swing | the partials above the 1st drop away at once, often with a jump in pitch | 1st over 2nd is 3 to 15 dB in chest, 11 to 34 in falsetto, 12 more on average (men) [10]. In larynges on a bench the jump was 26 to 254 Hz [11] | folds change by over 6 dB on 0 to 8% of small steps | nothing changes register, so none is broken | - |
| **Flute, church** | mouth resonance on the note itself | one thick line, nothing above it | pop 7% of the time, opera 17 | **high light way 21%, one ambient singer 39** | `jaw`: 1.03 without a style (`UNSTYLED`), 1.17 to 1.27 in `TYPICAL` | `jaw: 1.25` |
| **Pressed, shouting, glare** | folds pressed together; two resonances where ears hurt most | 2 to 6.5 kHz as dark as the bottom | against the whole: -14 dB liked, -4.5 "too loud Es" (our tests) | **-5.7 in the high way, -7.9 with a style alone, -12.3 typical** | `glare` exists only in `TYPICAL` | `glare: -13` for all |
| **Nose** | a side branch: extra resonance near 250 to 450 Hz and one near 950, 1st resonance weak and wide | low band stays, a gap above it | nasal vowels differ by 7 to 10 dB in the peaks [15]. Resonances wider: 80% of answers say nasal; fundamental 6 dB up: 56% [4] | 1st partial 3 dB *under* the line through its neighbours | `root`, `wide`, style and person both opening the mouth | keep both off, as now |
| **Throaty, stuck** | narrow pharynx [20, excerpt] | 1st resonance higher [20], no size found | - | not measured | - | - |
| **Helium** | short throat: all resonances up | upper bands too high for the pitch | JND of throat length 4 to 7% for syllables, 7 to 17 for vowels [12] | 1.11 to 1.31 (1.33 was fine, 1.40 helium) | `size`, `most` | the limits work |
| **Buzz** | treble that snaps together once a cycle, on a still pitch | upright stripes far up | no number. More sound above 5 kHz was the strongest cue, vibrato or flutter helped a little (25 listeners) [8] | pulse .48 of 1, without the body .7 to .8 | `chest`, `stir`, `crisp` | done in earlier rounds |
| **Metal, robot** | partials that keep step, a mouth that stands still, constant pitch | ruler lines | "constant pitch is mechanical" [4] | partials wander 2.0 dB (people 2.6), neighbours in step .54 (.16 to .27) | `stir`, `apart`, `roam` | **tried before, heard as metal and fry** |
| **Out of tune** | note missed or reached late | the lines bend into place | in known songs errors of 50 cents are missed more often than of 100 [22]; experts hear about 10 in a melody [22] | middle of notes 14 cents off (people 17 to 25), over 50 cents: 4%, **worst singer 28%** | `bend` lasts up to .1 s whatever the note; `stride` | `home`, `bends` |
| **Scoops, slides** | - | hooks at the start | 2 to 4 semitones off at the vowel was heard as fry; scoops make notes seem less in tune (`sung-line.md`, P8) | **5% of new vowels over a semitone off, worst song 34%** | slow styles: `w: 27` in `haze` and `croon` | `home` |
| **Wobble, bleat** | slow or nervous vibrato | wide slow waves, or tight ones | slower than 5 a second "unacceptably slow", faster than 8 "nervous" [16] | **35% of 116 long notes with vibrato under 5** | three dice add up: person `fast`, note `quick`, `drift` | `pace` |
| **Too straight** | - | ruler lines | people move 13 cents [10, 15] in a held vowel | 9 | `drift`, `flutter` | see robot |
| **S like SH, or like F; lisp** | the place of the tongue | S: dark from 5 kHz up. SH: from 2.5 | S when loudest from 4.5 to 6.5 kHz, SH under 3, F above 6.5 [9, telling of an older test]. In speech S 6.9 kHz, SH 3.7 [9] | S 6.8 to 8.5, SH 3.4 to 4.2 | `BANDS` in `hiss.js` | not needed, see part 3 |
| **Whistling S** | a narrow jet | one bright line in the noise | no number in dB | peak 1.2 dB: none | - | - |
| **Harsh S** | too loud, too long | - | trade advice only: the problem lies at 4 to 10 kHz | loudest tenth -8 dB against the vowel (singers -7), one house singer -3 | `hush`, `much` | not needed |
| **Jumps in the mouth** | joints between sounds | steps in the dark bands | 1st resonance 14 Hz, 2nd 1.5%, trained listeners, still vowels [13]. For joints no number, only that they are audible [21] | level rises 4 dB in 20 ms after M N L R W (people 3.5), high way 5.1, N alone 6.8 | `C.N`, `hum` | `near` tried: no gain |
| **Fade too early** | - | the end of a word thins out | people fall by 17 dB in 85 to 260 ms | 0% of open last syllables, worst song 3 | repaired in `build-taste` meanwhile | done |

**How speech research names faults.** Clinics rate grade, roughness, breathiness, weakness and strain (GRBAS), or severity, roughness, breathiness, strain, pitch and loudness (CAPE-V; both from memory). A single number, the peak of the cepstrum, separates healthy from ill voices at 14.5 dB on a vowel and 9.3 in speech, but only as one program computes it [14], so it is not in our tool. For computed voices listeners sort by three things: naturalness, disturbances, distortions in time; naturalness weighs most [17].

**Opinion, not measurement:** that ours sound "clear" because they are regular (my reading); all advice on de-essing; what the 12 dB between chest and falsetto mean for women, since the test was with men.

## 2. The detector
`node experiments/singing/faults.mjs` (about 25 s, 6 processes), `... song <code>` for every syllable of one song, `... '{"clean":true}'` for without and with. It knows the pitch, so it reads the wave at 256 points for each cycle of the folds. Then every partial has a place of its own, and what lies between is noise or fry, whatever the pitch does.

`... check` puts known faults in and prints what is read:
- **Exact:** weight of the folds (3 to 18 dB an octave, within .1), weaker second pulses (within 2 dB, and noise is not mistaken for them), cents off, vibrato, partials that wander alone or together, level swings.
- **Reads low:** jitter and shimmer (65 to 80% of the truth), because resonances ring from one cycle into the next.
- **Reacts when our own setting is overdone:** fry, breath, weight, flute, glare, drift, body, pitch, slides, both kinds of bad vibrato, hisses, long fades.
- **Weak:** the nose. Opening it in every vowel moves the *weight* by 9 to 16 dB and the nose number only in the high voice. On high notes a nose, light folds and a mouth on the note look alike. It cannot tell them apart, so its row says little. Buzz: reacts to the body of the voice, hardly to the order of the partials (.50 to .44). Whistling S: only when strong.
- **Left out:** throaty, pressed as such, lisp: no number that I trust. Throat size is read from the settings, not heard.

## 3. What is wrong today, worst first
`radio`: high light singers as the voice is (4 songs). `styled`: warm singers with a style alone (10). `typical`: the others (14). Middle song of each, worst song in brackets. The last column is all of `CLEAN` together; each alone does the same to its own row.

| | People | radio | styled | typical | with `CLEAN` |
|---|---|---|---|---|---|
| 1. Time as a flute, % | 7 | 21 | 0 | .3 (39) | 2 / 0 / 0 (18) |
| 2. Glare, worst tenth of vowels, dB | -14 liked | -5.7 (-4.3) | -7.9 | -12.3 | -11.4 / -12.4 / -12.3 (-9.7) |
| 3. Notes over 50 cents off, % | - | 3.6 | 1.3 | 5.0 (28) | .8 / .6 / 1.4 (7) |
| New vowels over a semitone off, % | - | 0 | 3.8 (34) | 7.3 | 0 / 0 / 0 (0) |
| 4. Fry, % of the time | 0 | .3 | .4 | .55 (2.6) | .3 / .1 / .1 (.5) |
| A pitch an octave down, dB | under -26 | -29 | -32 | -33 (-23) | -29 / -33 / -34 (-29) |
| 5. Vibrato slower than 5 a second, % | 0 | too few | 0 | 41 (100) | - / 0 / 0 (14) |
| 6. Rise in 20 ms after M N L R W, dB | 3.5 [2.6, 4.5] | 5.1 (7.2) | 4.1 | 3.6 | no change |
| 7. Neighbouring partials in step | .16 to .27 | .4 | .6 | .5 | no change |
| 8. 4.5 to 7 kHz, dB against the whole | -33 raw, -29 finished | -31 | -36 | -40 (-46) | no change |

Where it is worst:
- **Flute:** `voice153-1-1` 123.8 s "Twice", `voice250-1-1` 7.8 s "lee", `voice422-1-1` 8.4 s. **Glare:** `voice153-1-1` 143.3 s "Carriage", `voice290-1-1` 24.6 s "e", `voice38-1-1` 177.0 s "le" (also 10 dB louder than the middle vowel).
- **Pitch:** `voice77-1-1` from 17.5 s, "Lift", "Late", "Rates" 50 to 110 cents flat; `voice352-1-1` 59.5 s "Gives". **Slides into vowels:** `voice395-1-3` 87.6 s.
- **Fry:** `voice48-1-2` 150.8 s "Pump", `voice52-1-1` 48.4 s "at", `voice38-1-1` 145.0 s "so". **Slow vibrato:** `voice3-1-1` 68.9 s, `voice190-1-1` 110.2 s "of".

**S and SH by singer.** S is loudest at 6,850 to 8,480 Hz, centre 8,340 to 9,000, spread 2,520 to 2,670. SH 3,450 to 4,220, centre 4,480 to 5,280, spread 1,860 to 2,080. They never come near each other, and both follow the size of the throat. S lies above the 6.5 kHz where an old test heard F, but that test used a single peak, and our recognizer hears S as S in 96 to 100% (`clear-speech.md`).

**The spread of the high way.** In 59% of its steps one note has the 1st partial 12 dB more dominant than its neighbour (styled 14, typical 25): I and U are flutes, A is belted. Some of that is physics, since I has its resonance near such notes in everybody. With `jaw: 1.25` it is still 53%, with 1.5 it falls further, but 1.5 was heard as shouty. How much people have I did not find.

## 4. The corrections
`CLEAN`, on with `singer: { clean: true }`, or `{ clean: { glare: -13 } }` for a single one. A stricter setting that a singer already has stays. Without it all voices are bit for bit what they were (`tools/same-voices.mjs`: 0 differ).

| Setting | Does | Alone | Risk |
|---|---|---|---|
| `jaw: 1.25` | the mouth stays a quarter above the note | flute 21 -> 2.4% (radio), 39 -> under 18 (all songs) | the high voice was picked three times *with* its flute, so ask |
| `glare: -13` | the limit that `TYPICAL` has, for every way | -5.7 -> -11.5, -7.9 -> -12.6 dB | a little duller: 2 dB at 4.5 to 7 kHz in the high way |
| `home: .35`, `bends: .3` | a step is over when the vowel begins and goes at most .8 semitones too far; a bend is over after 35% of the note, none on notes under .25 s, at most on 3 notes of 10 | 28 -> 7% off, 34 -> 0% late | fewer scoops: less lively |
| `creak: 0` | no fry on purpose | 2.6 -> .4% | some may like it |
| `pace: [5.2, 7]` | limits for the vibrato | 41 -> 0% | vibratos more alike |

- **Tried in vain:** `fair` (vowels equally loud to an ear) for all ways: 4.4 -> 4.3 dB, the limit on glare had done it already. `near` (mouth open in L R M N W) in the high way: the pops stayed at 5.1 to 5.5 dB.
- **Not touched, though outside of people's numbers:** partials in step, still vowels, the missing treble. All three were moved towards the averages in an earlier round, and listeners heard metal, fry and buzz.
- **Words:** 48 English songs, with a recognizer that does not know them: 45% of the words before and after, letters wrong 33% both.
- `home` works after `inflect.js` and overrides when its falls start, so with both on, falls are on time but no longer early.

## 5. What to listen for
Each setting is one pair of clips, best in the songs above. 1. "Is she a singer or a flute on the high *ee*?" 2. "Does an *e* hurt?" 3. "Is she in tune?" (`voice77-1-1`, the largest difference of all) 4. "Does the first word of a line crackle, and do you mind?" 5. "Is the vibrato lazy?"

## 6. Not found
- How loud, in numbers, a harsh S, a whistle in an S, or a joint between sounds has to be.
- Any test of glare, flute or fry in pop singing. The limits used here for glare are Izzie's answers.
- Spectrogram guides by singing teachers with numbers: only descriptions of how to work the program. What the fourth column says is phonetics.

## Sources
Read as text, or tables read by a tool, unless noted. [1] Garellek 2016, https://pmc.ncbi.nlm.nih.gov/articles/PMC4818273 (15 listeners a block). [2] Kreiman and Gerratt 2012, https://pmc.ncbi.nlm.nih.gov/articles/PMC3283904. [3] Kreiman and Gerratt 2005, https://escholarship.org/uc/item/8dr06327. [4] Klatt and Klatt 1990, https://www.fon.hum.uva.nl/david/ma_ssp/doc/Klatt-1990-JAS000820.pdf (scan; table XV, 5 listeners; jitter and shimmer there from Pollack 1971).
[5] Keating, Garellek, Kreiman 2015, kinds of creak, https://pages.ucsd.edu/~mgarellek/files/Keating_etal_2015_ICPhS.pdf. [6] Fry in synthetic vowels, 2023, https://www.mdpi.com/2076-3417/13/7/4186 (12 and 8 listeners; the 42 dB are Coleman 1963, cited there). [7] Bergan and Titze 2001, abstract, https://doi.org/10.1016/S0892-1997(01)00018-2.
[8] Howard and Ternström 2007, https://www.pevoc.org/pevoc07/Howard2-FP.htm. [9] Jongman, Wayland, Wong 1998, https://zenodo.org/records/3733338, also for Heinz and Stevens 1961. [10] Salomão 2008, https://www5.pucsp.br/liaac/download/g.l.salomao.sp2008_revised_version.pdf. [11] Excised larynges of dogs, https://pmc.ncbi.nlm.nih.gov/articles/PMC2665729.
[12] Ives 2005, https://pmc.ncbi.nlm.nih.gov/articles/PMC2346775. [13] Kewley-Port and Watson 1994, abstract. [14] Murton 2020, https://pmc.ncbi.nlm.nih.gov/articles/PMC7893528. [15] Chen 1994, abstract, https://auditory.org/asamtgs/asa94aus/3aSP/3aSP6.html. [16] Lester-Smith 2022, https://doi.org/10.1016/j.jvoice.2022.01.029, citing others. [17] Hinterleitner 2011, abstract, https://www.isca-archive.org/interspeech_2011/hinterleitner11_interspeech.html.
[18] McBride 2025, a review, https://arxiv.org/abs/2510.14159. [19] Medical handbook, https://www.ncbi.nlm.nih.gov/books/NBK482454/. [20] Laukkanen, Björkner, Sundberg 2005, abstract. [21] Klabbers and Veldhuis 2001, told by others. [22] Known songs with errors of 50 and 100 cents, 114 listeners in four tests, https://pmc.ncbi.nlm.nih.gov/articles/PMC9751439; experts: Larrouy-Maestri, abstract, https://orbi.uliege.be/handle/2268/186233.
