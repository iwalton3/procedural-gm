# A voice that moves as one body

2026-12-28, branch `work-movement`. The suggestion is in `reviews/fable-voice.md` ("One movement of a body is five separate tracks here"); Izzie: "Agree, this is a high priority and will likely require a lot of research, a good idea to get a head start on this", and about the beta of the day "modulation still stands to improve from the combined mouth movements I think, there is some strain at times". **Heard the same evening ("Voice clinic 3"):** a bright woman with `tied: 1`: "Wow B is so much more natural"; a man with `{ loud: 1 }` lost: "a bit strange, like there's too much manipulation of vowels", then "a path we still need to go down because B did sound a little more robotic, it's more that the transitions were strange and need to be tuned". What came of that: part 7. [M] measured here, [R] read, [A] only an abstract or a summary, [G] a guess.

## In short
1. **One relation carries most of it:** a pulse of the folds that gets weaker gets rounder. For every dB of loudness lost the first partial gains about half a dB on all the others, and what lies high goes a little faster still. A model of the folds with one parameter says so [R], and women who sing do it (.4 to .8 dB, `hearing-voices.md`, part 6). Ours did .15.
2. `tied: 1` for `as` (`src/pulse-voice.js`, `BODY`): that relation, driven by three slow things: how hard the lungs push, how far the folds are apart, how far the mouth is shut. Loudness, colour, breath, the first resonance, unsteady cycles and a little of the pitch follow. **Off; without it every voice is bit for bit what it was.**
3. It stands in for `push`, `where` and the two quick walks of `life`. `letgo` and `sink` stay, but only say *when* she lets go; what that sounds like follows. It is applied after `glare`, so that limit cannot take it back, but `glare` 0 is what won.
4. Of twelve numbers of an ear (`tools/typical/ear.py`) ours are 1.17 spreads outside of what women do instead of 1.46. **What it did not mend:** held notes still move half as far as people's, and the first partial still lies too late in the cycle.
5. **Words:** a recognizer hears 44% on our 16 songs (43 and 45 with slightly different numbers), without it 45% twice. So hardly a price, and no gain.
6. **Second round, the same afternoon (part 6), three more numbers inside `tied`, off:** `lungs`, `ease`, `phase`. Together with half of the random drift and a mouth that takes less: `{ lungs: 1, ease: 1, phase: 1, slow: .5, tight: 4 }`. The twelve numbers of an ear go from 1.37 (without) over 1.10 (`tied: 1`) to .70 spreads, held notes move as far as people's.
7. **A likely cause of "some strain at times":** in EE, EY, EH, AE and IH of the bright women the region from 2.5 to 5 kHz holds nearly as much as all the rest, more so on high and loud notes. The free treble that won as "Room 214" made those vowels 6 to 7 dB brighter still, while AH, OH and OO got darker.
8. **Third round (part 7), off:** a version for men, whose vowels each had a voice of their own because his effort lies between the words and not inside them (`words`, `most`), and `mouth`, a tongue and a jaw that keep moving through a vowel. `ease` is not needed beside `glare: -8`.
9. **A vowel and the R after it (part 8), off:** ours goes about as early and as long as people's, but two to three times too far, and gets softer on the way. `rhyme` makes both one movement of any depth.

