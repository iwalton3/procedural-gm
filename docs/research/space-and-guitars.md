# Space and guitars: phonk, breakcore, post rock, shoegaze, witch house

2026-12-25. Measurements are of the working tree just after commit c3447ad (the instrument casting is still moving, so percentages of instruments may shift).

**Where a claim comes from**
- `[S1]` source that I opened and read, list at the end. `[S1*]` only seen as a search extract or abstract, the page itself was closed to me.
- `[M]` measured here on this engine, with scripts in `experiments/space/`.
- `[K]` my own knowledge or estimate. **Every target value that has no source is [K]: a starting point for ears, not a fact.**

---

## 0. What the measurements say about the five complaints

"Wet" = energy of all rooms and echoes against the dry part, last chorus, 3 seeds [M].

| Part | Wet now | Why it matters |
|---|---|---|
| post rock `crunch` (the wall) | **-14 to -11 dB** | nearly dry. "Reverb intense" is missing exactly there |
| post rock `acoustic` | -19 dB | dry cymbals, no wash |
| post rock `clean` | -9 to -7 dB | ok |
| witch house `supersaw` (chopped pads) | **-16 dB** | it is **missing from `space.send`**, and it carries the genre |
| witch house `organ`, `choir` / `shade` | -5 / +1 dB | ok |
| shoegaze `crunch` | -3 dB | plenty, but all of it is the 0.85 s backwards room, which stops dead |
| breakcore `chops` | -18 dB | **the sends are not the problem**, see section 5 |
| phonk `sub808` | -47 dB, L/R correlation **1.00 in every band** | exactly mono up to 16 kHz |

- **The two loud guitars of post rock are one guitar with a delay.** L and R correlate 0.85-0.93 at a lag of 17.7-20.0 ms, which is exactly `w * .025` beats in `strum()` [M]. Two takes of `crunch` correlate 0.94-0.99, because all takes have the same pitch and the same phases [M]. So the ear hears the earlier side (precedence), and a mono speaker hears a comb: with 20 ms, 25, 75 and 125 Hz cancel (one chord alone: L/R correlation -0.73 at 60-120 Hz).
- **Some width is already past the healthy point.** Witch pads -0.30, shoegaze guitars -0.13 to -0.35 correlation in nearly all bands [M]. Negative means partly out of phase: hollow, weaker in mono, not more enveloping. It comes from `wide`. At `wide: 1` both are 0.00, which is what a real diffuse field has [M/K].
- **Above 2 kHz, phonk and witch house as a whole are almost mono:** correlation .93-.98 and .78-.98 (all parts, last chorus), because hats and claps sit in the middle and are loudest there [M]. Bass width alone will not open the top: pan hat rolls (+-.4, alternating), send claps to a stereo plate, or lay a quiet two-sided noise (`gust`) behind.
- `Space` itself is good: correlation near 0 above 250 Hz (0.3 at 60-120), nothing before 41 ms, noise-like after 0.1 s [M]. `Swell` is 56 single clicks (kurtosis 33-55 where noise has 3) [M].

---

## 1. Shoegaze guitars

**How they are made**
- Glide: the arm is held while strumming and only pushed **down** ("it's only my downwards pushing that would make it work") [S1]. It is "not only pitch bending, it's also tone bending ... Each string has a different tension so you're not getting uniform" change [S1].
- **Measured: the same arm movement moves each string by a different amount** [S2, table 2, Stratocaster, full pull-up, cents]:

| String | E4 | B3 | G3 | D3 | A2 | E2 |
|---|---|---|---|---|---|---|
| cents | 105 | 185 | 300 | 222 | 285 | 356 |
| factor, G = 1 | **.35** | **.62** | **1** | **.74** | **.95** | **1.19** |

  Our `waver` moves all strings alike. That is a chorus or a tape, not an arm. With the factors the chord loosens on the way down and locks on the way back.
- Depth in cents and rate: **no source gives numbers.** [K]: 30-60 cents on G for shimmer, 80-120 for the famous dive, once per stroke or once per bar; pitch is home at least half of the time.
- Reverse reverb: clean amp -> SPX90 reverse program, 100% wet -> into a second, distorting amp [S1]. The effect "is essentially made up of lots of little delays that just get louder"; played softly it is very quiet, played hard very loud [S1]. The SPX90 manual: REVERSE = reflections that increase in level; initial delay 0.1-400 ms, low-pass 1-11 kHz [S3]. Midiverb II reverse programs: **150, 200, 250, 400, 450, 500 ms** [S4*]. So the real thing is a swell *inside* a stroke; ours is 850 ms. Gated: 100-300 ms plateau, then shut [K].
- "Bloom" (Midiverb II 45 and 49): rises, then dies away slowly "for a full 7 or 8 seconds" [S4]. As an algorithm: cascaded allpasses with coefficient 0.5-0.618 give a bell-shaped envelope, equal rise and fall at 0.618 [S5]. As an impulse response: `(t/a)*exp(1-t/a)` then a normal decay.
- Shimmer: +12 semitones inside the reverb's feedback, feedback 0.5 or more [S5]; two voices "just above and below 1200c" [S6]; mix 50-70% shifted, 6 dB of compression before it, repeats darkened to about 1.2 kHz [S7].
- Cocteau Twins: "reverb" is mostly stacked delays: 200-300 ms with 2 repeats into a longer modulated double delay (quarter and dotted eighth), up to ten in cascade [S8].
- Layers: *Loveless* has few. "Only Shallow": two panned guitars, one guide guitar, four tracks for the riff with four different tremolo rates; amps recorded as dry as possible because the arm "adds a reverb in itself" [S1]. Slowdive and Cocteau Twins are the opposite: many layers, very wet [S8, K].
- Tunings: open and made up per song [S1]; two strings nearly in unison, bent together [S9*]. For us: a drone. Keep keynote and fifth ringing on the same two strings through all chords, skipped where `rub()` objects.
- Feedback notes were sampled and played as a keyboard, mixed with flute [S1]. So a flute-like, e-bow-like, feedback-like lead is authentic. `fantasy` (glass strike) was in **93%** of 40 songs [M]: probably the "marimba" they hear [K]. Use it in 15% or less, and `epiano`, `crystal` rarely.

