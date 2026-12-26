# Instruments for the electronic genres: what they really use, and numbers to build it from

State of the project this was checked against: 25 December 2026, about 17:05. By then `radio/cast.js`, `src/analog.js` and `src/rack.js` existed, so this report corrects and extends them instead of starting over.

How to read the marks. **[S1]** = source number at the end. **[code]** = numbers read from an open source project that models the machine. **[M]** = measured here. **[K]** = my own knowledge, not looked up or not found. **[est]** = my estimate, tune by ear.
No source counts how often an instrument is used in a genre. Every percentage in section 6 is my judgement, built on the evidence next to it.

---

## 1. What matters most

1. **The mallet problem is mostly solved by the casting already.** Share of struck instruments among all notes of tunes, answers, arpeggios and chords, before and now [M]: synth pop 47 → 4 %, liquid 69 → 3 %, house 68 → 2 %, breakcore 50 → 5 %, anime 30 → 2 %, acid 29 → 1 %. (The first column counts vibes, marimba, dulcimer, crystal, glock without chords, so it is only roughly comparable.)
2. **The next sameness is the pads.** `supersaw` pads are in 100 % of the songs of every electronic genre, `halo` in 100 % of dance pop, trance, liquid, anime, acid, house, sovietwave and breakcore [M]. `cast.js` never touches part `pads`. This is the largest remaining lever: add `pads` to the table (section 6) and two new patches, `warm` and `stringer` (section 5).
3. **Fixed chord sounds**: trance chords are `piano` in 100 % of songs, dance pop has `piano` and `pluck` in 100 % [M]. Hand these on too.
4. **Sovietwave's problem was never mallets.** It is `fantasy` (in 93 % of its songs [M]: it doubles every later chorus), `violin`, `cello`, `flute` and Rhodes-like `epiano`, and the lack of the two sounds the genre is known for: a string machine and a sliding space lead. `loose: {}` keeps all of the wrong ones. Section 3.
5. **`fmbass` has the wrong wiring.** The famous patch has ratios 0.5 / 0.5 / 1 / 1 in a stack, ours has 1 and 3 side by side. After 0.3 s ours has nothing left above 300 Hz (-31 dB), the right wiring -11 dB [M]. A phone cannot play what is below 300 Hz. Section 4.
6. **House keeps an upright or electric bass in 54 % of songs** [M], because only `synbass` is handed on. Hand those on as well.
7. **Three of the six drum families have the same kick length** (linn, seven, box: 20 dB down after 0.10 s in the middle [M]). Section 2.4 pulls them apart and adds a DMX and a console kit.

---

## 2. Drum machines

### 2.1 What the machines do, with numbers

