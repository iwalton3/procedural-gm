# Consonants that take their share of a long note: `paced`

Built on 2026-12-30, behind the switch, off: `globalThis.SPELT = [3, 'lasts', 'runs', 'paced']`. The radio has `lasts` and `runs` ([consonants-lasts.md](consonants-lasts.md)). **On in the radio since 30 December, 23:10, together with [puff.md](puff.md)** (four pairs of four). Heard blind alone the same evening: in pairs with the words shown better twice (middle speed), worse once (a quick line), undecided once (a slow one); the lines nobody can guess were dealt out unevenly (quick ones to it, slow ones to the radio) and prove nothing. All numbers below come from made-up people (the speech model of [made-up-voices.md](made-up-voices.md)) and from a recogniser that learned from talk, not from singing.

## The fault
Our consonants were as long as in quick talk whatever time a note left; the vowel took the rest ([how-consonants-work.md](how-consonants-work.md), 3b and 5b). M or N before a vowel lasted 63 ms in quick lines, 68 in middle ones and 70 in slow ones (`lengths.mjs`; now 93, 141, 161), while heavy vowels went from 227 to 525. In 18 made-up people, talking and half singing slowly, consonants grow nearly as much as the time of their syllables (`grows.py`, 19,018 consonants; exponent within one person):

| P T K | S SH F TH HH | M N NG | B D G | CH JH | L R W Y | V Z DH |
|---|---|---|---|---|---|---|
| 1.07 | 1.05 | 1.01 | .95 | .91 | .88 | .62 |

## What it does
All of it in `plan()` (`pace`, `longAs`, `paceEnd` in `src/plan.js`), not by bending finished tracks: bent tracks also stretch the burst of a stop, the ways of the mouth and the last stops that `lasts` has set, and the stream makes its plan phrase by phrase.

- **Time.** q is the time from one vowel to the next, against what the reading rules (`SECS` and `STRETCHES`, one table for `src/speak.js` and this) give the same sounds. A consonant lasts its rule times q, at most 1.45 to 2.3 times the rule (`CEILS`: how far people go).
- **Every vowel begins exactly on its note.** Consonants grow backwards, into the vowel before them.
- **What a vowel keeps:** four fifths of the share that the rules give it, never less than 55 ms (light) or 80 (others). So "the" before "spoon" gives much, a heavy vowel little: the rules themselves give a light vowel the smaller share.
- **Stops have rules of their own** (`BREAKS`, measured with `voicing.py`), because there breath and silence tell the voiced from the voiceless. People, from quick to slow: T shut 45 to 76 ms, its breath 40 to 104; K 63 to 106 and 46 to 119; D shut 52 to 126, its noise 14 to 18. **So the breath of P T K grows even more than their silence** (the first plan was to let only the silence grow), and that of B D G not at all. In words without weight ("to", "can") it is three quarters as long.
- **A vowel before B D G is longer than before P T K only at the end of a phrase** (1.45 times, 16 of 18 people), inside a line not (.95). Before a last P T K the silence is therefore 95 ms and not 62 (people 90 to 125), and the vowel ends so much earlier. Last bursts stay as in `lasts`.
- **Behind P T K the R does not grow** (`behind.py`): its voiced rest lasts 40 to 46 ms in people at every speed, only the breath before it grows (54, 102, 142 ms). With an R of 160 ms the recogniser wrote DR for TR twice as often as in the radio.
- **CH and JH grow in their silence only**, up to 90 ms (a longer hiss was turned down by ear). S and SH reach 1.7 and 1.45 times the rule and are taken back in loudness as they get longer, for in people an S twice as long is only .8 dB louder; ours was 1 to 3.
- **The mouth moves longer into and out of long vowels** (`flows`, `overlap.py`): in vowels over 260 ms people need 60 and 72 ms and stand still for 59% of it, ours 18 and 24 ms and 86%; now 36, 54 and 78%. That is what we found of "more like gestalts": no more overlap in short vowels, but ways that take their time in long ones.

## What it brings
Lines nobody can guess, sung, dry, content words the recogniser writes. 36 lines kept aside (145 words, four seeds); the settings were found on 44 others:

| | all | quick | middle | slow | man | warm | bright |
|---|---|---|---|---|---|---|---|
| radio | 37 % | 40 | 28 | 47 | 41 | 32 | 38 |
| `paced` | **47** | 50 | 38 | 55 | 45 | 49 | 45 |
| every syllable of the reading stretched to its note | 50 | 57 | 39 | 57 | 53 | 49 | 48 |

- Against the radio 22 lines better and 4 worse (p = .001). On the 44 lines for the settings 37 to 49.
- **With the band nothing is proven:** 15 to 18 % on the same 36 lines (one seed; 11 lines better, 8 worse, p = .65). The recogniser hears next to nothing through a band, people do; so this is for ears to decide.
- 41 whole English songs, dry, five times with other dice for breath and folds, the same dice side by side (`songdice.py`): **40.1 to 34.5 % of the words wrong**, 5.5 less (error 1.1 over dice, 1.4 over songs), 31 songs better, 8 worse; men 8.9 less, warm women 6.2, bright ones 1.3. With `puff` as well 33.8. (Here stood 40.2 to 35.1 from hearing them once, which alone can be 3 points off.)
- **The stretched reading is not reliably better** (p = .19). Its lead lies in the last words of the lines, with closures of 200 ms and hisses of 300 to 490: that is what was turned down by ear. Consonants beyond the range of people (1.5 to 3.5 times `CEILS`) brought nothing (43 to 46 against 45 %).
- **T heard as D before R is not mended**: TR for TR in 124 of 144 cases as in the radio, DR in 12 against 14.

What must not happen, over 70 singers: the loudest hiss of a song as before (-6.7 dB middle, -3.9 worst); the voice is there before the beat as before (one in ten later than 1 to 6 ms before it, before every kind of consonant); 95% of our consonants are now as long as single people's with the same time (87% before; only CH and JH stay shorter, on purpose).

## Open
- **A gentler form for quick syllables**, not built (the page with `puff` won all four pairs, a quick one among them). If quick lines should be heard as slurred after all: let `grow` rise from .5 at q 1 to 1 at q 1.6 (q: time of the syllable against the reading rules; under 1 people squeeze everything alike, over 1.6 a syllable has room), `keep` fall from .95 to .8 over the same way, and L R W stop at 1.5 instead of 2.1 times the rule. Not measured.
- Nobody has heard it. What to listen for: whether slow lines get heavy or slurred; M and L that hum for too long; "consonant delay".
- Light vowels in their own place instead of on their notes would bring more (how-consonants-work.md, 5b), but that is another rhythm and not ours to decide.
- The puff of P T K is a level block of breath still; its spike and its resonances are a round of its own.
