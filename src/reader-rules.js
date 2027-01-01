// A text, read aloud by rules: how long every sound is, how the voice goes up and down, how loud, where it pauses. They were the small network of reader.js first, asked until it could be said in numbers (docs/research/what-the-reader-learned.md), then mended by ear: dice for the steps of a stair instead of every vowel, questions as they are taught. Against that network 8 : 5 in three blind rounds, so the pages read by these.
// Every line of a table is a rule: what it asks, its number, how it asks it. The numbers were fitted by experiments/reader/fit.py.
import { clamp, rng, gauss } from './dsp.js';
import { made, tokens } from './reader.js';
const any = s => { const S = new Set(s.split(' ')); return x => S.has(x); }, VOWEL = any('IY IH EH AE AA AO AH UH UW ER EY AY OW'), MUTE = any('P T K CH F TH S SH HH'), HUM = any('B D G JH V DH Z ZH'), NOSE = any('M N NG'), GLIDE = any('L R W Y');
/** Words that stand out by what they mean, words that do not though they have a stress, and the verbs behind somebody's words ("..." said Peter). */
const HIGH = any('no not never nobody nothing none first last so very ever already only every two three four five six seven eight nine ten eleven twelve fifteen twenty thirty forty fifty sixty hundred thousand'), LOW = any('then when went came come brought bought got get go found like one because after day'), SAYS = any('said says whispered muttered repeated explained asked answered shouted replied'), ASKS = any('who what where when why how which whose');
const asks = y => y.mark === 5, more = y => y.mark === 1 || y.mark === 2, over = y => !asks(y) && !more(y);      // a question without who, what, where; a sentence that goes on; one that is over