**"Longer and more tuned": three explanations, each with one change to try alone**
1. **The notes do not live long enough to sing.** Strings die 3-4 times faster than real ones (section 7), and the backwards room stops dead after 0.85 s, so between strokes there is no pitch, only fuzz. *Change:* string T60 x3 for `crunch`; one e-bow line and a `cloud` pad on the chord notes that crosses the chord changes by 0.5-1 s; long room 3.8 -> 6.5 s.
2. **The tail is noise, not harmony.** The rooms are fed after the distortion, and `reverse` is distorted again (`by: 8`), so the tail carries everything between the harmonics. For an open maj7 through one amp that is only 10.6 dB below the harmonics; with low and high strings in separate amps 13.5 dB; with one amp per string 29 dB [M]. *Change:* feed the long room from the clean strings **before** `Drive`, plus octave and fifth voices sent only to the room (composed shimmer, below).
3. **The wobble sounds out of tune.** A symmetric sine of 24-44 cents that never rests, equal on all strings, right side a fifth of a turn later. *Change:* the arm below: down only, home between strokes, string factors, both sides nearly together (`apart` .02-.05).

I would build 2 and 1 first (they are "longer" and "tuned" literally), then 3. Better than choosing for them: render the same 16 bars three times, one change each, and let the listener pick.

**The arm without memory.** A delay that is a pure function of song time needs no run-up: apply it where a voice reads its sample (`Stream.block`, `p`), not in the desk.
```js
// u = (seconds since the stroke) / peak, peak = .12-.35 beats, depth = 35-60 cents on the G string (chorus 70)
bend(u) = -depth * u*exp(1-u)                                   // cents: down and back home, never above the note
lag(u)  = depth/1731 * peak * 2.718 * (1 - (1+u)*exp(-u))       // its integral, in seconds: starts at 0, ends at a constant 10-25 ms
read the voice at  p = t - e.at - k[string] * lag(u) * SR        // cubic interpolation, k from the table; needs `string` per note (section 7)
// a dive every 4th or 8th bar: bend = -100*sin^2(pi*x) over 2 beats, integrated the same way
```
Every voice starts its own lag at 0 with its stroke, so nothing drifts and nothing has to be remembered.

**Composed shimmer (no pitch shifter).** We know the notes, so play them: `cloud` on chord root+12, fifth+12, and +24 at -6 dB, swell `[-24, 0]` over 1-2 beats **ending on the next stroke**, sent only to the room (`dry: 0`). The same trick is a *true* backwards reverb, starting before the note, which no pedal can do.

**`cloud`: a guitar chord that never dies** (PADsynth, [S10]: every harmonic becomes a bell-shaped noise band of N cents, random phases, one inverse FFT, loops perfectly)
```js
bw = (2**(cents/1200)-1)*h*f0/2 + .7;  a = h**-.8/(1+(h*f0/1500)**2);  X[k] += a*exp(-((k*SR/N-h*f0)/bw)**2) * e^(i*random) / norm
// 65536 points: 8 ms per key for two independent ears, L/R correlation .7 at 60-120 Hz, 0.05 above 1 kHz [M]. cents 12 = e-bow, 25 = halo of guitars, 50 = fog
```
**Footgun:** `FFT` keeps its bit-reversal table in a `Uint16Array`, so sizes over 65536 are silently wrong [M]. For longer loops make it `Uint32Array` when n > 65536.

**Settings to try** [K]

| Layer | Pan | Pitch | Amp | Rooms |
|---|---|---|---|---|
| rhythm A, B: root, fifth, octave, drone | -.9 / +.9 | -5 / +5 cents | own amps, `by` 20 / 23 | reverse .30 s 100% wet at -4, hall 6.5 s at -9 |
| upper chord notes (3, 7, 9) A, B | -.6 / +.6 | +4 / -4 | third amp, `by` 14 | hall at -5 |
| wet-only layer | 0 | arm | reverse .45 s -> Drive 14 | nothing dry |
| e-bow or feedback line | +-.3 | arm x .35 | `by` 16 | hall at -3, echo dotted eighth |
| cloud, octave and fifth up | wide | 25 cents | none | room only |

`wide.crunch` -> 1 (real width replaces it). `reverse.secs` as a part of a beat (1/2 or 3/4 beat), so that swells peak on the grid.

---

## 2. Post rock

