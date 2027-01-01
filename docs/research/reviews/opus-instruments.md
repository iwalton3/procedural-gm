# The instruments: a first look from outside

Marks: [ran] I computed or measured it, [read] seen in the code, [known] from research, with source, [taste] opinion.
I cannot hear. Every "one hears" is a conclusion from numbers and from how such sounds are usually perceived. There are listening pairs for the points where ears must decide (section 6).
Paths are relative to CODE. My scripts are in review/work-instruments.

## 1. How it works

1. Every instrument is a function (key, strength, take) that returns a finished sound, like one sample of a sampler that is computed instead of recorded (src/index.js:80). "Take" is the how-manieth stroke, so that repeats can differ.
2. Strength changes the colour only; loudness is applied later. There are four strength steps, the acoustic piano has eight (index.js:58).
3. The building blocks are few: dying sines (dsp.js, `ring`), noise in seven bands that each die at their own speed (drums.js:10), looped wave cycles for ensembles (instruments.js:114), analog-style oscillators and filters (analog.js:39), and a "body", hundreds of small resonances that make a moving pitch flicker (dsp.js:96).
4. Three depths of modelling stand side by side:
   - Physics that is really run: the acoustic piano computes hammer, string and soundboard (grand.js:39-70).
   - Physics as a formula: guitars know pick, pickup, stiffness and string (guitars.js:14); the electric piano is a tine before a magnet (instruments.js:37).
   - Tone curves fitted to recordings: soloists (solo.js:29), acoustic kit (kit.js), upright bass, vibraphone (struck.js).
5. Soloists do not play notes but phrases: line() computes a whole phrase with slides, bow changes and vibrato (solo.js:112). touch.js decides where to bow anew.
6. Guitarists have a left hand: frets.js:54 finds strings and fingerings a hand can hold; hands.js adds hammer-ons, pull-offs, slides.
7. memory.js adds what depends on several notes: pedal, strings that ring along, hi-hats half closed, the vibraphone's one motor.
8. stream.js places the finished sounds in time, keeps the latest 160 MB, and hands groups to fx.js: ducking, distortion, echo, rooms, loudspeakers.
9. Songs may set the knobs of synths, drum machines and loud guitars, and artists own such settings with a little drift (radio/v2/artist.js:117).

What this approach can do: many exact instruments, no downloads, no two artists' synths alike, 45 seconds of a song in 1.4 to 5.6 seconds of work [ran]. What it cannot do well: anything that happens *between* sounds or *after* they were computed. A finished note cannot react to the next one, change colour while it is held, or share a machine with its neighbours, unless somebody writes an exception. Most of section 3 comes from that one property.

## 2. What it does well

1. **The acoustic piano is the best thing here.** At middle C the share of energy above 2 kHz goes from -52 dB (very soft) to -22 dB (very loud); the tuning is stretched as on a real piano (-3 cents at the bottom, +11 at the top); notes fall fast, then slowly (E4: at first 60 dB in 3.4 s, later in 17 s). None of it is painted on, it follows from the model [ran].
2. **The guitar player.** Fingerings, strings that stop when struck again, doubled takes a few cents apart, the whole chord through one amplifier. Notes distorted together growl together; most cheap guitars fail there [read].
3. **Clean synthesis.** I looked for aliasing (false tones from too few samples, the usual fault of home-made synths). Up to key 91 what lies below the note is at least 46 dB down in all 24 lead, pad and stab sounds I tried but `hoover`, which this test cannot judge. The distortion (fx.js:51) avoids it properly too [ran].
4. **Drums by bands.** Each band of noise with its own decay is simple and gives believable shapes: the crash needs 3.1 s to fall by 30 dB at 2 kHz and 1.8 s at 14 kHz [ran].
5. **Machines with real numbers.** The 808 hat uses the six frequencies of the original (rack.js; confirmed in Werner, Abel, Smith, ICMC 2014), the big saw uses the measured detuning of the JP-8000, the chorus the measured delays of a Juno (those two from memory) [known].
6. **Phrases instead of notes for soloists.** It is the right decision and should spread, not shrink.
7. **The mixes are sane.** Commercial music falls by about 5 dB per octave from 100 Hz to 4 kHz (Pestana et al., AES 2013). Here: post rock -4.0, shoegaze -4.3, breakcore -4.5, phonk -5.7, house -6.6, pulse -7.2. 93 songs, three passages each [ran].
8. **Strength steps are fine.** I expected audible jumps between only four steps. Neighbouring steps mostly differ by 0.5 to 2 dB across the bands, at most 3.6 dB (electric bass). More steps would be wasted work [ran].

