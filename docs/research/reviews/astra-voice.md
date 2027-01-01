# The voices — an independent review

**My judgment:** Keep the singing. It is one of the more interesting things this program can do. I would spend the next round of work teaching the singers to *perform a line*, and giving each artist a recognisable way of doing that, before spending much more on the sound of an isolated vowel.

There is already considerable sophistication in the sound generator. The larger opportunity is in deciding what should happen to that sound over the course of a word, a breath and a song.

**Evidence:** **Run** means I computed or measured it here. **Code** means I read it. **Research** means published work I checked, paraphrased rather than quoted from memory. **Taste** includes my predictions about listening. I had no audio playback, so I cannot honestly claim to have heard these examples.

## 1. How it works

- **Code.** An artist gets a persistent voice, language, variation in throat size and random seed, a number that makes its variations repeatable. `radio/v2/singers.js:4–17`.
- The composer writes a tune in a singing range. It removes some very close notes, joins others and leaves breathing spaces. `radio/v2/compose.js:82,97`, `radio/words.js:9–15`.
- The words are fitted afterwards. They can be English, a consistent invented language, or meaningless English-like or Japanese-like syllables. `radio/v2/lyrics.js:25–53`.
- English comes from a pronunciation dictionary. Invented languages have their own sounds, word endings, stress and word order. `radio/v2/spoken.js:45–49`, `radio/v2/language.js:16–50`.
- A search finds a relatively good match between stressed syllables and important notes. One syllable can occupy several notes. `radio/v2/lyrics.js:10–20`.
- The player divides the vocal part into manageable stretches, converts beats to seconds, sets the voice and renders each stretch separately. `src/stream.js:60–76`.
- `src/plan.js:66–97` turns phonemes, the individual sounds of speech, into tracks with a value every millisecond.
- Consonants ordinarily precede the written note. The vowel starts on it. Ending consonants take time out of the vowel.
- Three moving formants, frequency regions reinforced by the mouth and throat, largely determine which vowel we recognise.
- Other tracks describe voicing, air, nasal sound, six kinds of noise, loudness and pitch. Pitch follows its target like a weight on a spring.
- Both engines use the **source–filter** idea. Vocal folds provide a repeating sound, and the shape of the vocal tract colours it.
- The older engine explicitly generates the changing airflow signal and passes it through moving filters. `src/singer.js:14–42`.
- Both V2 singers instead design each pulse in the frequency domain, specifying the strength and timing of its constituent frequencies, then convert it to sound. `src/pulse-voice.js:43–93`.
- Consonants and breaths are overlapping patches of shaped noise. Some air pulses with the voice. `src/hiss.js:9–40`, `src/pulse-voice.js:94–100`.
- Finally the singer joins the band, with room sound, effects and sometimes an instrument playing the same tune. `src/stream.js:94–111`, `radio/v2/compose.js:97,120`.

## 2. What I would protect

