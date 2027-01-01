# Instrument review — Radio v2

**My verdict:** The most interesting idea here is that a song can have its own instruments, its own players and its own recording conditions, all computed from very little information. That is a compelling reason to make instruments this way. The bank is already good enough that I would spend more of the next round of work on how instruments behave **between notes**, and less on making more instruments.

The grand piano, in particular, deserves to be taken seriously as an instrument in its own right.

I have **measured the sound but have not heard it**. I had no audio playback. Throughout this review, **Measured** means I ran the code, **Code** means I traced its implementation, **Reference** means established knowledge recalled from the named sources, and **Judgment** means my prediction or preference. All listening predictions are judgments.

## 1. How it works

- `src/index.js:26–58` names the instruments, selects their makers, and sets their relative loudness and number of different strikes.
- `src/dsp.js:3–15` provides 44,100 sound values per second, musical tuning and repeatable random numbers.
- `src/grand.js:39–66` actually computes a hammer colliding with a string, then follows the vibrations of several strings sharing a bridge.
- `src/instruments.js:64–87` makes nylon guitar by circulating a pluck through a short delay, losing a little energy on each trip.
- `src/garage.js:10–24` builds steel strings by adding separately decaying vibrations, taking account of where the string is plucked and sensed.
- `src/solo.js:45–69,112–128` makes a whole solo phrase from changing pitches, strengths of individual overtones and breath or bow noise.
- `src/instruments.js:114–151` builds a string section from eleven slightly different players, with their own pitch movements and starting times.
- `src/analog.js:34–59` combines repeating wave shapes, changes their brightness over time and adds effects such as chorus, a moving delayed copy.
- `src/kit.js:17–73` combines ringing frequencies, shaped noise and reflections from a small room to make drums.
- `src/rack.js:17–29,56–65` makes electronic drums from adjustable recipes. `src/dance.js:39–46` and `src/dusty.js:26–44` also reprocess the computed acoustic kit.
- `radio/v2/players.js:12–18` decides which players get additional performance instructions. `src/memory.js:34–49` handles interactions such as pedal resonance and closing cymbals.
- `src/index.js:75–93` adjusts the apparent loudness of notes and phrases. `src/stream.js:67–73` restores the intended playing strengths and selects different strikes.
- `src/stream.js:40–47,84–111` computes sounds as needed, keeps recent ones for reuse, mixes them in blocks and sends them to the room.
- `src/fx.js:77–88` applies effects to groups of instruments and the whole recording. Some expensive calculations use the project's own compiled routines, with JavaScript alternatives (`src/fast.js:1–14`).

## What I measured

I generated album 1, song 1 for `fern`, `moss`, `sfu9pv` and `a0` through `a36`. This is a convenience sample of 40 songs, not a catalogue-wide estimate. I selected these twelve instruments for their frequency of use, musical prominence and variety of methods.

I rendered three pitches per pitched instrument and several pieces of each kit, at strengths 35, 95 and 120 out of 127, plus additional tests. I used the actual strength steps selected by the player and the phrase renderer for flute and sliding bass.

**Measured, before song effects.** Brightness below is the average frequency weighted by sound energy, in Hz. It is a useful comparison within an instrument, not a quality score.

| Instrument | Songs | Keys tested | Representative result |
|---|---:|---|---|
| `grand` | 5 | 36, 60, 84 | Middle C brightness 355 → 419 Hz from soft to hard. Treble energy changes much more. |
| `guitar` | 7 | 40, 60, 76 | 318 → 333 Hz at middle C. Low E rings substantially longer than high E. |
| `clean` | 7 | 40, 60, 76 | 587 → 688 Hz. Much more upper-string detail than nylon. |
| `strings` | 12 | 43, 60, 79 | 588 → 807 Hz. Middle C takes about 230 ms to reach half its strongest short-term amplitude. |
| `flute` | 7 | 60, 72, 84 | 364 → 799 Hz on low C, just 1,053 → 1,055 Hz on high C. |
| `warm` | 18 | 43, 60, 79 | 506 → 555 Hz. Very substantial movement during a held note. |
| `sub808` | 4 | 24, 36, 48 | Settled pitch within 0.1 cent of target at all three keys. A cent is one hundredth of a semitone. |
| `acoustic` | 9 | 36, 38, 42, 46, 49, 51 | Kick stays near 64 Hz. Hard crashes swell after the initial strike. |
| `dance` | 25 | 36, 38, 40, 42, 46 | Machine kick falls from about 88 to 49 Hz across successive short windows. |
| `rack` | 19 | 36, 38, 42, 46 | Six machine families produced kicks with markedly different lengths. |
| `dusty` | 4 | 36, 38, 42, 46 | Closed hat at medium-hard strength averages 4,374 Hz against 5,889 Hz for the acoustic source. |
| `surface` | 4 | 60–64 | Different record, tape and rain textures. Strength changes playback level, leaving the texture intact. |

