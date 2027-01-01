# The instruments, from outside

I rendered every pitched instrument at seven keys and two strengths, every drum of every kit, and a few whole phrases, and measured them before reading your notes. Then I composed 90 version 2 songs (30 made-up bands, three songs each) and counted how they use the bank. I could not listen, so everything below is a measurement, a picture, something I know about the real instrument, or a guess, and I say which.

The short version: the acoustic instruments are more faithful than I expected, in ways that go beyond the average spectrum, and I found no faults in tuning or in the synthesis itself. What I would tell you about is not single instruments but three things that run across them: how they answer to strength, how loud bass notes come out, and which sounds the radio actually leans on.

## What held up

- **Tuning.** Single notes sit within about 3 cents across the keyboard, apart from the pianos' stretch (-6 cents at key 28, +6 at key 96), which is right, and the wide synths. The sections and pads average within a few cents of the note, with a spread of ±10 to ±17 cents for strings and choir.
- **No folded-back harmonics.** For the single-oscillator synths, energy away from the harmonics is 60 to 80 dB down even at key 96. The distortion averages the curve between samples instead of evaluating it at one (`src/fx.js:53-58`), which is the proper cure and rare in hobby code.
- **Details I checked against what I know of the real thing, from memory of the acoustics literature:**
  - Timpani partials at 1 : 1.50 : 1.98 : 2.44 : 2.89, which is the textbook kettle.
  - Marimba 1 : 3.98 : 9.9 and vibraphone 1 : 4 : 10.
  - The bell has hum, prime, minor third, fifth and nominal at 0.5 : 1 : 1.2 : 1.5 : 2, and after two seconds the hum is the loudest, as on a real bell.
  - The acoustic piano's partials are stretched by about the right amount (I get B ≈ 3·10⁻⁴ at middle C and 1.4·10⁻² at key 96), its low E has almost no fundamental, and its top notes ring on after the key is released (release 1.2 s at key 96, 0.2 s at key 84), as a real piano's undamped top strings do. I expected that last one to be missing.
  - The clarinet's even harmonics are 29 dB down in the low register and fill in higher up.
  - Horn and clarinet have next to no vibrato (3 to 5 cents), the violin ±21 cents at 5 to 5.7 Hz, starting late, with cycles that vary 2 to 4% in length. That is how players do it.
- **Winds and brass change colour with strength the way real ones do.** Horn at key 48, harmonic 14: -47 dB soft, -16 dB loud. Trumpet and clarinet are similar.

## Strength changes the tone of some instruments a lot and of others hardly at all

This is the main thing I saw that your notes do not name. Level-matched, soft (40) against loud (110):

| | change in the upper harmonics |
|---|---|
| horn, trumpet, clarinet, trombone | 13 to 31 dB |
| electric piano, marimba, vibes, glockenspiel, acoustic piano from middle C up | 4 to 19 dB, mostly in the attack |
| violin, cello (held note and whole phrase) | 0 to 7 dB |
| nylon guitar, upright bass, pizzicato, electric bass, clean guitar | 1 to 6 dB |
| acoustic kit: kick and toms | 4 dB in 1 to 4 kHz between 66 and 120 |
| acoustic kit: snare, hats, ride | under 1 dB in every band |

For the bowed strings this is in the model: `src/solo.js:30-31` tilts the spectrum by at most 1.8 dB (violin) or 2.2 dB (cello) per octave above 900 or 700 Hz. For the kit it is stated as a measurement (`src/kit.js:1-6`: "The snare keeps nearly the same tone at any strength"), and for hats and ride only length and the stick's click follow strength (`src/kit.js:32-35`, `:47`).

What I know from elsewhere: a harder bow sharpens the string's corner and raises the upper partials, and a cymbal struck harder pushes energy into high frequencies through its own nonlinearity; both are standard results (sources at the end). I could not find a number for violins that I would stand behind, so "0 to 7 dB is too little" is my judgment, not a measurement. For cymbals I am fairly confident: a soft and a hard ride stroke here are the same sound at two volumes.

My guess at what this sounds like: accents on a hi-hat or a string crescendo that get louder without getting more intense, which is one of the things that makes sampled instruments sound sampled. It may be related to the "flatness" Izzie once described, or not; that was fixed and approved, and this is a different measure.

It matters less than it might, because **the radio barely uses strength.** In the 90 songs, 98% of `keys` notes, 92% of `brass`, 89% of `poly` and all `bowed` and `endless` notes fall into one of the four strength steps; strings stay between 43 and 63, choir 41 to 69. The acoustic drummer plays 50 to 80 in rock (kick median 66 in alt rock, 48 in post rock, crash median 14 to 25 in post rock and shoegaze) and has a `mix` of +5 to +10 in most of those genres, which I take to be dB. So there are two ways to read the table above: it does not matter because nobody plays dynamics, or nobody playing dynamics is the thing. A cheap way to find out would be one clip of a hat pattern with accents, as now and with a variant whose wash brightens with strength.

Commands: `node k.mjs` (kit), `python3 c.py` (first table), `node p2.mjs && python3 p2.py` (phrases), `node r2.mjs && python3 w.py` (winds and strings, held notes), `node st.mjs`, `node st2.mjs` (use in songs), all in `experiments/reviews/fable-instruments`.