| Piece | TR-808 | TR-909 |
|---|---|---|
| Kick, resting pitch | 49.5 Hz computed from the circuit; Roland's own chart says 56 [S1] | 53 Hz [code S2] |
| Kick, start | more than an octave up for about 6 ms, then straight to rest: too short to hear as a fall, it only makes the attack crisp [S1]. Model: 2.7 x rest [code S3] | 274 Hz, falling exponentially, time constant 7 to 29 ms (the Tune knob) [code S2]. Model: up to 4.5 x rest, 8 to 40 ms [code S3] |
| Kick, later | sinks a few percent while it rings ("sigh") [S1]; model 6 to 8 % [code S3] | none |
| Kick, length | sine that rings by itself. Q 2.6 to 160, so 0.1 s to several s [code S3, my conversion] | **holds full level 60 ms**, then falls: time constant 12 to 100 ms, so T60 0.08 to 0.7 s [code S2] |
| Kick, attack | the trigger pulse itself through a lowpass (Tone) [S4] | pulse plus lowpassed noise with its own short envelope [S4], about 5 ms, lowpass 5 kHz [code S3]; oscillator is a saw or triangle rounded towards a sine, so it has some harmonics [S4] |
| Snare, shell | two ringing tones. Chart: 238 + 476 Hz. Later circuit: 173 + 336. Real units measured: 159+332, 175+326, 177+340, 189+334, and 244+486 [S5] | two oscillators, ratio 1.47, pitch falls with a 7 ms time constant [code S3] |
| Snare, shell length | T60 about 0.2 s low, 0.065 s high [S5, my conversion for the low one] | time constant 15 ms and up [code S3] |
| Snare, noise | one path, highpass from 0.8 kHz up, moved by the Tone knob [code S6] | two paths [S7]; highpass 10 x and lowpass 35 x the shell (about 2 to 7 kHz), **held 40 to 70 ms** before it falls [code S3] |
| Clap | noise, bandpass 1000 Hz, four sawtooth bursts 10 ms apart, tail 115 ms [code S6] | four triggers about 11 ms apart, bandpass about 1140 Hz, Q about 1.95 (one person's calculation) [S8]; another builder: 1.1 kHz, 10 ms [S9] |
| Hats | six squares at 205.3, 304.4, 369.6, 522.7, 540, 800 Hz, bandpasses at 3440 and 7100 Hz, highpass resonance near 10.5 kHz [S10]. Closed 50 ms, open 90 to 450 ms [code S6] | digital recordings of real cymbals [S11]. Time constant closed 8 to 60 ms, open 30 to 160 ms [code S2] |
| Toms | 80 to 100 / 120 to 160 / 165 to 220 Hz, 200 / 130 / 200 ms [code S6]; chart 90 / 135 / 185 [S12] | time constant 40 to 150 ms, tuning +-half an octave [code S2]; pitch envelope 100 to 200 ms, oscillators a fifth apart [S11] |
| Cowbell | 540 + 800 Hz squares, bandpass 2640, fast part 15 ms, slow part 400 ms at a quarter of the level [code S6]. `cowbell` uses ratio 1.48: correct | - |

A production article gives other 808 numbers for imitating it with a plain synth: pitch fall 20 to 70 ms, snare tone 160 Hz, noise 100 to 600 ms [S11]. The circuit paper contradicts the slow pitch fall. A slow fall is what makes a kick sound like a 909.

| Machine | What is known | What it means for a formula |
|---|---|---|
| LinnDrum, LM-1 | 8-bit recordings of real drums. LM-1 at 28 kHz, LinnDrum up to 35 kHz; only snare, toms, congas can be tuned; hat decay adjustable [S13] | real shells with little pitch fall, dry, no treble above 12 to 14 kHz, snare tuned per song by up to +-4 semitones [est] |
| Oberheim DMX | 8 bits, companded to about 12; 26 kHz by one source, others differ; hats reported about 3 ms early [S13, a forum claim] | fatter and duller than the Linn: treble ends near 9 to 11 kHz. Optional: play hats 3 ms early |
| TR-707 | recordings, 25 kHz, 8 bits by one source, 12 by another [S14] | clean and thin, treble ends at 12 kHz, short |
| CR-78, TR-606, box types | I found no measurements of the CR-78. TR-606 kick: 60 Hz body plus 130 Hz click [S15]. Metal of a Korg KR-55-like box: three squares 200, 510, 730 Hz multiplied with saws 7530, 8075, 10500 Hz [code S3] | kick = two decaying sines, 60 and 130 Hz, almost no fall; hats 30 to 60 ms |
| Gated 80s kit | room, then compressor, then gate [S16]. Gate release 20 ms, hold 0.5 to 1 s "depending on tempo" [S16, S17] | tie the hold to the song: an eighth to a quarter note (0.27 to 0.55 s at 110 bpm). Ours is fixed at 0.2 to 0.36 s |

### 2.2 Corrections to `rack.js`

- **`nine` kick: add a hold.** `fall()` starts to die at once. Keep the level for `hold: [.03, .06]` s, then fall with `t: [.12, .6]`. That plateau is the thump of a 909. Also `up: [170, 235]` (now 110 to 200) and `fast: [.008, .03]`.
- **`nine` snare**: second tone at 1.47 x the first (now about 1.6), wires held `[.04, .07]` s before they fall, `low: [1600, 2200]`, `high: [6000, 9000]`.
- **`eight` kick**: `up: [75, 95], fast: .006, snap: 0` for the crisp start, plus 3 to 4 Hz that sink away with a time constant of 0.25 s for the sigh. Now it is 30 to 60 Hz over 12 to 30 ms, a small 909. `t: [.35, 2.4]`, and raise the 1.6 s limit in `PIECE` for it.
- **`eight` snare**: with chance 0.25 deal the early tuning `f: [[238, 250], [476, 500]]`. It is the Planet Rock snare [S5] and very recognisable.
- **`linn`, `seven`, `box`** kick lengths apart: linn `t: [.24, .36]` + hold .03, seven `[.13, .2]`, box `[.26, .42]` with `up: [5, 15]` and a second sine at 130 Hz, 40 ms, strength 0.4.
- **`gated`**: `room` for the snare = 60 / bpm x (0.5 to 1), limited to 0.22 to 0.5 s.
- **Tune the snare as one extra dice per song**: +-3 semitones on all `f` of 38. Producers did exactly that on Linn machines.

### 2.3 Two more families, in the format of `MACHINES` (all [est], shaped by the table above)

```js
// fat and dull: hip-hop and synth pop of 1983
dmx: { 36: { f: [50, 62], up: [90, 160], fast: [.014, .024], snap: [300, 700], t: [.24, .38], click: [.3, .55], hz: [1400, 2600], hot: [1.6, 2.6] },
  38: { f: [[155, 190], [280, 330]], t: [.18, .28], shell: [1, 1.4], wires: [.2, .32], low: [400, 800], high: [5500, 8000], hot: [1.6, 2.4] },
  39: { n: 3, apart: [.011, .014], f: [900, 1200], q: [.8, 1.1], t: [.18, .28], tail: [.6, .85], high: [5500, 8000] }, 37: { f: [[1300, 1600], [700, 860]], t: [.04, .07] },
  hat: { squares: 0, base: [.85, 1.1], low: [3800, 5500], high: [8500, 11500] }, 42: { t: [.06, .1] }, 46: { t: [.35, .6] }, tom: { f: [66, 88], up: [.4, .7], t: [.5, .85], skin: [.3, .5], hot: [1.4, 1.9] } },
// a game console: noise and a dive, nothing else
console: { 36: { f: [45, 62], up: [200, 340], fast: [.025, .05], snap: 0, t: [.1, .18], click: [.05, .15], hz: [2500, 5000], hot: [3, 4.5] },
  38: { f: [[180, 240], [360, 480]], t: [.03, .05], shell: [.1, .3], wires: [.09, .18], low: [700, 1400], high: [9000, 14000], hot: [1, 1.2] }, 39: { n: 1, apart: .01, f: [1500, 2400], q: 1, t: [.06, .1], tail: .5, high: [9000, 13000] },
  37: { f: [[1500, 2200], [750, 1100]], t: [.02, .03] }, hat: { squares: 0, base: [1.2, 1.8], low: [7000, 9500], high: [13000, 16000] }, 42: { t: [.02, .045] }, 46: { t: [.1, .2] }, tom: { f: [90, 120], up: [1, 1.8], t: [.12, .2], skin: [0, .05], hot: [2.5, 3.5] } },
```

I ran a prototype of nine such kits through one kick, one snare, one clap and one hat function. Measured: kick 20 dB down after 0.09 s (linn) to 0.62 s (long 808), snare spectral centre 2.2 to 5.5 kHz, closed hat 7.5 kHz (squares) to 11 kHz (metal) [M]. So parameters alone are enough to make kits that differ clearly.

### 2.4 Which family for which genre

Sourced: house = 909 (Larry Heard's own account [S18]; M1 percussion layered over 909 kits [S19]); acid techno = 909, 808, 707, 606 [S20]; old trance = 909 for most drums, 707 for congas [S21]; synth pop = DMX, LM-1, LM-2, TR series [S22]; drift phonk = 808 cowbell, distorted 808, hard kit [S23]; breakcore = a chopped break [S24]; Soviet electronic groups = Yamaha RX-11, Korg and Boss boxes, Oberheim, a Roland before that [S25]. The weights are in section 6.

---

## 3. Sovietwave

### 3.1 What the people who make it use

- **Kim & Buran** (one of the acts that started it), three interviews [S26, S27, S28]: **Roland Juno-106**, bought in 2004, which by his own words shaped the sound of the project; **Yamaha CS-5** and **Alisa** (Soviet single-note synth) for "classic space leads in the style of 1970s space disco"; **Elektronika EM-25 as string machine**; Korg MS-2000 and microKorg; **bass guitar and guitar played live**; drums mostly **sampled from 1970s disco and funk records**; a sterile sound avoided on purpose. Influences named: Zatsepin's score for *The Mystery of the Third Planet*, Jarre, Space, Zodiac, Artemyev, Vangelis, Perrey.
- **Molchat Doma** (the best known act, on the post-punk side): cheap bass guitar, Epiphone guitar, free plugins and samples on the first albums [S29]; later Prophet-5, Minimoog, Juno-106, DX7, D-50, and drum machine sounds from samples [S30].
- **Moscow electronic groups of the 1980s, the thing it imitates** [S25]: Korg Poly-800 and MS-20, Juno-106, TB-303, then DX7, DX21, DX100, Yamaha RX-11, Vermona, Casio, FAEMI and Lel organs, Polivoks.
- **Snare** (looked for on 2026-12-25): no source describes it. Kim & Buran's sampled disco and funk drums and the coarse 1980s samples of Soviet machines (a pack of nine: payhip.com/b/2JidZ) both mean short and dry. Gated rooms belong to western synthwave.
- Track made with only Soviet instruments [S31]: **Polivoks = bass** and effects, **Alisa 1377 = leads**, **RMIF Opus = strings and chords**.
- **Artemyev**: EMS Synthi 100 and the ANS [S32]. That is the slow, gliding, filtered side of the genre.

The Polivoks in numbers [S33]: two oscillators, 12 dB filter, lowpass or bandpass, harsh and distorted; the review calls it excellent for aggressive bass and **not** a strength for leads.

### 3.2 How it sounds, by role

| Role | Sound | How often |
|---|---|---|
| Main tune | single-note analog lead, two saws a few cents apart, filter half open with audible resonance, glide 60 to 90 ms, late vibrato 5 Hz (`space`, new); or a near-sine whistle with glide (`whistle`) | typical |
| Second tune | Juno-like poly synth or pulse lead with chorus | typical |
| Answers, slow counter tune | string machine an octave up | typical |
| Arpeggio | short, dry sequencer pluck in eighths or sixteenths, little treble | typical |
| Pads | string machine, Juno pad with slow attack, a distant choir | typical |
| Bass | saw plus sub, filter low, pulsing eighths or octaves; sometimes a real bass guitar | typical / sometimes |
| Digital keys and bells (DX7, D-50) | from 1985 on they were there, so allowed | sometimes |
| Flute, theremin-like whistle | from the film scores [K] | rare to sometimes |
| Radio voices, call signs, static, tape hiss | samples of radio and speeches are typical [S34] | typical |

Tempo 70 to 110, minor or dorian, "understated kick and snare, soft hats, space over punch", soft transients and limited treble, spring or plate reverb, gentle chorus, wow and flutter [S35]. Ours: 84 to 112 bpm, fine. The synth pop it quotes ran 125 to 140 [S36]: no need to follow.

### 3.3 Chorus, strings, tape: numbers

- **Juno chorus** [code S37, measured on a Juno-60]: dry plus one delay per side, triangle, 1.66 to 5.35 ms, right side inverted; mode I 0.513 Hz, mode II 0.863 Hz. That bends the wet copy by +-6.6 cents (I) or +-11 (II) (my conversion). Ours in `analog.js` swings +-34 % around its middle with the sides a quarter turn apart; the Juno's is **+-53 % around 3.5 ms with the sides half a turn apart**. Side signal of a Juno pad then: -5 dB against the middle, `supersaw` -8 [M].
- **String machine**: all notes together through three delays, each a third of a turn after the other, with one slow and one fast swing [S38]. The sources give no rates; commonly used values are 0.6 and 6 Hz [K]. Saw at 8' and 4', highpass about 200 Hz, attack 0.1 s, release 0.5 s [est].
- **Tape**: the present waver (0.47 Hz, 7 to 13 cents, flutter 2.6) is in a believable range [est]. Let the leads through it, not the bass. Lowpass over everything at 9 to 12 kHz, dealt per song.
- **Reverb**: 2 to 3 s plate for leads and snare next to the present 5.5 s space for pads [est].

### 3.4 What would sound wrong

Hammered dulcimer, vibraphone, marimba, glockenspiel; solo violin or cello as the lead (film strings are a section, not a soloist); a bell pad doubling the chorus; seven wide saws (`hyper`, bright `supersaw`): that is trance after 1997; sidechain pumping; reese or sliding 808 bass; trap hats; a punchy, loud kick; a gospel organ. The first group is partly taste [K], the rest follows from the dates of the gear above and from [S35].

Concrete, in `cast.js`: `loose: { fantasy: .95, violin: 1, cello: .8, flute: .6, epiano: .6, square: .3, wire: .4 }` and `struck: .05`. In `genres3.js` the later choruses are always doubled by `fantasy`; the cast must catch that too (it does once `fantasy` is loose). The genre never plays a `chords` part, so its chord choice (`epiano`) is shown to the listener without being heard.

---

## 4. Basses

Ranges are for dealing one set per song. `det`, `cut`, `dec` etc. are the knobs `cast.js` already turns.

| Type (patch) | Sourced settings | Change to what exists | Genres |
|---|---|---|---|
| **Saw + sub, Juno** (`sawbass`) | Roland's own synthwave bass: saw full, sub 60 to 70 %, cutoff 20 %, envelope to filter 30 to 50 %, filter decay 71 of 255, sustain 0, amp sustain 100 %, chorus off [S39]. House version: saw full, square 75 %, sub 45 %, cutoff 50 %, envelope 75 %, decay 15 %, chorus on its slowest setting [S40] | fine. Amp sustain up to `[.6, 1]`. Chorus (mode I, only above 150 Hz) in half of house, synth pop and sovietwave songs | synth pop, sovietwave, house, dance pop, anime, trance |
| **Two saws an octave apart** (new knob setting of `sawbass`) | "Dancing On My Own" remake: two saws an octave apart, tiny detune, cutoff 400 Hz with key tracking, decay 0.66 to 0.74 s, no sustain [S41] | deal `mix` = [1, 0, .2] plus a saw at -12 | dance pop, synth pop |
| **FM "Lately / Solid Bass"** (`fmbass`) | TX81Z algorithm 2: op 3 (ratio 1, level 71, half-sine wave) and op 4 (ratio 1, level 79, feedback 7) both push op 2 (ratio .5, level 74), which pushes op 1 (ratio .5) [code S42, S43]. Velocity turns the modulators, not the carrier [S43] | **replace the wiring**, see below | synth pop, dance pop, anime, house, 1990s garage |
| **Minimoog pluck** (`rubber`) | cutoff about 120 Hz, resonance 25 %, envelope 60 %, decay 0.2 s; or decay 0.4 to 0.6 s, sustain 0. Resonance takes bass away [S44, S45] | `res` .55 → deal .2 to .4, `close` .12 → deal .15 to .45 | synth pop, sovietwave, trance, phonk (rare) |
| **Reese** (`reese`) | two saws at +-0.30 semitones, milder +-0.15; lowpass 650 Hz, resonance 14 % [S46]; another: +-0.27 semitones [S47]. Origin: a Casio CZ, 1988 | detune now +-14 cents → base +-22, `det` .7 to 1.4 (15 to 30 cents). Cutoff is right (718 Hz at E1). Sine below 90 Hz in the middle, saws highpassed there | liquid, breakcore, deep house (rare) |
| **Organ of house** (`organbass`) | four recipes for the same sound: triangles at 16', 8', 2' about equally loud, decay 36, sustain 28, a little noise [S48]; triangle plus square 19 semitones up, cutoff 300 Hz, 24 dB, short decay, noise click [S49]; saw/triangle 32' + square 4' + triangle a fifth up [S50]; pulses 0 and +31 semitones, cutoff 40 %, filter decay 250 ms [S51] | deal `mix` from four registrations: [1,.9,0,0,0,.8], [1,0,.5,0,0,0], [1,0,0,0,.9,0], [1,.55,.28,.24,.16,.12]. The upper stops are too soft now | house, dance pop |
| **Pulse / square sub** (`pulsebass`, `roundbass`) | tech house: one square 16', sub, cutoff 80, envelope 45, both decays 60 of 255 [S39]. Liquid: a slowly pulse-width-modulated square through a lowpass [S52] | `roundbass` has -22 dB above 300 Hz, the darkest of all [M]: on a phone it vanishes. Raise `drive` to 3.5 to 5 or the saw to .5 | acid, liquid, house, arcade |
| **Triangle of a console** (new) | the NES bass is a triangle without any volume control [S53], in 16 steps [K] | `osc: [['tri16', 0, 0, 1, .5]]`, value rounded to 1/7.5, no filter, amp [.001, 1, 1, .01] | arcade |

**FM bass, correct wiring** (tested: centre 296 → 99 Hz, -6 dB above 300 Hz at the start, -11 after 0.3 s [M]). `w` = the angle of the note, `d(x) = exp(-t/x)`, `k` = the strength from `deep`:

```js
op4 = Math.sin(2 * w + .9 * op4);                                              // ratio 1 against .5, bends itself
op2 = Math.sin(w + k * (1.1 * d(.16) * Math.max(0, Math.sin(2 * w)) + 2.2 * (.1 + .9 * d(.2)) * op4));
y   = Math.sin(w + k * 1.5 * (.25 + .75 * d(.5)) * op2) * amp;                 // amp: 2 ms attack, decay .55 s to .25
```
The indexes 1.1 / 2.2 / 1.5 are my conversion of the levels 71 / 79 / 74 (0.75 dB per step, 4 pi at 99). The times are estimates. Deal per song: index x 0.7 to 1.4, `d` x 0.7 to 1.5.

---

## 5. New melodic instruments

What `analog.js` already covers well: `poly` (Juno), `reed` (pulse lead), `seq` (sequencer pluck), `keys` (DX7 E.PIANO 1), `whistle`, `stab`, `vowel`, `chip`, `stack`. Three corrections:

- **`keys`**: the DX7 ROM patch is ratio 14 at level 58 for the tine, and two 1:1 pairs at levels 89 and 79 detuned +-7 for the body [code S54]. Ours has the same ratios. Good. Deal the tine index .1 to .5 per song: that is the difference between glassy and warm.
- **`chip`**: the console only has pulse widths of 12.5, 25 and 50 % (75 sounds like 25) [S55]. Ours is always 25. Deal one of the three per song and part: melody 25 or 50, second voice 12.5. Vibrato and volume should move in steps of 1/60 s, volume in 16 steps [K].
- **Chorus** as in 3.3.

New ones. The first six are rows for `PATCH` in `analog.js`. I ran them in a scratch copy at A4 (basses at E1): no NaN, no jump at the loop seam [M]. I cannot hear them.

```js
warm:     { osc: [['saw', 0, 0, .7, .5], ['pulse', 0, 4, .55, .5, .5, .22, 2], ['square', -12, 0, .15, .5]], cut: [1500, .4, .8, .8, 1.6], res: .1, amp: [.45, 1, .9, .7], juno: [2], loop: 4 },
stringer: { osc: [['saw', 0, 0, .6, .5], ['saw', 12, 0, .4, .5]], cut: [5200, .25, 0, .3, 1], res: 0, amp: [.12, 1, .95, .55], hp: 220, ensemble: [3, 30], loop: 5 },
space:    { osc: [['saw', 0, -5, .9, .45], ['saw', 0, 5, .9, .55], ['tri', -12, 0, .25, .5]], cut: [800, .6, .9, 1.1, .5], res: .42, amp: [.012, .8, .85, .16], vib: [10, 16, .35], drive: 1.1, juno: [1], loop: 2 },
phase:    { osc: [['cz', 0, -3, .9, .4], ['cz', 0, 3, .9, .6], ['square', -12, 0, .15, .5]], sweep: [6, 2.2, .3], cut: [7000, .3, 0, .6, .5], res: 0, amp: [.003, .6, .7, .06], vib: [11, 14, .3], juno: [1], loop: 2 },
hoover:   { osc: [['pulse', 0, -8, .8, .35, .5, .38, 10], ['saw', -12, 0, .6, .5], ['pulse', 12, 9, .4, .65, .5, .38, 11], ['saw', 0, 12, .5, .6]], fall: [5, .06], cut: [3600, .3, .5, .6, .4], res: .1, amp: [.004, 1, .95, .1], drive: 1.3, juno: [2], loop: 2 },
```

New fields they need:
- `juno: [turns per loop]`: out = .75 x dry + .75 x middle signal delayed by 1.66 + 3.69 x tri(turns) ms, right side half a turn later.
- `ensemble: [slow turns, fast turns]`: no dry; three taps at 5.5 + 2.2 sin(slow + k/3) + .32 sin(fast + k/3) ms, k = 0, 1, 2; left gains .8 .5 .2, right .2 .5 .8. With `loop: 5` the turns 3 and 30 are 0.6 and 6 Hz.
- `cz` wave: `u = p - floor(p); y = (1 - u) * sin(TAU * r * u) * 1.6`, with r falling as `sweep: [from, to, seconds]`. This is the Casio CZ's resonance trick [K]: it sounds like a hard-synced oscillator and has no jump, so it needs no oversampling.
- `fall: [semitones, seconds]`: starts that much too high and settles. `hp`: highpass instead of the fixed 22 Hz.

| Instrument | What it is | Common in | Already covered? |
|---|---|---|---|
| 1 `stringer` | string machine (EM-25, Opus, Solina) | sovietwave (first choice for pads and slow second tunes), house pads, synth pop | no; `strings` is an orchestra |
| 2 `warm` | Juno pad with slow attack | every electronic genre as an alternative to `supersaw` pads | no |
| 3 `space` | CS-5, Alisa, Minimoog lead. **Better as a sliding `MONO` row**, see below | sovietwave, synth pop, sometimes trance breakdowns | `wire` slides but is bright and distorted |
| 4 `phase` | hard-sync / CZ lead with a sweeping vowel | anime, synth pop, acid, trance (rare) | no |
| 5 `hoover` | Alpha Juno: PWM saws an octave apart, heavy chorus, pitch falls into place [S56, S57] | acid (sometimes), breakcore (rare), trance (rare) | no |
| 6 `lately` | section 4; also good above C3 as a short key sound | synth pop, dance pop, house | replaces `fmbass` |
| 7 `choirhit` | `choir` cut to 0.25 s with 0.12 s release, as chord stabs: the "ohs" that a phonk tutorial uses for its second melody [S58] | phonk, house, trance, breakcore | `choir` exists, only played as a pad |
| 8 `pizz` in trance | the old trance pluck was a pizzicato patch of the Roland JV-1080 / JD-990 [S21] | trance, verse and arpeggio, 10 % | exists, unused there |

`space` as a row for `MONO` in `club.js`, so that it glides (tested in a copy of `slide()` without the glide itself, centre 1046 → 540 Hz, beats of about 5 dB [M]):

```js
space:   { saws: [[-5, .9], [5, .9]], squares: [], open: [700, .6, 1.8], env: [.6, .5], hold: .45, res: .45, follow: .7, glide: .075, vib: [5.2, 16, .35], dirt: .9, level: [3, .9], release: .16 },
```
`slide()` returns the same signal left and right. Put the Juno chorus on it in `fx.js`, or it will be the only thing in the middle.

---

## 6. Evidence and weights for each genre

Percent, each line adds up to 100. "struck" = one of vibes, marimba, dulcimer, crystal, glock. `own` = the kit the genre has now. Evidence first, then the table.

### Synth pop
Lead of stacked saws, 4 voices, 24 dB lowpass; pulse or FM bass in octaves; DX7 electric piano; up-and-down arpeggios with ping-pong echo; DMX, Linn or TR drums, gated snare [S22]. Typical: poly synths, FM keys. Sometimes: synth brass, vocal-like pads. Rare: bells.
- lead: reed 16, poly 14, wire 14, square 12, brass 12, hyper 8, space 8, vowel 6, phase 5, keys 5
- verse: keys 18, reed 16, poly 16, epiano 12, square 10, whistle 8, vowel 8, chip 6, struck 6
- other: seq 18, poly 16, reed 14, keys 14, stringer 12, whistle 10, brass 8, crystal 8
- arp: seq 50, chip 15, square 10, poly 10, pluck 10, crystal 5
- chords: poly 35, brass 18, keys 17, stab 10, epiano 10, pluck 5, piano 5
- pads: warm 35, stringer 25, supersaw 20, choir 10, halo 10
- bass: sawbass 25, pulsebass 22, lately 22, rubber 16, synbass 10, roundbass 5
- kit: linn 34, gated 18, dmx 14, seven 14, eight 10, own 5, nine 5

### Dance pop
A well documented hit: bass of two saws an octave apart (section 4); arpeggio of 5 detuned saws, cutoff 900 Hz, filter decay 265 ms, sixteenths on **root and fifth only**, echo 200 ms; pads of 3 to 5 saws at 2 kHz; a square pluck with 85 ms decay for the late tune [S41]. From the 2010s supersaw leads and heavy sidechain [S59]. Typical: plucks, supersaws, house piano. Rare: bells.
- lead: hyper 24, pluck 16, stack 12, vowel 12, wire 12, brass 8, reed 8, stab 8
- verse: pluck 20, vowel 16, keys 14, epiano 14, reed 12, whistle 12, poly 8, struck 4
- other: pluck 18, vowel 18, stack 16, seq 14, whistle 12, brass 12, keys 5, crystal 5
- arp: pluck 50, seq 40, chip 5, stab 5
- chords: piano 40, stab 25, poly 20, pluck 10, organ 5
- pads: supersaw 45, warm 25, halo 20, stringer 5, fantasy 5
- bass: sawbass 30, lately 20, synbass 14, organbass 12, rubber 12, roundbass 12
- kit: nine 50, own 25, linn 10, seven 10, eight 5

### Trance
Leads from JP-8000/8080, Nord Lead, Virus, Supernova; pluck from the JV-1080 pizzicato; Juno-like basses; 909 drums, 707 congas [S21]. Bass short and between the kicks [S60]. Pluck: saws, low cutoff, short filter decay, no sustain, much reverb [S61]. Rare: struck instruments.
- lead: hyper 44, wire 18, stack 12, pluck 12, reed 8, phase 6
- verse: pluck 40, seq 22, pizz 10, reed 10, whistle 8, poly 5, struck 5
- other: piano 22, seq 18, vowel 14, stack 12, whistle 12, choir 10, fantasy 7, struck 5
- arp: pluck 45, seq 35, acid 20
- chords: piano 45, stab 30, poly 25
- pads: supersaw 40, halo 25, warm 20, stringer 10, fantasy 5
- bass: sawbass 40, synbass 22, rubber 18, pulsebass 12, roundbass 8
- kit: nine 62, own 33, seven 5

### Liquid drum and bass
Rhodes or piano with extended chords, long pads, reese or plain sub, vocals, soulful chopped breaks [S62]. One full walkthrough: chopped soul piano lowpassed at **347 Hz**, a **bell one-shot as the counter melody** with a quarter echo, a PWM square sub, a Think break on top [S52]. So a bell is right here now and then.
- lead: epiano 20, whistle 14, flute 12, vowel 12, keys 12, reed 10, poly 10, struck 10
- verse: epiano 22, keys 18, whistle 14, vowel 14, poly 12, flute 10, struck 10
- other: seq 22, vowel 18, keys 14, whistle 12, crystal 10, flute 8, stringer 8, poly 8
- arp: seq 40, pluck 30, keys 15, crystal 8, dulcimer 7
- chords: epiano 34, piano 22, keys 15, poly 15, grand 14
- pads: halo 35, warm 30, supersaw 15, choir 12, stringer 8
- bass: reese 42, roundbass 33, pulsebass 15, synbass 10
- kit: own 100 (the break, with the dealt speed, squash and treble)

### Arcade
The console has two pulses, a triangle, noise and short samples [S53, S55]. Chords are arpeggios that change note every 1/60 s [K]. Mallets do not exist there; keep a little for the 16-bit side.
- lead: chip 45, square 25, reed 10, wire 10, organ 5, marimba 5
- verse: chip 45, square 30, seq 12, organ 8, marimba 5
- other: chip 50, square 25, seq 15, glock 5, organ 5
- arp: chip 75, square 15, seq 10
- chords: chip 70, square 30
- pads: none 40, organ 25, warm 20, supersaw 15
- bass: tri16 50, pulsebass 35, synbass 15
- kit: console 35, own 20, box 20, seven 15, eight 10

### Anime opening
**No reliable source found**: searches gave prompt pages of music generators, and Japanese pages did not load. From my knowledge [K]: Roland JV and JD modules, Korg M1, later Virus and JP-8000 leads, distorted guitars, a string section, piano, synth brass stabs, orchestra hits; glockenspiel or bell sparkle on the second half of a chorus is typical, a dulcimer is not.
- lead: hyper 28, wire 18, stack 14, brass 12, violin 10, phase 8, reed 6, struck 4
- verse: keys 18, epiano 14, reed 14, poly 12, flute 10, seq 10, struck 10, whistle 6, violin 6
- other: violin 18, stack 14, brass 14, seq 14, piano 12, whistle 10, crystal 10, flute 8
- arp: seq 45, pluck 40, chip 8, dulcimer 7
- chords (beside the guitars): piano 50, poly 20, keys 15, brass 15
- pads: strings 35, supersaw 30, halo 15, warm 15, fantasy 5
- bass: sawbass 40, lately 22, ebass 20, synbass 18
- kit: own 35, nine 35, linn 12, seven 10, gated 8

### Acid techno
Nearly everything is the 303; drums 909, 808, 707, 606 [S20]. Other tunes are rare: short stabs, hoover, one-note vowels [K]. Mallets: 0 to 2 %.
- lead: stab 22, wire 16, hoover 14, square 12, pluck 12, reed 8, organ 8, vowel 8
- verse: seq 25, square 25, pluck 20, stab 15, reed 15
- other: stab 25, seq 20, vowel 15, pluck 15, square 15, hoover 10
- arp: acid 100
- chords: stab 45, brass 20, organ 15, poly 10, piano 10
- pads: warm 30, supersaw 30, halo 20, stringer 10, choir 10
- bass: roundbass 35 (with more drive), sawbass 30, synbass 15, rubber 10, pulsebass 10
- kit: nine 60, eight 15, seven 13, own 7, box 5

### House (deep and classic)
Juno-60 and TR-909 for "Can You Feel It" by the maker's own account [S18]; M1 "Piano 16'" for chords, "Organ 2" for bass, sometimes tenor sax, finger snaps [S19]; soft seventh-chord keys with echo, subby bass between the kicks, strings, a one-word vocal [S63]; organ pattern with a dotted eighth echo, stab with a quarter echo, reese-like legato bass [S64].
- lead: organ 18, epiano 16, vowel 12, stab 12, poly 12, keys 8, flute 8, pluck 8, whistle 6
- verse: epiano 22, organ 18, keys 14, vowel 12, poly 12, stab 8, flute 8, struck 6
- other: stab 20, organ 18, vowel 16, stringer 14, keys 12, pluck 10, crystal 6, whistle 4
- arp (riff): seq 35, stab 22, pluck 16, organ 15, struck 7, keys 5
- chords: piano 30, organ 22, stab 18, poly 16, epiano 14
- pads: warm 35, stringer 30, supersaw 20, halo 15
- bass: organbass 30, sawbass 22, roundbass 15, lately 13, ebass 10, reese 5, synbass 5, upright 0
- kit: nine 55, own 17, seven 13, eight 10, linn 5

### Sovietwave
Evidence in section 3.
- lead: space 26, whistle 18, reed 15, poly 14, wire 8, square 8, keys 6, flute 5
- verse: poly 20, space 16, reed 16, whistle 14, keys 10, epiano 8, square 8, flute 4, struck 4
- other: stringer 28, space 18, whistle 16, poly 14, choir 10, keys 6, cello 4, crystal 4
- arp: seq 70, pluck 13, square 12, chip 5
- chords: none are played; if some are added: poly 60, stringer 40
- pads: stringer 38, warm 34, choir 12, halo 10, supersaw 6
- bass: sawbass 40, pulsebass 20, rubber 18, ebass 14, synbass 8
- kit: linn 26, seven 18, box 14, gated 14, own 10, acoustic 10 (for the disco drums of [S26]), dmx 8

### Phonk
Drift: pitched cowbell as the main tune, often layered with a synth lead (two wavetables a fifth apart, decay 0.54 s, sustain 0, then distortion and reverb), distorted 808 on every kick, mostly on the root with octave glides, buried and pitched vocals [S23]. Second tune: "ohs" with reverb and echo, everything through one lo-fi effect [S58]. No source names bells; the Memphis side samples horror piano and strings [K]. Both tutorials write in **phrygian**; ours uses minor and dorian (frozen songs, so only a remark).
- lead: cowbell 76, stab 6, reed 6, square 6, vowel 3, seq 3
- verse: cowbell 55, seq 10, vowel 10, piano 10, square 8, stab 7
- other: shade 35, vowel 20, cowbell 15, stab 10, strings 10, piano 5, crystal 5
- chords: brass 35, stab 30, organ 20, poly 15
- pads: strings 30, choir 25, warm 20, supersaw 15, stringer 10
- bass: sub808 100, with dealt settings: knock 12 to 24 semitones, fall time 5 to 14 ms, slide 25 to 60 ms, distortion 24 to 38 dB
- kit: eight 75, own 15, nine 10

### Breakcore (the atmospheric kind)
Drums "comparatively dry and forceful" in the foreground, reverb on the pads only, slow lush pads, bright arpeggios as the hook, spoken samples, deep sub [S65]; reviewers hear "persistent arpeggiated synths" [S66]. That is exactly the listener's remark about the drums. Clean sub under the break, ducked by the loudest snares; slices faded 1 to 3 ms [S24].
- lead: grand 16, whistle 14, vowel 14, keys 12, epiano 10, poly 10, crystal 10, seq 8, violin 6
- verse: grand 18, keys 18, epiano 14, vowel 14, shade 12, whistle 10, poly 6, flute 4, struck 4
- other: shade 28, vowel 18, seq 14, keys 10, whistle 10, stringer 8, violin 6, crystal 6
- arp: seq 40, keys 20, chip 10, phase 10, crystal 10, pluck 10
- chords: grand 35, keys 25, epiano 20, poly 20 (harp 0)
- pads: warm 35, halo 35, choir 15, supersaw 10, stringer 5
- bass: sub808 55, reese 35, roundbass 10. Needs work: this bass is written as sliding phrases (`line`), which only `phrase()` instruments can play
- kit: own 100. Take `chops` and `dance` out of the big room (now -22 and -18 in `space.send`) and shorten their share of the normal room (`send`, now -8 for `dance`)

---

## 7. Wiring notes

- `cast.js` hands on by instrument, not by role. To reach the tables above, the simplest step is a per-genre `loose` for the unwanted ones plus the `tune` weights; exact percentages are not worth a rewrite.
- Pads: treat `supersaw` and `halo` separately (`pads: { supersaw: {...}, halo: {...} }`) and never give both to the same patch, or two layers become one louder one.
- New questions need new dice names (`G('cast pads')`, `G('snare tune')`), as the README says.
- Every new patch needs a calibration run, or it falls back on the row `any`.
- The seven genres of batch b are not frozen, all older ones are. This only changes instruments, not notes: I compared tunes for the same seed with different leads, and besides octave shifts a few percent of songs (up to 6 %) also change notes. `cast.js` avoids that by choosing after the notes are written. Keep it that way.

## 8. What I could not find

CR-78 measurements; sources with numbers for Linn, DMX and 707 pieces; any trustworthy source on 1990s to 2000s anime production; settings behind real drift phonk or breakcore records; string machine LFO rates from a primary source. A fan wiki, a Reverb article on Soviet synths and Roland's 808 specification page refused to load.

## 9. Sources

[S1] Werner, Abel, Smith, TR-808 bass drum model, DAFx-14: https://dafx14.fau.de/papers/dafx14_kurt_james_werner_a_physically_informed,_ci.pdf
[S2] andremichelle/tr-909: https://github.com/andremichelle/tr-909 (AGPL: numbers only, copy no code)
[S3] Mutable Instruments Plaits, drums: https://github.com/pichenettes/eurorack/tree/master/plaits/dsp/drums
[S4] Sound On Sound, bass drum: https://www.soundonsound.com/techniques/practical-bass-drum-synthesis
[S5] 808 snare, measured units: https://norgatronics.blogspot.com/2021/11/808-snare-mutations.html
[S6] io-808: https://github.com/vincentriemer/io-808
[S7] Sound On Sound, snare: https://www.soundonsound.com/techniques/practical-snare-drum-synthesis
[S8] 909 clap thread: https://www.kvraudio.com/forum/viewtopic.php?p=8606994
[S9] Noise Engineering, claps: https://noiseengineering.us/blog/a-really-good-blog-post-krh7g
[S10] Werner et al., TR-808 cymbal, ICMC 2014: https://speech.di.uoa.gr/ICMC-SMC-2014/images/VOL_2/1453.pdf
[S11] MusicRadar, analogue drum sounds: https://www.musicradar.com/how-to/how-to-recreate-classic-analogue-drum-sounds-in-your-daw-and-with-hardware
[S12] TR-808 notes: https://scrapbox.io/0b5vr/TR-808
[S13] search summary of https://perfectcircuit.com/signal/1980s-drum-machines, https://en.wikipedia.org/wiki/Linn_LM-1 and gearspace threads (pages not opened)
[S14] search summary of https://www.perfectcircuit.com/signal/roland-groovebox-history and prismnews.com (pages not opened)
[S15] TR-606 bass drum: https://users.monash.edu/~dschmidt/tr606/bd.html (from the search summary)
[S16] gated reverb guides, search summary: https://ledgernote.com/columns/mixing-mastering/gated-reverb/, https://www.loopmasters.com/articles/2928-Gated-Reverb-Tutorial-
[S17], [S22] MusicRadar, 80s pop in 10 steps: https://www.musicradar.com/tuition/tech/10-steps-to-producing-perfect-80s-pop-604018
[S18] Larry Heard on Juno-60 and TR-909 (search summary; another article says Jupiter-6): https://equipboard.com/pros/larry-heard
[S19] MusicRadar, M1 in house: https://www.musicradar.com/news/how-to-create-classic-house-sounds-with-the-korg-m1-and-when-to-use-them
[S20] Acid techno (search summary): https://en.wikipedia.org/wiki/Acid_techno
[S21] old-school trance thread: https://www.kvraudio.com/forum/viewtopic.php?p=7545158
[S23] EDMProd, phonk: https://www.edmprod.com/how-to-make-phonk/
[S24] Orphiq, breakcore: https://orphiq.com/resources/what-is-breakcore
[S25] Moscow electronic scene, a musician's memoir (Russian): https://specialradio.ru/art/id29/
[S26] Colta, Kim & Buran (Russian): https://www.colta.ru/articles/music_modern/13087-kim-i-buran-i-sovetskoe-zvuchanie
[S27] Artifex, Kim & Buran (Russian): https://artifex.ru/article/1389/
[S28] Nozh, Kim & Buran (Russian): https://knife.media/kim-i-buran/
[S29] Roland, Molchat Doma (search summary): https://articles.roland.com/a-few-minutes-with-molchat-doma/
[S30] MusicRadar, Molchat Doma: https://musicradar.com/news/molchat-doma-interview
[S31] Matrixsynth: https://www.matrixsynth.com/2026/10/sovietwave-synthwave-with-real-soviet.html
[S32] Artemyev (search summary): https://bigenc.ru/c/artem-ev-eduard-nikolaevich-e9ea52
[S33] Sound On Sound, Polivoks: https://www.soundonsound.com/reviews/formanta-polivoks-synthesizer
[S34] Wikipedia: https://en.wikipedia.org/wiki/Sovietwave
[S35] Melodigging, sovietwave (community page, unclear authorship): https://www.melodigging.com/genre/sovietwave
[S36] Melodigging, Soviet synthpop (same caution): https://www.melodigging.com/genre/soviet-synthpop
[S37] Juno-60 chorus measured: https://github.com/pendragon-andyh/Juno60/blob/master/Chorus/README.md
[S38] string machine ensemble threads (search summary): https://community.vcvrack.com/t/solina-string-ensemble/21785, https://www.kvraudio.com/forum/viewtopic.php?p=2620101
[S39] Roland, Juno basses: https://articles.roland.com/sound-design-creating-juno-basses/
[S40] Attack, Juno-60 house bass: https://attackmagazine.com/technique/synth-secrets/make-a-house-bass-with-the-juno-60
[S41] Reverb Machine, Dancing On My Own: https://reverbmachine.com/blog/robyn-dancing-on-my-own-synths/
[S42] LatelyBass in SOUL: https://github.com/soul-lang/SOUL/tree/master/examples/patches/TX/LatelyBass
[S43] LatelyBass translated for the Reface DX: https://github.com/bhorsting/PSR-Editor/blob/main/public/sysex/RDLP/Reface-TX81Z/TXT/C15-LatelyBass.txt
[S44] MusicRadar, Minimoog-style bass (search summary): https://musicradar.com/how-to/minimoog-analogue-bass
[S45] MusicRadar, Model D bass (search summary): https://musicradar.com/news/master-the-minimoog-model-d-create-classic-bass
[S46] Native Instruments, reese: https://www.native-instruments.com/blogs/blog/reese-bass
[S47] Attack, reese redux: https://www.attackmagazine.com/technique/tutorials/reese-bass-redux/
[S48] Attack, house organ: https://www.attackmagazine.com/technique/synth-secrets/bassline-ready-house-organ-using-diva/
[S49] MusicRadar, Show Me Love organ: https://www.musicradar.com/how-to/classic-house-organ-robin-s-show-me-love
[S50] MusicRadar, M1 organ bass: https://www.musicradar.com/tuition/tech/how-to-create-a-korg-m1-style-organ-bass-sound-642650
[S51] Syntorial, Break My Soul bass: https://www.syntorial.com/preset-recipe/beyonce-break-my-soul-bass/
[S52] EDMProd, liquid: https://www.edmprod.com/how-to-make-liquid-drum-and-bass/
[S53], [S55] NESdev: https://www.nesdev.org/wiki/APU_Triangle (search summary), https://www.nesdev.org/wiki/APU_Pulse
[S54] DX7 ROM1A E.PIANO 1 as text: https://github.com/petersalomonsen/javascriptmusic/blob/master/examples/dx7/dsp/epiano.dsp
[S56] MusicRadar, hoover: https://www.musicradar.com/tuition/tech/how-to-create-a-hoover-sound-in-sylenth1-608251
[S57] Alpha Juno chorus on hoovers (search summary): https://www.musicradar.com/how-to/how-to-design-a-dominator-style-hoover-sound-with-audiorealisms-redominator
[S58] Native Instruments, phonk: https://www.native-instruments.com/blogs/blog/phonk-music
[S59] Melodigging, pop dance (search summary): https://www.melodigging.com/genre/pop-dance
[S60] Native Instruments, trance: https://www.native-instruments.com/blogs/blog/trance-music
[S61] trance pluck guides (search summary): https://www.avid.com/resource-center/how-to-make-trance-plucks, https://www.kvraudio.com/forum/viewtopic.php?p=8802313
[S62] liquid guides (search summary): https://samplefocus.com/blog/how-to-produce-different-dnb-subgenres/, https://www.native-instruments.com/blogs/blog/drum-and-bass
[S63] EDMProd, classic deep house: https://www.edmprod.com/how-to-make-classic-deep-house/
[S64] Native Instruments, deep house (search summary): https://www.native-instruments.com/blogs/blog/how-to-make-a-deep-house-track
[S65] Melodigging, chill breakcore (community page): https://www.melodigging.com/genre/chill-breakcore
[S66] review excerpt (search summary): https://beatsperminute.com/cynthoni-takes-a-sledgehammer-to-the-various-histories-of-electronic-music-on-lvstlove/ and rateyourmusic.com