## 1. What moves together, and how sure that is
| When | what changes together | how much | sure? |
|---|---|---|---|
| **softer, at any moment** | the pulse gets rounder: first over second partial up, corner of the treble down | 10 dB weaker pulse: shape parameter Rd x 1.6 (4.2 dB). First over second = -7.6 + 11.1 Rd dB, so **.6 dB for each dB** for a man with Rd 1, .7 for a woman with Rd 1.8 | the curve: [R] 1, mostly one man reading, many sounds on one line. The formula: recomputed from his equations (`experiments/singing/pulse-shape.py`), right within .5 dB up to Rd 1.8, above it 1 to 3 dB too much [M] |
| the same, women who sing | first over second partial, for 10 dB louder | -5.5 / -7.9 / -4.1 dB (three groups) | pooled from 67 singers, `hearing-voices.md` [M]. Two ways to the same number, which is why it was chosen |
| the same, everybody reading aloud | what 1 dB of loudness does to a region | .5 dB low down, 1.5 at 1.5 to 3 kHz | 15 men, 16 women [A] 6; women who sing pop have .8 at 2.5 to 5 kHz (`looking-at-voices.md`) |
| **more push alone** | loudness | 8 to 9 dB for twice the pressure over the threshold | men who sing [A] 7 |
| | first over second partial | hardly any: 2 dB for 1 kPa; the *thickness* of the folds does it, 4.3 dB for 1 mm | calculated folds [R] 3. So in people the relation above is push and folds together, a habit and not a law of physics |
| **folds part**, before S T K and at the end | weaker, rounder, treble gone first | the return phase of the pulse 3 times as long; over **20 to 50 ms** inside a sentence | 3 speakers and a child, every sentence [R] 2 |
| | the same at the end of a sentence | longer: often from the middle of the last vowel of 200 to 300 ms | [R] 2 |
| | the same before voiceless sounds in five languages | begins early in the vowel, differs by language | [A] 5 |
| | noise | more towards the end of an utterance and in weak syllables, though the pulse may even get *tighter* there | 16 speakers [R] 4. So not everybody ends breathy |
| **folds meet** after S T K | the same, shorter and less, not in everybody | | [R] 2 |
| **folds apart** | first resonance wider and higher | higher by 13% at most, tubes and folds of rubber [A] 9; at the ends of vowels its peak "essentially disappeared", width had to be raised "substantially" [R] 4 | the direction is sure, the Hz are a guess |
| **mouth narrow** (L, V, M, the hum in B D G) | weaker and rounder on the same curve | from [a] to the hum in [g]: 18 dB weaker, 8 dB rounder; L 2.5, V 6 dB rounder than the vowel beside them | [R] 1, 5 speakers |
| | "ee" and "oo" against "ah" | open .7 of the cycle against .55; corner of the treble 375 against 990 Hz | one woman, long tense vowels [R] 1 |
| stress | stronger pulses; the shape hardly changes | 3 to 7 dB | 3 men [R] 2 |
| style | at equal pressure pop and theatre have a stronger pulse and a weaker first partial than opera | | 5 and 5 singers [A] 8 |
| ends of vowels in women who sing | 1 to 2 kHz go before the low sound | 23 / 12 / 11 ms | `hearing-voices.md` [M] |

**A find on the way:** the folds that Izzie picked as "much better, more feminine and natural, smoother", `[12, 15.5, 19, 23.5]`, are nearly what this model gives for *one* value, Rd 1.8: 12, 17, 21.5 (then 33.5; ours is brighter at the top) [M]. Women lie at 1 to 2, men at .5 to 1.5 [R] 1. So her folds are a point on the curve, and moving along it is moving a real pair of folds.

## 2. The design
Three things that nobody hears by themselves, each with a slow life; everything else follows.

| hidden | where its course comes from | what follows |
|---|---|---|
| **lungs**, dB against her usual effort | `gain` (beginnings, ends, `sink`), `eased` (the effort that `steady` hides in the loudness), a slow walk (.7 s) | loudness as before; roundness by the law; .1 semitone of pitch for a dB |
| **folds apart**, 0 to 1, new track `parted` of `plan()` | voiceless sounds and breaths = 1, the course of `letgo`, the last .2 s of a phrase; and a slow walk (.4 s) of their own without a change of loudness | up to 8 dB rounder at the edges; breath through the gap (36 dB under the vowel, so not "more breath"); first resonance up to 220 Hz wider and 6% higher; cycles less equal |
| **mouth shut**, 0 to 1 (`SHUT` in `src/plan.js`) | the consonants, moving at the speed of `travel` | up to 7 dB less from the folds, on the way there and back, and so rounder |

The law itself is one line, `rounder()`: dB by which the first partial gains, applied to the second and all above it, a tenth more with each octave. The noise of the breath is *not* made rounder, so a voice that fades leaves its breath behind without any new noise.

