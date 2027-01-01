# Lofi hip-hop for version 2 (branch `v2-lofi`, 2026-12-26)

**What is the mood?** It is being alone at night without being lonely: a small, slightly sad memory that is kept safe because it comes back exactly as it was and is never decided.
It is made by refusing to go anywhere: two or four bars of somebody else's old record go round on chords that do not come home, a slow and slightly clumsy drummer keeps you company, and nothing asks you to listen.

## Where that comes from
- Musicology ([Winston and Saywood, IASPM Journal 9(2), 2019](https://doi.org/10.5429/2079-3871(2019)v9i2.4en)): "reflective nostalgia", also for a past the listener never had; a means "to self-regulate alone and to connect with others". 70 to 85 bpm by their own sampling,
  piano most often, then Rhodes, nylon or hollow-bodied guitar; extended chords; "almost universal": loose kick and snare; ducking gives a "wave-like" quality that takes the solid beat away; titles such as "Things will be better by morning".
- [Lofi Today, Organised Sound, Cambridge](https://www.cambridge.org/core/journals/organised-sound/article/lofi-today/73B4DDB240C2B2DC0A0E64249AB44325): layers are taken from and given to one loop; first inversions and no root make it "melancholy and unmoored"; drums and bass dry and close, piano wide and in a room;
  the breakdown is a piano filtered near 800 Hz; imperfection is "a staged nonchalance"; after Eno, as ignorable as it is interesting.
- Timing: the late hits are meant, and come back identically in every bar, because a sampler plays them ([Hein on "Dilla time"](https://ethanhein.com/wp/2022/dilla-time/)). Makers put the snare 10 to 25 ms late ([Artistrack](https://artistrack.com/how-to-make-lo-fi-hip-hop-beats/)) and the noise 24 to 30 dB down.
- Psychology is thin: anxiety fell in a pilot study without a control group (76 students, [Dsouza 2024](https://doi.org/10.1080/02673843.2024.2388787), abstract only), another study reportedly found no better mood. No corpus study with numbers turned up, so the 17 free recordings are the only corpus here. They are not the well known streams.

## What was missing in ours
Version 1 writes a *song*: eight bars of chords for the verse, eight others for the second tune, a melody that is developed, climbs and is "brought home", its fullest moment at 87 % of the way. All of that asks for attention. What was not missing: crackle, wobble, darkness.

| median | real (17) | v1 (12) | v2 (20) | |
|---|---|---|---|---|
| harmony comes back (`repeat`) | .87 | .65 | .79 | 1 = exactly |
| sound comes back (`loop`) | .47 | .27 | .60 | real ones .22 to .81 |
| chord changes in 10 s | 3.3 | 4.4 | 3.5 | |
| middle, sides against centre | -4.0 | -9.7 | -4.5 dB | |
| off-beat sixteenth | 51 | 67 | 57 % | 50 = straight |
| distance from the grid | 11 | 7 | 10 ms | |
| loudest 15 s, place in the song | .52 | .87 | .35 | |
| roughness | .09 | .09 | .12 | worse: kick and snare through the sampler |

## What was built
`radio/v2/lofi.js`, sounds in `src/dusty.js`.
- **The record** is written once, with its accidents, and then only copied: two or four bars, 53 loops of chords, none of which ends on the keynote. Its own bus: tape, filter, a room, the kick pushes it down. In the middle the drums leave, and only half the loop goes round behind a closed filter.
- **The tune** is a phrase of two bars and then as much silence. It is left hanging and never rests on the keynote.
- **The drummer**: the acoustic kit at the wrong speed, squashed, with few bits, and a stick, brush, snap or clap over the snare. Snare 6 to 19 ms and record 5 to 20 ms late, the same in every bar. Something is left out every eight bars.
- **A sixth kind**, *dusk*, added after Izzie preferred a chain of chords to a loop of four ("feels more emotional, less like a repeated motif"): the way `voices`, eight chords in which one voice moves at a time, the tune is that voice, and the second tune has a chain of its own. A third of the lofi songs.
- **Five kinds**: *rain* (felt piano, 64 to 76 bpm), *jazz* (guitar, upright bass, swing), *night* (two chords, electric piano that breathes, 58 to 70), *morning* (major, guitar or keys, shaker, 80 to 93), *chop* (each chord cut into eight pieces and put together in another order).
  Four ways to begin (needle in mid-loop, rain, another room, at once) and four to end (fades behind a door, drums alone, switched off in mid-bar, a hand on the record).
- **What Izzie said** (2026-12-26): the rainy kind is "really cool", the drums are "ideal", the bright kind won among four beginnings. Changed since: the record crackles like a record, the tape of the sleepy kind is 6 dB softer from 2 to 4 kHz and 14 dB softer from 4 to 8, the drops of the rain are an octave higher (`noises.md`).
- Every sentence of "What it did" is checked in `radio/v2/test/lofi.test.js`. Computing: 1.2 times version 1, about 5 % of real time.

## What failed
- Lateness of up to 30 ms on every part at once, plus slow strums: the beat dissolved (`pulse` .47, real .82). Halved.
- Crackle at the level that seemed right was counted as 5 to 7 extra hits a second and hid the beat. It is now 13 dB softer, and louder only before the music starts and after it stops.
- Raising the treble after the distortion made chords rough. Less distortion instead.
- Phrases that all begin off the beat, and starting with silence, broke themes that other genres borrow.

## For version 1 (notes frozen; tried on 12 songs, not built)
- Chords through a room and tape bus, tune decorrelated above 350 Hz: width of the middle -9.7 to -6.9 dB, everything else within its usual spread.
- The dusty kit instead of the break: trembling treble -9.2 to -6.9 dB (real -6.7), but the whole gets narrower (-12.4 dB), so only together with the first.
- Not the new crackle: it hides the beat there too.

## To ask Izzie (`listening/v2-lofi/`)
Is the mood named right, or is it something else? Would they leave it on? Which of the kinds does not belong? Is the record too loud against the tune? Is the drummer late or drunk?
