# What singing teachers tell people, as rules for our singer

Study of 2026-12-27, branch `how-to-sing`. Text only: no recording was opened, no performance watched, no singer taken as a model. **Nobody has listened yet.** What users of singing synthesizers do is in `sung-line.md` and is not repeated here.

## In short
1. **Teachers agree on one thing above all: decide which word a phrase is about, grow towards it, and give way after it.** Speak the line first to find it. That is Izzie's picture of long and little vectors, and `inflect.js` already does it.
2. **They agree nearly as much on contrast:** no two parts of a song alike, no repeat like the first time, no trick on every line. We had none of this.
3. **Loudness never comes alone.** Louder means brighter (measured), more trembling (measured on instruments), a wider mouth (taught).
4. **Phrases have beginnings and ends of different kinds,** and "the last word matters most". Ours all began and ended in nearly one way.
5. **On high notes the mouth opens and the vowel changes.** Measured, and taught by nearly everybody. The price is clarity.
6. **Feeling:** listeners hear how much energy there is and guess the kind of feeling badly, about a third right. In a synthetic voice its *quality* (breathy, tense, lax) said more than its pitch.
7. **Built, all off** (`src/taught.js`): `edges`, `shape`, `swell`, `flip`, `feel`. Every singer gets a mixture of their own; some never do some of them.
8. In 30 songs no vowel lost length, long notes moved by at most 4 cents, the loudest vowel stayed where it was, and a recognizer understood as many words as before.
9. **A warning about something older:** `inflect` alone lifts the loudest vowel from 5.0 to 6.4 dB over the middle one, 9.0 in the worst song. 9 was "too pronounced". With `feel` or `swell` it now has a ceiling, alone it does not.

## 1. What teachers say, and what is known
**M** measured, **T** commonly taught (several independent teachers), **O** one teacher, or one source. Letters in brackets: sources at the end. "Excerpt": I only saw a search result or an abstract.

### The mouth
| Advice | How sure |
|---|---|
| Open the mouth as notes rise, and let "ee" move towards "ih", "oo" towards "uh" | M: 11 students, first resonance near C5 in classical singing, near C6 in belting, which carries the 2nd harmonic [A1]. M: 10 singers widened the jaw on "ah" once the note reached that resonance, on other vowels later [A2, excerpt] |
| Keep vowels as in speech when belting | T, but acoustics says it cannot hold over a wide range [A3, excerpt]. "Ee" and "ay" can work through the 4th harmonic [A4] |
| When belting, think of "ay" or "a" as in "cat" on every vowel | O [B1] |
| Hold the first half of a diphthong, turn at the very end | T [B2]. We do |
| Move only the tongue for T D N L R, the jaw stays | O, classical [B3]. We do, roughly (`near`) |
| Soften R at the end of a word | widely said, I found no good source. Not built |
| Smile for bright and happy | M in speech: a smile raises the resonances; heard as a smile in 78% of cases by 16 listeners [A5]. Pop singers sing with "a simple smile, 2 to 10 teeth" O [B4] |
| Verses forward at the lips, choruses further back and open | O [B5] |
| Longer L M N V are understood better | M: 20 to 200 ms, up to 25 points, 42 listeners [A6] |
| Words get lost in singing | M: three quarters fewer understood than spoken; a third of the wrong vowels had moved to the middle of the mouth, "beat" heard as "bet" [A7, excerpt]. So opening vowels has a price |

### Beginnings
| Kind | For | How sure |
|---|---|---|
| Balanced: voice and air at once | the default; neutral or happy | T [B6 B7]; the feeling O, an interpretation [A8] |
| Glottal, sudden | words that begin with a vowel, emphasis; pain, anger | T for style [B6 B8], O for feeling [A8] |
| Breath first | intimate pop, jazz; closeness, inner sadness, fear | T for style [B6 B9], O for feeling [A8] |
| From fry | pop, country, R&B. "Sparingly" | T [B8]. M, small: slightly more expressive for the woman, less for the man (one singer each) [A9] |
| Little grace note from below (flip onset), or from above (cry) | country, R&B, pop "for emotion" | O, a list used in teaching [B8] |
| Longer, harder consonant | weight, groove | T [B10] |