## Low bass notes come out much louder than high ones

`render()` sets every note to the same loudness, and loudness is measured after a bass cut at 150 Hz (`src/dsp.js:72-77`). A sound that is mostly fundamental therefore gets turned up as it goes down. Plain level of the first 0.4 s, strength 95, after the bank's own levelling:

| | key 52 | key 40 | key 30 | spread |
|---|---|---|---|---|
| sub808 | -15.8 | -9.0 | -4.6 | 11.4 dB |
| tribass | -15.5 | -8.3 | -3.9 | 12.0 dB |
| roundbass | -16.0 | -10.3 | -7.4 | 9.0 dB |
| synbass | -17.8 | -13.5 | -10.5 | 8.0 dB |
| ebass | -19.2 | -17.1 | -12.8 | 7.3 dB |
| slap | -21.5 | -18.1 | -18.6 | 3.6 dB |
| acoustic piano | -22.7 | -22.3 | -23.0 | 1.1 dB |

Below about key 36 the round basses also hit the 0.98 ceiling in `render()` (`src/index.js:94`), so the curve kinks there: the rule wants them louder still and cannot have it.

I am not sure this is wrong. The ear does need more level lower down, and a 12 dB per octave cut is close to the equal-loudness curves at moderate volume (from memory of ISO 226, not checked). But it means a bass line that drops an octave puts about 6 dB more into the compressor and the limiter, and on anything that does not reproduce 40 Hz the low notes disappear anyway. Engineers usually keep a bass even in level, not in loudness. Astra's earlier finding about the 808 starting quiet before a slide is the same measure seen from another side. Command: `node bs.mjs`.

## What the radio's sound is made of

Counting which instruments appear in the 90 songs: hand percussion in 49 (two thirds of its 29,000 hits are the shaker, key 70), the noise `gust` in 46, the `warm` pad in 39, the dance kit 37, choir 31, the rack of drum machines 31, the acoustic kit 26, then whistle, pluck, stringer, poly, strings and halo at 22 to 24. Of the orchestra: flute 14, horn 13, cello 10, clarinet 7, trumpet 5, violin 3, trombone 3 (eight notes in all). Timpani appeared in none of them.

So the instruments with the most acoustic work in them are the ones a radio listener hears least, and the sound of the radio is pads, machines and a shaker. That is not a fault, and synths have no "real" to be faithful to. But if the question is where another day on instruments would be heard, I would look at the shaker, the `warm` pad and the choir before any orchestral instrument. I had nothing to say against any of the three from pictures; the shaker even gets darker when played softly (`src/station.js:57`), which the acoustic hats do not.

## Sounds that repeat exactly

Every held sound loops, and for synths that is true to the machine (a chorus turns at a fixed rate). Two places where it is not: the wire in the wind repeats every 6.0 s and the guitar cloud every 2.97 s, and in the 90 songs 67% and 63% of their sounding time is in notes longer than one pass, some as long as 74 s. Wind that comes back identically twelve times is the opposite of what the instrument is about. Whether it is audible under the rest of an ambient song I cannot tell. Strings and choir loop at 4.0 s but only 11 to 12% of their time is past the first pass. Command: `node st3.mjs`.

## Small things

- **Mono.** Left and right summed, the crystal bell loses 3.5 to 5 dB and the acoustic kit's tambourine 7.6 dB (the two-sample offset between the overheads, `src/kit.js:71`, lands on its main frequency). Cymbals lose 3 dB, which is normal. Only matters on a phone speaker; `python3 c.py`.
- **The cast bell** has eleven partials, the highest at 6.8 times the note, and no clang: at middle C nothing above 1.8 kHz. It reads as a bell struck with something soft. Fine if wanted.
- **The acoustic guitar** is plucked at about a quarter of the string for every note unless a song says otherwise (`src/instruments.js:68`), so harmonics 4 and 8 are 20 to 45 dB down at every key I tried; on a real guitar the hand stays put and the gap moves with the fret. An earlier review said something like it of the clean guitar.

## What I did not look at

The drum machines, dance kit, dusty drums and chopped break beyond a table of levels and lengths; the voice-derived sounds; the rooms, echo and amplifier beyond reading them; the settings songs pass to instruments (`how`), so everything here is the default instrument, dry; version 1 genres; the SoundFont; the page as something to play. I did not compare against recordings. The earlier reviews I only skimmed for overlap after I had my own list.

Sources for the two acoustics claims: [Touzé, cymbals](https://perso.ensta-paris.fr/~touze/cymbals.html), [Bilbao, nonlinear shell vibration](https://www2.ph.ed.ac.uk/~sbilbao/cympage.html), [Nguyen and Touzé 2019](https://perso.ensta-paris.fr/~touze/PDF/2019_BaoCT_TaperedCymbals_JASA.pdf), [Wolfe, bows and strings](https://www.phys.unsw.edu.au/jw/Bows.html), [KTH, acoustics of violin and guitar, part 8](https://www.speech.kth.se/music/acviguit4/part8.pdf).