- `reach` 1.6: the colour moves as if the loudness moved 1.6 times as far, within 6 dB. A studio (and `steady`, `evens`) has taken the loudness away, the colour stays on the record. `loud` .5: half of the law on the loud side. All of it is what people have; "when more exerted it is androgynous", "strained" are the reasons for half [G].
- **What the old settings are now:** `push`, `where`, quick walks of `life`: replaced. `letgo`, `sink`: the time, no longer the sound. `airy`, `over`, `tail` (`taught.js`): untouched, still noise of their own; the next to go. `thin` (another register): untouched. `evens`, `steady`: the studio, untouched. `jaw`: untouched. `body`, `glare`: they shape the voice at rest and no longer hold down what moves.
- **What has won stays:** the lowest tone (in the middle of a vowel she has the folds she had), ends that let go, the slow mouth, joined words, even words (loudness of the vowels as before).

## 3. Before and after [M]
16 bright women of the radio, dry, `glare` 0 and `body` 2 and 4 dB in both (what won as "Room 214").

| `experiments/singing/together.mjs`, 6 of them | without | tied | women |
|---|---|---|---|
| 10 dB more effort: first over 2nd to 4th partial | -1.5 dB | -6.5 | -4 to -8 (over the 2nd) |
| where a vowel ends before T K P S F: 1st partial / 2nd to 4th / 2.5-5 kHz, dB | -3.5 / -8 / -11 | -1.5 / -13 / -12 | |
| 20 ms before the end of a phrase, the same | -11 / -9 / -14 | -8 / -16 / -16 | |
| warm women and men, 10 dB more effort | -1.1, -1.2 | -7.1, -6.0 | |

| `tell.sh`, `ear.py`, 16 | without | tied | people |
|---|---|---|---|
| 1 dB louder: 2.5-5 kHz / 5-8 kHz gain | 1.17 / 1.18 | 1.00 / .84 | .82 / .73 |
| lost at the end of a phrase, dB | 4.7 | 5.3 | 5.5 / 8.3 |
| pitch stands still, share of the time | .48 | .44 | .28 / .37 |
| neighbours in the treble in step | .43 | .32 | .19 / .29 |
| treble trembles as one, dB | 1.21 | 1.06 | .88 / .76 |
| 2-4 kHz flicker within 50 ms, dB | 2.1 | 1.7 | 1.4 / 1.2 / 1.5 |
| 1-2 kHz go before the low sound, ms | 13 | 17 | 23 / 12 / 11 |
| 1st over 3rd partial, lowest notes / E4-G4 | 7.5 / 13.6 | 10.2 / 10.9 | 10 / 11 |
| **not better:** a held vowel from end to end, dB | 1.1 | 1.1 | 2.1 / 2.2 / 1.9 |
| **not better:** place of the 1st partial, turns | -.47 | -.46 | -.23 / -.13 / -.20 |
| **not better:** colour, start against end of a note, dB | 3.0 | 3.1 | 5.0 / 4.0 |
| words a recognizer hears | 45% | 44% | 80% (`settings-of-people.md`) |

- The trembling of the treble gets a little calmer. When `nerves` made it much calmer that was suspected of having lost a pair ("Whale at the cloakroom"); `loose` or `quick` bring it back.
- Computing: a fifth to a third more for a voice (31 s of it in 1.6 s).
- `push` still has a use in `plan()`, where it says how far a single word may stick out, so it should stay in the settings.

## 4. Tried and changed
- **As loud as before at every moment, only rounder:** on open vowels the first partial then *rose* while she faded. Now a softer voice loses a little more than the tracks say, as in the model.
- **The law alone, with the old quick walks:** 1.30 spreads outside of people. With slow walks: 1.12 to 1.17. Twice as slow and wide: more like people in nearly every number, but loud and soft words differ by 4.4 dB instead of 2.9, and even words have won by ear.
- **The same reach at the ends of phrases:** 100 ms before the end hardly anything but the first partial was left, a flute. Now the reach ends at 6 dB, and the first partial never stands more than 22 dB over the second, where the model ends too.
- **`reach` 2.2** changes the numbers little against 1.6.
- **Later that day, with the consonants of the afternoon, the price in words was 5 points, see part 6.**
- **Without `tight`** (the mouth that takes from the folds) or without what `parted` does to the sound a recognizer hears 42 and 44%: neither is what costs a word.
- A steady rounder "ee" and "oo" (last line of the mouth in section 1) is left out: `closing`, which did a part of it, was not liked.