**From sources**
- Explosions in the Sky: three guitars, Fender Twin and Dual Showman (clean, loud), each with a Boss RV-3 (delay + reverb), Line 6 DL4 or Ibanez DE7 delays; distortion "just for big sounds", one through a bass cabinet that "thickens it up" [S11, S12]. "Earth Is Not a Cold Dead Place" opens with a single high A, 17th fret, with repeats, then heartbeat drum, tremolo picking, second and third guitar, military snare roll [S12].
- Working players, asked for the essentials: "You just need a good delay and good reverb", "any distortion", "mostly the tremolo picking" [S13].
- Mogwai: 12-13 pedals and two amps at once; Fab Tone, Rat, Big Muff; Marshall Super Bass for heavily distorted bass; drums from full miking to a single room microphone [S14]. They automate **resonators tuned to notes of the key** in and out of the mix [S15]: a sourced case of "tuned" space.
- Sigur Ros: bowed guitar, reverb on "Cathedral" and "on all the time" **with no delay**, plus a bass overdrive pedal; the second guitarist has short and long reverbs on most of the time, an EBow, and a Freeze pedal for drones [S16].
- Form: texture is "the sole structural element"; crescendo by density as well as level (Glosoli: quarter notes, then eighths from 3:42) [S17].
- Dynamics: *F# A# oo* on vinyl: DR 12 for the album, 9 to 17 per track [S18*]. **I found no measured quiet/loud difference for the genre.** Ours: first section -29/-31, last chorus -19 dB, ear-weighted, so 10-12 dB [M]. I would aim at 14 [K]. More would be lost on phones; the rest must come from density and bandwidth.
- Delay: dotted eighth = 45000/bpm ms (arithmetic). U2's "Streets" at 126 bpm: about 350 ms, with a second, longer delay [S19*]. Analogue delays need low-pass filters in the loop, hence darker repeats [S20*].
- "More guitars means less distortion" [S21*]; layers must be tight in time and tuning, and more layers push the guitars *away* from the listener [S22].

**What to change, in this order**
1. **Wet wall.** `space.send.crunch` -17 -> **-10** (gives about -5 to -8 dB wet; -8 gives -3 to -6) [M]. `acoustic` -20 -> **-11** (about -11 dB wet) [M]. `secs` 5.5 -> 7, `low` 170 -> 90, pre-delay 35 ms.
2. **Two real guitars.** Detune takes: 6 cents apart (+-3) drops the correlation of two takes to about 0.3, 9 to 0.2 [M]; through the amp, best correlation at any lag 0.91 -> 0.10 [M]. Replace the fixed 20 ms by a random -10..+12 ms per stroke and side.
3. **A room before the distortion**, as one extra layer: strings -> hall 4 s -> Drive `by: 16, cab: 1` -> -7 dB under the wall. This is the spaced-out roar, and it exists as a commercial algorithm [S6, MangledVerb]. The desk can do it already: `space.by`, but it needs its own room instead of sharing `space`.
4. **Each layer its own amp.** The storm (`double/crunch`) now runs through the same `Drive` as the wall [code], so tune and chords modulate each other. Six layers at the top: power chords L/R (`by` 22, not 26), octave tremolo at +-.5 (`by` 18), high drone, fuzz bass (`ebass.by` 6 -> 18 only at the top, clean low band kept under 120 Hz), room layer.
5. **Louder, darker echoes.** `echo.send.clean` -13 -> **-7**; feedback .45 is right (6 repeats to -40 dB). Per repeat the loop filter should cost about 3 dB at 3 kHz: `cut` 3200 -> 2600. Add a second delay (quarter note, other side, -4 dB) for arpeggio and melody.
6. **Swells instead of bells.** `glock` was in 100% of songs, `cello` in 100% [M]: make it 25% and 40%. New voices, all from `crunch` strings: *swell* (rise .6-1.5 s, no pick noise, room at -3), *bowed* (partials with rise .25 s and no decay, 10 cents of slow drift, `by` 12, room at 0 dB, no echo), *e-bow*. They should carry the tune in at least half of the songs; violin and horn in the rest.
7. Tremolo picking: strokes alternate, up-stroke 1.5-2.5 dB softer and 10% brighter, timing +-4 ms, level swells over the bar rather than every note equal [K].
8. Cymbal wash at the top: crash or ride in eighths at 60-75% strength, 8 ms late, into the room; kick and snare drier than the cymbals. This needs the send per drum key, not per kit.
9. Low tuning at the top: root down to key 35-38 (drop D/C), plus the octave above; the third only in the upper amp, never in the low one.
- Wrong for the genre [K]: marimba, plucked synths, bright bells doubling the tune in the climax, trumpet lead, a tight dry kit, a tune that never stops. Right: clean and loud guitars, bowed guitar, piano (sparse), strings as a bed, toms, field noise, a low sine or organ drone.

---

## 3. Witch house

**From sources**: high-pitched keyboard effects, heavily layered bass, trap-like drum loops, "noise atmospherics", dense reverb, voices heavily altered, distorted, pitched down or reversed; roots include shoegaze, ethereal wave, industrial, and slowed hip-hop [S23]. 60-80 bpm, 808-like kick, sparse **high** lead over cold pads and a low drone: the contrast makes the tension; build by accumulation, not by a drop [S24]. Another guide says 80-120 [S25*]; our 60-74 fits the first. Side-chained kick, chopped and screwed samples [S26].