Key 60 is middle C. Brightness uses the left channel, 30–300 ms for pitched notes and 0–80 ms for drum hits, with smoothly tapered measurement windows. I also measured pitch peaks, attack, decay, similarity between strikes, and short stretches through the complete `Stream` mixer.

## 2. What it does well and should keep

1. **The piano has believable causes for its changes of sound.**  
   **Code, measured.** `grand.js:41–63` gives the hammer felt a stiffness that increases under pressure. On middle C, the proportion of energy above 2,000 Hz increased by about 23 dB between my soft and hard tests. A decibel, or dB, measures a ratio of sound levels. That is a substantial change of colour even after equalising loudness.

2. **It understands that a piano note changes character as it dies.**  
   **Code, measured.** The strings initially lose energy together, then their slight tuning differences let some vibration survive. At key 40 the level fell about 12 dB by 1.5 seconds, against 23 dB at key 76. The upper frequencies are stretched slightly sharp, as real stiff strings require. Keep the shared soundboard and uneven decay.

3. **The two guitars have meaningfully different constructions.**  
   **Measured.** At middle C the nylon lost about 23 dB by 1.5 seconds, the clean electric about 18 dB. Playing middle C on three different strings changed the electric's brightness from 676 to 586 to 412 Hz. A program that knows where a guitarist's fingers are can use that difference musically.

4. **The drum machines are allowed to be machines.**  
   **Measured.** Repeated `rack` and machine-side `dance` kicks, snares and closed hats were identical at the same strength. The acoustic strikes varied. I would preserve that distinction. Repeatability is part of the musical authority of a drum machine.

5. **The worn-record drums have a convincing ancestry.**  
   **Code, measured.** `dusty.js:10–34` slows, compresses, shortens and coarsens the acoustic drums. The result inherits their irregularities, room and attack. The `dance` break snare retained about 17 dB more relative level around 140 ms than its machine counterpart. These are genuinely different production techniques.

6. **The acoustic kit places different objects in the same room.**  
   **Code.** `kit.js:54–72` gives each piece a position and distance, with common wall reflections. Hard kicks excite the snare wires. This is economical and musically intelligent. It helps a collection of separately made noises belong together.

7. **The electronic instruments have personalities that can belong to a song.**  
   **Measured.** With the same random starting number, the `rack` console kick fell 20 dB in roughly 60 ms, the `eight` in 210 ms. `warm` mixes three sources and a moving stereo delay. These are effective ways to get considerable variety from small recipes.

8. **The separation between instrument, player and recording is unusually valuable.**  
   **Code.** The same guitar can be fingered differently, driven through an amplifier as a whole chord, or sent into a constructed hall. The program can improve one of those things without replacing the others. I would protect this design.

### What a listener would notice first

**Measured.** I rendered short mixes twice, changing one group's level to silence on the second pass. In `fern` at 8–11 seconds, removing `dance` and `rack` changed the signal by an amount just 3.6 dB below the entire original mix. In `a4` at 13–16 seconds, removing the flute changed it by an amount 2.2 dB below the original.

These comparisons include the reaction of the other effects. They do not measure perceived importance exactly.

**Judgment.** The drums, exposed lead and behaviour of the bass are where the illusion will stand or fall first. In a quiet introduction it will be the attacks and the spaces between notes. A better fifteenth piano overtone will rarely rescue a passage whose player sounds mechanical.

## 3. What could be stronger, in order of likely audibility

### 1. Give the flute a more convincing upper register