## 5. What comes next
1. **Hear it.** `tied: 1` first, then part 6. If it wins, everybody gets their own `reach`, `loose`, `round` and `lungs` by dice, and a man `{ loud: 1 }`: a pressed voice makes a woman androgynous, not him [G].
2. **Colour inside a note** is still 3.0 dB from start to end against 5.0 / 4.0, and nothing here changed it. That number adds up all partials under 5 kHz, and what moves them one by one is the **mouth**: in people the first resonance goes 7 to 9% and the second 6 to 11% from one end of a held vowel to the other, in ours 5 and 4 (`hearing-voices.md`, part 2). So the next step is not the folds but a jaw and a tongue that keep going, tied to the same push (the jaw opens by 2 to 6% for 10 dB).
3. **Height and register.** `thin` and the fifth number of `folds` are the *tension* of the folds: the same law, driven by pitch. Then a flip is a jump on one curve instead of a filter.
4. **Consonants on the same breath:** hisses and bursts that grow with the push, `airy`, `over` and `tail` as folds that part early or late.
5. **Two kinds of ending.** Some people close the folds at the end instead of opening them (4): by dice, for one phrase in some.

## 6. The second round: lungs, ease, phase
All [M] on the merged voices of the afternoon (`FREE` treble), 16 bright women unless it says otherwise. Nobody has heard any of it.

### lungs: the push inside notes and lines
- **Why held notes stood still:** the notes did swell and fade (`arc`, `fade`), but `steady` took 60% of that away and `evens` half of the rest. Both were chosen by ear for *words* that jump out. So the push inside a note now goes past both of them, and the level from word to word stays with them.
- **What else is in it** (`breathing()` in `src/plan.js`): the push of one syllable is already on its way to that of the next; a long note rises or falls a little by dice; the last third of a line sinks by about 3 dB, its beginning stands out by less than one.
- **In people as many notes grow as fade.** Four out of five of ours faded, because `fade` does the same to every note. Now three in five.
| | without | tied: 1 | with lungs | women |
|---|---|---|---|---|
| held vowel, end to end, dB | 1.2 | 1.1 | 1.8 | 2.1 / 2.2 / 1.9 |
| the same, warm women | .6 | - | 1.7 | |
| last tenth of a line, dB | -1.1 | -1.2 | -2.8 | -2.8 / -3.4 / -2.9 |
| share of a line within 3 dB of its loudest | .66 | .65 | .52 | .34 / .23 |
| **words against each other:** loud third over soft third, dB | 2.5 | 2.7 | 2.9 | 5.7 / 5.9 |
- **Men need less of it:** they have no `evens`, and moved enough before (2.2 dB, now 3.4; men who sing 1.8 and 2.2). `tied: 1` makes the words of men more uneven, 5.6 instead of 3.8 dB between the 15th and the 85th of 100, because a softer voice loses more than the tracks say and their loudness lies in the partials that go. With `lungs` that is 4.3.

### ease: where the strain may come from
**What was looked for:** clips that were called strained beside ones that were not, made again as near as today's engine can.
| | high third of the notes: 2.5-5 kHz of all, dB | 1st over 2nd to 4th partial, dB | |
|---|---|---|---|
| "Light and heavy" A "sounds strained" | -14.2 | -11.3 | |
| C "strained but less than A" | -15.5 | -8.5 | |
| D "similar" to B | -16.0 | -7.0 | |
| B "better and sounds lighter", picked | -16.9 | -4.8 | |
- Both columns put the four in the order in which they were heard. Four clips of one song, so a lead and no proof. "Room 214" does not fit the first column (-12.7 strained, -12.8 natural); there the difference is that the treble no longer stays when she sings low (-12.9 against -15.5).
- **What stands out in the voice of the beta** is not a note but a kind of vowel. Share at 2.5 to 5 kHz, dB, eight songs with English words:

| | ee | ey | eh | ae | ih | ay | aa | ah | oh | oo |
|---|---|---|---|---|---|---|---|---|---|---|
| until this noon (`body` 10 and 11, `glare` -10) | -12 | -13 | -12 | -13 | -11 | -11 | -11 | -12 | -14 | -20 |
| free (`body` 2 and 4) | **-6** | **-5** | **-7** | **-7** | **-5** | -14 | -15 | -16 | -21 | -22 |
| free with `glare: -8` | -10 | -11 | -11 | -12 | -9 | -14 | -15 | -16 | -21 | -22 |
| with `ease` | -10 | -11 | -11 | -11 | -10 | -14 | -14 | -14 | -20 | -20 |

- Women who sing pop, worked out from the settings fitted to them and what those miss (`settings-of-people.json`): at 3 to 4.5 kHz about -31 to -39 dB in "ee", -32 to -38 in "eh"; trained women -25 to -31. A studio adds some of that back, but not 20 dB. In one chorus "relief", "afraid" and "shade" are at -1 to -2 dB: hardly anything of the voice is left below.
- "The resonance is a bit loud" ("Six women", the voice of the beta before) may be the same thing [G].
- **Not the widths of the resonances:** wider ones at high frequencies, as in people, change it by 1 dB.
- **What `ease` does:** the treble no longer grows with height (3.5 dB an octave less) nor much with push, everything else gets that much back, and of what a vowel has over -14 dB between 2 and 6.5 kHz only half is left. Unlike `glare` it does not nail it to one value. The brightness of a whole song stays within half a dB, 1 dB louder gives .81 dB at 2.5 to 5 kHz (without 1.11, women .82).
- **Risk:** folds that thin out on high notes won three times and were then "a little muffled". If `ease` is dull, `give` (4.5 dB) is the number.

### phase: a round pulse is open for longer
- The model ties the shape of the wave to the balance of its partials. Where the first partial lies in the cycle, in turns, against the first over the second partial: 0 dB -.45, 4 dB -.39, 7 dB -.32, 12 dB **-.26**, 19 dB -.20.
- **People lie on that curve:** trained men, with little first partial, at -.38; women at -.23 / -.13 / -.20. Our bright women had the balance of a woman (12 dB) and the wave of a man who presses (-.47). With `phase` -.29.
- *Within* a voice it hardly moves (.05 turns for all she does), so this is less a movement than a contradiction taken out.
- Peaks on low notes, the reason for `swing`, do not get higher (crest within 1 dB from G3 up, for a man lower). An ear hardly hears phases of the lowest partials, so by itself it is no question for a pair.

### All of it
| | without | tied: 1 | next |
|---|---|---|---|
| `ear.py`, bright / warm, spreads outside of women | 1.37 / 1.36 | 1.10 / - | **.70 / .75** |
| words a recognizer hears (one run of 16 songs moves by 2) | 67% | 62% | 65% |
- **`tied: 1` does cost words** on the voices as they are now, 5 of 100. Half of the random drift (`slow` .5) and a mouth that takes less from the folds (`tight` 4) bring most of them back; the drift is no longer needed for held notes that move.
- Part of what is left of the price is `ease`: free treble with `glare: -8`, which does the same to the front vowels, comes to 64%. A recognizer likes them bright.
- **Not better:** the first partial gains 2.8 dB from low notes to high ones (women -.2 to 1.0; 1.2 before), colour inside a note, treble that flickers within 50 ms at 4 to 7 kHz (2.3 dB, women 1.4 to 1.8).

### The pair to ask
`relief`: `_quiet 384/1/1`, chorus, voice alone, 18 s, "the relief map, and I like it, and I'm afraid, nobody here needs the relief map, and they charge you for the shade". A `tied: 1`, B `tied: { lungs: 1, ease: 1, phase: 1, slow: .5, tight: 4 }`. Regions of the sound differ by 2.7 to 4.7 dB from moment to moment, and the two front vowels in "relief" and "shade" by 6 to 7.

## 7. The third round: a man, a mouth that keeps moving, and what is left of `ease`
On the beta after "Voice clinic 3": `tied: 1`, `glare: -8` and hardly any levelling for bright women, a longer throat for men. Nobody has heard any of it.