## 3. What could be stronger, most audible first

**1. The chorus sits inside every note, so some keys always begin hollow.**
Now: analog.js:57 gives each single note its own chorus (club.js:48), whose slow movement starts at the same place at every stroke. A chorus mixes the sound with a delayed copy, which cancels some frequencies. At the start the delays are 1.66 ms left and 5.35 ms right, and those cancel 301 and 280 Hz: exactly C#4 to E flat 4.
Heard: with `poly` D4 begins with its lowest partial 15 dB below the trend of the other keys, every time, in every song of every artist. Without the chorus it is 6. For `warm` 14 and 3, `reed` 11 and 1, `vowel` 10 and 1 [ran, cause.mjs]; what remains is point 3. The other partials stay, so the note is not much quieter (1 to 5 dB for the ear), but thin. One house song (qmw5 1 3) has 530 of its 1400 `poly` stabs on those three keys, 0.18 s each, so the note is over before it fills. Ten patches do this; `warm` is in 37 of 93 songs, `poly` in 19.
Instead: chorus once per instrument in fx.js, after all its notes, with a movement that follows song time. That is also how the real machine is built. I tried it on that song. Now every key has its own error of up to 7 dB, and it never changes. With one shared chorus the strokes of a key differ, and D flat and E flat are no longer the weak ones (spread of the key averages 4.3 -> 3.1 dB). With point 3 on top: 1.9 [ran, bus.mjs, bus5.mjs].
Tell: the same measurement, and the pair `poly_stem_*`. Effort small to medium. Very sure of the cause, fairly sure one hears it. Wrong if nobody can pick the shared version blind, on short chords.

**2. All bands own the same piano, electric piano, drum kit, bass, choir and strings.**
Now: in 58 songs every song had its own knobs for `warm`, `poly`, `rack`, `axe`. The number of different settings for `epiano`, `clean`, `ebass`, `upright`, `strings`, `choir`, `flute`, `cello`: none. For the acoustic kit one (less room), for the piano one (how strongly strings answer) [ran, how.mjs].
Heard: over an hour of radio, guitars and synths change with the band, but the same Rhodes and the same snare keep coming back. Invented artists feel like one session crew.
Instead: give these a `how` as the synths have, and let artists own it (artist.js:117 already does this). The physics makes it cheap. One number of the electric piano, how far the tine stands beside the pickup, turns it from sweet to barking: at 0.1 the octave leads the lowest partial by 13 dB, at 0.9 the lowest partial leads by 15 dB [ran, off.mjs]. That is the screw a technician turns. For the kit: size and tension of each drum, wire length, cymbal set (kit.js uses one `r.fixed` seed per key). For the piano: soundboard seed (grand.js:11), felt, how long since the tuner came.
Tell: play three artists' electric pianos blind; can one say which two songs belong together? Effort medium, one instrument at a time. Sure of the fact, fairly sure of the gain. Wrong if listeners notice no difference between artists even with extreme settings.

**3. The same key on a synth or electric piano is a photocopy.**
Now: one take for all analog patches, pluck, electric piano, organ, pads (index.js BANK). Counted over 38 songs, `poly` was 92 % and `epiano` 76 % bit-identical to the previous stroke of the same key [ran, rep.mjs]. On an analog synth the oscillators run on, so each stroke catches them elsewhere. A real tine still swings when it is hit again. Here each key has one fixed set of start phases (analog.js:47), so for `reed`, `pluck`, `vowel` one key is always fat and its neighbour always thin, even without chorus (14 to 18 dB between the extremes of 28 keys).
Heard: repeated notes and arpeggios stand still, "sampled".
Instead: three to five takes with other phases for analog patches and electric piano. `chip`, `tribass` and `keys` should stay identical, those machines really are. Careful: five takes *with* the chorus left inside the notes only halved the unevenness. The two points belong together.
Tell: spread over keys, and `house_poly_*`. Effort small; costs memory. Sure of the numbers, medium on how much is heard in a full mix.

