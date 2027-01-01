# Our settings, fitted to every singer

2026-12-28, branch `measure-women`. 65 women and 33 men each got the settings of our engine (`many.mjs`) whose sound comes closest to theirs. Only the pooled distribution is here and in `settings-of-people.json`; the settings of single singers stay in `refs/`. Groups, sexes and the wall are as in `women-and-men.md` and `usual.md`.
**The middle is no goal.** A voice built to it lost three times out of three against the radio's. Use this for: which settings differ from person to person, by how much, together with what, and who is odd.

## In short
1. **Eight settings can be trusted:** size, even, step, fall, later, rise, bright, calm. Known ones come back from the sound (correlation .91 to 1.00), and two halves of one singer agree (.60 to .84). `thick`, `air` and `jaw` do not and are held.
2. **Women differ from men most in `step`** (the 1st partial over all others): +6.5 against -3.8 dB, and `bright`: -.19 against +.49. Then in size: 1.24 against 1.10. `fall`, `rise` and `calm` hardly differ.
3. **Women differ from each other** in the folds most: step, fall and later each vary by about 5 dB, size only by 6%. A singer with a large step has a small fall.
4. **The settings explain little of what makes a singer herself:** 21% of the squared distance to the common middle (men 32%). Of what is left over 52 to 63% does not even repeat within one singer, **23 to 35% is the same in everybody: there our engine is wrong**, and 6 to 19% belongs to the singer.
5. **No setting reaches three things, in all five groups** (section 3): "ee" on high notes has too deep a valley at 1-2 kHz (3 to 8 dB) and too much at 3-4.5 kHz (2 to 6), "oo" has too much at 3-4.5 kHz (2 to 14), and the 2nd partial of "ee" and "oo" is 2 to 6 dB too weak on high notes. **In people the treble goes down when the mouth closes; in ours it stays.**
6. **Our women, read in the same way, are odd for two settings:** `bright` +3.0 (warm +3.6) spreads and `step` -2.3 (-2.4). 14 of 16 bright and 9 of 10 warm ones lie beyond 95% of real women. Our men are usual among men (none beyond 95%).
7. Extra: **the recognizer hears 80% [74, 84] of the words of real women singing pop** (17), men 84% [74, 87] (13). Ours are at 48 and 42%, so 42% is not what a real singer gets.

## 1. How it was done, and whether it works
- 16000 voices drawn by chance, wider than in `many.mjs` (throats from .75 to 1.6, any note from F2 to D5), taught a network the partials 1 to 12 and four bands: it misses unseen voices by .4 (1st partial) to 1.6 dB (12th), nine in ten within 1.8 to 4.2.
- For each singer: her partials by vowel and note, levels that are only noise counted as upper limits, noise itself left out. Folds and resonances 1 to 3 as `source.py` read them are a weak guide (5%); resonance 4 is not used, it reads too high on our engine and spoils `even`. larynx 1, widths 1.
- Vowels: known in the classical singers and in the words that could be read, otherwise guessed from resonances 1 and 2. Where the word says it the guess is right in 74% of pop women's notes and 82% of men's.

| | known settings come back: error, correlation (48 voices, from the sound on) | two halves of a singer agree, women / men | spread among women |
|---|---|---|---|
| size | 0.3%, 1.00 | .67 / .91 | 6% |
| even | .04, .91 | .68 / .76 | .67 |
| step, dB | .8 (and 1.7 too low), .93 | .84 / .80 | 5.2 |
| fall, dB per octave | .3, .98 | .79 / .92 | 4.7 |
| later, dB | .7, .96 | .64 / .69 | 5.2 |
| rise | .05, .93 | .62 / .57 | .48 |
| bright | .09, .95 | .78 / .82 | .33 |
| calm | .01, .99 | .60 / **.33** | .29 |
| *thick* | 13%, .53 | .65 / .51 | left out |
| *air* | 2.5 dB, .69 | .54 / .61 | left out |
| *jaw* | .03, .89 | **.20 / .26** | left out |

| How close, dB over partials 1 to 12 | pop women | CoVox | trained women | pop men | trained men | our bright, warm, men | made-up |
|---|---|---|---|---|---|---|---|
| their own best settings | 6.4 [6.1, 6.8] | 7.2 | 7.5 | 5.6 | 6.1 | 6.2, 5.5, 4.7 | 1.7 |
| singers repeat themselves within | 4.2 | 4.6 | 4.5 | 4.3 | 4.3 | 2.4, 2.5, 3.1 | |

**Resonances 1.4 times as wide** fit .2 to .3 dB better. Everybody keeps their place (correlation .97 to .99 for the trusted settings of the women, .90 to 1.00 for the men), and only `step` moves: women 6.5 to 3.9, men -3.8 to -4.8. So the height of `step` depends on the widths, the difference between people does not.