### What was strange in the man [M]
Three men, 45 s each; the woman of the pair for comparison (without / with `tied`).
| dB | man without | man with `{ loud: 1 }` | man new | the woman that won |
|---|---|---|---|---|
| **first partial of one vowel against the next**, 15 to 85 of 100 | 5.3 | **8.4** | 6.1 | 6.0 / 6.0 |
| level of one vowel against the next | 3.0 | 3.9 | 3.4 | 3.1 / 3.1 |
| level at the border to L, M, V, D.. | -2.6 | -4.7 | -3.9 | -1.6 / -1.1 |
| around the first resonance, 10 ms into a vowel after such a sound | -1.2 | -3.8 | -3.7 | 1.5 / 0 |
| 20 ms before T K S | -1.9 | -3.1 | -2.0 | -1.0 / -2.3 |
| effort: from word to word, 10 to 90 of 100 / inside a vowel | 11 to 13 / **.3 to 2** | | | 11 / **3.4** |
- **Every vowel had a voice of its own.** In the woman most of the movement of effort lies *inside* her notes, so her colour glides. In the man nearly all of it lies *between* words, so the colour jumped at every syllable: "on a door I've" 4 to 7 dB softer and duller, "seen that name" not.
- **The same law does more to a man.** Her loudness is her first partial, and that one stays when the pulse gets round. His lies in the 3rd to 8th, and those go: he got softer where she only got rounder.
- **R and L:** the mouth that takes from the folds made a hole of 12 dB at 1 to 2.5 kHz between "door" and "I've", 100 ms to each side.
- **Not the endings:** how long and in which order the regions go before T K S was *nearer* to men who sing with `tied` than without (1 to 2 kHz go 15 ms before the low sound, before 12, pop men 18; from -18 to -4 dB in 41 ms, before 28, pop men 48).
- **And without `tied` his mouth stands still:** in a held vowel the first resonance goes 0.0% and the second 0.2% from end to end (women of the radio 1.4 and 1.1; men who sing about 4 to 5 and 5 to 12). That may be the "robotic" in B [G].

**The version for him:** `tied: { loud: .7, words: .3, reach: 1.2, tight: 2, most: 12, wide: 120, up: .03, lungs: .7, slow: .5, mouth: 1 }`. `words`: three tenths of what a whole word has more or less of effort goes into its colour; `lungs` puts the movement inside the notes; `mouth` as below. A recognizer hears 57% of 16 songs by men, without `tied` 59, with `{ loud: 1 }` 57.
- Tried and taken out: folds that take 50 ms to meet again after S T K. Regions then begin in an order more like people's, but it cost 2 points of words.

### mouth: tongue and jaw that keep going
- All through a vowel the mouth is still on its way from the last sound and already on the way to the next (more for the second resonance than for the first, none in very short vowels), and the jaw drops by .8% for a dB of push. What is added in one half is taken off in the other, so **the vowel itself stays**: open or shifted vowels have lost every time.
| | without | `mouth: 1` | `2.5` | people |
|---|---|---|---|---|
| bright women: 1st / 2nd resonance, end to end of a held vowel, % | 1.4 / 1.1 | 2.8 / 4.2 | 7.2 / 9.2 | 7 to 9 / 6 to 11 |
| **colour, start against end of a note**, dB | 3.0 | 3.6 | 4.4 | 5.0 / 4.0 |
| words a recognizer hears | 66% | 69% | 66% | |
- Ours are read from the settings, those of people from sound, with an error that makes them 1 or 2 points too large.
- The first thing that ever moved that colour. And the first that did not cost words.

### `ease` beside `glare: -8`
**Not needed any more.** The limit does the same to the front vowels (EE -11 dB with the limit, -11 with both; AE -12 and -13). What `ease` would still do is lift AH, OH and OO by 1 to 4 dB and let the treble grow less with effort. So the second round is now `{ lungs: 1, phase: 1, slow: .5, tight: 4 }`. The difference to `tied: 1` is still large, 2 to 4 dB from moment to moment, mostly in the low partials. Words 64 to 66% against 66.