**4. Four different strokes in music that counts in fours.**
Now: drums go round through four takes, cymbals through two (stream.js:68).
Heard: 79 % of ride strokes, 70 % of closed hats and 60 % of snares are the very same sound as one bar earlier; the drummer becomes a loop [ran, takes.mjs].
Instead: five takes for all pieces, or seven. With five: ride 10 %, hats 24 %, snare 4 %; with seven about 0.
Tell: that share. Effort: one number, a little memory. Very sure of the effect on the numbers, medium that one notices; people do notice repeating noise at such speeds when it is exact (Guttman and Julesz 1963, as reported in Warren et al. 2001).

**5. The string section has no bows.**
Now: `strings` is a pad of eleven looped players (instruments.js:145). Its bow noise lies 49 to 54 dB below the tone; the project's own solo violin has 34 to 37 at the same keys. At A3 and E4 it is also 13 and 8 dB darker than the soloist at 8 kHz. All players begin every chord note within a twentieth of a second, and at each join of a tune the level dips by 6 to 9 dB [ran].
Heard: a string machine, not people. In 22 of 93 songs.
Instead: first raise the noise by about 16 dB (one number in line 150; I got -35 to -38 dB). Then let real tunes be played by four to six soloists with line(); different "makers" of violins exist already (solo.js). Six violins for 12 s cost 0.5 s of work against 0.16, and dipped by 2 to 7 dB.
Tell: `line_*` and `easy_strings_*`. Effort: noise small, players medium. Sure about the noise, less sure that six soloists beat the pad when they sit far back in the mix.

**6. Every note of the clean guitar has the same hole.**
Now: garage.js:22 puts pickup and pick at a fixed *share* of the string. In all 37 notes the fourth partial is missing by about 21 dB (varying only 2.6) [ran]. On a real guitar the pickup stays where it is while the string gets shorter, so the hole wanders. `axe` does it right (guitars.js:16). The electric bass has the same fault (garage.js:15).
Heard: a vowel that moves along with the tune, slightly toy-like. `clean` is in 22 of 93 songs.
Instead: take over the centimetres of `axe`. In my try the fourth partial varied by 5.4 dB and the third by 5.3 instead of 1.9.
Tell: `postrock_clean_alone_*`. Effort small. Sure of the physics; medium on the size of the effect.

**7. Between the notes there is nothing.**
Now: no finger squeak, no wind player who takes a breath, no key or damper (only the dusty kit has a felt knock), no string buzz. Every keyed note ends in the same way, all partials fading equally (stream.js:107); real dampers take the treble first.
In quiet songs hardly anything but cymbals, shakers and rain reaches above 6 kHz. In one pulse song, around 8 kHz: shakers -26 dB, vibraphone -65, choir -109, against the middle of the mix [ran, contrib.mjs].
Heard: close, sparse songs (ambient, pulse, lofi, easy) sound clean in the wrong way, as if nobody were in the room.
Instead: a small "handling" layer, driven by what the code already knows. fingers() returns how far the hand travels, which is just what decides a squeak. Phrases know where a flutist must breathe. And a damper: a filter that closes in the last 0.1 s of a release.
Tell: solo passages with and without, at the same loudness. Effort medium. Fairly sure for solo guitar, flute and piano; useless in shoegaze. Too much of it is worse than none.

**8. The basses have no hands.**
Now: played() gives fingers to `clean` and `guitar`, bows to strings, nothing to `ebass` and `upright` (radio/v2/players.js:6). No slide, no ghost note (a damped stroke felt more than heard), no legato. The upright has -50 dB at 2 kHz even in its first 80 ms, the electric bass -24 [ran].
Heard: post rock and easy listening have a living guitarist beside a bass player who types.
Instead: run fingered() and gestures() with BASS tuning (it exists in frets.js:4), and add a finger noise to the upright. The code says the upright was fitted to a recording, so check first how close that microphone was.
Effort medium. Fairly sure.

**9. One Leslie per organ note, and no tremolo at all.**
Now: every organ note has its own rotating speaker, starting at the same angle, always slow (instruments.js:100), its own preamplifier too, so chords never growl. The vibraphone already has one motor for all bars (memory.js), so the idea is known. fx.js has pitch wavering but no tremolo (loudness going to and fro) and no phaser, so the electric piano lacks its two classic companions.
Instead: a rotor and a tremolo beside the chorus of point 1. The organist's great gesture, slow to fast before a chorus, becomes possible, and the composer knows where the choruses are.
Effort medium. Sure about the real instruments, medium about the weight: organ is in 13 of 93 songs.

