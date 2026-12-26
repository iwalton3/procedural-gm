# Next: a library, and a demo of mrepo-web that plays it

Izzie, 2026-12-24, on the fixes: "Fantastic, all the issues are gone and the orchestra and piano sound true to life as far as my critical listening
can go. The clipping is also gone." The instruments are settled.

On the library: "a mix of: some original vocaloid-style so in both English and Japanese; orchestra music - both royalty free midis that are available
online plus some original compositions (in separate albums); some more of the synth music, in another album (the while you slept one was really good);
some piano music, there is plenty out there; anything else you think deserves to be included or that would be interesting. Everything would be under the
category "demo" and anything you compose you would be listed as the artist in the demo, feel free to come up with song and album names as desired. Some
of this can also be done via subagents too."

On the demo, earlier: "We could make a driver for these songs into mrepo-web and have a version of the service worker that stands in for the backend, so
that everything runs in the browser and people can demo the application off a static GitHub pages URL linked from the readme."

## Rules for the library
- Category "demo". Artist "Claude" for anything composed here, the composer's name for old music, with whoever made the MIDI file and its licence.
- Old music only from files whose licence allows sharing changed copies in public (public domain, CC BY, CC BY-SA). Keep source URL and licence per piece.
- Originals and borrowed music go in separate albums.

## Steps
- [x] `src/stream.js`: any song from any position in small pieces, in plain JavaScript. Matches the page within about half a dB. In a real service worker
      the orchestra piece started in 1.0 s and the ballad in 0.6 s with no gaps. Jumping into a part not heard yet takes 1 to 3 s.
- [x] `songs/<album>/` with `album.json`, `tools/library.mjs` (builds `dist/library`), `tools/song-check.mjs`, `docs/COMPOSING.md`, `test/library.test.js`
- [x] Eleven albums, 93 songs, 4.5 hours (2026-12-24), written by nine subagents, all committed. Nobody has heard them: they wait for Izzie's ears, and
      so do the six new instruments, the trombone first. 24 borrowed pieces checked against the licence on their Mutopia pages.
- [x] Computing: 12% of real time on average, 27% at worst (`tools/effort.mjs`), measured before the pads were made 2.7 times faster. On a machine 4 times slower, 90% need under 4 s of head start; March of
      the Priests and the New World Largo need 25 to 30 s
- [x] The demo of mrepo-web, on branch `static-demo` in the worktree `/working/mrepo-web-demo`, NOT pushed. `demo/README.md` there explains it. Its tests:
      `tests/demo/site.js` (needs NODE_PATH=/working/mrepo-web/tests/node_modules) and `tests/demo-backend.test.js`. A copy to open by hand:
      `python3 -m http.server 8766 -d /working/mrepo-web-demo/demo-dist`
- [x] **The demo is online (2026-12-24): https://iwalton3.github.io/mrepo-web/**, from the branch `gh-pages` of mrepo-web. `main` there is `9cd44ff`: the 21 unpushed commits and the demo as 10,
      approved and pushed the same evening. The separate commits: `cleanup-rebase-backup-static-demo` (local). `signed-streams` still points at the old `main` (local, everything in it is in `main`).
      To update it: `node tools/library.mjs` here; in mrepo-web `node tools/build-demo.mjs --library <dist/library> --out <folder> --base /mrepo-web/`; replace the files in a clone of `gh-pages`
      (`git add -A -f`, keep `.nojekyll`), commit, push after asking. GitHub needs about half a minute. `tests/demo/site.js` and `returning-visitor.js` before that.
- [x] Izzie on a real phone, 2026-12-24: The Crossing After the Last Train is "brutal on mobile Firefox, but seems to work fine in mobile Chrome. Skipping ahead while locked doesn't work well"
- [x] **Why it hung in the foreground** (found 2026-12-24 with `tools/browsers/play.mjs`): the player asks for the next song as soon as one is heard, so a phone computed two songs at once. The first
      tests missed it because they queued one song. Now `mayRun()` in `demo/worker.js`: the playing song first, 6 s of the next one when there are 8 s of cushion. Firefox, 35% of a core, three busy
      songs queued, seconds played of the first 20: 4 before, 14 with the faster engine alone, 19.8 with both; Next answers in .2 to .6 s once the opening is there. At 22% it still stalls