**Code.** `solo.js:32,52–55` progressively suppresses the flute's higher overtones as its pitch rises. Overtones are the frequencies above the main note that give it colour.

**Measured.** In `a4`, 11.28–15.03 seconds, the flute's energy above one and a half times its played frequency was 30–33 dB below the total. Several notes put over 99.9% of their energy close to the main pitch.

**Judgment.** An exposed high melody risks becoming a very pure electronic whistle. Real high flutes can be remarkably pure, but breath pressure, the player's attack and the air around the tone still matter.

**Try** raising the second and third overtones by 4–8 dB on strong high notes, adding a short, pitched rush of air at fresh attacks, and independently varying the breath component. Keep a pure setting.

**Test** `a4` and `fern` with equal apparent loudness, including the full mix. Reject the change if the present flute is more recognisable or the new one sounds shrill. **Medium effort, medium confidence.**

### 2. Stop the bass borrowing its initial loudness from a future note

**Code.** `garage.js:33–37` gives `sub808` a continuous slide and decay. `index.js:75–77` then adjusts the loudness of the entire phrase according to its strongest quarter-second, using `dsp.js:72–77`.

**Measured.** In `a34`, the bass at 18.39 and 18.72 seconds starts at the same pitch and strength. The second leads into an octave slide. Its first 80 ms were 5.6 dB quieter before effects. Removing only the second note confirmed the cause. In 59 of that song's 67 multi-note bass phrases, the corresponding difference exceeded 3 dB.

**Judgment.** The groove can lose weight precisely where a slide is supposed to make it exciting. The heavy distortion in this particular mix reduces the difference but also changes its tone.

**Try** calibrating the bass once for its current settings and starting key. Preserve the computed amplitude throughout the slide, with a smooth ceiling for unusually large peaks.

**Test** identical openings followed by different endings. Aim for under 1 dB difference before effects. Reject if the resulting slides overpower the kick or the current dynamics win blind comparisons. **Small–medium effort, high confidence in the mechanism, medium in the remedy.**

### 3. Let a soloist change instrument colour as the actual notes change

**Code.** `solo.js:114,126` passes the **average key of a phrase** into the sound generator. The flute uses that key to determine much of its colour.

**Measured.** I kept the opening E identical and changed only the following notes. The strength of its second overtone relative to the main pitch moved from about −0.5 to −22.7 dB. The later notes had changed the sound of the earlier one.

**Judgment.** A player crossing from a low, rich register into a high, clear one can sound like the same whistle moved up and down.

**Try** feeding the current smoothed pitch into the register-dependent calculations. Retain one player's consistent background colour and breath habits.

**Test** identical openings with different endings, then ascending and descending scales. Reject if the changing colour makes the transitions conspicuous or weakens the musical line. **Medium effort, high confidence.**

### 4. Let sustained chords carry through a change

**Code.** `instruments.js:114–151`, `analog.js:34–59` and `stream.js:94–108` restart the attack and internal movements of each new string or pad note. A pad is a sustained background sound.

**Measured.** Of 2,329 string notes, 1,201 followed the same pitch with less than 90 ms of separation, including overlaps. At `sfu9pv` 14.29 seconds all four string pitches recur. The isolated section dipped about 5.6 dB shortly afterwards. In `a4` at 2.49 seconds the dip reached 7.6 dB. Other instruments partly concealed both.

**Judgment.** The accompaniment can appear to inhale on every chord, even when the players could simply hold several notes.

**Try** continuing common pitches across adjacent chords, carrying their existing movement and changing their volume gradually. Give the other players staggered bow changes. Keep explicit rhythmic reattacks.

**Test** the passages above with attacks preserved, joined, and selectively joined. Reject if the joined version loses useful pulse or the original already sounds continuous in context. **Medium effort, medium-high confidence.**

### 5. Smooth the piano's quiet playing strengths

**Code.** `index.js:27,57–58` offers eight different piano colours. The underlying hammer calculation accepts continuously varying strength.

**Measured.** In `a35`, key 68, same strike variant, the change from strength 31 to 32 switches the computed hammer from 25 to 38. Energy in the 1,000–5,000 Hz band rises by 11 dB relative to the note. Rendering the actual strengths directly produced a change of just 0.9 dB.