### Ends
- "Finish the ends of your lines as if the last word is the most important", also when you get softer (O [B11]). The last consonant must be clear because only then the sentence is understood (O [B3]). Sing through it, then breathe in (O [B12]).
- Kinds: clean stop; vowel that breaks into air (quiet pop); sudden stop with an audible breath after it (rock of the 90s); fall; a run downwards that fades ("tail"); fade (T [B8 B9]).
- An end can look back and close, or look forward and lead on. "Ramping" every held note to its end is a habit, not a rule (O [B13]).
- Do not cut off by squeezing the throat (T [B12]).

### Loud and soft
- "Most phrases begin soft, get louder, and end softer" (T [B14 B15]). The highest point is the word that matters (T [B14 B11 B15]).
- "If there is a note longer than the steady beat, go somewhere dynamically": a long note never stands still (T [B14 B13]). Swelling and giving way (messa di voce) is an exercise everywhere; as a habit on every note it is classical.
- With 10 dB more of the whole, the region near 3 kHz gains 15 (M, one singer [A10]). On violin and oboe trembling gets wider with loudness (M, r .4 [A11]; I found no such number for pop singers).
- Soft is not weak: keep the energy and the consonants, do not go "covered, hollow, hooty" (O [B16]). Make contrast with tone more than with volume (O [B16]).
- Every section has its own tone, and a repeat is never sung like the first time (T [B17 B15]). Producers hold the verse back so that the chorus can be bigger (T, excerpts).
- Breathe where the thought ends, not inside it, and not before every line (T [B14 B15]).

### Registers
- Women's pop and theatre lie mostly in chest and mix, men have grown fond of falsetto (O, an article on trends [B18]).
- A change that is heard ("yodel, flip") is a stylistic means of country, folk and pop (T [B8]). Hiding it is taught first, showing it is a choice (T, excerpts).
- **M:** in country songs 31 breaks of the voice fell on words of grief more often than in comparable songs, but only the single word mattered, not the line [A12, excerpt].

### "My singing sounds flat"
| Said to help | How sure |
|---|---|
| Speak the line, find the word, sing it with the same stress | T [B11 B14 B15], also for theatre. M: in singing, stressed syllables are lengthened (`sung-line.md`, P12) |
| Ask who you are talking to, and one thought for each phrase | T; no test found |
| Vary the pitch | M in speech: charisma goes with the usual range of pitch, r .52 (51 speakers, 42 listeners), not with the largest jump [A13]. In a song the tune takes that room |
| Pauses where the sentence has them | T [B14 B15] |
| Sing behind the beat, or ahead, and come back | T for jazz and pop [B8 B15]; "no universal number". The best evidence for timing is P1 in `sung-line.md` |
| Do not overdo it: "over-emotionalizing is just as bad" | T [B11] |
| Few runs: "seasoning, not the dish" | T, excerpts |

### Feeling
| Feeling | What singers are told or do | How sure |
|---|---|---|
| Sad | slow, soft, breathy, no trembling, ends that sink | M for energy; breath: one singer opened the throat more for sorrow [excerpt]. In synthetic speech *lax and creaky*, not breathy, was heard as sad, relaxed, bored [A14] |
| Tender, close | soft, breathy | M in synthetic speech: *whispery* is heard as intimate, also as scared and apologetic [A14] |
| Defiant, angry | loud, bright, sudden, wide trembling | M [A14: *tense*; `sung-line.md` P14 P15]; anger is recognized best [excerpt] |
| Joyful | fast, bright, smile, upwards | Weak: no voice quality alone was heard as happy [A14] |
| Uneasy | straight tone, irregular | A guess |
| Tired | low energy, late, small vowels | A guess |

In pop singing 34.5% of short examples were named right, in classical singing 24.5%, by listeners who had four feelings to look for [A15, excerpt]. Eleven women changed loudness, slope of the spectrum, first resonance and noise with the feeling; pop singing leaves more room for this than classical [A16, excerpt]. Seven weeks of training in voice quality widened the differences [A17, excerpt].

## 2. Rules for our singer
"Decided by": W word, N note, P place in the phrase, S section, G genre, M mood, H who sings. Sure: ** measured, * taught by several, ? one source or my guess.