### Pairs to ask
1. `velvet`, the man of "Velvet rope", same verse: the beta against the version for him.
2. `jaw`, chorus of `by-dh654-4-7`: the beta against `tied: { mouth: 2.5 }`.
3. `held`, `_quiet 384/1/1`: the beta against `tied: { lungs: 1, phase: 1, slow: .5, tight: 4 }`.
If 2 wins, a quarter to all of it by dice; if 2 and 3 win, both together have to be heard once.

## 8. How a vowel goes into the R after it ("stairs")
Izzie about "stairs", "chairs", "your", "harder" in two versions of the R: "Both still have the issue, I can best describe it as the tonality of the voice "bends oddly" in stairs. Is it pronouncing stairs like sta irs instead of stares?"

**Who measured:** the wall held. Somebody who builds nothing read the recordings (`tools/typical/into_r.py`) and handed over numbers pooled over at least five singers, `into-r.json`: 17 women and 13 men, students who sing English pop, 1565 tokens, mostly low notes. Whoever built this saw nothing else.

### What people do [M]
All tokens, 10 / 30 / 50 / 70 / 90% of vowel and R together, Hz:

| women | 1st | 2nd | 3rd |
|---|---|---|---|
| EH R (13 singers, 39 tokens) | 565 566 586 566 538 | 1913 2004 1873 1820 1780 | 3086 3085 3046 2990 3048 |
| **ours until now** (15 tokens) | 716 728 644 549 525 | 2180 2224 2007 1678 **1617** | 3129 3138 2599 2053 **2037** |
| IH R (12, 27) | 540 551 564 566 573 | 2301 2221 2083 1987 1850 | 3311 3229 3097 3055 3091 |
| **ours** (8) | 581 546 540 525 540 | 2524 2520 2166 1710 1641 | 3319 3375 2844 2117 2093 |
| AO R (15, 33) | 566 564 560 542 548 | 1228 1191 1176 1265 1409 | 3257 3265 3117 3176 3154 |
| **ours** (31) | 649 723 601 543 526 | 1405 1216 1447 1578 1609 | 3157 3146 2481 2008 2070 |
| AA R (17, 90) | 729 681 639 576 535 | 1457 1400 1400 1435 1553 | 3124 3128 3012 3026 3006 |
| **ours** (41) | 937 950 765 541 522 | 1414 1411 1492 1577 1581 | 3017 3026 2480 1971 1971 |

1. **Most of these singers have a weak R.** The third resonance falls by 15% or more in 29% [26, 40] of the women's tokens and 33% [25, 57] of the men's. Where it does fall (17 women, 69 tokens) it goes from 3106 to 2495 Hz, a fifth. Ours falls by more than a third, every time. The second resonance after EH falls by a tenth, ours by more than a quarter.
2. **The time was right.** In people the movement begins at a third of vowel plus R and takes another third (10 to 90% of the way), and ours does too. On long notes ours began too late (at 60%), people's still at a third: of every ms that a note is longer the vowel gets 60%, the movement 27, the R 16.
3. **The R does not colour the vowel from its beginning.** That was the first guess. The third resonance begins where that of a plain vowel does.
4. **The vowel before R is nearly the plain one.** Only EH is a little closer (1st resonance 50 to 80 Hz lower), men's AO as well.
5. **It hardly gets softer:** 2 to 4 dB until 90%, ours 5 to 8 (read from the sound; 3 to 6 at the five points).
- Published [A]: the vowel of "bear" and "hair" lies between those of "bed" and "bade", nearer to the latter, that of "beer" nearer to "bee" than to "bid" (Clark and Hillenbrand 2003, speech, 21 people); the R after a vowel is less deep than the one before it, and the third resonance of an R is 60 to 80% of that of vowels (several, told by others). Ours was at 61%.

### `rhyme`, in `says`, off
One smooth movement over vowel and R, also over several notes, instead of a vowel that stands, leans over (`foretell`) and then an R. `deep`: how far each resonance goes to that of the R; `take`: share of the whole; `rest`: seconds of pure R at the end; `tint`: how far it is on its way at the beginning; `vowels`: other rows before R; `shut`: how much the R takes from the voice.

