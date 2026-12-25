// Where the harmony goes. Eight bars each, by mode: a = verse, lift = leads up to the chorus and ends on its dominant, c = chorus, bridge = somewhere else and back.
const POP = {
  major: {
    a: ['1 1 6m 6m 4 4 5sus 5', '1 5/7 6m 4 1 5/7 4 5sus', '1 3m 4 4 1 3m 4 5sus', '6m 4 1 5/7 6m 4 2m 5sus', '1 1/3 4 5 6m 4 2m 5', '4 5/4 3m 6m 4 5/4 1 1/3', '1 4/1 1 4/1 6m 4 2m 5sus', '1 b7/1 4/1 4m/1 1 b7/1 4/1 5sus', '6m 6m 3m 3m 4 4 1/3 5sus', '1 5m7 4 4 1 5m7 4 5sus'],
    lift: ['4 5 6m 1/3 4 5 5sus 5', '2m 3m 4 5 2m 3m 4 5sus', '4 4m 1/3 6m 2 2 5sus 5', '6m 5/7 4 4 2m 2m 5sus 5', '4 4 5/4 5/4 3m 6m 5sus 5', '2m 2m 1/3 1/3 4 4 5sus 5'],
    c: ['4 5 3m 6m 4 5 1 5/7', '4 1/3 2m 1 4 1/3 5sus 5', '6m 4 1 5 6m 4 1 3', '1 3 6m 4 1 3 4 4m', '1 2m 4 5 6m 5/7 1 4+5', '4 6m 5 1/3 4 6m 5 5', '1 5 6m 4 1/3 4 2m 5', '4 5/4 3m 6m 2m 5 1 1/3', '6m 5 4 1/3 6m 5 2 5', '1 5/7 b7 4/6 4m 1/5 2 5', '4 3 6m 5m7+17 4 3 6m 5'],
    bridge: ['6m 3m 4 1 6m 3m 2m 5sus', 'b6 b7 1 1 b6 b7 5sus 5', '4m 4m 1/3 1/3 2m 2m 5sus 5', 'b3 b7/2 4/1 1 b3 b7 5sus 5', '2m 2m 3 3 6m 5/7 4 5sus', 'b6 b6 b3 b3 4m 4m 5sus 5'] },
  minor: {
    a: ['1m 1m b6 b6 b3 b3 b7 b7', '1m b7/1 b6/1 b7/1 1m b7/1 b6 b7', '1m 5m b6 4m 1m 5m b6 b7', '1m 1m/b7 b6 b7 1m 1m/b7 b6 5sus', '1m 4m b7 b3 b6 4m 5sus 5', '1m 4m 1m b6 1m 4m b6 b7', '1m b3/b7 b6 4m 1m b3/b7 4m b7', 'b6 b6 1m 1m 4m 4m b7 b7'],
    lift: ['b6 b7 1m b3 b6 b7 5sus 5', '4m 5m b6 b7 4m 5m b6 b7', '4m 4m b6 b6 b7 b7 5sus 5', 'b6 b3 4m 1m b6 b3 5sus 5', '4m b7 b3 b6 4m 4m 5sus 5'],
    c: ['b6 b7 1m b3 b6 b7 1m b7', '1m b6 b3 b7 1m b6 4m 5', 'b6 b3 b7 1m b6 b3 b7 5', 'b3 b7/2 1m b6 b3 b7/2 b6 5', '4m b7 b3 b6 4m 5 1m 1m/b7', 'b6 b7 5m 1m b6 b7 b3 b7/2', '1m 5/7 b3/b7 4/6 b6 b3/5 4m 5', '1m b7 b6 b3/5 4m b3 b6 5', 'b6 b7 b3 1m 4m 1m/b3 b6 b7'],
    bridge: ['4m b7 b3 b6 4m b7 5sus 5', 'b3 b7 4m 1m b3 b7 b6 5', 'b6 b6 4m 4m b2 b2 5sus 5', 'b6 b7/b6 5m7 1m b6 b7/b6 5sus 5', 'b2 b2 b6 b6 4m 4m 5sus 5'] },
  dorian: {
    a: ['1m 4/1 1m 4/1 b3 b7 4 4', '1m 1m b7 b7 4/6 4/6 1m b7', '1m b3 b7 4 1m b3 b7 4'], lift: ['4 4 b7 b7 b3 b3 5m 5sus', 'b3 4 5m b7 b3 4 5sus 5', '2m 2m b3 b3 4 4 5sus 5'],
    c: ['b3 4 1m 1m b3 4 5m b7', 'b7 4 1m 1m b7 4 b3 5m', '1m b3 4 b7 1m b3 4 5', 'b3 b7/2 4 1m b3 b7/2 4 5sus'], bridge: ['b6 b7 5m 1m b6 b7 5sus 5', '4 4 b3 b3 2m 2m 5sus 5', 'b3 b3 b7 b7 4m 4m 5sus 5'] },
  mixolydian: {
    a: ['1 b7 4 1 1 b7 4 5m', '1 1 b7/1 b7/1 4/1 4/1 1 1', '1 5m b7 4 1 5m b7 4'], lift: ['4 5m b7 b7 4 5m 5sus 5', '2m 2m 4 4 b7 b7 5sus 5', '6m 5m 4 4 b7 b7 5sus 5'],
    c: ['b7 4 1 1 b7 4 5m b7', '4 b7 1 1 4 b7 2m 5sus', '1 b7/2 4/6 5m b7 4 1 b7', 'b7 4/6 5m 1 b7 4/6 2m b7'], bridge: ['b3 b3 b7 b7 4 4 5sus 5', '6m 6m 2m 2m b7 b7 5sus 5', 'b6 b7 1 1 b6 b7 5sus 5'] },
  lydian: {
    a: ['1 2/1 1 2/1 1 2/1 6m 5', '1 1 2/1 2/1 7m 7m 6m 5'], lift: ['2/#4 2 3m 5 2 2 5sus 5', '6m 7m 1 2 6m 7m 5sus 5'],
    c: ['1 2 3m 5 1 2 6m 5', '5 2/#4 1/3 2 5 2/#4 1 2', '6m 2 1 5/7 6m 2 5sus 5'], bridge: ['3m 7m 6m 2 3m 7m 5sus 5', '6m 6m 3m 3m 2 2 5sus 5'] },
};
/** What trance adds: fewer chords, long pedals. */
const LONG = { minor: { a: ['1m 1m 1m 1m b6 b6 b7 b7', '1m 1m b6/1 b6/1 b7/1 b7/1 1m 1m', '1m 1m b3 b3 b6 b6 b7 b7'], c: ['b6 b7 1m 1m b6 b7 b3 b7/2', '1m 1m b6 b6 b3 b3 b7 b7', '4m 4m b6 b6 b3 b3 b7 5'] }, dorian: { a: ['1m 1m 4/1 4/1 1m 1m b7 b7'] }, major: { a: ['1 1 6m 6m 3m 3m 4 5sus'], c: ['4 5 6m 6m 4 5 1 1/3', '6m 6m 4 4 1 1 5 5'] } };
const JAZZ = {
  major: { a: ['1M9 6m9 2m9 513 3m7 67b9 2m9 513', '1M9 4M9 3m7 67b9 2m9 513 3m7+67b9 2m9+513', '1M9 5m7+19 4M9 4m6 3m7 67b9 2m9 513', '4M9 4m6 3m7 b3dim7 2m9 513 1M9 1M9', '2m9 513 1M9 6m9 2m9 513 3m7 67b9', '1M9 #1dim7 2m9 #2dim7 3m7 67b9 2m9 513', '1M9 7m7b5+37b9 6m9 5m7+19 4M9 4m7+b79 3m7+67b9 2m9+513'],
    bridge: ['4m7 b79 b3M9 b3M9 2m9 2m9 5sus 57b9', '4M9 4M9 3m7 67b9 29 29 2m9 513', 'b6M9 b6M9 b3M9 b3M9 4m9 b79 2m9 513', '3m7b5 67b9 2m9 2m9 4m7 b79 3m7+67b9 2m9+513', '5m9 19 4M9 4M9 6m9 29 2m9 513'] },
  minor: { a: ['1m9 1m9 4m9 b79 b3M9 b6M9 2m7b5 57b9', '1m9 4m9 1m9 4m9 b6M9 57b9 1m9 2m7b5+57b9', '1m9 1m7/b7 b6M9 57b9 1m9 1m7/b7 4m9 57b9', '1m9 b79 b6M9 57b9 4m9 b6M9 2m7b5 57b9'], bridge: ['4m9 b79 b3M9 b6M9 4m9 2m7b5 57b9 57b9', 'b6M9 b6M9 b3M9 b3M9 4m9 b79 2m7b5 57b9', '1M9 1M9 2m9 513 1M9 6m9 2m7b5 57b9'] },
  dorian: { a: ['1m9 49 1m9 49 b3M9 b6M9 2m7 57#5', '1m9 2m7 b3M9 2m7 1m9 2m7 b7 5sus'], bridge: ['b3M9 b3M9 4m9 b79 b3M9 b3M9 2m7b5 57b9', 'b6M9 b6M9 5m7 5m7 4m9 b79 2m7b5 57b9'] },
  mixolydian: { a: ['19sus 19sus b7M9 b7M9 4M9 4M9 5m7 19', '19 5m7 4M9 b7M9 19 5m7 2m9 5sus'], bridge: ['b3M9 b3M9 b7M9 b7M9 4m9 4m9 2m9 513'] },
  lydian: { a: ['1M9 2/1 1M9 2/1 7m7 6m9 5M9 2', '1M9 29 5M9 3m9 1M9 29 7m7 6m9'], bridge: ['b3M9 b3M9 4m9 b79 2m9 2m9 5sus 57b9'] },
};
/** Four bars that go round. a and c are used together. */
const LOOPS = {
  major: ['2m9 513 1M9 6m9', '4M9 3m7 2m9 1M9', '4M9 37#5 6m9 5m9', '1M9 3m7 4M9 4m6', '4M9 4m6 3m7 6m9', '1M9 67b9 2m9 513', '4M9 5/4 3m7 6m9', '1M9 b7M9 4M9 4m6', '2m9 3m7 4M9 5sus', '6m9 29 4M9 3m7'],
  minor: ['1m9 4m9 b79 b3M9', 'b6M9 57#5 1m9 1m9', '1m9 b6M9 4m9 57b9', '4m9 1m9 b6M9 57#5', 'b6M9 5m7 4m9 b3M9', '1m9 1m7/b7 b6M9 57#5', 'b6M9 b79 1m9 b3M9'],
  dorian: ['1m9 49 1m9 49', '1m9 2m7 b3M9 49', 'b3M9 2m7 1m9 49', '1m9 b7M9 b3M9 2m7'], mixolydian: ['19sus b7M9 4M9 1', '1 5m7 b7M9 4M9', 'b7M9 4M9 5m7 19'], lydian: ['1M9 2/1 7m7 6m9', '1M9 29 7m7 3m9', '5M9 29 1M9 7m7'],
};
/** The last two bars when a song comes home. */
const HOME = { major: ['5sus+5 1', '4m6 1', '2m7+5 1', 'b7 1', '4/5 1'], minor: ['5sus+5 1m', 'b6+b7 1m', '4m6 1m', '2m7b5+57b9 1m'], dorian: ['4 1m', 'b7 1m', '5sus+5 1m'], mixolydian: ['b7 1', '5m7 1', '4 1'], lydian: ['2 1', '7m7 1'] };
export const home = (text, r, mode, rich, own) => [...text.trim().split(/\s+/).slice(0, -2), r.pick(own?.(mode) ?? HOME[mode]).replace(/1$/, rich < .6 ? '1add9' : '169')].join(' ');   // no major seventh under a tune that ends on the keynote