**Judgment.** Quiet playing can alternate between felt and unexpected little bright knocks. The risk is greatest in exactly the music that leaves the piano exposed.

**Try** adding intermediate strengths below 55, selected where the largest measured changes occur. The existing rendering and reuse system can accommodate this.

**Test** a slowly increasing repeated note and `a18`/`a35` openings. Measure the largest adjacent brightness jump and additional rendering cost. Reject if listeners cannot identify the steps. **Small effort, high confidence in the discontinuity, medium in its importance.**

### 6. Give the guitarists more ways to use their hands

**Code.** `radio/v2/players.js:14` restricts special left-hand gestures to two musical parts. `instruments.js:67–85` treats a hammer-on and pull-off alike on nylon. These are notes made by putting a finger down or lifting it from a sounding string.

**Measured.** Only eight of 4,786 nylon notes and 30 of 3,288 clean electric notes carried special touch instructions. The nylon hammer-on and pull-off produced identical sound at the same key, strength, string and fret. Ordinary middle C plucks had waveform similarity of 0.990 between the first two nylon variants, where 1 means identical up to level.

**Judgment.** The string itself is convincing. Extended picking patterns are more likely to expose the limited vocabulary of the hand.

**Try** a distinct release pluck for pull-offs, a brief fret impact for hammer-ons, and a persistent choice of thumb, finger or nail that changes plucking position and brightness. Allow these sparingly in broken chords.

**Test** equal-volume repeated figures in `a4` and the opening of `sfu9pv`. Reject if the extra detail sounds like someone demonstrating guitar noises. **Medium effort, medium-high confidence.**

### 7. Remove accidental accents from the acoustic drummer

**Code.** `kit.js:65–72` sets each strike's level by its single highest peak. `stream.js:68` rotates through two ride-cymbal strikes.

**Measured.** At every strength tested, the second ride was about 4 dB louder by the program's own loudness measure. The snare variants differed by as much as 4 dB. `a19` uses 519 ride strikes.

**Judgment.** A fixed loud-soft alternation can fight the intended rhythm. Correcting the ride in a three-second full mix changed relatively little, so this ranks below the others.

**Try** matching average short-term energy within each set of strikes to roughly 1 dB, retaining differences of attack and colour. Leave deliberate accents to the player.

**Test** steady eighth notes, then the actual swing pattern. Reject if the existing variation makes a better groove. **Small effort, high confidence in the measurements, moderate audible benefit.**

### 8. Let the piano pedal operate locally

**Code.** `radio/v2/players.js:8–17` decides whether the piano is sufficiently alone across the **whole song**. `memory.js:34–41` can already hold notes and compute other strings answering them.

**Measured.** None of the five grand-piano songs in my sample enabled that pedal treatment. At 18–21 seconds in `a18`, removing the piano left the mix about 31 dB quieter. The instrument was effectively alone there.

**Judgment.** This is a missed chance to hear some of the best work in the bank.

**Try** enabling pedal calculations for exposed passages, starting with a modest resonance level and lifting the pedal at harmonic changes. `memory.js:53–56` already supplies much of the decision.

**Test** three versions of an introduction, with no pedal, extended notes only, and extended notes plus answering strings. Reject if the extra resonance blurs the harmony or costs too much for an inaudible difference. **Small–medium effort, medium confidence.**

### 9. Separate the returning scratch from the rest of the record

**Code.** `dusty.js:47–79` makes a scratch recur every 1.8 seconds, correctly representing one revolution at 33⅓ rpm. All the incidental dust and pops repeat after nine seconds too.

**Measured.** `a29` uses that nine-second recording texture for 204 seconds. The tape in `a18` repeats every 8.3 seconds.

**Judgment.** The scratch is an excellent detail. A recognisable cluster of supposedly incidental pops returning twenty times could betray the loop, especially in sparse music.

**Try** keeping the revolving scratch, while generating two or three independent beds of incidental noise with unequal periods and occasional replacement of the loudest pops.

**Test** whether listeners can predict a prominent pop after a minute. Reject if they cannot, or if the existing repetition is a pleasing part of the beat. **Small effort, medium-low confidence.**

## Comparison with real instruments