| Advice | In our terms | Decided by | Do we have it | Sure | Work |
|---|---|---|---|---|---|
| One word is the goal | `inflect.effort`: rises to it, falls after it | W N P | yes, unheard | * | - |
| Heavy syllables longer | `inflect.time` | W N | yes, unheard | ** | - |
| Beginnings differ | sudden (`firm` 4, no slide, first consonant 25% longer), plain, breath 60 ms before the voice | W P G M H | **new: `edges`** | * | done |
| Ends differ | breath of about .1 s after the note, stop in .05 s, fade, fall of 1.2 to 2.2 semitones, level | W P S G M H | **new: `edges`** | * | done |
| Last consonants are heard | not part of the fade any more, at least .6 of the level | P | **new: `edges`** | * | done |
| Vowels open with height | up to .9 of the way to the next more open vowel, from 4 semitones below the lowest resonance on | N | the mouth followed, the vowel did not. **New: `shape`** | ** | done |
| Small words are small | light, under .4 s, inside a phrase: up to a third of the way to a middle vowel | W N P | **new: `shape`** | ? | done |
| Smile, or its opposite | resonances up to 3% up or down | M | **new: `shape` with `feel.light`** | ** speech | done |
| Louder is brighter | `push` | - | yes | ** | - |
| Louder trembles more, opens more | 11% more depth and 1% higher first resonance for each dB | W P | **new: `swell`** | * | done |
| A long note goes somewhere | over .85 s: grows and gives way (4 dB, highest at 65%), leads on, is let go, or stands | P H | one fixed bow. **New: `swell`** | * | done |
| Straight, then trembling | `delay`, `grow` | - | yes | * | - |
| Light register, now and then | highest notes after a leap of 3 or more: 4.5 dB per octave lighter, more breath, no trembling | N P M H | **new: `flip`** | * | done |
| Parts of a song differ | 4 dB of effort between first verse and last chorus, small movements .6 to 1.35 | S | 2.3 dB from the notes alone. **New: `feel.build`** | * | done |
| Mood | size, effort, trembling, timing, choice of beginnings and ends | M | **new: `feel`** | energy **, rest ? | done |
| Lines that come back change | one thing different the second time | S | only through `feel.build` | * | small |
| Longer L M N on important words | `times` for heavy syllables | W | no, `clear-speech` has one length for all | ** | small |
| R at the end becomes a vowel | second half of ER, AA R towards AH | W G | no | ? | small |
| Singing behind the beat | `late`, `inflect.wander` | G H | in part | * | - |
| Cry, flip onset, tails, growl | grace notes; growl needs a second pair of folds | W G H | no | * | medium; risk of fry |
| Fry on purpose | `creak` | G H | yes | ** small | keep rare: heard as a fault |
| Breath between lines, not before every one | `quiet`, `hold` | P | yes | * | - |

**What stays out, because listeners rejected it:** more than about 5 dB over the middle vowel, long slides, breath inside vowels, gaps inside a line, long trembling on every note.

## 3. What was built
`src/taught.js`, called by `plan.js` after `inflect.js`, and one number in `pulse-voice.js` for the light register. In a song: `singer: { edges: 1, shape: 1, swell: 1, flip: 1, feel: { build: 1, light, drive, near, unease } }`. 1 = as designed, 1.6 = plainly too much, nothing = not there. Without them every voice is bit for bit what it was (`tools/same-voices.mjs`: 0 of 30 differ).

- **The dice belong to the words and to who sings them.** The same line is sung the same way when it comes back, and both takes of a double agree on the light register.
- **Nobody does everything.** `leanings()` gives everybody ten likings between .5 and 2; a third never flips, a fifth never lets a phrase end in breath.
- **Edges belong to thoughts.** Between two pieces of one line only a clean stop or nothing. The trick of the phrase before is a third as likely in the next. An out-breath needs .8 s before the next note, or it runs into the in-breath as one long wheeze.
- **A ceiling.** Where `swell`, `feel` or `inflect` meet any of these settings, no syllable has more than 2.4 dB more effort than the usual one, less in voices that brighten much: there a dB of effort is about two to the ear.
- **In the radio** (`radio/v2/styles.js`) `globalThis.TAUGHT = true` gives every singer a mixture of these and of `inflect`, the mood of the song, and `arc` on every word: 0 = first verse, 1 = last chorus. Off, and unheard.

**Checked in 30 songs** (12 genres; 10 s of the first verse and 12 of the last chorus; `experiments/singing/taught.mjs`):