/** What anime openings add: the chorus that starts on the fourth degree, and lines that climb. */
const ANIME = { major: { a: ['1 5/7 6m 3m 4 1/3 2m 5', '6m 5 4 5 6m 5 4 5sus', '1 1/7 6m 6m/5 4 1/3 2m 5'], lift: ['2m 3m 4 5 2m 3m 5sus 5', '4 5 3m 6m 2m 1/3 4 5'], c: ['4 5 3m 6m 4 5 1 5/7', '4 5 3 6m 2m 5 1 1/3', '6m 4 5 1 6m 4 5 1/3', '4 5+#5dim7 6m 1/5 4 5 1 1'] }, minor: { a: ['1m b7 b6 b7 1m b7 b6 5', '1m 1m b6 b7 4m 4m b6 5sus', '1m 5m b6 b3 4m 1m b6 5'], lift: ['4m 5m b6 b7 4m 5m 5sus 5', 'b6 b7 5m 1m 4m b7 5sus 5'], c: ['b6 b7 5m 1m b6 b7 b3 5', 'b6 b7 5 1m 4m b7 b3 5', '4m b7 b3 b6 4m 5 1m 1m/b7', '1m b6 b7 b3 b6 4m 5sus 5'] } };
const each = (n, s) => s.split(' ').flatMap(x => Array(n).fill(x)).join(' ');
/** Ambient: hardly any chords, often over a bass that stays. */
const STILL = {
  major: { a: ['1M9 4M9/1', '1add9 6m11', '1M9 3m7'], c: ['4M9 6m9 1M9 5sus', '4M9 1M9/3 2m9 4M9', '6m9 4M9 1M9 1M9/3'], bridge: ['b6M9 b3M9 4M9 5sus', '2m9 2m9 4m6 4m6', '3m7 3m7 4M9 5sus'] },
  lydian: { a: ['1M9 2/1', '1M9 7m7', '1M9 6m9'], c: ['5M9 1M9 7m7 6m9', '1M9 2/1 5M9 6m9'], bridge: ['3m9 3m9 1M9 2', '6m9 6m9 7m7 2'] },
  mixolydian: { a: ['1add9 b7/1', '1sus2 4/1'], c: ['4M9 b7M9 1add9 5m7', 'b7M9 4M9 1add9 1add9'], bridge: ['b3M9 b3M9 4add9 4add9', '5m7 5m7 4M9 4M9'] },
  dorian: { a: ['1m9 4/1', '1m11 b7M9', '1m9 b3M9'], c: ['b3M9 4add9 1m9 1m9', 'b7M9 4add9 b3M9 1m9'], bridge: ['b6M9 b6M9 b7add9 b7add9', '2m7 2m7 b3M9 4add9'] },
  minor: { a: ['1m9 b6M9/1', '1m11 4m9', '1m9 b3M9'], c: ['b6M9 b3M9 b7add9 1m9', 'b6M9 b7add9 1m9 4m9'], bridge: ['4m9 4m9 b6M9 b7add9', 'b2M7 b2M7 b6M9 b6M9'] },
};
/** Pulse music: four chords, each long enough to forget the last one. */
const PULSE = {
  major: { a: ['1add9 6m11 4M9 5sus', '1M9 3m7 6m9 4M9', '4M9 1add9 5sus 6m11'], c: ['4M9 5add9 6m9 1M9/3', '6m9 4M9 1add9 5add9', '1M9 5add9 2m9 4M9'], bridge: ['b6M9 b3M9 4m9 b7add9', '3m7 4M9 3m7 5sus'] },
  lydian: { a: ['1M9 2/1 6m9 5M9', '1M9 7m7 5M9 2'], c: ['5M9 2 6m9 1M9', '1M9 5M9 2 3m7'], bridge: ['3m9 1M9 7m7 2', '6m9 7m7 1M9 2'] },
  mixolydian: { a: ['1add9 b7add9 4add9 1add9', '1add9 5m7 4add9 b7M9'], c: ['b7M9 4add9 1add9 5m7', '4add9 1add9 b7M9 2m7'], bridge: ['b3M9 b7M9 4add9 5sus', '6m7 2m7 b7M9 4add9'] },
  dorian: { a: ['1m11 b7add9 4add9 1m9', '1m9 b3M9 b7add9 4add9'], c: ['b3M9 b7add9 1m9 4add9', 'b7add9 4add9 5m7 1m9'], bridge: ['b6M9 b3M9 b7add9 5m7', '2m7 b3M9 4add9 5m7'] },
  minor: { a: ['1m11 b6M9 b3add9 b7add9', '1m9 4m9 b6M9 b7add9', '1m9 b3M9 4m9 b6M9'], c: ['b6M9 b7add9 1m9 b3M9', 'b3add9 b7add9 4m9 b6M9', '4m9 b6M9 b3add9 b7add9'], bridge: ['b2M7 b6M9 b3M9 b7add9', '4m9 5m7 b6M9 b7add9'] },
};
/** Acid: one chord, and what little the filter leaves for others to do. */
const acid = (r, mode) => { const low = mode === 'minor' || mode === 'dorian', i = low ? '1m' : '1', seven = mode === 'major' ? '5/1' : mode === 'lydian' ? '2/1' : 'b7/1', six = mode === 'minor' ? 'b6' : mode === 'dorian' ? '4' : mode === 'mixolydian' ? '4' : '6m'; return { a: each(8, i), lift: r.pick([each(2, `${i} ${i} ${seven} ${seven}`), each(4, `${i} ${seven}`), each(8, i)]), c: r.pick([each(8, i), `${each(6, i)} ${seven} ${seven}`, each(2, `${i} ${i} ${six} ${seven}`)]), bridge: r.pick([each(2, `${six} ${six} ${seven} ${i}`), each(4, `${six} ${i}`), each(4, `${i} ${seven}`)]) }; };