**Does a choir belong? Yes, as a sample, not as a singing choir.** The track that named the sound, Salem's "King Night", is described by its "ethereal choir samples" and distorted synths [S26]. It quotes a Christmas carol [K]. What is wrong with ours is that it holds clean block chords like an organ stop. To make it a sample [K]:
- one phrase of 2-4 chords in parallel motion (hymn-like, open fifth + third), played as **one** sound: slowed by 4-6 semitones including formants (as `shade` does), low-pass 2.2-3 kHz, high-pass 180, tanh 6 dB;
- chopped: the same 1/2-beat slice repeated 2-4 times at the start of a bar, sometimes the whole phrase backwards; hard gate, 8 ms edges;
- dry -12, room 0 dB: heard from the next building; ducked 8 dB by the kick;
- at most one of choir, `shade`, organ in front at a time.

**Composition** [K unless noted]: two chords for 8 bars: i-bVI, i-bII, i-iv, i-bv (tritone). Low drone on the keynote through all of it (fifth above only in the chorus). Tune: 3-5 notes in a bar and a half, high (MIDI 72-88), steps and minor seconds, falls at the end, long notes that hang into the next chord; saw lead with 80-150 ms glide and 20 cents of slow drift. One arpeggio of 3 notes in triplets against the straight beat. Dissonance: bII or the major seventh over i, held, at -10 dB in the room only.
Drums: 808 kick on 1 and around 2.75/3.5; clap on 3 (half time) as well as our 2 and 4; hats in sixteenths with rolls of 3, 6, 8 (we have that); clap into a 1.5-2.5 s plate, gated at 400 ms in every other section.

**What to change, in this order**
1. **Send the chopped pads to the room:** `space.send.supersaw: -12` gives -5 dB wet, -8 gives -1 [M]. The chop is then in the dry signal and the room holds the chord between the chops, which is the effect the genre lives on.
2. `wide.supersaw` 1.7 -> **1.0**, `halo` 1.4 -> 1.0: correlation -0.30 -> 0.00 [M].
3. Hall with pre-delay 60 ms, `low` 170 -> 80, bass decay x1.3, second return with a slow chorus (section 6). 7 s is enough.
4. 808 widened as in phonk, but softer (`g` .4).
5. Choir as a sample, high lead, drone.
6. Clap and one tom to the plate; hats and kick dry. A dry thing in front is what makes the rest far away.

---

## 4. Phonk bass

- Consensus: mono below about 100 Hz, widen from 100-150 Hz up [S27]; harmonics that give growl are at 250-700 Hz, body at 100-250; start widening at 100-300 Hz; Haas and polarity tricks thin out in mono [S28]. iZotope's example narrows everything below 125 Hz [S29*].
- Best trick for us: put the new width **only in the side channel** and high-pass it at 100 Hz or more, so it vanishes in mono and the centre is untouched [S27].
- One phonk guide says keep kick, 808 and cowbell mono or nearly, because phones and cars are [S30]. The method below satisfies both: mono sum = exactly today's sound.
- Slide time 100 ms and a clean low layer under a distorted upper one are usual advice [S30, S31*]. Compressing the 808 *before* the distortion makes the tail even [S32].

```js
// after Drive and eq of `sub808`:  M = (l+r)/2
S = highpass24(sparse(M), 140) * g                      // sparse: 30 taps of +-exp(-3i/30) spread over 30 ms, normalised (velvet noise, S33). Memory 30 ms
l = M + S;  r = M - S
```
Correlation per band, mean of 4 tap sets [M]:

| | to 120 Hz | 120-250 | 250-500 | 500-1k | 1-2k | level in stereo | level in mono |
|---|---|---|---|---|---|---|---|
| now | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | | |
| g .5 | .99 | .74 | .57 | .65 | .61 | +1.0 dB above 140 | unchanged |
| **g .7** | .99 | .54 | .31 | .40 | .34 | +1.7 dB | unchanged |
| g 1 | .98 | .26 | .00 | .09 | .01 | +3 dB | unchanged |
| Haas 12 ms above 140 | .98 | .30 | -.08 | .02 | -.03 | | **-3 to -3.5 dB above 120 Hz** |
| left and right driven differently | 1.00 | 1.00 | .99 | .97 | .89 | useless: width only above 2 kHz | |

- g .7 in the chorus, .45 in the verse, 0 in the first two bars after a drop: a bass that opens is heard as wider than one that is always wide [S27 says the same of choruses].
- Let S breathe: a `Waver` of 6 cents at .25 Hz on S only. It cannot detune the centre.
- The desk's `fuzz` (`by: 9`) comes later and treats l and r separately, so mono is then only nearly untouched. Exact: add S after `fuzz`.
- Also cheap: 150-600 Hz of the 808 into a 0.35 s dark room (computed response, pre-delay 0) at -14 dB; pads and cowbell echo wide, kick and 808 middle.
- `send.sub808: -30` can stay. No long reverb on the bass.

---

## 5. Breakcore and atmospheric jungle drums