| | none | edges | shape | swell | flip | build | all, with inflect | inflect alone |
|---|---|---|---|---|---|---|---|---|
| loudest vowel over the middle one, dB: middle song / worst | 5.0 / 7.1 | 5.0 / 6.9 | 5.0 / 7.1 | 4.7 / 7.0 | 5.0 / 7.1 | 4.8 / 7.1 | 4.8 / 6.9 | **6.4 / 9.0** |
| softest vowel under it, dB, worst | 6.2 | 6.1 | 6.2 | 6.1 | 6.2 | 7.3 | 6.5 | 7.0 |
| shortest vowel against none | - | 0% | 0% | 0% | 0% | 0% | -35% | -40% |
| middle of 289 long notes moved, cents: 95% / most | - | 0 / 0.4 | 0 / 0 | 0.5 / 1.9 | 0.1 / 4.0 | 0.6 / 1.5 | 9 / 17 | 8 / 16 |
| notes that are nearly a flute (2nd harmonic 20 dB down) | 10.3% | 10.3% | **7.7%** | 10.4% | 10.5% | 10.1% | **6.9%** | 9.6% |
| English words understood by a recognizer (30 songs) | 44% | 46% | 46% | 44% | 44% | 44% | 45% | 46% |

- The last two columns stretch and move notes because `inflect` does; the settings of this study do not. The recognizer ran before the last changes to the choices of `edges`, `swell` and `flip`; `shape`, the risky one for words, is unchanged since.
- `edges`: 406 phrases begin plain (282), suddenly (101) or with breath (23), and end level (177), cut (126), fading (52), in breath (36) or falling (15). The breath is 18 to 23 dB under the voice.
- `shape`: 314 of 1,673 vowels opened, 245 made small. In the upper quarter of the opened ones the 1st harmonic goes from 24.0 to 22.2 dB over the 2nd. That is less than I hoped: the mouth already followed the note.
- `swell`: 19 notes grow by 2.7 dB and give way by 2.0, 5 lead on, 38 are let go.
- `flip`: 26 vowels, about two a minute. The 1st harmonic is 10.5 dB over the 2nd there, 2.5 elsewhere.
- `feel.build`: chorus over verse 4.8 dB instead of 2.3, and the treble 5.9 dB stronger instead of 2.1.
- Moods with everything else equal, 20 songs, keen (`light`, `drive` .8) against tired (-.8): treble in the chorus 2.8 dB stronger, trembling 19 against 16 cents, sudden beginnings 111 against 21, ends that fade or breathe 17 against 86. Uneasy: trembling 12 cents, notes 20 ms from their place instead of 11.

**Judged by somebody else's yardstick:** the fault detector of `voice-faults.md` over 28 songs, with `edges`, `shape`, `swell` and `flip` on: none of its faults gets worse, except breaks of register, which is what `flip` is for (0 -> 1.7% of steps in the middle song). Better: loudest vowels 3.6 -> 3.2 dB, vowels that begin off their note 5.4 -> 2.6%, time as a flute in the high light voice 21 -> 18%. That voice changes between flute and voice by accident on every second step, so `flip` stays off there in the radio's mixture.

**Songs and passages** (`listening/how-to-sing/`, about 21 s). In the radio the codes are `artist-told26-1-6-sung` and so on; there the singer has none of this yet:

| | code and place | a second one | listen for |
|---|---|---|---|
| `edges` | `told26-1-6`, first verse, 0:09 | `told85-1-6`, second verse, 0:32 | first and last sound of each phrase |
| `shape` | `told64-1-6`, second verse, 2:24 | `told44-1-7`, first chorus, 0:44 | high "i" and "u", small syllables |
| `swell` | `told77-2-6`, first verse, 0:12 | `told181-1-10`, second verse, 0:41 | "Performance", "Monday". Church? |
| `flip` | `told145-2-1`, second chorus, 1:20 | `told26-2-8`, first verse, 0:12 | "Tide", "the" before "Flysheet" |
| `feel.build` | `told179-2-4`, first chorus into verse, 0:07 | `told72-2-9`, first chorus, 0:06 | the change at "Paper Moon" |
| mood | `sung130-1-2`, first chorus, 0:58 | - | who is tired, keen, close by |
| all of it | `told85-1-6`, chorus, 1:55 | - | which one would you keep listening to |

**Risks for ears.** `flip` may be heard as a fault, not as a choice. The breath of `edges` may be "wheezy". `shape` may turn "me" into "mih". `build` makes verses softer against the band. `swell` is the nearest to opera.