// ---------------------------------------------------------------- the rules
/** How long a sound lasts: exponents, on top of 63 ms. r: the sound, r.y: its syllable. */
export const LENGTH = [
  ['short vowels', -.55, r => /^(AH|UH|IH)$/.test(r.p)], ['DH EH', -.45, r => /^(DH|EH)$/.test(r.p)], ['D UW B', -.29, r => /^(D|UW|B)$/.test(r.p)], ['T AE G N V', -.16, r => /^(T|AE|G|N|V)$/.test(r.p)], ['L TH K JH AY', .12, r => /^(L|TH|K|JH|AY)$/.test(r.p)], ['F NG Y Z ZH', .25, r => /^(F|NG|Y|Z|ZH)$/.test(r.p)], ['S CH SH', .38, r => /^(S|CH|SH)$/.test(r.p)],
  ['vowel with stress', .47, r => r.v && r.y.strong], ['vowel of a small word', -.17, r => r.v && r.y.small], ['vowel of the last syllable before a sign', .55, r => r.v && !r.y.left], ['the same in a small word', .43, r => r.v && !r.y.left && r.y.small], ['vowel that begins a word', .22, r => r.v && !!r.f[6]], ['vowel that ends a word', .22, r => r.v && !!r.f[7]],
  ['vowel before a vowel', .38, r => r.v && VOWEL(r.next)], ['vowel before L', -.17, r => r.v && r.next === 'L'], ['vowel before a hum in its syllable', .24, r => r.v && r.nsyl && HUM(r.next)], ['vowel after L R W Y', -.14, r => r.v && GLIDE(r.prev)], ['W in out, Y in boy', -.73, r => r.y.two && r.coda && /^[WY]$/.test(r.p)],
  ['consonant before a stressed vowel', .24, r => r.on && r.y.strong], ['the same at the beginning of a word', .1, r => r.on && r.y.strong && !!r.f[6]], ['two consonants before a vowel', -.08, r => r.on && (r.psyl || r.nsyl && !VOWEL(r.next))], ['L R W Y behind another consonant', -.08, r => r.on && GLIDE(r.p) && !!r.prev && !VOWEL(r.prev)], ['consonant between two vowels', .13, r => r.on && !!r.prev && VOWEL(r.prev)], ['L behind a stop', -.31, r => r.p === 'L' && r.on && /^[PTKBDG]$/.test(r.prev ?? '')], ['consonant before the last vowel', .08, r => r.on && !r.y.left],
  ['consonant behind the last vowel', .43, r => r.coda && !r.y.left], ['the very last one', .23, r => r.coda && r.close], ['two consonants behind a vowel', -.14, r => r.coda && (r.nsyl || r.psyl && !VOWEL(r.prev))], ['consonant that ends a small word', -.11, r => r.coda && r.y.small], ['consonant behind S', -.14, r => !r.v && r.prev === 'S'], ['N that ends a word', .19, r => r.p === 'N' && !!r.f[7]], ['T or D that is only a tap', -.25, r => r.tap],
  ['who, what, where', -.25, r => ASKS(r.y.word)], ['the vowel of and', .24, r => r.v && r.y.word === 'and'], ['small word after a pause', .13, r => r.y.small && (!r.prev || r.y.j === 0 && r.f[6] && r.f[10] > 0)],
];
/** How high the middle of a vowel is: half steps. y: the syllable. */
export const TUNE = [
  ['first syllable after a sign', -2.26, y => !y.j], ['high start of a sentence, gone after two syllables', .51, y => Math.exp(-y.s / 2)], ['higher in long sentences, for every e-fold of syllables', .69, y => Math.exp(-y.s / 2) * Math.log(y.sn)], ['start of a clause', 1.06, y => Math.exp(-y.j / 2)], ['way down from the first to the last syllable', -2.87, y => y.u], ['the same where the sentence goes on', .91, y => more(y) * y.u], ['where it asks yes or no', 2.03, y => asks(y) * y.u], ['where it asks who, what, where', .84, y => (y.mark === 6) * y.u], ['a yes/no question as a whole', -.86, y => asks(y)], ['before the first stress', -.48, y => y.pre],
  ['stress', 1.43, y => y.strong], ['stress in the word behind a heavy word', -.86, y => y.strong && y.behind], ['syllable after a stress', .33, y => y.after], ['no, never, nobody, very, numbers', .72, y => HIGH(y.word) || /n't$/.test(y.word)], ['then, one, went, brought', -1.03, y => LOW(y.word)], ['"..." said Peter', -2.63, y => SAYS(y.word)],
  ['behind the last stress, at the last syllable', -2.18, y => y.post], ['the same where it asks yes or no', 3.18, y => asks(y) * y.post], ['last syllable, where it is over', -1.41, y => !y.left && over(y)], ['last syllable, where it goes on', -.66, y => !y.left && more(y)], ['last syllable without stress', .87, y => !y.left && !y.strong],
  ['behind P T K S F H', .51, y => MUTE(y.on)], ['IY UW IH UH', .24, y => /^(IY|UW|IH|UH)$/.test(y.vowel)], ['AA ER EY', -.19, y => /^(AA|ER|EY)$/.test(y.vowel)],
];
/** What happens between the middles of the vowels: half steps off the straight line. r: the sound, q: 0 1 2 its beginning, middle, end. */
export const BENDS = [
  ['beginning of a vowel', .35, (r, q) => r.v && !q], ['of a stressed one that is the last', .77, (r, q) => r.v && !q && !r.y.left && r.y.strong], ['end of a vowel', -.18, (r, q) => r.v && q === 2], ['B D G V Z DH', -.59, r => HUM(r.p) && !r.last], ['P T K S F: beginning', -.71, (r, q) => MUTE(r.p) && !q && !r.last], ['P T K S F: end', .57, (r, q) => MUTE(r.p) && q === 2 && !r.last],
];
/** How far the tune still goes from the middle of the last vowel to the end of the last sound. */
export const TAIL = [
  ['where it is over', .68, y => over(y)], ['where it goes on', .97, y => more(y)], ['where it asks yes or no', 1.98, y => asks(y)], ['where it asks who, what, where', -.56, y => y.mark === 6], ['more, if that vowel has the stress: over', -2.92, y => over(y) && y.strong], ['goes on', -2.68, y => more(y) && y.strong],
];
/** How loud: dB against an ordinary vowel. */
export const LOUD = [
  ['P F K', -16.09, r => /^[PFK]$/.test(r.p)], ['T S CH TH SH', -14.59, r => /^(T|S|CH|TH|SH)$/.test(r.p)], ['B Z D JH', -8.33, r => /^(B|Z|D|JH)$/.test(r.p)], ['V G DH HH ZH', -5.84, r => /^(V|G|DH|HH|ZH)$/.test(r.p)], ['M N NG Y', 2.21, r => /^(M|N|NG|Y)$/.test(r.p)], ['IY IH UW UH', .72, r => /^(IY|IH|UW|UH)$/.test(r.p)],
  ['way down through the sentence', -2.99, r => r.y.U], ['syllable with stress', .9, r => r.y.strong], ['start of a clause', 1.88, r => Math.exp(-r.y.j / 2)], ['first syllable after a sign', -2.1, r => !r.y.j], ['last syllable', -1.34, r => r.v && !r.y.left], ['the same where it is over', -1.14, r => !r.y.left && over(r.y)], ['vowel behind the last stress', -3.03, r => r.v * r.y.post], ['the same where it asks yes or no', 2.61, r => asks(r.y) * r.y.post],
  ['consonant behind the last vowel', -3.63, r => r.coda && !r.y.left], ['the very last one', -3.39, r => r.coda && r.close], ['two consonants behind a vowel', -2.19, r => r.coda && (r.nsyl || r.psyl && !VOWEL(r.prev))], ['two consonants before a vowel', -2.65, r => r.on && (r.psyl || r.nsyl && !VOWEL(r.next))], ['consonant that begins a word', -3.02, r => r.on && !!r.f[6]], ['consonant before a stressed vowel', 1.94, r => r.on && r.y.strong], ['vowel that begins a word', -.95, r => r.v && !!r.f[6]],
  ['T or D that is only a tap', 5.44, r => r.tap], ['stop behind M N NG', 4.8, r => /^[PTKBDG]$/.test(r.p) && NOSE(r.prev)], ['consonant behind S', -4.31, r => !r.v && r.prev === 'S'], ['no, never, nobody, very, numbers', .67, r => HIGH(r.y.word) || /n't$/.test(r.y.word)], ['"..." said Peter', -1.6, r => SAYS(r.y.word)],
];
/** What stays when no rule holds: seconds as an exponent, half steps, dB. */
export const BASE = { length: -2.69, tune: .48, loud: 1.26 };
/** Pauses. how often, how long (s, the middle one), how unlike (exponent). */
export const PAUSE = { over: [1, .65, .29], more: [.84, .33, .47], short: -.45, small: -.15, and: [.3, .11, .35], none: [.011, .11, .35] };
/** What another reader and another day change. slow, wide, strong: exponents for one step of the person (-1.5 to 1.5). clear: times the rules, because they only know three quarters of what the network does and would be too flat. step: half steps that a vowel lies off the rule, on: how much of it goes on into the next vowel, last: times as much in the last syllable before a sign, tail: half steps of the way from there to the end, where it is over, goes on, asks yes or no; back: how much of the step it takes back. turn: beginning and end of a vowel. each: exponent of the length of every sound. follows: dB for every half step off the rule, own: dB for every syllable, sound: for every sound. up, moves: man, warm, high: how far a yes/no question goes up at its end, how far loudness moves. */
export const DICE = { slow: .14, wide: .37, strong: .13, clear: 1.12, step: 2, on: .4, last: 1.2, tail: [2.2, 3, 3.8], back: .35, turn: .65, each: .05, follows: .46, own: 1.1, sound: .8, up: [.7, 1, 1.3], moves: [1.25, 1, .85] };

/** What a listener wanted on top of it (31 December 2026: "lacks question intonation", "odd pacing"): however the dice fall, a question ends higher than its last heavy vowel, by so many half steps and up to so many more; and every comma is heard, the one before a single syllable for a shorter time. */
export const SURE = { up: [2.5, 2.5], comma: .97, brief: .6 };

/** Dice for the steps of a stair instead of every vowel: eSpeak, all rules and no dice, never leaps, because a light syllable hangs on the heavy one before it. Half steps: a clause as a whole, its way down, every heavy word, and how much of that the light syllables behind it keep; tail, turn: times those of DICE. No pause where no sign stands. */
export const STEPS = { clause: 1, slope: 1.6, word: 1.3, keeps: .6, tail: .6, turn: .4 };

/** The melody of questions as it is taught and as people have it, for `taught` (docs/research/what-the-reader-learned.md, "What is taught"). The tune turns on the stressed syllable of the last word that matters; words of BEHIND at the very end do not. Half steps, [least, how much more at most]. who: who, what, where: the question word stands over the rest, the voice jumps up onto that syllable, never over the question word, and falls to the floor, which is so far under the middle. yes: yes or no: that syllable is low, and from there it goes up to the end. */
export const TAUGHT = { who: { first: [3.5, 2.5], jump: [3.5, 2], floor: [4, 1.5] }, yes: { low: [.6, 1.2], up: [4.5, 2] } }, BEHIND = any('left here there then now today tomorrow yesterday tonight again yet anyway please already it them him her me you us one');

// ---------------------------------------------------------------- what a rule may ask
/** Every sound and every syllable of tokens() with where it stands. */
export function around(K) {
  const R = K.rows.map(r => ({ ...r })), W = K.W, S = []; let c = 0, se = 0;
  R.forEach((r, i) => { const p = R[i - 1], w = W[r.k]; if (!p || p.k !== r.k || p.si !== r.si) { if (p && p.f[7] && p.f[8]) { c++; if (p.f[8] > 1) se++; } const l = r.k - 1, near = l >= 0 && !W[l].end; S.push({ c, se, a: i, k: r.k, small: !!r.f[2], heavy: !!r.f[1], strong: !!r.f[1] && !r.f[2], mark: r.f[9], last: !!r.f[5], word: w.text.toLowerCase(), before: near ? W[l].text.toLowerCase() : '', behind: near && !W[l].small }); } r.y = S.at(-1); r.y.b = i; });
  const cut = (key, f) => { for (let q = 0; q <= S.at(-1)[key]; q++) f(S.filter(s => s[key] === q)); };
  cut('c', Q => { const st = Q.filter(s => s.strong); if (!st.length) (st[0] = Q.findLast(s => s.heavy) ?? Q.at(-1)).strong = true; const a = Q.indexOf(st[0]), e = Q.indexOf(st.at(-1)); Q.forEach((s, j) => Object.assign(s, { j, n: Q.length, left: Q.length - 1 - j, u: j / Math.max(1, Q.length - 1), post: j > e ? (j - e) / (Q.length - 1 - e) : 0, pre: j < a, after: j > 0 && Q[j - 1].strong })); });
  cut('se', Q => Q.forEach((s, j) => Object.assign(s, { s: j, sn: Q.length, U: j / Math.max(1, Q.length - 1) })));
  for (const y of S) { let v = y.a; while (v < y.b && R[v].f[3] !== 1) v++; y.v = v; y.vowel = R[v].p; y.on = v > y.a ? R[v - 1].p : ''; y.two = R[v + 1]?.y === y && (y.vowel === 'AA' && R[v + 1].p === 'W' || y.vowel === 'AO' && R[v + 1].p === 'Y'); }
  R.forEach((r, i) => { const p = R[i - 1], x = R[i + 1]; Object.assign(r, { v: VOWEL(r.p), on: r.f[3] === 0, coda: r.f[3] === 2, prev: p?.p, next: x?.p, psyl: p?.y === r.y, nsyl: x?.y === r.y, close: !!r.f[7] && (r.f[8] > 0 || !x), last: r.f[3] === 2 && !r.y.left, tap: /^[TD]$/.test(r.p) && !!p && !!x && (VOWEL(p.p) || /^[RN]$/.test(p.p)) && VOWEL(x.p) && !r.y.strong }); });
  return { R, S, W };
}
const sum = (rules, N, ...x) => rules.reduce((s, [, n, f], i) => s + (N ? N[i] : n) * +f(...x), 0);
/** Between the middles of the vowels in a straight line, behind the last one of a clause to its tail. Y: heights of the syllables, E: how far the tails go, B: bends of a sound and place. L: seconds of every sound. */
export function between({ R, S }, L, Y, E, B) {
  const T = [], H = [], at = []; let t = 0; R.forEach((r, i) => { at.push(t); t += L[i]; }); S.forEach((y, q) => { if (!y.j && y.v > y.a) { T.push(at[y.a] + 2e-4); H.push(Y[q]); } T.push(at[y.v] + L[y.v] / 2); H.push(Y[q]); if (!y.left) { T.push(at[y.b] + L[y.b] + 1e-4); H.push(Y[q] + E[q]); } });
  return R.map((r, i) => { let k = 1; return [.1, .5, .9].map((u, q) => { const x = at[i] + u * L[i]; while (k < T.length - 1 && T[k] < x) k++; const s = clamp((x - T[k - 1]) / (T[k] - T[k - 1] || 1), 0, 1); return H[k - 1] + (H[k] - H[k - 1] || 0) * s + B(r, q); }); });
}
/** The mean reading: for every sound seconds, three heights, dB; for every word how often there is a pause and how long it is. */
export function plain(K, A = around(K)) {
  const { R, S, W } = A, L = R.map(r => Math.exp(BASE.length + sum(LENGTH, 0, r))), Y = S.map(y => BASE.tune + sum(TUNE, 0, y)), E = S.map(y => sum(TAIL, 0, y)), listed = k => { let q = k; while (q >= 0 && !W[q].end) q--; return q >= 0 && /^[,;]$/.test(W[q].end); };
  return { A, L, Y, E, tone: between(A, L, Y, E, (r, q) => sum(BENDS, 0, r, q)), loud: R.map(r => BASE.loud + sum(LOUD, 0, r)), pause: W.map((w, k) => { if (k === W.length - 1) return [0, 0, 0]; if (!w.end) return /^(and|or)$/i.test(W[k + 1].text) && listed(k) ? PAUSE.and : PAUSE.none; const y = S.find(s => s.k === k + 1), m = S.find(s => s.k === k).mark; if (m > 1) return PAUSE.over; const [p, s, x] = PAUSE.more; return [p + (y.n === 1 ? PAUSE.short : y.n < 4 ? PAUSE.small : 0), s, x]; }) };
}
export const whose = p => { if (typeof p === 'object') return p; const r = rng(p * 104729 + 5), one = () => clamp(gauss(r) * .7, -1.5, 1.5); return { slow: one(), wide: one(), strong: one() }; };      // the same person for the same number as in src/reader.js
/** The heights of every question as TAUGHT has them. */
function questions(S, Y, E, wide, r) {
  const some = ([a, b]) => wide * (a + b * r()), middle = Y.reduce((a, b) => a + b, 0) / Y.length;
  S.forEach((y, l) => {
    if (y.left || !asks(y) && y.mark !== 6) return; const a = l - y.n + 1, strong = S.map((x, q) => q).filter(q => q >= a && q <= l && S[q].strong), s = strong.findLast(q => !BEHIND(S[q].word)) ?? strong.at(-1), n = l - s + 1;
    if (asks(y)) { const low = Math.min(middle - some(TAUGHT.yes.low), s > a ? Y[s - 1] - .5 : 99), up = some(TAUGHT.yes.up); for (let q = s; q <= l; q++) Y[q] = low + up * (q - s) / n; E[l] = up / n; return; }
    const w = S.findIndex((x, q) => q >= a && q <= l && ASKS(x.word)), floor = middle - some(TAUGHT.who.floor); if (w >= 0 && w < s) { const top = middle + some(TAUGHT.who.first), more = top - Y[w]; if (more > 0) for (let q = w; q < s - 1; q++) Y[q] += more * (1 - (q - w) / (s - 1 - w || 1)); if (more > 0 && w === s - 1) Y[w] = top; }
    if (s > a) Y[s] = Math.min(Math.max(Y[s], Y[s - 1] + some(TAUGHT.who.jump)), w >= 0 && w < s - 1 ? Y[w] - .5 : 99); for (let q = s + 1; q <= l; q++) Y[q] = Y[s] + (floor - Y[s]) * Math.min(1, (q - s) / Math.min(2, n)); E[l] = Math.min(0, floor - Y[l]) - (l > s ? .5 : 0);
  });
}
/** ONE reading: [{ d, tone, loud, gap }] for every sound of tokens(). dice: 0 the mean, 1 as unlike as the network's; or one number for each: { length, tune, loud, pause }. sure: see SURE, steps: see STEPS. */
export function reading(K, { kind = 1, seed = 1, person = seed, dice = 1, sure = false, steps = false, taught = false } = {}) {
  const r = rng(seed * 7919 + 13), { length, tune, loud, pause } = typeof dice === 'object' ? { length: 0, tune: 0, loud: 0, pause: 0, ...dice } : { length: dice, tune: dice, loud: dice, pause: dice }, g = much => clamp(gauss(r), -3, 3) * much, P = plain(K), { A: { R, S } } = P, who = whose(person), D = DICE, wide = Math.exp(D.wide * (who.wide ?? 0)), slow = D.slow * (who.slow ?? 0), strong = Math.exp(D.strong * (who.strong ?? 0)) * D.moves[kind];
  let walk = 0, push = 0; const tail = y => D.tail[asks(y) ? 2 : more(y) ? 1 : 0] * (steps ? STEPS.tail : 1), now = {}, off = S.map(y => { if (steps) { if (!y.j) Object.assign(now, { all: STEPS.clause * g(tune), slope: STEPS.slope * g(tune), word: 0 }); now.word = y.strong ? STEPS.word * g(tune) : y.after ? now.word * STEPS.keeps : now.word; return now.all + now.slope * (.5 - y.u) + now.word; } walk = D.on * walk + Math.sqrt(1 - D.on ** 2) * D.step * g(tune); return walk * (y.left ? 1 : D.last); }), force = S.map((y, q) => { push = D.on / 2 * push + D.own * g(loud); return push + D.follows * off[q]; });
  const Y = S.map((y, q) => wide * (D.clear * P.Y[q] + off[q])), E = S.map((y, q) => y.left ? 0 : wide * (P.E[q] * (asks(y) ? D.up[kind] : 1) + tail(y) * g(tune) - D.back * off[q])); if (taught) questions(S, Y, E, wide, rng(seed * 7919 + 17)); else if (sure) S.forEach((y, l) => { if (!asks(y) || y.left) return; const s = S.findLastIndex((x, q) => q <= l && x.strong), lack = Y[s] + wide * (SURE.up[0] + SURE.up[1] * r()) - Y[l] - E[l], n = l - s + 1; if (lack > 0) { for (let q = s + 1; q <= l; q++) Y[q] += lack * (q - s) / n; E[l] += lack / n; } });
  const L = P.L.map(l => clamp(l * Math.exp(slow + D.each * g(length)), .022, .45)), turn = new Map(R.map(x => [x, x.v ? [D.turn * (steps ? STEPS.turn : 1) * g(tune), 0, D.turn * (steps ? STEPS.turn : 1) * g(tune)] : [0, 0, 0]])), at = new Map(S.map((y, q) => [y, q]));
  const tone = between(P.A, L, Y, E, (x, q) => sum(BENDS, 0, x, q) + turn.get(x)[q]);
  return R.map((x, i) => { let gap = 0; if (x.f[7]) { const [p, s, u] = steps && P.pause[x.k][0] < .1 ? [0, .1, .1] : P.pause[x.k], z = r(); const comma = sure && p > PAUSE.and[0] && p < 1; if (pause ? z < (comma ? SURE.comma : p) : p > .5) gap = clamp(s * Math.exp(u * g(pause)) * (comma && p < .5 ? SURE.brief : 1), .08, 1.2); } return { d: L[i], tone: tone[i], loud: clamp(P.loud[i] * (x.v ? strong * D.clear : 1) + force[at.get(x.y)] + D.sound * g(loud), -45, 10), gap }; });
}
/** Phrases for utter() of speak.js, as made() of reader.js gives them. M: the network that moves the mouth (src/mouth-model.js), or nothing for a voice with a mouth of its own. kind: 0 a man, 1 a warm woman, 2 a high one; seed: another reading; person: whose; rate, lively: times as fast, times as much up and down. Say them with `level`: it was heard with that. */
export function recited(M, text, { kind = 1, seed = 1, person = seed, moves = !!M, ...o } = {}) {
  const K = tokens(text); if (!K.rows.length) return []; const A = reading(K, { kind, seed, person, sure: true, steps: true, taught: true }); let i = 0;
  return made(M, text, { ...o, kind, seed, person: {}, moves, given: rows => rows.map(x => ({ ...x, ...A[i++] })) });
}