**From sources**: "you generally want to keep them relatively dry", or the low end turns to mud; bus compression to glue the chops [S34]. One recipe with numbers, for a jungle break [S35]: high-pass 214 Hz under a separate kick, cut at 303 Hz, low-pass 4.8 kHz; bus transients +0.3, glue 4:1 with 5 dB of reduction, attack 1 (ms), release .4 (s); **one send to a reverb of 540 ms with 9.7 ms pre-delay**. Transient tools "to remove sustain" from breaks, room only in parallel [S36]. Modern "internet" breakcore: about 173 bpm, two breaks layered (crisp top, punchy low), wave shaper on the top one, 808 compressed then distorted, **drums and bass the loudest things**, pads of four layers (saws, slow analogue, FM, looped choir) with much echo and reverb, high-passed [S32]. Pitching breaks up and stretching back is the classic colour [S37*]. Sources disagree for the *atmospheric* branch: one database wants the breaks set back behind the chords [S38]. The listener's own words (dry, in focus) decide it.

**Why ours sound reverberated** [M]: the sends are at -18 dB. The room is *inside* the samples: `BREAK` plays the acoustic kit with its room (t60 .42 s, `wet .3` in `kit.js`), then squashes with a fast envelope and `tanh`, which lifts the tail. Energy against the first 20 ms:

| | 20-50 ms | 50-100 | 100-200 | 200-300 |
|---|---|---|---|---|
| snare now | -2 | **-2** | **-8** | -24 |
| kick now | +3 | +3 | **+2** | -8 |
| snare, aim [K] | -2 | -8 | -20 | gone |
| kick, aim [K] | +2 | -1 | -10 | gone |

**What to change, in this order**
1. In `chops`: less room before the squash (`acoustic` with room `wet` .3 -> .08), and an envelope after it: full for 45 ms (snare), 80 ms (kick), 25 ms (hat), then T60 of 160 / 220 / 90 ms. Every third or fourth slice keeps its tail, for life.
2. First 8 ms +3 dB before the `Drive`; `drive.chops.by` 7 -> 9, but blended: 60% clean, 40% `by: 20` high-passed at 200 Hz (parallel). `Drive` needs a `mix`.
3. Room only for the loud snare hits (`X`): .54 s, pre-delay 10 ms, high-pass 300 Hz, at -14 dB. `space.send.chops` removed. The crash and the last hit before a hole may go to the 4.5 s room: a dry break with one hit thrown into space sounds bigger than a wet break.
4. Kick correlation 1, snare .85 or more. Now .54-.75 between 120 Hz and 8 kHz [M], which blurs the middle.
5. Clear the way: pads ducked by the **snare** too (`chops.36`), 5 dB, back in .35 beats; pads high-passed at 200 Hz, dipped 3 dB at 1.8-3.5 kHz.
6. Pads and voices get what the drums lose: `halo` is only -15 dB wet [M]; `halo: -9`, `supersaw: -10`.
- Accompaniment that fits: long pads with 7ths and 9ths, rhodes, sampled voice (chopped, up 3-7 semitones, or slowed), music box, piano, strings, sine or 808 bass, FM bells far away [S32, S38]. A single close mallet line is what dates it [K].

---

## 6. "Encompassing": what makes it, and what we can compute

**Acoustics**
- Width of a source comes from early lateral sound; envelopment from **late** lateral sound, counted from 80 ms, and its level relative to the source [S39*]. I could not open Bradley and Soulodre (1995), so their figures per band are missing here.
- Griesinger, who built Lexicon's halls [S40]: energy within 50 ms gives distance without blurring; **50-150 ms only does harm** ("the effects on intelligibility ... are all negative"); envelopment comes from **after about 160 ms**. Recipe: strong early part to 50 ms, then lower and *flat* to 150-160 ms, then exponential. An exponential from the start "has way too much energy in the time range where you don't want it". The longer the flat part, the larger the hall.
- A plain delay between the ears (10 ms) measures as incoherent but is **not heard** as such, because the ear lines the two up [S40]. That is our post rock wall.
- Low frequencies: two decorrelated low sources increased envelopment at 63 and 125 Hz but not at 31 Hz; sound below 300 Hz from the sides is needed for "world class" envelopment; 100 Hz still adds diffuseness [S41]. So the *tail* should be decorrelated from about 60 Hz up, while the *dry* bass stays mono. No conflict: tail lows are 12-18 dB below the bass.
- `Space` loses lows: energy per Hz at 60-120 Hz is 5.7 dB under 250-500 [M], from its one-pole cut at 170 Hz. For post rock and witch house `low: 80-90`; hall reverbs have a bass multiplier for this; one manual's example is x2 [S42*].
- Something dry must stand in front. Tail against dry [K]: pads 0 to -3 dB, lead -4 to -7, wall -4 to -6, snare -12, kick and bass none.

**Algorithms**

| What | One computed response? | Cost, run-up | Verdict |
|---|---|---|---|
| two independent noise tails, one per ear | **yes** | [M] 2.2 s .28%, 4 s .35%, **7 s .58%** of real time (Space: .42%) | do this. Exact from any start after its own length |
| Griesinger's profile, decay per band, pre-delay, reverse, gate, bloom | **yes**, only another envelope on the same noise | none extra | biggest gain for the least code |
| sparse +-1 decorrelator (velvet), 15-30 ms, 16-30 taps | **yes**, direct sum | 76-88% fewer operations than noise [S33] | for 808, mono synths, `ebass` |
| width per band | yes (FIR or two one-pole splits) | tiny | with `wide` 1.0 below 250 Hz, 1.0-1.2 above |
| resonance of a cabinet or of a chord | yes | short | cabinet: see 7. Chord-tuned tail: cheaper as notes (`cloud`) |
| chorus on the return | no, but a delay that is a function of song time: memory about 20 ms | tiny | `Waver` after the room, .13 and .31 Hz, 5-8 cents, `apart` .5. Gives a still convolution tail its life |
| modulated feedback network (`Space`) | no | run-up up to 8 s | keep where it is; no reason to build more |
| pitch-shifting feedback (shimmer) | no | unbounded | do not build; compose it |
| widening by mid/side gain | trivial | none | only up to correlation 0. Never as a cure for mono sources |

