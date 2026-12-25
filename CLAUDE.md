# Procedural GM

An experiment in how far sound can get with code alone: a General MIDI bank and singing voices, in plain JavaScript.
docs/DEVELOPING.md has the file map and every command. This file is what those don't tell you.

## Ground rules

- **No samples and no dependencies**, in `src/` or on the page. Recordings may be measured, never shipped, and never copied in as
  tables. A handful of fitted numbers in a formula is fine; a per-note lookup from a recording is not.
- **Izzie's ears decide.** You can't hear. Scores say how close something is to a reference, not whether it sounds good. By the
  scores the drums and piano matched the real sample sets, and Izzie still picked them out as the least convincing.
- So every sound change ends with something to listen to: an mp3 (`tools/mp3.sh`, or before and after in one file) or a control on
  the page, plus one or two specific things to listen for.
- Take Izzie's descriptions as leads and measure them. "Harmonic weighting", "harsh noise" and "a low singer going higher" each
  pointed straight at a real fault.
- When a score and Izzie disagree, Izzie wins. Say what it cost, such as recognizer errors going up.

## Loop

1. Change `src/`, render, and compare with a reference using the same yardstick on both.
2. Run the tests in parallel: `test/bank.test.js` once per `INST=...`, and `test/singer.test.js`.
3. `node tools/build.mjs`, `tools/peaks.sh` (sets each tune's loudness), build again, then `node tools/page-check.mjs` at 1280 and at 390 wide.
4. Update the artifact, and send audio. Rebuild the `.sf2` if a bank sound changed.

The artifact is https://claude.ai/artifact/AD8CEu8rfc6UZHXME4McAB (slug `4a939b44-24fc-46d3-b3c6-bdc05dc62570`). It is **public** and
shared with a friend. Izzie has said to update it with whatever changes we make, so don't ask each time. Do check that the built
page holds no names or local paths first.

## Traps

- **New file in `src/`?** Add it to `MODS` in `tools/build.mjs`, after whatever it imports. The bundler reads one-line
  `import { a, b } from './x.js';` only: no renames, defaults or line breaks.
- **Score strings** (`daisy.js`, `formula.js`): phonemes contain spaces, so split entries on "digit, then space". This broke twice.
- **A soloist's part is phrases, not notes.** A tune event with a `line` is played by `phrase()` in one breath. Re-attacking note by note is
  what makes a melody sound like a keyboard.
- **Loops in `solo.js`:** every slow movement must repeat within the loop, and the attack must have fully settled before it, or it clicks.
- **References outside an instrument's range are stretched samples.** `compare.py` only scores the keys in `RANGE`.
- **Volume curves in `plan.js`:** syllable onsets are easy to chop, because consonants start before the note does. Chopped onsets
  sound harsh and cost intelligibility.
- **A throat needs its inaudible resonances** (`full: true` in the pulse voice). Without them everything above 6 kHz collapses and
  breath noise fills the hole. `low` and `high` still have this flaw, hidden under `air()`.
- **A smaller throat alone makes a voice heavier**, since it lifts harmonics 2 to 4. Pair `size` with `light`.
- **Listen the way the page plays.** A render in Node can be clean while the page is not: the page once played 44.1 kHz notes in a 48 kHz context, where
  Chrome converts each note crudely and adds grain only 20 to 30 dB down, and its limiter let peaks clip. `__gm.bounce()` renders a tune through the
  page's own desk; `tools/mp3.sh` uses it, so what gets sent is what the page plays. Never put `loudnorm` on it, which flattens the music.
- **Changing a pulse's spectrum without its phase makes it start before zero.** In `pulse-voice.js` that part must go in front of the pulse (`PRE`), or
  every cycle clicks and the top octave fills with hiss.
- **Hiss is judged against the voice in the same band.** Real singers have 12 dB more voice than breath above 8 kHz. Too little voice there sounds as
  grainy as too much breath. `tools/compare_real.py` prints it.
- **Flat means unmoving.** Check how a held note's loudness and each partial's fade move over time, not just the average tone: `tools/solo.sh -v`.
  Acoustic instruments also need several `takes` of a note. The synths and the drum machine are meant to be consistent.
- **Smooth partials sound like metal, treble in step buzzes.** Izzie heard both (violin "metallic", singer "buzzy") when every average already matched. Real violin
  partials flicker 2 to 4 dB at 10 to 70 Hz, because vibrato sweeps them across a body's resonances. `body()` in `dsp.js` does that. Check with `tools/flicker.py`,
  `tools/bow.py` and `tools/buzz.py`. The Iowa strings have no vibrato, so they cannot show it: use `tools/fetch-vsco.sh`.
- **`VIOLIN`, `CELLO` and `BASS` in `solo.js` also shape the plucked strings.** The bow has its own curves in `BOWED`.
- **The page and `stream.js` are two mixers.** Songs of the library play only through `stream.js`, which also knows `seat` and `seed` per note, `MIX` per song,
  and that a piano string struck again stops its old note. A change to how things are mixed has to be made in both, or be left out of one on purpose.
- **Some loops exist twice**, in JavaScript and in `src/kernels.c`. The JavaScript is the reference and the fallback (`fast.on` is false without SIMD, or where a page's rules forbid WebAssembly).
  Change both, run `tools/kernels.sh` and `test/fast.test.js`. Inside `together()` only `ring()` may touch the buffers. Fast memory is a stack: every `enter` needs its `leave`, and a view into it is
  only good until the space is used again.
- **`src/` files that end up in a service worker share its global scope.** `tools/library.mjs` wraps them in one function; keep it that way.
- **Don't normalise level against vibrato.** It freezes the harmonics, and frozen harmonics sound synthetic.
- **Hold something back when tuning automatically.** `tune.py` reports a verse it never trains on. If that gets worse, throw the
  result away. Never let a search make hiss louder.
- **Deep vibrato fools "strongest frequency" pitch checks.** Average a pitch track instead.
- **Fetch gently.** Zenodo rate limits; `tools/vocalset.py` takes one file at a time on purpose.

## Where it stands

- Singing: `natural` has the best texture. `idol` is that with a smaller throat and lighter folds, and its settings are waiting on
  numbers from Izzie's "Copy settings".
- `piano` is the old additive one and stays as it is. `grand` is the acoustic one: modelled, not fitted, and about as far from the Iowa
  recordings as sampled pianos are from each other (4.4 dB). Change its physics (hammer, losses, board tone), not single notes.
- Orchestra: solo instruments are within about 1 dB of how far two sampled soundfonts are from each other, in their playable range. Harp and
  pizzicato are further off. Izzie on 2026-12-24, over IEMs: orchestra quality "really good", drums a "considerable" improvement, words intelligible. Less good: noise
  "more grainy than expected" on some instruments and voices, a slight "flatness" in tonal instruments, and occasional clipping. All three were traced
  and fixed the same day, and Izzie confirmed: "all the issues are gone and the orchestra and piano sound true to life".
- viola, bass, bassoon, trombone, upright and vibes came later (2026-12-24) and Izzie has not judged them. Closer to the Iowa recordings than the approved
  violin and cello are, except that the upright's knock is weak and the vibes ring as long as Iowa's do with the motor off.
- Bowed strings and voices got a ringing body on 2026-12-24 (`body()` in `dsp.js`), approved by Izzie the same day.
- The drum machine is meant to sound like one: leave it alone. The acoustic kit is within 1 to 4 dB of
  a real kit, except the kick and snare, which are brighter on purpose.
- All five voices now carry real voice up to 14 kHz, with breath 10 to 16 dB under it as in real singers.
- Next: a library of songs and a static demo of mrepo-web that plays them. The plan is in TODO.md.