**Reference, from memory throughout, without direct quotations or external source checks.**

- Chaigne and Askenfelt's 1994 work on piano hammer and string simulation, and Gabriel Weinreich's *Coupled Piano Strings*, support the piano's fundamental approach. Hardness changing with compression and strings exchanging energy are important real effects.
- Fletcher and Rossing's *The Physics of Musical Instruments* describes the importance of plucking position, direction of vibration, body resonances and different rates of energy loss. The guitars get much of this right. A real body also takes energy back from particular string vibrations more selectively than the nylon model's final filters do.
- Joe Wolfe and colleagues' UNSW flute acoustics material describes the substantial changes of harmonic content with register and blowing conditions. A pure upper register is plausible. What concerns me is the limited freedom to depart from it.
- Julius O. Smith's *Physical Audio Signal Processing* explains the circulating-delay approach used for the nylon string. Its strength is that continued vibration can retain a history. The current implementation mostly uses that advantage within a single note.

These comparisons support the mechanisms. They do not establish that the calculated sounds are perceptually indistinguishable from recordings.

## 4. Larger directions, ranked by listener benefit against cost

| Rank | Direction | Benefit and cost |
|---|---|---|
| 1 | **Give each invented artist a recognisable instrument collection.** | High benefit, modest cost. Keep a preferred piano voicing, guitar pickup position, drum tuning, room and degree of wear across an album. Let a few of them survive into later albums. The adjustable drum rack is a good precedent. |
| 2 | **Make continuous performance available to more instruments.** | High benefit, medium cost. Carry moving string, bow, pedal and synthesizer states across notes. Begin with shared chord tones and repeated guitar strings. The existing phrase and memory systems suggest how. |
| 3 | **Make recordings of the invented band, then reuse them.** | High creative benefit, medium cost. Play and mix a four-bar passage internally, then cut it up, reverse it, slow it or play it through another room. The listener could gradually recognise a transformation of something heard earlier. `dusty` and the breaks already establish the technique. |
| 4 | **Invent instruments that could almost exist.** | Potentially high benefit, medium cost. Try a piano with a second set of strings tuned to an unusual scale, a guitar whose body is a metal tank, or a drum that excites the strings of the chord being played. Give each one consistent physical behaviour. This is where computing everything offers unusual artistic freedom. |
| 5 | **Develop one exceptionally playable acoustic soloist.** | Large cost, valuable if exposed instrumental music is important. I would choose flute or nylon guitar, establish a small set of reference performances and tackle attacks, transitions, playing effort and releases together. Use the lessons elsewhere. |

**A tempting direction I would decline:** rebuilding the entire orchestra with more elaborate physical simulations. It would consume enormous effort, introduce more difficult tuning and stability problems, and leave most of the musical shortcomings above untouched. A good simplified instrument played convincingly is an excellent outcome.

## 5. What I would cut or simplify

- **Stop storing identical machine strikes under different names.** `stream.js:68` rotates variants even for machines that ignore them. I verified identical outputs for the machine kicks, snares and closed hats. In `fern`, collapsing unused variants reduced 61 distinct machine sound identifiers to 23. Preserve variants for the acoustic-derived break. This buys memory without changing the music.
- **Share the piano string calculations.** `grand.js:40–57` and `memory.js:14–15` repeat the tuning, stiffness and loss equations. Give them a common source so that a future change to the piano also reaches its answering strings.
- **Keep the simpler piano.** The inexpensive `piano` and elaborate `grand` serve different musical and computational purposes. I would make that distinction clearer in their names.

## 6. Limits and what only ears can decide

I did not evaluate the composing, singers, every orchestral instrument, every synthesizer setting, every room, or sustained browser performance. I examined the principal paths through the effects and measured short finished mixes, not complete albums. I used no external project notes, installed nothing and wrote no files.

The measurements establish differences in sound, including several quite large ones. They cannot establish whether a whistle is charming, a repeated strike is hypnotic, a piano is emotionally convincing, or an invented band sounds like itself.

**My strongest recommendation** is to keep the synthesis methods diverse and improve the continuity of the performances. The part of this program I find most promising is the possibility that, after a few songs, a listener might recognise the guitarist, the drummer, or the piano in the room before recognising the tune.