**10. The FM bass has little bottom.** At medium and full strength its lowest partial is at -23 to -33 dB where the saw bass has -8 to -13 at the same nominal level, because loudness is measured above 150 Hz (dsp.js:73) [ran]. Add a quiet sine underneath, or set basses by their low end. Small effort, rare instrument.

## 4. Directions, best value first

1. **Shared machines.** Move everything that is one box in reality (chorus, rotor, tremolo, amplifier, string machine) out of the notes and behind the instrument. It cures points 1 and 9, makes point 3 cheap, and notes get simpler. Medium cost. This is what I would do first.
2. **Owned instruments that age.** Each artist gets a piano, a Rhodes, a kit, a bass. Then let them have a life: the piano drifts out of tune between two albums, the band buys a new snare for the third, the early record was made in a small room. Real recordings cannot do that; this program can, almost for free, and the careers are there already. The most original thing to do here.
3. **Phrases for everybody.** Extend line() from soloists to basses, string groups, and mono synths. Whoever plays one note at a time should know the last one and the next.
4. **A tuner's bench.** A script that plays every instrument over every key and take and reports what sticks out: a key that starts thin, takes that are identical, a bass without bottom. It would have found points 1, 3, 6 and 10 in a minute. Cheap, and it guards all later work. Its limit: it says "uneven", never "ugly".
5. **Handling noises** (point 7), once 1 and 2 stand.
6. **Would not follow: a full simulation of everything** (bowed strings, drum skins and winds as running physics), or small neural networks trained on recordings. Tempting because the piano shows how good physics can be. But a piano is struck once and then left alone; bow and breath need a player model that corrects itself at every moment, such models squeal easily, and they are hard to steer from a score. The fitted curves plus phrases are the better bargain. The same goes for more instruments: there are 85, and depth is what is missing.

## 5. What I would cut or make simpler

- The rack stores four copies of each stroke that are identical to the last bit, because takes are counted but not used (stream.js:68, rack.js:62) [ran]. Either one take for all, or, truer, new noise for the 808 and 909 families, whose noise and oscillators run freely, and one take only for `linn` and `dmx`, which really are samples. I tested free-running hats: strokes then differ by only 0.3 to 1 dB per band, so do it for memory, not for sound.
- Three generations live together: `piano`/`grand`, `crunch`/`axe`, `drums`/`dance`/`rack`. If version 2 does not have to repeat old songs exactly, a bright setting of `grand` could replace `piano`, and a setting of `axe` could replace `crunch`.
- Two ways of knowing where a string is stopped (`near` in frets.js for the old guitars, centimetres in guitars.js). Point 6 would leave one.
- Otherwise nothing. The code is dense, but the parts earn their place.

## 6. Not looked at, and what only ears can decide

Not looked at: the singing voices and all instruments made from them (`shade`, `shout`, `scrap`, `announcer`), brass and reeds beyond spectrum and vibrato, harp, timpani, bells, `outside` and `surface` beyond reading, the cut breaks, the older genres' settings, the browser page. I compared with published numbers and with the project's own soloists, never with recordings, so "believable drums" in section 2 means plausible shapes, not verified ones.

Only ears can decide:
- whether the hollow starts of point 1 matter inside a full house mix or only in the bare stem;
- whether the drums' room and the single small kit fit shoegaze and post rock;
- whether more bow noise sounds like people or like dirt;
- how dark quiet songs should be. They fall by about 7 dB per octave, which may be the wish.

Listening pairs, all in review/work-instruments/listen:
- `poly_stem_chorus_in_every_note.wav` / `poly_stem_one_chorus_for_all.wav` / `poly_stem_one_chorus_and_five_takes.wav`: point 1, then 1 and 3 together, dry, the clearest ones
- `house_poly_now` / `_tried`, and `house_poly_alone_*`: point 3, five takes, chorus still inside the notes
- `easy_strings_now` / `_tried`, `easy_strings_alone_*`: point 5, only more bow noise
- `line_section_as_is` / `line_six_violins`: point 5, six soloists on an invented tune
- `postrock_clean_alone_now` / `_tried`: point 6