Memory: a 7 s response is 10 MB of spectra and as much past per song; WebAssembly memory is fixed at 64 MB and `placed()` keeps four pasts. Two rooms of 7 s need a larger `SIZE` or fewer places. Rooms with `cut` below 5 kHz can run at half the rate: a quarter of the cost and half the memory [K].

**A computed hall** (tested: correlation -.13 to .10 in all bands; energy 0-50 ms -16, 50-150 ms -13, rest -.3 dB [M]). Griesinger's own early part is far louder, 2-3 times the energy of all the rest [S40]: that needs `early` near +16 and belongs on drums and solo lines, not on pads.
```js
// per ear another seed. bands: [low, high, decay times] = [60,250,bass 1.3] [250,1000,1] [1000,3000,.8] [3000,7000,air .25-.35]; noise band-passed by 'hp','lp' with q .54 and 1.3
env = t < pre ? 0 : (t -= pre) < .05 ? E * min(1, t/.004) * exp(-t/.03)            // early: E = 10**(early/20), early -4 (post rock) ... -9 (witch house), -99 (shoegaze: no early part)
    : t < .15 ? .32 * min(1, (t-.05)/.02 + .3)                                      // low and flat
    : 10**(-3*(t-.15)/T) * min(1, .32 + (t-.15)/.03)                                // T = secs * band
// backwards: env = 10**((t/secs - 1) * 1.2), 6 ms edge at the end.  bloom: (t/a)*exp(1-t/a) for t < a, a = .3-.6 s.  gate: 1 for 180 ms, 15 ms edge
```
Room presets [K]: post rock `secs 7, pre .035, bass 1.2, air .35`; witch house `7, .06, 1.35, .22`; shoegaze `6.5, .02, 1.1, .4`; breakcore pads `4.5, .03, 1.1, .4`; breakcore snare `.54, .010, high-pass 300`; phonk `2.5, .02, .9, .3`.
`stream.js` holds one shared room now. `Room` would take a response as an argument, and the desk would hold a list of rooms `{ ir, send: {...}, before|after drive, by, waver }` instead of the two fixed names.

---

## 7. Guitars by formula: what `crunch` and `clean` lack