- [x] Online since 2026-12-24, 20:30. Izzie on their phone: "Firefox is way more responsive now, not perfect in the background but it is usable"
- [x] Chrome asked for access to the local network: the manifest's icon came from another server, whose name leads to a local address at Izzie's home. The app brings its own icon now
      (Tango's `audio-x-generic`, CC0). `main` `a73baa4`, `gh-pages` `4fe5b9b`, pushed 2026-12-24
- [x] Done the same evening, two thirds of what follows: 21% -> 10% of real time for The Crossing, 27% -> 12% for New World Largo, first sound in half the time, all 43 instruments within -117 dB.
      On the simulated slow phone (35% of a core) Firefox plays 29.5 of 30 s instead of 13.4
- [x] Izzie, 2026-12-24: "is there any way we can speed up the engine itself? [...] There might be a halfway optimization". Trial in `experiments/kernels/`: only the inner loops as WebAssembly, the
      music stays JavaScript. Shares of the computing time (`tools/profile.mjs`): New World Largo 53% in `sound()` of `solo.js` and 27% FFT; The Crossing 16% `ensemble`, 15% `ring`, 11% `shape` of
      the singer, 14% FFT, 9% mixing. Three loops are measured, 2 to 4 times faster. Next would be FFT, mixing, biquad, hisses. The JavaScript loops stay as the reference, for tests and as a fallback
- [ ] Faults found in mrepo-web while porting it, reported on 2026-12-24 to the session in /working/vdx-web, which puts them to Izzie. After a reload the
      seek bar is dead until play (`player-store.js:499`, `:589` restore a song without its length). In the radio and the search: one song in the queue makes radio fail; an old rolling
      seed leaks into a new radio; the start song is queued again; rolling seed does not keep a radio from a playlist going; `f:` searches the path
- [x] The demo follows `signed-streams` (merged into the local `main` on 2026-12-24, not yet on GitHub): `static-demo` is rebased on it, no answer differs from
      the server's. Before publishing: Izzie pushes `main`, or the pull request would carry its commits too
- [x] Izzie on a speaker system, 2026-12-24: piano "so good", percussion, flutes, harps and mallets liked; violins too metallic and voices too buzzy. Both fixed,
      heard and approved ("The violin is so much better now!", voices "more like vocaloid"). In the artifact and in the local demo build
- [x] The easy listening album asked for the same day: `songs/soft-furnishings/`, 8 songs, in the library (12 albums, 101 songs) and the local demo build. Izzie has not judged it yet
- [x] The dance-pop album is in the library (13 albums, 109 songs, 322 minutes) and in the local demo build; site test 12 of 12, backend 37 of 37
- [x] Asked 2026-12-24: the song that waits for a late next one is silent, and goes round at 5% only on a phone or tablet in the background. `static-demo` 892e9b7, not pushed
- [ ] The artifact page still has the old 24 instruments and 7 tunes. Show the new six there once Izzie approves them
- Ideas: ReplayGain values per song, so that the app's own feature evens out radio; a burst for G before back vowels that is heard as G

## In progress: Izzie's listening notes on the genres (2026-12-25)
Order they asked for: 1. the app remembers station, song and place. 2. Instrument choice in general, with research. 3. "Encompassing" and "spaced out", and the guitars. 4. Subagents for each genre: research, then composition.
**What may change in songs that are out:** "Am okay with some existing songs changing the instrument choice"; "instrument choice can be slightly altered on existing songs so long as the melodic content remains frozen."
- Phonk: "the bass line is center panned, it probably deserves more stereo image to it so it feels more encompassing."
- "Acid techno and house are good I think."
- In general: "it's using the marimba-like instruments too much in electronic music [...] It can still happen, but more "electronic" adjacent instruments should be picked way more often. This applies to house, sovietwave, and probably others."
- "More parameter variation in the drum kit instruments and bass line selection parameters will also likely go a long way in making the music choice sound less homogenous."
- Sovietwave: "it may be worth a little research into the common instrument choices, some of them seem off."
- Breakcore: "the drums are usually less reverberated and a little more in focus. This one may also be helpful to do some instrument choice research on."
- Post rock: "needs some instrument selection work as well, post rock in my experience sounds more distorted, reverb intense, and "spaced out""
- Shoegaze: "I generally like what we're doing [...] it needs less marimba like instruments and the guitar effects could be longer and more tuned, not sure quite how to describe what needs changes with the guitar."
- Witch house: "needs a little bit more of a spaced out and encompassing aspect to it. Am unsure if the choir style vocal aspect works well, it may need some research on composition."
- The app: "it should remember where I left off when closing and re-opening the app."
- "The thing that I am reminded about is *everything here is a formula*."
- Where it goes: "The other work can get deployed to the Claude artifact for now, consider that the beta version." So the artifact is the beta, the website the stable version

- [x] 1. The app remembers station, song, changes and place (`97e73a1` on `main`, website `d88d5e2`, both online since 2026-12-25)
- [x] 2. Casting, on branch `casting` (merge into `main` when Izzie likes it): `radio/cast.js`, `src/rack.js` (eight families of drum machines, dealt per song), `src/analog.js` (one synthesizer, many patches). Struck bars and bells went from about 30% of the melodic notes to 1-6%. All notes are the same as before. In the artifact as a preview. Nobody has heard the new sounds yet.
- [x] 3. Built (`1b43de8` and after): `src/halls.js` (computed rooms, loudspeaker, side), `src/guitars.js` (`axe`, `bowed`, `endless`, `cloud`), new keys in `src/fx.js` (`halls`, `side`, `dry`, `drive.mix`, `cab: 2`, `n.desk`), `n.arm`, `how` for the break and the 808, `radio/guitars.js` (hands and strokes), `radio/space.mjs` (measures distance and width). Phonk uses it: its bass opens two bars after a drop. The plan as it was: Research with numbers and sources: `docs/research/space-and-guitars.md` (read sections 0, 6, 7 and 8 first), measuring scripts in `experiments/space/`. To build, in this order:
  - a. sends and widths only: post rock `space.send.crunch` -17 -> -10, `acoustic` -20 -> -11; witch house `space.send.supersaw: -12` (and for `warm`, `stringer`); `wide` 1 for `supersaw`, `halo`, `crunch` in shoegaze and witch house; breakcore `chops` and `dance` out of the big room, pads in
  - b. `fx.js`: a note may name its own desk group (`n.desk`), so each guitar layer has its own amplifier; `side: { sub808: { g: .7, above: 140 } }`, a sparse decorrelated copy in the side channel only (mono sum unchanged); `drive.mix` for parallel distortion; several rooms, computed as responses with Griesinger's envelope, fed before or after a distortion; a second cabinet (`cab: 2`) with the notch at 1450 Hz
  - c. guitars through `how`, because `crunch` and `clean` are approved and used by the library: takes 6 cents apart, strums timed by chance, strings that ring 3 times longer; new `cloud` (a chord that never dies, by inverse FFT, 65536 points at most: the FFT here is wrong above that), swelled, bowed and e-bow guitar
  - d. the tremolo arm as a function of the time since the stroke (`n.arm`): down only, home again, every string by another amount
  - e. the break: `how.dance.room` (less of the room that is baked into the samples) and a short envelope after the squash
  - f. the 808 gets dealt settings: knock, slide, dirt
- [x] 4 and 5 done on `casting` (2026-12-25), in the beta artifact (version `1798243230-9fc7`). All tunes are note for note as before (60 of 60 in each of the six genres). NOBODY HAS HEARD IT YET. Listen in station `0`: 2b shoegaze, 3b phonk, 4b breakcore, 5b post rock, 6b witch house, 7b sovietwave
  - Phonk: bass opens to the sides two bars after a drop, rolls left and right, claps in a plate
  - Breakcore: snare tail -8 / -19 dB (was -1 / -7), drums in the middle, only 12 to 16 hits a song go into the hall. Ask: too dry now? sharp on earphones?
  - Post rock: four loud guitars with an amplifier each, wall -5 dB wet (was -13), bells in 25% of the songs, climb of 14 dB (was 11). Ask: wall too loud against the tune? do the bowed leads sing or whine?
  - Shoegaze: strings that ring, rooms fed by the clean strings, tremolo arm; `fantasy` 87 -> 4% of songs. Ask: are the dives too much? Blind page with five versions, private: https://claude.ai/artifact/5TDwQMCiz6NN7Ksyh71Z4w, made by `listening/gaze/make.mjs <folder with commit 111faea>`
  - Witch house: chopped chords hang in a 7 s hall; one voice a song: slowed singer 60%, choir as a chopped record 23%, organ 17%. Ask: does the choir work as a record? is the drone too much?
  - Sovietwave: space leads and string machine instead of violin and bell pad, two sequencers, cold hall, snare in a plate or a gate. Ask: is the gated snare too eighties? are two sequencers too busy?
  - Izzie on the blind page: "D [arm] and E [longer] are both very good. C [old] is good. B [all] is somewhat strange sounding, maybe muffled? A [tuned] is too muffled for foreground guitar, sounds more like a choir." Cause, `experiments/space/muffled.mjs` and `muffled-why.mjs`: the loudspeaker `cab: 2` has a dip at 1450 Hz and takes 2.5 to 4.5 dB of the bite (1.2 to 2.4 kHz) away; rooms fed by the clean strings and softer amplifiers add to it. Shoegaze now has the arm and the long strings only; the loud guitars of both genres use `cab: 1` again. **No `cab: 2` for guitars in front**
  - Izzie: "worth incorporating the postrock guitar I rated" (what they rated was shoegaze, so both genres got it)
  - Izzie on the casting of step 2: "The instrument and drum machine changes from the last beta were generally satisfying, feels like they're closer to different songs than different arrangements of the same instruments."
  - Izzie on round two (arm, long strings, both): "The three samples on the page all sound good, the variations between songs are good." So the shoegaze guitars are settled
  - Izzie on all six (2026-12-25):
    - Shoegaze: "I think it's close to ideal now." Phonk: "Yes! It's more encompassing now instead of centered." Post rock: "Yes, I think it's better now, may have more feedback after more listening."
    - Breakcore: "I think it is better now, drums could probably be a little louder. The central aspect is definitely better." Done: 1.75 dB louder against the rest, raised after the distortion (`dry`), because before it most of a rise is swallowed
    - Witch house: "It's an improvement, I may listen to some witch house and see if there's any more concrete suggestions I can provide, it's hard to build the kind of mood and atmosphere those tracks give, but I think what we have is a decent start." Wait for their suggestions
    - Sovietwave: "The synths are so much better. The snare does give 80s feelings, unsure what sovietwave usually uses. I could see it fitting in some songs." Done: a gate (in the room or the machine) in 20% of the songs, was about half; a small dead room in 40%, a plate in 40%. Sources: the founders sampled 1970s disco and funk drums (docs/research/electronic-instruments.md, 3.1), Soviet machines of the 1980s played short, coarse samples (payhip.com/b/2JidZ). Nobody describes the snare itself
  - Next: a yes to put it on the website: merge `casting` into `main`, `tools/pages.sh`, push both. When they like it: merge `casting` into `main`, `tools/pages.sh`, ask to push. The plan as it was:
- [x] 4. Then subagents in worktrees, each only its own function and entry in `radio/genres3.js` and its row in `cast.js`: sovietwave, breakcore, post rock, shoegaze, witch house (phonk by hand). Numbers in `docs/research/electronic-instruments.md` section 6 and `space-and-guitars.md` sections 1 to 5. Shoegaze guitars: three candidates for a blind page (longer strings, a tuned tail, a better arm), because Izzie is "not sure quite how to describe" it
- [x] 5. Calibrate, `tools/prints.py`, sound test, page checks, artifact, then ask to push

## The repository is public (Izzie made it so on 2026-12-25)
No recordings, soundfonts or keys were ever committed. The list from before, for whenever Izzie wants to change something:
- every commit has Izzie's name and email address, and most end with a link to a private Claude session
- `TODO.md` and `CLAUDE.md` quote Izzie, name real artists (the section on the anime pop song) and have local paths
- eight borrowed pieces are CC BY-SA or CC BY: `songs/CREDITS.md`
- the website of the radio links to the source. The artifact does not, because that puts Izzie's user name on it: ask first

## The radio as a website and as a media player (asked 2026-12-25)
Izzie: "let's make a GitHub pages version of this artifact on the repo, to make the tool more accessible. It may also be a good idea to restyle the artifact so it has a more media player like UX with the main track visualization still preserved. Options would go in a separate pane the user can bring up on mobile." Then: "Making it PWA-installable would also be good", "offline support would be really cool", and a README for users that links to it.
- [x] New layout, website, app, offline, README. The old README is `docs/DEVELOPING.md`
- To update the website: commit, `tools/pages.sh`, ask, `git push origin gh-pages`, then `node radio/check-site.mjs https://iwalton3.github.io/procedural-gm/`
- The website works on Izzie's phone, in the background too (2026-12-25). To ask: is the sheet the right height on a real phone

## Batch `b` of the radio: done 2026-12-25, NOT FROZEN, waiting for Izzie's ears
Izzie, 2026-12-25: "They're interesting, will listen more, but so far it's very interesting. Consider these genres unfrozen for the moment until I listen more." So their notes, levels, effects and the sounds only they use may change until Izzie says otherwise. Their numbers (which song is 1b) stay, and so do the eleven older genres.
House, sovietwave, breakcore, phonk, post rock, shoegaze, witch house. New sounds in `src/garage.js`, rooms in `src/rooms.js`, genres in `radio/genres3.js`. Lessons are in `radio/README.md`.
First songs in station `0`: 1b house, 2b shoegaze, 3b phonk, 4b breakcore, 5b post rock, 6b witch house, 7b sovietwave.
Izzie, 2026-12-25: "Our breakcore implementation is probably closer to jungle in some ways." Measured over 200 songs: median 172 bpm, 22 hits a bar, 59% of the bars come back unchanged, a third of the steps shorter than a sixteenth, a deep sliding bass. Breakcore proper cuts smaller than one hit, hardly repeats a bar and distorts more. Decided, Izzie, 2026-12-25: "I don't think anything needs to be changed about the current breakcore yet, it's more interesting that the Internet breakcore is more jungle like." So leave it; no separate jungle genre.
To ask: do the breaks sound like a break or like single hits, is the slowed singer eerie or just muddy, do the shoegaze guitars shimmer or whine, is the post rock wall big enough, does the phonk bass growl.
After a change: `node radio/calibrate.mjs 16 <genre>`, new fingerprints for these seven in `radio/test/station.test.js`, and `radio/same-songs.mjs` to see that the older ones did not move. Once Izzie is happy, freeze them: take out this note and the one in `radio/README.md`.

## Later: batch `c`
Alternative rock (`ebass`, `clean` and `crunch` are there), city pop (Izzie, 2026-12-25: "city pop would be more interesting than the future funk"; so future funk is out), angelcore (ask which: dark with a heavy detuned bass and high voices, or soft and heavenly). Any later batch: letter `c` in `radio/station.js`, places in `radio/calibrate.mjs`, a colour in `radio/page.html`, pins in `radio/test/station.test.js`.

## The procedural radio, "Numbers station" (asked and built 2026-12-24)
Izzie: "A procedural "radio" generator that works off a random seed and generates random music in a few genres: synth pop, dance pop, trance, easy listening, lofi hip-hop, ... potentially others."
Private artifact https://claude.ai/artifact/XthU8gLNFzcWzcioA43XRR (slug `fa2a07ff-2b7e-49a7-863b-34cba0f0e4e0`), source in `radio/`, built by a subagent, checked, merged and rebuilt with the faster engine.
Seven genres (two extras: liquid drum and bass, arcade), 2 to 4.5% of real time. Izzie: "Oh this is so cool, it genuinely made me smile", "Have always been underwhelmed by procedurally generated music in the past, but this scratches an itch."
- Asked for next, both built (2026-12-24): background playback on Android (Chrome is enough, Izzie tests it on a phone), and a master seed for a whole playlist with a filter for genres: `station-rainy-easy-lofi-n12`. Izzie saves these codes, so songs must not change: see `radio/README.md`
- Background playback on Android Chrome works: Izzie heard 5 full songs with the screen off (station "0"), and the lock screen's buttons work
- Four genres added (2026-12-24), Izzie's choice from a list: anime openings, ambient, pulse music, acid techno. Izzie's idea for saved codes: new genres are slotted into the old station, a superset (12, 12a, 13). Izzie approves all four: ambient "has a calm sense to it", anime "does feel like an opening", acid "enough bite, worth the add", pulse "kinda scratches an itch in my brain". So their songs are fixed now too. The piano "just sounds like a real piano". Chamber music (fugues) was the one left out
- Izzie's ideas for more genres (2026-12-24, asked for feasibility, not decided): post rock, alternative rock, breakcore (the kind on YouTube: closer to atmospheric jungle), phonk, witch house, sovietwave, angelcore, future funk, shoegaze, house. A batch holds seven, so ten are two batches
  - Nothing new needed: house. Little: sovietwave (tape wobble), breakcore (hits faster than sixteenths, at other pitches and backwards)
  - Missing sounds: an electric bass and a harder rock kit (both rocks, shoegaze), a cowbell that plays tunes and a sliding, distorted 808 bass (phonk)
  - Missing effects: a much longer hall, also backwards (there is one hall of 2.2 s), chords that waver in pitch, distortion after the hall (shoegaze, post rock, witch house, angelcore)
  - Hardest: future funk, which is made of old records. Without samples: compose the old record first, then chop and speed up our own
  - Angelcore: small internet genre, sources disagree (dark with a reese bass and high voices, or soft and heavenly). Ask which one
- Codes to start with: `lofi-m2`, `easy-m0`, `trance-m1`. To ask: do the tunes stay in the head, do ten songs in a row differ enough, are the drums too loud in dance pop and trance
- Weak: trance has two forms and is nearly always 3 minutes; the singer's level is a guess; not tried on a real phone. The rare stall in Firefox is explained and gone: `outputLatency` blocked the page. mrepo-web reads it too, in `frontend/components/channel-view.js` (not changed)
- Run `radio/test/sound.test.js` alone: it starts a worker per instrument, and seven at once brought the machine to a load of 300

## In progress: a synth-heavy anime pop song (asked 2026-12-24)
Izzie: "I wonder if we could make music in a style somewhat reminiscent of I've Sound & Kotoko. The trick would be approximating the synthesizer heavy
"sound creator" music style and a more natural singer."

**Rules.** The style, never a song: every tune, riff and lyric is our own. An original singer: do not measure or imitate Kotoko's own voice. Titles, album and page
text name no real artist or studio. The drum machine and the existing synths stay bit for bit as they are; new sounds get new names.
Do sound work in a worktree (branch `sound-lab`, in the scratchpad), merge when Izzie likes it.

**What the style needs** (from memory; look up production notes first): 135-145 bpm, minor keys, saw riff as the hook, trance arpeggios with dotted echoes, pads that pump
with the kick, offbeat or octave bass, breakbeat layered over a straight kick, distorted guitar, noise risers and impacts, a half-time verse, a build into the chorus,
a synth solo, a last chorus in a higher key. Voice: clear, bright, straight tone with vibrato only late in long notes, doubled in the chorus, close harmonies.

**What is missing, by the code**
1. `src/stream.js` has a reverb and nothing else. Needed per song: tempo-locked echo, pads ducked by the kick, filter sweeps, drive and gentle bus compression. It must
   give the same samples from any start position (echo needs a longer run-up than the hall's 1.1 s), and songs without effects must stay bit for bit the same.
2. Synths: `supersaw`, `square`, `synbass` have fixed filters. New: a hard detuned lead, a trance pluck, an acid line, distorted guitar (drive AFTER the notes are
   mixed, or chords do not growl), risers and impacts, a tight dance kit with breakbeat hits.
3. Singer: start from `natural` (Izzie's favourite texture). Straighter tone, later vibrato, audible breaths between lines, small slides into notes, doubles with their own
   timing and pitch, steadier loudness. Compare with VocalSet's straight and belted pop takes (`tools/buzz.py`, `tools/compare_real.py`), and keep the words clear (`tools/hear.py`).

**State (2026-12-24, 16:00)**: everything is on branch `sound-lab`, waiting for Izzie's ears. NOT merged into `main`.
- `src/fx.js`: the effects desk, now also `wide`, `tone` and `out` (dB after the distortion).
- `src/club.js`: `hyper` (hard lead), `pluck`, `crunch` (electric guitar, needs `FX.drive` with `cab: 1`), `gust` (noise for risers), `acid` and `wire` (one note at a time, play them as phrases with `line`).
- `src/dance.js`: the `dance` kit, a machine that never varies plus a chopped break (35, 40, 44, 53). 55 is a crash backwards (1.8 s), 57 an impact.
- Voice `clear`: `habits.live` (phrasing measured on nine real singers with `tools/phrases.py`), `push` (louder is brighter), `gasp` (breaths), `steady`. `DOUBLE` in a song lays more takes beside the lead.
- `songs/three-seconds-per-kilometre/three-seconds-later.js`: the proof song, 1:36. mp3 in `dist/compare/`. The recogniser (`tools/hear.py`) is confused by breaths: compare voices with `gasp: 0`.

**Round 2 (2026-12-24, 16:35).** Izzie on round 1: "there's some vocoder vibes to it"; the composition is interesting but the instrument colours of that era are missing: Korg-like pads, a hammered dulcimer motif
(confirmed), sparkly percussion, J-pop percussion, a high and natural anime singer. Never use the creators' own voices, not even as a reference.
- Cause 1, `tools/locked.py`: harmonics in step. Phase wander at 2-4 kHz was .15 rad, real singers .43. Now `stir`. The long `CHEST` body made treble flicker 3 times too fast under vibrato: a throat is not a violin.
- Cause 2: vowels after M and N started with a pop of up to 9 dB, in ALL pulse voices. Now `hum: true`. `natural`, `idol` and `pop` still have it: change them only when Izzie has chosen.
- Also `hollow` (the dip near 5 kHz), more breath and less tone in the treble, pitch habits from a Japanese singer (JSUT-song in `refs/jsut-song`: personal use, no redistribution, measured only).
- `src/station.js`: `dulcimer`, `halo`, `fantasy`, `crystal`, `brass`, and the `hands` kit (tambourine, shaker, congas, timbales, bar chimes 84/85). The song is rearranged with them.
- Listening page (private): https://claude.ai/artifact/5TDwQMCiz6NN7Ksyh71Z4w. Its sources are in `listening/`, a folder for each round.

**Round 3 (17:05).** Answers: the smaller, lighter singer is "by far the best" (now `clear`); noise was "band limited/buzzy", "air leaking out of a small tube". `idol` with the drift wins: adopt `stir`, `hum`, the short `chest`, `life: .7`
(waits for the air question below). `natural`: still a vocoder in both versions. Halo pad, bell pad, sparkle, hyper and the scene: approved. Dulcimer needs more harp pluck and less synth. Brass is too flanged.
Percussion: the instruments are good, the arrangements are not. The new chorus sound is the stereotypical one, but the first version also fits some tracks: keep both colours for an album.
- `open` and `hush`: hisses from 400 Hz to 16 kHz, breaths with a body, by `tools/noise.py` (Japanese singer). Hisses were 11 dB too loud.
- Trials in `station.js`: `dulcimer2`-`4`, `brass2`, `brass3`. Remove the losers from `BANK` after the choice.
- The listening page now holds round two; sources in `listening/round2/`.

**Round 4 (17:25).** Answers: the singer WITHOUT `open` is "close to ideal", only "sh" and "sa" slightly off. `open` measures closer to a real singer and still lost in all three voices ("airflow through a small aperture", "buzzy hiss"): ears over numbers.
Done: `spread` and `hush` (hisses only) in `clear`; `idol` now has the drift (old settings in `listening/round3/idol-old.txt`), so library songs with `idol` sound different and need their loudness measured again at the next build;
new voice `warm` (the lighter rebuild, no `open`), `natural` untouched; `brass` is one oscillator; percussion as in "dance floor"; `dulcimer` is the sampler version, `dulcimer2` the plain one.
The dulcimer said "all" because the half-sine hammer formula has a notch at 2.4 kHz (a dark L): now a smooth curve.

**Settled (17:35), all merged into `main`.** The style ("That's it"), the dulcimer ("C is perfect!"), the rebuilt warm singer is now `natural` (old one in `listening/round3/natural-old.txt`), and `clear` with `swing` (folds that open slowly:
no more vocal fry) won round four: "I think we're at the edge of what I can easily pick out". Public page, library and local demo are rebuilt with these voices. The page has no button for `clear` yet (`tools/build.mjs` leaves it out).
Reference singer for `open`: JSUT-song, children's songs, very soft hisses (-18 dB; the nine trained singers -5 to -15). Izzie may name a recording as the target.
Next: the album, songs in BOTH colours: this one (dulcimer, pads, dance floor) and the first draft's (guitars, breakbeat, no dulcimer: commit 75e040b). `docs/COMPOSING.md` needs the new sounds, `FX`, `DOUBLE` and `clear` first. A Japanese reader for the lyrics. Then an album, `docs/COMPOSING.md` for the new sounds, merge, a button for `clear` on the page.

**The album is written (2026-12-24): *Three Seconds per Kilometre*, `songs/three-seconds-per-kilometre/`, 8 songs, about 26 minutes, genre "Dance Pop". Izzie has judged only the first song.**
Thread: signals that arrive late, distances measured by waiting. Every song is built on one idea that can be heard:
1. Thunder, Three Seconds Later (140, approved, unchanged). 2. No Service (146, guitars and breakbeat): the hook is four rising notes, the bars of an antenna, which go out one by one in the verse behind a closed filter.
3. Platform Ticket (128, major, piano, brass): an invented station jingle over a bass that falls by half steps. 4. A Station You Only Get at Night (92, six quavers a bar, dulcimer, no guitars), static and whistles from the dial.
5. Science Room Two (150, square lead, strings, piano): a second voice 3 beats late, then 2, in the solo 1 and a half, then together. 6. Six Beats to the Moon and Back (138, instrumental): a canon at six beats, the time a radio signal needs.
7. A Map Held Upside Down (134, half time, heavy guitars): the riff is mirrored note by note. 8. The Crossing After the Last Train (142, 4:11): the chorus bass walks up the scale, the crossing bell keeps the beat.
The players are in `studio.mjs`. The guitars of 7 are 2.5 dB louder than the approved setting (`drive.crunch.out`), the only departure from the approved mix.
Pads are computed with rotating pointers instead of sines and notes are kept only as long as they are held: the heaviest song went from 48% to 22% of real time, output within -135 dB of before.
Izzie on why the children's songs were the wrong model: "j-pop style music is faster and has less mouth openness in the singing process". Possible trial for a blind test, never unheard: a lower first resonance on short syllables. The approved voice stays as it is.

**Order**: effects in `stream.js` with tests -> new synths -> the voice -> one 90-second song as proof -> mp3 to Izzie -> only then an album.

**Wishes of the composers** for later: hand drums (bongos, congas), a shaker, a brass mute, and detached notes inside `solo()` and `section()`.

## Updating the artifact
`publish_files` with slug 4a939b44-24fc-46d3-b3c6-bdc05dc62570, `shared_live: "public"`, `artifact_title: "Procedural sound module"`.
Run `get_artifact` first; if the live version differs from the last one we saved (1798141951-1830), read it before replacing.