1. **The separation of performance from sound.** The same planned performance can drive different throats. This makes remarkably good controlled experiments possible.
2. **Vowels on the beat.** There is musical intelligence in putting the preparatory consonants early. [Sundberg and colleagues, *When Does a Sung Tone Start?*](https://pubmed.ncbi.nlm.nih.gov/16564674/) found substantial support for this practice in recorded performances, with considerable variation too.
3. **The moving relationship between pitch and mouth.** In the pulse engine the mouth follows a smoothed pitch while the faster pitch movements pass through it. Consequently a vibrato can change colour and loudness without anyone explicitly programming those changes.
4. **The different clocks of a living sound.** There are variations on individual cycles, within notes and across phrases. The high frequencies can move somewhat independently. A held vowel is much more than a repeating waveform.
5. **The consonant machinery.** A K changes with the following vowel, a T after S loses its puff, and M and N introduce both a resonance and a frequency cancellation. These are unusually good foundations for a small synthesizer. `src/plan.js:32–40`, `src/pulse-voice.js:63–66`.
6. **The use of effort to change brightness even when loudness is restrained.** This is a useful musical distinction between somebody singing softly and somebody singing hard whose microphone level was turned down. `src/plan.js:93`, `src/pulse-voice.js:85`.
7. **The invented languages.** Recurring words have recurring meanings. Artists can acquire a recognisable vocabulary across records. This makes the artificial nature of the singing part of the fiction.
8. **The restraint of the basic idea.** A completely specified, reproducible singer made from mathematics is worth keeping. Its success needn't depend on passing for a particular human being.

## 3. What could be stronger

### What I measured first

**Run.** I rendered the supplied phrase, individual vowels, an ascending scale, three-second held notes and eight- or six-second stretches of all three requested songs with singing enabled. I also examined the vocal plans for the complete songs and rendered isolated vocal parts from the player.

| Song | Singer | Sung notes | Median usable vowel | Notes eligible for full vibrato |
|---|---|---:|---:|---:|
| voice38 1 2 | natural | 176 | 275 ms | 5 |
| wdvmhj 1 2 | clear | 204 | 252 ms | 5 |
| 6mm5ds 1 1 | natural | 127 | 436 ms | 32 |

Vibrato is the fairly regular wavering of pitch on a sustained tone. The last column uses the engine's duration rule.

**Run.** On three vowels sung at approximately 220 Hz, these were the first three formant targets and nearby strong frequencies in the resulting sound, in Hz.

| Vowel | Clear targets | Clear sound | Natural targets | Natural sound |
|---|---|---|---|---|
| IY, as in *see* | 410 / 3015 / 3975 | 441 / 2885 / 3984 | 390 / 2745 / 3600 | 221 / 2853 / 3510 |
| AA, open *ah* | 990 / 1545 / 3300 | 883 / 1540 / 3300 | 900 / 1380 / 3000 | 877 / 1319 / 2853 |
| UW, as in *two* | 440 / 1200 / 3000 | 441 / 1104 / 2869 | 400 / 1095 / 2725 | 436 / 1093 / 2842 |

The sound columns give peaks within 175 Hz of each target, measured over 120 ms. These are **not independent estimates of the exact formant centres**. The vibrating folds supply harmonics, multiples of the base pitch, so a resonance can only reinforce the frequencies available. I also swept twelve pitches to check this distinction.

The following priorities reflect my judgment of likely audible benefit.

### 1. Give pitch changes more than one shape

**Code/Run.** `src/plan.js:89–94`, `src/index.js:63–67`. Both singers use the same rather bouncy spring. Across 225 connected changes of pitch, 116 were more than 60 cents past the target 50 ms after the note began. A cent is one hundredth of a semitone.

On the first seven-semitone fall in wdvmhj's “Nu,” I measured the sound 112 cents below its destination after 50 ms. On “Spare” in 6mm5ds, successive changes went 88 cents high, 91 low, 102 high and 81 low.

**Likely sound.** An elastic little turn that becomes the singer's response to almost every leap. The momentary wrong note can be quite large.

**Try.** I reran the plans with `w:39, z:.68`, a faster and more strongly damped spring. The count above fell to zero. The actual “Nu” went from 112 to 15 cents below. Keep the original movement as an expressive option for selected arrivals.

**Research.** [Saitou et al.](https://www.isca-archive.org/interspeech_2004/saitou04_interspeech.pdf) distinguish overshooting, preparation before a change, vibrato and irregular movement. There is room to compose these separately.

**Test.** Compare both versions blind on the opening choruses, including the band. **Small effort. High confidence in the measurement, medium in the preference.** I'd reverse the recommendation if listeners consistently miss the original urgency or find the alternative lifeless.

### 2. Let a syllable live across several notes

**Code/Run.** `radio/v2/lyrics.js:20`, `src/stream.js:76`, `src/plan.js:57,81`. The lyric fitter knows when a syllable continues. The singer receives another complete vowel. Even a diphthong, a vowel that moves from one shape to another, starts over.

In “Dialling” at 86.6 seconds in 6mm5ds, the second formant travels roughly 1514 → 2586 → 1500 → 2353 Hz during the first syllable. The rendered spectrum confirms both turns.

**Likely sound.** Something like “die-eye-ling.” Even a steady vowel can change shape unnecessarily between notes.

**Try.** Pass a syllable identifier and continuation flag through the player. Draw one mouth movement over the entire syllable, turning the diphthong near its final release. Let pitch change independently. Keep deliberate rearticulation as a choice.

**Test.** Compare “Dialling,” “Spare” and “Nu.” Count unwanted repeated vowel movements and ask listeners to write down the syllables. **Medium effort. High confidence.** Wrong if the continuous version loses rhythmic definition without improving recognition.

### 3. Make the artists different people

**Code/Run.** `radio/v2/singers.js:13–15`, `src/index.js:63–67`, `src/stream.js:61`. The two principal voices differ meaningfully in colour, but share most performance habits. Within each family the artist adds a random seed and up to 2.8% throat scaling.

The two natural singers here have size multipliers of 1.021 and 1.022. Their nominal mouths are essentially identical.

**Likely sound.** Many different bands employing the same two session singers.

**Try.** Give each artist six or eight persistent, related traits. For example, one opens vowels widely, enters slightly late, slides gently and saves a narrow vibrato for endings. Another has a darker vowel system, hard attacks, short final consonants and straight sustained notes. Change individual vowel relationships as well as overall size.

**Test.** Have six artists sing unfamiliar versions of the same line at the same pitch and level. Can listeners match them to earlier examples above chance, including across albums? **Medium effort. High confidence in the opportunity.** Wrong if the existing voices already pass that test reliably.

### 4. Give words and breaths a common musical purpose

**Code/Run.** `radio/v2/lyrics.js:10–20`, `src/plan.js:53–59,73,93`, `src/hiss.js:25–30`. Stress helps choose words, then disappears. Loudness depends on pitch, position, duration and randomness. An available gap of 150 ms can summon a breath.

I counted 65 eligible breaths in voice38 and 58 in wdvmhj. In 6mm5ds there is an actual inhalation between “Out” and “of” at 41.4 seconds, peaking roughly 21 dB below the preceding vowel. Decibels describe ratios of sound level.

**Likely sound.** Frequent little intakes and swellings that may disagree with the thought being sung.

**Try.** Preserve stress, word boundaries and line endings. Pick breath sites once per line, favouring meaningful breaks and allowing short silences without inhaling. Give each line one principal accent and let the approach and departure affect brightness, pitch and energy together.

**Test.** Compare “Out of Hours between Two Clicks” and a complete invented-language verse with identical notes. Ask where listeners hear the main accent and phrase breaks. **Medium effort. High confidence.** Wrong if the current more fragmented delivery consistently sounds more convincing.

### 5. Budget time for consonants and vowels together

**Code/Run.** `radio/words.js:12–14`, `src/plan.js:32–40,69–86`. Consonants have mostly fixed durations, shortened by relatively general rules. In the supplied test phrase the 500 ms “night” gets 215 ms of vowel. In 6mm5ds “Night” gets 97 ms and “Is” 60 ms.

**Likely sound.** Carefully articulated individual consonants can consume the sound that carries the tune. Particularly troublesome combinations may sound spelled out.

**Try.** Add estimated consonant cost to lyric fitting. In a crowded group shorten closures first, allow an unreleased final stop before another stop, and protect the stressed vowel. Start by flagging vowels below 100 ms for inspection.

Also vary the overlap of neighbouring sounds. This is coarticulation, the mouth preparing one sound while still making another. [Rodríguez and Recasens](https://pubmed.ncbi.nlm.nih.gov/28764463/) show that consonants differ in their resistance to neighbouring vowel movements. One smoothing width for nearly everything is a useful first approximation.

**Test.** Use “Night Shift Is Still There,” “Two Clicks” and the default test phrase. Compare transcription and rhythmic clarity. **Medium effort. High confidence for English.** Wrong if shortened consonants lose more words than the longer vowels recover.

### 6. Give the vocal folds a change of gear

**Code.** `src/singer.js:19,29–31`, `src/pulse-voice.js:49–50,63–71,85–99`. The older engine makes a simple mathematical opening and closure. The newer one specifies the spectral strength of the pulse and introduces an opening effect through phase, the relative timing of frequencies. Neither has a developed model of registers, different ways the folds vibrate.

There is already jitter and shimmer, cycle-to-cycle variation in period and strength. In the pulse engine their direct random contributions are approximately ±0.1% and ±1.5%. I would leave those alone initially.

**Research.** [Fant, Liljencrants and Lin's LF model](https://www.speech.kth.se/qpsr/1985/1985_26_4_001-013.pdf) describes glottal airflow with controllable pulse shape. [Henrich et al.](https://pubmed.ncbi.nlm.nih.gov/15807029/) measured substantial differences in the fraction of each cycle the folds remain open across singing mechanisms. [Klatt and Klatt](https://pubmed.ncbi.nlm.nih.gov/2137837/) connect several such changes to perceived breathiness.

**Likely sound.** The same basic vocal production stretched across the range, with brightness and vowel changes doing much of the expressive work.

**Try.** Precompute a small family of pulse spectra from fuller to lighter closure. Blend them according to pitch, effort and artist, allowing different routes upwards and downwards. Couple the change to escaping air and the strength of low harmonics.

**Test.** An ascending and descending scale, then the same high note approached softly and forcefully. Compare at equal loudness. **Large effort. Medium confidence.** Wrong if existing controls achieve equally convincing contrasts more cheaply.

### 7. Make the beginnings of notes intentional

**Code/Run.** `src/plan.js:89–94`, `src/stream.js:76`. The first pitch movement starts during the silence before singing. On an isolated vowel with 600 ms of preparation, removing the intended upward scoop made effectively zero difference to pitch at vowel onset.

Across all 507 written notes the planned vowel starts coincided exactly with their score positions. On 24 sampled phrase beginnings with noisy consonants in the two synthpop songs, the rendered rise to half vowel level was generally within a few milliseconds of the written time.

**Likely sound.** Excellent rhythmic precision, but relatively few choices of how to enter a note. The first note of a rendering stretch can behave differently from another phrase beginning.

**Try.** Start the scoop relative to audible voicing. Offer a clean entry, an airy entry, a small rising entry and a connected entry. Give the main singer a consistent tendency to lean ahead or behind, with small variations around it.

**Test.** Render the same phrase with different amounts of preceding silence. Its intended attack should survive unchanged. Compare entries against a metronome and the band. **Small effort. High confidence.** Wrong if the current settled entry wins for every intended style.

### 8. Treat vibrato as a phrase decision

**Code/Run.** `src/index.js:64,67`, `src/plan.js:91–92`. A note must exceed 800 ms to receive the main vibrato. Shorter notes receive a small fixed wobble.

On a three-second A at 440 Hz, measuring the sound from one to 2.8 seconds into the note, I found approximately 5.2 cycles per second and 56 cents of pitch excursion for natural, 4.9 and 28 cents for clear. These are fits to the strongest recurring movement, including other drift.

**Likely sound.** A plausible sustained note, but the available vocabulary depends heavily on the tempo. Only five notes qualify in each synthpop example.

**Try.** Accumulate time over a sustained syllable, even when it changes pitch. Let the singer choose straight, growing or fading vibrato, occasionally starting on a shorter accented note. Preserve straight singing as a genuine style.

**Test.** Render the same tune at three nearby tempos. Listen for arbitrary changes at the duration threshold. **Small–medium effort. High confidence in the threshold issue.** Wrong if the existing sharp distinction proves musically preferable.

### 9. Refine vowel identity high in the range

**Code/Run.** `src/pulse-voice.js:59–64`. The first formant is forced above approximately 1.03 times the smoothed pitch. At F5, about 698 Hz, natural's *i* and *u* both acquired a first formant around 720 Hz. At A4 their second harmonics were about 27 and 25 dB below the fundamental, the lowest repeating frequency.

**Research.** [Joliveau, Smith and Wolfe](https://pubmed.ncbi.nlm.nih.gov/15532674/) measured first-resonance tuning and increasing vowel overlap in sopranos. The existing rule has a sound physical basis.

**Likely sound.** High closed vowels may become particularly flute-like or difficult to distinguish.

**Try.** Retain the first-formant rule. Experiment with individual adjustments to the second formant and the approach into the high vowel, and favour more distinguishable vowels on important high notes when fitting invented lyrics.

**Test.** Blind vowel identification at three pitches, with and without preceding consonants. **Medium effort. Medium confidence.** Wrong if recognition is already good or the modifications sacrifice the beauty of the high tone.

### 10. Make room for words selectively in the band

**Code/Run.** `radio/v2/compose.js:26–27,97,120`. I rendered the singer and band separately over eight-second chorus passages. Median vocal advantage during vowels was about 7.4, 6.5 and 7.8 dB respectively across 100–10,000 Hz.

In “The Spare Receiver,” the opening DH was about 15 dB below the band in the 1.5–5 kHz region. Both S sounds were conspicuous above the band higher up. This is a level comparison, not a direct measurement of intelligibility.

**Likely sound.** A prominent singer whose words can still be hard to catch. Raising the entire voice may make the loud sounds worse.

**Try.** Compare the chorus with its instrumental doubling removed, then with that instrument briefly softened around significant consonants. Preserve the original level of the singer.

**Test.** Unprompted transcription alongside a preference test for the whole arrangement. **Small–medium effort. Medium confidence.** Wrong if doubling helps listeners follow the words or makes no meaningful difference.

## 4. Larger directions, ranked by likely return

| Rank | Direction | Listener benefit | Cost |
|---|---|---|---|
| 1 | **A performance written alongside the notes.** Carry syllables, intentions, breaths, accents and expressive arrivals through to the sound. | Very high | Medium |
| 2 | **A career-long singer identity.** Give artists different preferred ranges, pronunciation, timing, habitual movements and vocal production. Let these evolve slightly over albums. | Very high | Medium |
| 3 | **Give the chorus a vocal arrangement.** A second take on selected words, an answering voice, a harmony entering halfway through a held vowel. The player already supports much of this. | High | Small–medium |
| 4 | **Let words influence the tune.** Occasionally choose the important line first, speak its rhythm internally, and allow that rhythm to reshape the notes. | High | Medium–large |
| 5 | **An expressive model of vocal effort and register.** Let a singer choose to reach, lighten, whisper, press or break at a particular moment. | High if successful | Large |

**An unusual possibility, and a matter of taste:** let certain invented-language singers retain a characteristic mistake or ornament. A swallowed final sound, an extra little note before a particular word, an unusually early change of vowel. Recognisable imperfections can become something a listener anticipates.

**I would decline the tempting full anatomical simulation of the throat for now.** It offers fascinating research and a great many new parameters. The present engine already provides enough control to explore musical behaviour that a more faithful physical model would still need somebody to specify.

## 5. What I would simplify

- **One owner for syllable timing.** Currently the composer, word assignment, lyric fitter and phoneme planner each make decisions about available time. Preserve their different jobs, but have them exchange the same description of a syllable.
- **Remove the need to invent temporary words on the V2 path that replaces them.** `radio/v2/compose.js:82,97,114`. Keep the useful note preparation independently of the placeholder vocabulary.
- **Share the common settings of clear and natural.** Define their meaningful differences explicitly. It would be easier to see which controls actually constitute a singer.
- **Keep the older filter engine as a reference.** It is compact, understandable and useful for determining whether an expensive refinement of the pulse engine is earning its keep.

I would resist adding more independent random movements until the existing ones have been compared by ear with individual features switched off.

## 6. Limits of this review

I measured pitch by finding repeating patterns in short windows of the generated waveform, and spectra by splitting windows into their constituent frequencies. I checked those results against the control tracks. Rapid transitions and breathy sounds are less reliably measurable than steady vowels.

I did not independently verify the human-recording measurements mentioned in source comments, inspect project history, examine unrelated instruments, benchmark browser performance or survey the wider catalogue. I made no file changes and saved no recordings.

Most importantly, I could not judge the actual charm, emotional credibility, harshness, intelligibility or fatigue of listening for a whole album. Those require ears. The quantitative results identify especially worthwhile comparisons, and cannot settle their aesthetic outcome.

**My first listening experiment would be the opening “Nu ša mupu” and “The Spare Receiver,” each rendered three ways:** today's version, the more controlled pitch transitions, and those transitions with syllable continuity and deliberate phrasing. Keep the sound generator otherwise identical. That should tell you a great deal about where the next substantial improvement lies.