| | Now | Real | Fix |
|---|---|---|---|
| **Double tracking** | takes identical in pitch, correlation .94-.99 [M] | each take differs in pitch and time; "there must be two separate performances" [S43*]; doublers use about 10 cents [S43*] | per take and string: gauss 3 cents (clip 7); per stroke and side: gauss 5 ms (clip 12). `crunch(40.03)` already works, `hz` takes fractions. Correlation at 4/6/9/12 cents apart: .46/.32/.22/.16 [M] |
| **Decay** | T60 of the fundamental 8 / 5.7 / 3.8 s at 82 / 165 / 330 Hz; 3-5 s at 1 kHz [M] | G string on the guitar: Q 1300-2300, so T60 = 2.2 Q/f = **about 18 s at 196 Hz**, 9-17 s at 300 Hz; bare string Q 3300 at 1 kHz = 7 s; some notes die 4x faster ("dead spots") [S44] | `T = 3600/f` s capped at 18, partial h: `T_h = 2.2*Q(f)/f`, Q = 1600 at 200 Hz rising to 3000 at 1 kHz, falling above 2 kHz [K]. Keep the buffer: the stroke ends sooner anyway, only a held chord needs 7 s |
| **All strings in one amp** | one `Drive` per instrument, shared by chords, tune, storm | right for fifths; for thirds and sevenths the sum and difference tones land between the harmonics | groups per layer. Energy between harmonics for maj7: -10.6 one amp, -13.5 low/high apart, **-29 one per string** [M]. Fully separate is judged "musically uninteresting" [S45*], stacked single notes are the Boston/Queen sound [S46]. So: low strings together, upper chord notes in one or two further amps |
| **Attack** | constant pitch | loud notes drift down by "over 10 cents" while they sustain [S2] | `cents(t) = 12 * v**2 * exp(-t/.25)`; soft notes none |
| **Cabinet** | smooth: +1.4 dB at 2.3 kHz, -4.5 at 4k, -13 at 6k, -24 at 8k, -35 at 10k; -14 at 82 Hz [M] | useful range about 70 Hz-6 kHz, resonance 50-150 Hz [S47]. Celestion G12 on axis, read off a plot [S48]: flat 200-800 Hz, **notch of about 10 dB near 1.45 kHz**, broad peak 2-3.5 kHz some 5 dB up, fall of about 20 dB from 4.5 to 7 kHz, then a *shelf* at about -25 dB, ripple of several dB everywhere above 700 Hz; off axis much darker with deep narrow notches | peaks: `[1450, 3, -9] [2600, .9, +5] [700, 2, +2] [3500, 4, -4]`, low-pass 5 kHz 4th order, plus 256-512 taps of noise decaying in 3 ms at -14 dB (as `body()` makes them; in the desk as a block convolution of one part, like `Room`), another seed and angle per side. Less boom cut: high-pass 85 stays, drop the one at 110 for the wall |
| **Pickup** | `crunch`: comb only; `clean`: peak 2900 Hz, Q 1, 3.5 dB | resonance 2.5-4.5 kHz [S49*]; pickups hear mostly one plane of vibration [S44] | `crunch`: peak 3300 Hz, Q 2, +6 dB **before** the drive, 700 Hz lower for the right guitar |
| **Pick and pickup place** | fractions fixed for every key (.13, .19) | fixed *distances*: 4-13 cm on a 648 mm string, so the fraction grows by 2^(fret/12) up the neck [physics] | `pos = cm / (64.8 * 2**(-fret/12))`; pickup 4.5 cm (bridge) or 16 (neck), pick 5-13 cm, random per stroke +-1.5 cm |
| **Strings** | key only, B 4-5e-5 for all | B: E2 1.1e-4, A 6.5e-5, D 4.5e-5, G 8.4e-5, B 2.9e-5, E4 1.1e-5 [S50]; times 4^(fret/12) | choose a string per key (nearest open string below, one note per string). Needed for the arm factors as well. Wound strings duller by 3-4 dB/oct above 2 kHz [K] |
| **Strums** | down only, .006 beats per string (3-5 ms) | a machine's pick crossed six strings in 28 ms [S51] = 5.6 ms each | in ms, not beats: loud 3-5, soft 8-15 per string, +-1; up-strokes high to low, only the top 3-4 strings, 3 dB softer [K] |
| **Between chords** | release 60 ms, next chord at once | hand lifts, slides, squeaks | 25-40 ms of near silence before a change, and in 1 of 6 changes a squeak: noise band 1.5-4 kHz gliding, 60-90 ms, at -28 dB before the amp [K] |
| **Palm mute** | T60 .42 s, treble gone above 420 Hz | fundamental lasts about .15-.4 s, bump at 100-200 Hz into the amp [K] | add a thump: 110 Hz, 40 ms, before the drive. Fine otherwise |
| **Sustain by feedback** | none | the loop locks to the string or one of its harmonics [S52*] | after 1.2 s let partial 2, 3 or 4 rise by 20 dB in 1.5 s instead of falling (`ring()` computes its length from T60 and gives nothing for a negative one: it needs a variant) |
| **Two-stage decay** | a second set of partials 1 cent up at .35-.4 | present, but the pickup mostly hides it [S44] | leave as it is: not a gap |

**Largest gaps, in order:** 1. twins instead of two guitars. 2. notes die 3-4 times too soon. 3. one amp for everything. 4. the arm moves all strings alike. 5. cabinet without notch and ripple. The other rows are detail.

`clean`: decay as above; in post rock and shoegaze give it `rise` .6-1.5 s swells; its two seats (-.5, .55) are fine because the parts differ.

---

## 8. Order of work I would choose

1. Sends and widths only, no new code: post rock `crunch -10, acoustic -11`; witch house `supersaw -12`; `wide` to 1 for supersaw, halo, crunch in shoegaze and witch house; breakcore `chops` out of the room, pads in. Tried in memory on two seeds each: loudness moves by 0.3 dB or less and peaks do not grow [M], so it is safe. It adds depth, not width: the L/R correlation of the whole mix hardly changes, so width needs steps 2 and 3.
2. Detuned, loosely timed guitar takes; longer strings. Shorter chops with less room.
3. Side channel for the 808.
4. Amps per layer; rooms before the amp.
5. Convolution rooms with the envelope above, several per song.
6. `cloud`, e-bow, swell and bowed guitars; mallets out.
7. The arm.

Watch out: `balance.js` works **before** distortion and rooms, so 1, 2 and 4 need a calibration run for these genres. Wet parts read quieter than they are (`typical()` takes the loudest fifth). All genres that use `Space` share its defaults, so change them only through options.

---

## Sources