/** The second batch of later genres: how many bars a chord lasts, and for each mode the verse, the chorus and the bridge, with | between the ways to choose from. */
const LATE = {
  house: [1, { major: ['1M9 6m9 2m9 5sus|4M9 3m7 2m9 1M9|1M9 1M9 4M9 5sus', '4M9 5sus 3m7 6m9|2m9 3m7 4M9 5sus|4M9 4M9 3m7 6m9', 'b6M9 b7add9 1M9 1M9|2m9 2m9 4m6 4m6'], minor: ['1m9 1m9 4m9 4m9|1m9 5m7 1m9 b6M9|1m9 b7add9 1m9 4m9', 'b6M9 5m7 1m9 1m9|4m9 5m7 1m9 b3M9|b6M9 b7add9 5m7 1m9', '4m9 4m9 b6M9 5sus|b2M7 b2M7 1m9 1m9'],
    dorian: ['1m9 1m9 4add9 4add9|1m9 49 1m9 49|1m9 b3M9 4add9 1m9', 'b3M9 4add9 1m9 1m9|b7M9 b3M9 1m9 4add9', 'b6M9 b6M9 b7add9 b7add9|2m7 2m7 5m7 5m7'], mixolydian: ['1add9 1add9 b7M9 4add9|19sus 19sus b7M9 b7M9', 'b7M9 4M9 1add9 5m7|4M9 5m7 b7M9 1add9', 'b3M9 b3M9 4add9 4add9'], lydian: ['1M9 2/1 1M9 7m7|1M9 1M9 2/1 2/1', '5M9 2 6m9 1M9|1M9 2 7m7 3m9', '6m9 7m7 1M9 2'] }],
  sovietwave: [1, { minor: ['1m 1m b6 b6 4m 4m b7 b7|1m 1m b7/1 b7/1 b6/1 b6/1 5m 5m|1m b3 b7 4m 1m b3 b6 b7|1m 1m b3 b3 b7 b7 4m 4m', 'b6 b7 1m 1m b6 b7 b3 b3|1m b6 b3 b7 1m b6 4m 5sus|4m 1m b6 b7 4m 1m b7 b7|b6 b3 b7 1m b6 b3 4m 5', '4m 4m 1m/b3 1m/b3 b2 b2 5sus 5|b6 b6 5m 5m 4m 4m b7 b7'], major: ['1 1 3m 3m 4 4 4m 4m|1 5/7 6m 6m 4 1/3 2m 5', '4 5 3m 6m 4 5 1 1|6m 4 1 5 6m 4 4m 1', 'b6 b6 b3 b3 4m 4m 5sus 5'],
    dorian: ['1m 1m 4/1 4/1 1m 1m b7 b7|1m 5m 4 4 1m 5m b7 b7', 'b3 b7 4 1m b3 b7 5m 5m|b7 4 1m 1m b7 4 b3 b3', 'b6 b6 b3 b3 b7 b7 5m 5m'], mixolydian: ['1 1 b7/1 b7/1 4/1 4/1 1 1|1 5m b7 4 1 5m b7 b7', '4 b7 1 1 4 b7 5m 5m|b7 4 1 5m b7 4 4 4', 'b3 b3 b7 b7 4m 4m 5sus 5sus'], lydian: ['1 1 2/1 2/1 7m 7m 6m 6m|1 1 5/7 5/7 6m 6m 2 2', '5 2/#4 1/3 2 5 2/#4 1 2|6m 2 5 1 6m 2 7m 7m', '3m 3m 6m 6m 7m 7m 2 2'] }],
  breakcore: [2, { minor: ['b6M9 b7add9 1m9 1m9|1m9 b6M9 b3M9 b7add9|4m9 b3M9 b6M9 1m9', 'b6M9 5m7 1m9 b3M9|b6M9 b7add9 5m7 1m9|4m9 5m7 b6M9 b7add9', '4m9 4m9 b6M9 5sus|b2M7 b6M9 b3M9 b7add9'], major: ['4M9 3m7 6m9 1M9|1M9 5add9 6m9 4M9', '4M9 5add9 3m7 6m9|6m9 4M9 1M9 5add9', 'b6M9 b3M9 4m9 4m9|2m9 3m7 4M9 4m6'],
    dorian: ['1m9 b3M9 b7add9 4add9|1m9 1m9 4add9 4add9', 'b3M9 4add9 1m9 b7add9|b7M9 4add9 5m7 1m9', 'b6M9 b7add9 5m7 5m7'], mixolydian: ['1add9 b7M9 4M9 1add9|1add9 5m7 b7M9 4M9', 'b7M9 4M9 5m7 1add9|4M9 5m7 b7M9 b7M9', 'b3M9 b3M9 b7M9 4add9'], lydian: ['1M9 2/1 7m7 6m9|5M9 1M9 6m9 2', '5M9 2 7m7 1M9|1M9 2 3m9 5M9', '6m9 7m7 1M9 2'] }],
  phonk: [1, { minor: ['1m 1m 1m 1m|1m 1m b6 b7|1m 1m 1m b7', '1m 1m b6 5m|1m b6 4m b7|1m 1m b3 b2|1m 1m b6 b6', 'b6 b6 5m 5m|4m 4m b2 b2'], dorian: ['1m 1m 1m 1m|1m 1m 4 4', '1m 1m b7 4|1m b3 4 b7', '4 4 b7 b7'], major: ['1 1 1 1|1 1 4 4', '6m 6m 4 5|6m 4 3m 5', '4 4 5 5'], mixolydian: ['1 1 1 1|1 1 b7 b7', '1 1 b7 4|5m 5m b7 4', 'b3 b3 b7 b7'], lydian: ['1 1 1 1|1 1 2/1 2/1', '7m 7m 1 2|6m 6m 1 2', '3m 3m 2 2'] }],
  postrock: [2, { major: ['1 1/3 4 4|1 4/1 1 4/1|1 6m 4 4', '4 1/3 6m 5sus|1 5/7 6m 4|4 1 6m 5', '2m 4 1/3 5sus'], minor: ['1m b6/1 1m b6/1|1m b3 b6 b6|1m 4m/1 1m b7/1', 'b6 b3 b7 1m|1m b6 b3 b7|b6 b7 1m b3', '4m b6 b3 b7'], dorian: ['1m 4/1 1m 4/1|1m b3 4 4', 'b3 b7 4 1m|1m b3 b7 4', 'b6 b7 1m 1m'], mixolydian: ['1 b7/1 4/1 1|1 1 b7 4', 'b7 4 1 1|4 b7 1 5m', 'b3 b7 4 4'], lydian: ['1 2/1 1 2/1|1 5/7 6m 6m', '5 1 6m 2|1 2 6m 5', '3m 1 7m 2'] }],
  shoegaze: [2, { major: ['1add9 1add9 4M9 4M9|1add9 3m7 4M9 4M9|1add9 b7add9 4add9 1add9', '4M9 1add9 6m9 5sus2|6m9 4M9 1add9 5add9|4M9 3m7 1add9 5add9', 'b6M9 b6M9 b3M9 b7add9|2m9 4M9 2m9 5sus'], minor: ['1m9 b6M9 1m9 b6M9|1madd9 b3add9 b7add9 4m9', 'b6M9 b3add9 b7add9 1m9|b3add9 b7add9 b6M9 b6M9', '4m9 4m9 b6M9 b7add9'],
    dorian: ['1m9 4add9 1m9 4add9|1m9 b7add9 4add9 4add9', 'b3M9 4add9 1m9 b7add9|b7add9 b3M9 4add9 4add9', 'b6M9 b7add9 1m9 1m9'], mixolydian: ['1add9 b7add9 4add9 4add9|1add9 1add9 b7add9 b7add9', 'b7add9 4add9 1add9 1add9|4add9 b7add9 1add9 5m7', 'b3M9 b3M9 4add9 4add9'], lydian: ['1M9 2/1 1M9 2/1|1M9 7m7 1M9 6m9', '5add9 1M9 2 6m9|6m9 2 1M9 1M9', '3m9 3m9 1M9 2'] }],
  witchhouse: [1, { minor: ['1m 1m b6 b6|1m b2 1m b2|1m 1m 4m b6|1m b6 1m 5m', '1m b6 4m 5m|b6 b6 1m b7|1m b3 b6 5|4m 1m b6 5', 'b2 b2 1m 1m|4m 4m b6 5'], dorian: ['1m 1m b7 4|1m 4 1m 4', 'b3 4 1m 1m|1m b7 5m 4', 'b6 b6 5m 5m'], major: ['1 1 3m 3m|1 4m 1 4m', '6m 4 1 3|4 4m 1 1', 'b6 b6 4m 4m'], mixolydian: ['1 1 b7 b7|1 5m 1 5m', '5m b7 4 1|b7 4 1 1', 'b3 b3 4m 4m'], lydian: ['1 1 7m 7m|1 2/1 1 7m', '6m 7m 1 2|7m 1 3m 2', '3m 3m 1 2'] }],
};
/** The harmony of one song, as text. kind: 'pop', 'long', 'anime', 'jazz', 'loops', 'still', 'pulse', 'acid', or a genre of LATE. */
export function harmony(r, kind, mode) {
  if (kind === 'acid') return acid(r, mode);
  if (LATE[kind]) { const [bars, T] = LATE[kind], [a, c, bridge] = T[mode].map(x => each(bars, r.pick(x.split('|')))); return { a, lift: r.chance(.5) ? c : a, c, bridge }; }
  if (kind === 'still') { const S = STILL[mode]; return { a: each(4, r.pick(S.a)), lift: each(4, r.pick(S.a)), c: each(2, r.pick(S.c)), bridge: each(2, r.pick(S.bridge)) }; }
  if (kind === 'pulse') { const S = PULSE[mode], a = r.pick(S.a); return { a: each(4, a), lift: each(4, a), c: each(4, r.pick(S.c)), bridge: each(4, r.pick(S.bridge)) }; }
  if (kind === 'loops') { const L = r.shuffle(LOOPS[mode]), J = JAZZ[mode], twice = (x, end) => { const w = x.split(' '); return [...w, ...w.slice(0, 3), end ?? w[3]].join(' '); }, turn = { major: '57b9', minor: '57#5', dorian: '57#5', mixolydian: '5m7', lydian: '5' }[mode]; return { a: twice(L[0], r.chance(.6) ? turn : undefined), c: twice(L[1 % L.length]), lift: L[2 % L.length], bridge: r.pick(J.bridge) }; }
  if (kind === 'jazz') { const J = JAZZ[mode], a = r.pick(J.a); return { a, c: a, lift: r.pick(J.bridge), bridge: r.pick(J.bridge) }; }
  const P = POP[mode], more = { long: LONG, anime: ANIME }[kind]?.[mode], from = k => r.pick(more?.[k] && r.chance(.6) ? more[k] : P[k]), c = from('c'); let a = from('a'); if (a === c) a = P.a.find(x => x !== c); return { a, lift: r.pick(P.lift), c, bridge: r.pick(P.bridge) };
}