| 90% of the way, women (`experiments/singing/into-r.mjs`) | 2nd, EH / IH / AO | 3rd, EH / IH / AO | words heard |
|---|---|---|---|
| until now | 1617 / 1641 / 1609 | 2037 / 2093 / 2070 | 61% |
| `people`: as deep as where the third resonance falls | 1881 / 1975 / 1481 | 2508 / 2626 / 2526 | 60% |
| `weak`: as most of them | 1937 / 2047 / 1449 | 3107 / 3273 / 3068 | 59% |
| `coloured`: half of the R from the beginning on, against the numbers | 1578 in "stairs" | 1898 in "stairs" | 60% |

- Clips: `stares` (warm: your, stairs, chairs 1.6 s, short, harder) and `hair` (bright: there's a chair, one long hair) in `listening/throats/make.mjs`.
- `coloured` is there because the ear and not the average decides, and because these singers may not sing the English that the listener knows.

### L does the same [M]
Not built. After front vowels the second resonance of women goes from 1860 to 1562 Hz (17 singers, 108 tokens), of men from 1675 to 1235 (13, 62). Ours, in "tell" and "till": 2400 to 1030 and 2217 to 927, after standing still for 150 to 380 ms. The way is two to three and a half times as long as that of people, as with R. N and M are left alone: they lean by a fifth to a quarter.

### Unsure
- **Whose English it is.** The recordings come without a word about where the singers grew up. An R that mostly does not show in the third resonance points to an accent with weak ones. For a listener who expects strong ones, `people` (built on the tokens that fall) is the safer reading, and even that may be shallow.
- Men's third resonance cannot be trusted in Hz (read 260 to 290 too high in ours), and single tokens cannot either; medians on ours are within 15 to 45 Hz for the first two and 100 for the third. The three versions use the same depths for men.
- Too thin: IH R in men (4 singers), long AO R, R before another vowel. "here" stands on 12 women and 27 tokens.
- ER ("heard", the end of "harder") is untouched and stays deeper than the new R.

## Commands
    node experiments/singing/into-r.mjs women now='{}' weak='{"says":{"rhyme":{"take":0.55,"rest":0.1,"deep":[0.7,0.5,0.12]}}}'     into the R, beside people
    python3 -I tools/typical/into_r.py ours <folder of ours-now.mjs>                        the same read from the sound
    node experiments/singing/together.mjs bright 6 now='{}' tied='{"glare":0,"tied":1}'     what the partials do at the edges of vowels, and with effort
    experiments/singing/tell.sh <folder> tied='{"as":{"glare":0,"tied":1}}'                 PROCS=4 for fewer processes
    python3 -I experiments/singing/pulse-shape.py                                           the model of the folds behind the law
    node --test test/tied.test.js

## Sources
1 [R] Fant 1995, the LF model revisited, https://www.speech.kth.se/qpsr/1995/1995_36_2-3_119-156.pdf (the parts on Rd and on source data). He says why this matters: "It is the combined gesture, rather than the source function alone, which has a communicative function."
2 [R] Gobl 1988, voice source dynamics in connected speech, https://www.speech.kth.se/qpsr/1988/1988_29_1_123-159.pdf (three men, one child).
3 [R] Zhang 2016, cause and effect between folds and voice, https://www.surgery.medsch.ucla.edu/spl/papers/2016JASA04.pdf (table II; R2 .44 for first over second partial).
4 [R] Klatt and Klatt 1990, voice quality variations among female and male talkers, https://www.fon.hum.uva.nl/david/ma_ssp/doc/Klatt-1990-JAS000820.pdf (parts).
5 [A] Ni Chasaide and Gobl 1993, contextual variation of the vowel voice source. 6 [A] Sundberg and Nordenberg 2006, https://www.ncbi.nlm.nih.gov/pubmed/16583909 and the study of 2004 before it. 7 [A] Titze and Sundberg 1992, Sundberg, Titze and Scherer 1993. 8 [A] Bjorkner 2008, musical theatre and opera at equal pressure. 9 [A] Barney, De Stefano and Henrich 2007, https://eprints.soton.ac.uk/50429.
No study was found that measures the pulse of women who sing pop at the beginnings and ends of words. Speech stands in for it.