## 2. The distribution
| | women: middle, spread | pop / CoVox / trained | men: middle, spread | pop / trained |
|---|---|---|---|---|
| size | 1.24, x 1.06 | 1.28 / 1.18 / 1.17 | 1.10, x 1.13 | 1.15 / .92 |
| even | 1.49, .67 | 1.55 / 1.29 / .25 | 1.22, .77 | 1.50 / .01 |
| step | 6.5, 5.2 | 5.0 / 8.5 / -1.2 | -3.8, 2.9 | -2.9 / -4.2 |
| fall | 6.5, 4.7 | 8.2 / 1.8 / 7.4 | 7.6, 3.7 | 8.9 / 6.5 |
| later | 4.4, 5.2 | 4.6 / 5.1 / 2.9 | 6.3, 3.3 | 5.3 / 9.1 |
| rise | -.06, .48 | -.32 / .30 / -.07 | -.16, .38 | -.24 / -.04 |
| bright | -.19, .33 | -.09 / -.41 / -.56 | .49, .36 | .42 / .87 |
| calm | .83, .29 | .95 / .60 / .54 | .93, .35 | 1.02 / .53 |
- **A part of this is the collection, not the person:** 45% of the differences in fall and size among women, 48% in calm, 39% in rise, 28% in step, 17% in bright, none in later. Among men 67 to 70% of size, even and calm: pop men come out small, classical men large with resonances 4 and 5 close together (`even` 0, the singer's formant).
- **What goes together in women:** fall with less step (-.72), less rise (-.60) and more bright (+.51); a small throat with more `even` (+.46), more bright (+.42) and calmer vowels (+.41).
- **Directions in which women differ:**
  1. (38%) From a soft beginning to steep: a small throat, steep fall, flatter with height, brighter, calm vowels, and at the other end a larger throat with a strong step and little fall. Much of it is pop against CoVox.
  2. (21%) How much stands out at the bottom: 1st partial strong *and* a late steep fall together, in a small throat, or neither.
  3. (13%) Late fall with bright treble against a strong 1st partial with plain treble: dark in the middle and light on top, or the other way round.
- Correlations are drawn 10% (men 30%) towards none. Distance of real women, each left out: middle .91, 90% 1.29, 95% 1.35, 99% 1.55. Men measured as women: 70% beyond the 90% line; women as men 63%.

| Ours, as the beta is now (with the lighter folds) | bright (16) | warm (10) | men (12), among men |
|---|---|---|---|
| percentile, lowest / middle / highest; beyond 95% | 92 / 100 / 100; 14 | 66 / 100 / 100; 9 | 39 / 61 / 82; 0 |
| bright / step, spreads | +3.0 / -2.3 | +3.6 / -2.4 | -.1 / +1.0 |
| even / fall / size | -1.7 / +.7 / +1.2 | -1.3 / +1.4 / +.2 | -1.0 / -.8 / -.2 |
- With `usual.py`, which measures sound and not settings, the same voices are at the 99th percentile (before the change: 97 and 98), 13 of 16 and 8 of 10 beyond 95%. The lighter folds, which the listener preferred, moved the bands from 2 to 7 kHz up by about half a spread. **Here the listener and the distribution disagree.**

## 3. What no setting reaches
Ours minus theirs at the best settings, dB, middle over singers. Order: pop women / CoVox / trained women / pop men / trained men. Listed where all groups that have data lie on the same side by more than 1.5 dB.

| Vowel, notes | what | |
|---|---|---|
| ee, D4 and up | 1-2 kHz | -3 / -3 / -8 / -3 / -4 |
| | 3-4.5 kHz | +4 / +6 / +2 / +2 / +4 |
| | 2nd partial | -2 / -4 / -2 / -2 / -4 |
| oo, under D4 | 3-4.5 kHz | +8 / +14 / +11 / +4 / +2 |
| oo, D4 and up | 2nd partial | -2 / -6 / -4 / - / -3 |
| | 3-4.5 kHz, women only | +6 / +5 / +2 |
| eh, D4 and up | 5th partial | +2 / +2 / +2 / +3 / +5 |
| ee, D4 and up | 9th partial, women only | +5 / +3 / +4 |
- In pop women 3-4.5 kHz is too strong in every vowel, but not alike: ah and eh +2 to +3, ee +4 to +6, oh and oo +6 to +8. Somebody who closes her mouth loses her treble; the engine has one setting for all vowels.
- The classical "oo" is another vowel than ours (further back), so its large numbers say little.
- Made-up voices of our own engine, read in the same way, are left with at most 1 dB, so this is not the method.

## 4. The files
- `settings-of-people.json`: `settings` and `log` (whether centre and spread are of the logarithm), `held`, `trust`, `range`; for `women` and `men` `n`, `centre`, `spread`, `correlation` (already drawn in), `distance`, `others` (middles of the untrusted ones), `groups`, `share_of_group`, `directions`, `fit`; `ours`; `left_over`; `with_resonances_1.4_times_as_wide`; `unreached` (every vowel, two heights, 16 numbers, five groups of people).
- `experiments/singing/drawn.mjs`: `person(seed, 'woman' | 'man', { within: .8 })`, `oddness(settings, sex)`, `distance`. It draws from both ends of the collections at once, so some drawn voices lie between a pop and a classical singer, where nobody was.
- `people-table.mjs` makes the table (10 minutes with 10 processes), `reached.py train | fit | check | parts | unreached | pool` the rest; `WIDE=1.4` for the other widths. `understood-people.py` is the recognizer.

## What is uncertain
- One in four vowels of the women is guessed wrongly, which blurs the vowels against each other and makes "what is left over" larger, not smaller. The three things in section 3 are also there in the classical singers, whose vowels are known.
- `bright` and `air` are where microphones differ most. The gap between ours and people in `bright` is three times that spread.
- The recognizer: 249 pieces, middle 21 s, from 80 s of up to three songs a singer. The known words were used only to find where a line begins. The songs are real English lyrics, ours are written by us, and a recognizer may find common phrases easier.