## 4. What I could not find
- A test of any single advice on pop singers. Nearly all studies are on trained classical singers, on "ah", or on speech.
- Numbers from teachers: how loud, how long, how often. All sizes here are mine.
- How often good pop singers change register, and where.
- Not read: a magazine for singers, a theatre magazine, two university archives and a repository of theses refused the tool; I did not try to get around that.

## Sources
**A, research.** A1 Titze 2011, vocology.utah.edu/_resources/documents/formant_frequency_shifts_titze.pdf. A2 Sundberg and Skoog 1997, Journal of Voice 11 (excerpt). A3 Herbst, Story and Meyer 2025, experts.arizona.edu/en/publications/acoustical-theory-of-vowel-modification-strategies-in-belting (excerpt). A4 Titze 2018, vocology.utah.edu/_resources/documents/why_i_and_e_can_be_effective_belting_vowels_titze.pdf. A5 Torre 2013, york.ac.uk/language/ypl/parlay/01/YPL-PARLAY2013-07-Torre.pdf; Tartter 1980, doi.org/10.3758/BF03199901 (excerpt).
A6 Vurma 2025, isca-archive.org/interspeech_2025/vurma25_interspeech.pdf. A7 Collister and Huron 2008, d-scholarship.pitt.edu/19444 (excerpt). A8 Spreadborough 2022, examples, mtosmt.org/issues/mto.22.28.2/spreadborough_examples.pdf. A9 Parrott and Nix 2016, acoustics.org/2016/05/page/2. A10 Gauffin and Sundberg 1989, quoted in Sundberg 1995, speech.kth.se/qpsr/1995/1995_36_2-3_083-096.pdf. A11 Timmers and Desain 2000, mcg.uva.nl/mmm-2003/papers/mmm-35/mmm-35.pdf.
A12 Paul and Huron 2010, Empirical Musicology Review 5/2 (excerpt). A13 Niebuhr and Skarnitzl 2019, fonetika.ff.cuni.cz/wp-content/uploads/sites/104/2019/08/NieSka19-f0Charisma.pdf. A14 Yanushevskaya, Gobl and Ní Chasaide 2005, isca-archive.org/interspeech_2005/yanushevskaya05_interspeech.pdf (one synthetic sentence, 15 versions). A15 to A17 Hakanpää, Waaramaa and Laukkanen: core.ac.uk/download/250168879.pdf, Journal of Voice 2019 (pubmed 31708368) and 2021, osuva.uwasa.fi/handle/11111/1131 (excerpts). Sorrow and the open throat: mospace.umsystem.edu/items/86af4278-92e3-47ae-90ed-0f8d74984b27 (excerpt).

**B, teachers and manuals**, through the tool unless noted. B1 dummies.com, "Exploring different vowels in song belting" (178287). B2 yonamariemusic.com/yona/blog/277/how-to-handle-diphthongs-when-singing. B3 sci.brooklyn.cuny.edu/~jones/Shirlee/diction.html. B4 Popeil 2009, nats.org/_Library/ICVT7/ICVT_Paris_2009_handout.pdf (read). B5 jeffreyallenvocalstudio.substack.com/p/the-shape-of-singing. B6 Rodgers 2020, dissertation, digital.lib.washington.edu (chapter on onset read). B7 Coté 2017, scholarsbank.uoregon.edu/xmlui/handle/1794/22398.
B8 Means, "Vocal stylisms broken down" and "Bringing the song to life", nats.org/_Library/Las_Vegas_2018 (read). B9 ensembleschools.com/the-inside-voice/shaping-vocal-style-onsets-articulation. B10 vocalprocess.co.uk/consonants-make-or-break-rhythm. B11 judyrodman.com/how-to-get-more-feeling-in-your-singing. B12 dummies.com, "Cutting off a note" (178790). B13 Garnett, helpingyouharmonise.com/phrase-boundary. B14 Fisher, "The rules of good singing", courses.lumenlearning.com/atd-monroecc-voiceclass. B15 30daysinger.com/blog/phrasing-what-is-it. B16 judyrodman.com/singing-soft-powerfully-make-light. B17 dummies.com, "Changing the tone for each song section" (177944). B18 Young 2019, nats.org/_Library/JOS_On_Point/JOS-076-2-2019-137_-_Mixed_Up_Registers_Young.PDF (skimmed).