S1 Sound on Sound, Classic Tracks "Only Shallow": soundonsound.com/techniques/classic-tracks-my-bloody-valentine-only-shallow
S2 Kemp 2017, PLoS ONE 12(9): ncbi.nlm.nih.gov/pmc/articles/PMC5608284
S3 Yamaha SPX90 manual: theatrecrafts.com/archive/documents/yamahaspx90_manual.pdf
S4 Midiverb II review 1987: muzines.co.uk/articles/alesis-midiverb-ii/2475. S4* program list with times: homerecording.com/bbs/threads/midiverb-ii-factory-presets.10428 (typed by a user)
S5 ValhallaShimmer manual: valhalladsp.com/shimmer/ValhallaShimmerNotes.pdf
S6 Eventide H90 manual, reverbs: cdn.eventideaudio.com/manuals/h90/1.9.4/content/algorithms/reverb.html
S7 Sound on Sound, shimmer: soundonsound.com/techniques/creating-shimmer-reverb-effects
S8 MusicRadar, Cocteau Twins tones: musicradar.com/news/dream-pop-effects-pedal-tones
S9* popmatters.com/my-bloody-valentine-loveless-1991, also fender.com/pages/60th-anniversary-jazzmaster-with-kevin-shields
S10 PADsynth: en.wikibooks.org/wiki/ZynAddSubFX/PADsynth/Algorithm
S11 musicradar.com/news/guitars/rig-tour-explosions-in-the-sky-641876
S12 guitar.com/reviews/album/the-genius-of-explosions-in-the-sky-the-earth-is-not-a-cold-dead-place
S13 musicradar.com/news/guitars/post-rock-roundtable-3-bands-5-guitarists-1-interview-611072
S14 soundonsound.com/people/mogwai-recording-hawk-howling; Big Muff: S15
S15 musicradar.com/news/mogwai-its-not-necessary-to-have-45-tracks-of-an-e-string-with-a-delay-on-it-but-its-still-tempting
S16 premierguitar.com/gear/rig-rundown-sigur-ros
S17 Osborn, Beyond Verse and Chorus (dissertation), pp. 54, 187-188: digital.lib.washington.edu/researchworks/bitstreams/c276f54c-9eb5-4d96-8497-e74ea2ee206d/download
S18* dr.loudness-war.info/album/view/139618
S19* eventideaudio.com/?p=105381 and /?p=106673 (forum, quoting amnesta.net)
S20* perfectcircuit.com/signal/ehx-memory-man-series and Supro reviews
S21* bedroomproducersblog.com/2023/05/01/mixing-guitars
S22 soundonsound.com/sound-advice/q-how-many-guitar-layers-should-use
S23 en.wikipedia.org/wiki/Witch_house
S24 melodigging.com/genre/witch-house (a genre database, unsigned: weak)
S25* blog.samplefocus.com/blog/how-to-make-witch-house-music-with-samples
S26 recordingarts.com/witch-house-music-101-the-ultimate-beginners-guide-to-the-dark-electronic-subgenre
S27 musicradar.com/how-to/how-to-break-the-rules-and-work-with-stereo-bass
S28 masteringthemix.com/blogs/learn/how-to-add-width-to-bass-without-losing-mono-compatibility (sells a widener)
S29* izotope.com/en/learn/mono-vs-stereo
S30 musicproductionwiki.com/articles/how-to-make-phonk-music
S31* from the search over phonk guides (landr.com, edmprod.com); I did not find which one said it
S32 gist.ly/youtube-summarizer/how-to-make-modern-breakcore-drums-bass-tutorial (machine summary of a video: weak)
S33 Velvet noise decorrelators: dafx.de/paper-archive/details/QFIYNG5NjGx5Nsrw_3s-GA, audiolabs-erlangen.com/resources/2018-DAFx-VND, 30 taps in 30 ms: ckonst.github.io/VNDecorrelate
S34 blog.soundtrap.com/what-is-breakcore
S35 attackmagazine.com/technique/beat-dissected/slicing-breakbeats-like-nia-archives (units of the glue compressor are mine)
S36 edmprod.com/how-to-make-jungle-music
S37* musicradar.com/tuition/tech/how-to-make-old-skool-jungle-style-breaks-464788
S38 melodigging.com/genre/atmospheric-drum-and-bass (weak, and it wants the drums set *back*)
S39* Soulodre, Lavoie, Norcross 2003, abstract: aes2.org/publications/elibrary-page/?id=12205
S40 Griesinger interview: soundonsound.com/people/david-griesinger-lexicon-creating-reverb-algorithms-surround-sound
S41 ICMC 2011 paper that sums up Martens 2005, Hiyama, Griesinger: opus.lib.uts.edu.au/bitstream/10453/119881/1/bbp2372.2011.005.pdf (its own test with one subwoofer behind the listener found no effect)
S42* valhalladsp.com/?p=781
S43* zzounds and joeysturgistones.com articles on double tracking; 10 cents: sweetwater.com/insync/double-tracking-effect-by-pitch-correction
S44 Pate, Le Carrou, Fabre 2014, JASA 135(5), figs 5, 6, 11: lam.jussieu.fr/Membres/LeCarrou/Articles/A8_Pate_PredictingDecayTime.pdf. T60 is my conversion from Q
S45* McGill thesis on hexaphonic distortion: escholarship.mcgill.ca/downloads/c534ft29r
S46 Abel, Werner, DAFx-15: ntnu.edu/documents/1001201110/1266017954/DAFx-15_submission_72.pdf ("presumably achieved by multitracking")
S47 Celestion engineers: soundonsound.com/techniques/understanding-recording-guitar-speakers
S48 Yeh et al., DAFx 2008, slides: ccrma.stanford.edu/~dtyeh/cabinet08/dafx08cabinet.pdf (values read by eye)
S49* soundonsound.com/techniques/guitar-technology
S50 Fastl and Voelk after Zollner 2007: ce.cit.tum.de/fileadmin/w00cgn/mmk/Lehre/Musikalische_Akustik/PDF/1048.pdf
S51 Larsen and Knoche, NIME 2017: vbn.aau.dk/ws/files/295153538/nime2017_paper0086.pdf
S52* US patent 10056061; also ccrma.stanford.edu/~jos/pasp04/Amplifier_Feedback.html

**Looked for and not found:** bend depth or rate of the glide in cents; decay times used on shoegaze or post rock records; quiet/loud difference of post rock in dB; Bradley and Soulodre's band results; per-string strum timing of humans; anything first-hand about how Salem worked.
