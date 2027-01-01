// Any English text into sounds, for speech: clauses('The last one left at 6:15.') -> clauses of words of syllables. Numbers, signs and capitals are said as people say them.
// How a word sounds comes from letter-to-sound rules and a list of exceptions that tools/read-rules.mjs learned (read-rules.js); which syllable is heavy, from points for every syllable, learned the same way.
import { READ_OUTS, READ_LETTERS, READ_POINTS, READ_SAID } from './read-rules.js';
/** One sign for every sound. 7 and 8 are the AH of "love" and the ER of "bird", the others of that name are never heavy; X and Q stand for two sounds each. */
const SOUND = { i: 'IY', I: 'IH', e: 'EY', E: 'EH', a: 'AE', A: 'AA', O: 'AO', u: 'AH', 7: 'AH', U: 'UH', o: 'OW', V: 'UW', R: 'ER', 8: 'ER', Y: 'AY', X: 'AA W', Q: 'AO Y', p: 'P', b: 'B', t: 'T', d: 'D', k: 'K', g: 'G', C: 'CH', J: 'JH', f: 'F', v: 'V', T: 'TH', D: 'DH', s: 'S', z: 'Z', S: 'SH', Z: 'ZH', h: 'HH', m: 'M', n: 'N', N: 'NG', l: 'L', r: 'R', w: 'W', j: 'Y' };
const isV = c => 'iIeEaAOuUoVRYXQ78'.includes(c);

// ---- a word -> its sounds
/** What the rules may look at, in this order: a letter so many places on or back, p and q: the last sound and the one before it. */
const ORDERS = [[1, 2, -1, 3, -2, 4, -3, -4, 5], [-1, 1, -2, 2, 3, -3, 4, -4, 5], [1, 'p', 2, -1, 3, -2, 4, -3, 5], [1, 2, 'p', -1, 3, 'q', 4, -2, -3, 5], ['p', 1, 2, -1, 3, 'q', 4, -2, 5], [1, 2, 3, -1, 4, -2, 5, -3, -4]];
const seen = (w, i, o, f) => f === 'p' ? LIKE[o.at(-1)] ?? '_' : f === 'q' ? LIKE[o.at(-2)] ?? '_' : w[i + f] ?? '_';
/** For looking back every sound counts as a letter, some of them together. */
const LIKE = Object.fromEntries("ii Iy ee Eh aa Ao Oc uu 7u Uq Vq oq Rx 8x Yj Xj Qj pp bb tt dd kk gg Ck Jg ff vv T' D' ss zz Sz Zz hw mm nn Nn ll rr ww jw".split(' ').map(x => [x[0], x[1]]));
/** One letter after the other: the letter, which order, its tree. A branch: what is seen there (a letter, ' or _ for nothing), what then comes out if that is something else than before, and what follows: at once if nothing came out, else in brackets. ) ] } close one, two or three branches. */
function trees(t) {
  const all = {}, seenAs = c => c >= 'a' && c <= 'z' || c === "'" || c === '_'; let k = 0, up = 0; const kids = n => { for (;;) { if (up) { up--; return n; } const c = t[k++], q = ')]}'.indexOf(c); if (q >= 0) up = q + 1; else n.k[c] = node(); } };
  const node = () => { const n = { o: '.', k: {} }; if (seenAs(t[k])) return kids(n); n.o = t[k++]; if (t[k] === '(') { k++; kids(n); } return n; };
  while (k < t.length) { const c = t[k++], by = ORDERS[+t[k++]]; all[c] = { by, ...node() }; } return all;
}
let T, OUT, P, X;
function wake() { if (T) return; T = trees(READ_LETTERS); OUT = Object.fromEntries(READ_OUTS.split(' ').map(x => [x[0], x.slice(1)])); P = {}; for (const m of READ_POINTS.matchAll(/(\S+) (\S+)/g)) for (const f of m[2].split(',')) P[f] = +m[1]; X = {}; for (const x of READ_SAID.split(' ')) X[x.match(/^[a-z']+/)[0]] = x.slice(x.match(/^[a-z']+/)[0].length); }
/** What every letter of a word makes. mend: what then looks after lost vowels. */
function byRules(w, T_ = T, OUT_ = OUT, mend = given) { const out = [], vowel = []; let o = ''; for (let i = 0; i < w.length; i++) { const t = T_[w[i]]; if (!t) { out.push(''); continue; } const keep = s => { if ([...OUT_[s] ?? ''].some(isV)) vowel[i] = OUT_[s]; }; let n = t, s = t.o; keep(s); for (const f of t.by) { n = n.k[seen(w, i, o, f)]; if (!n) break; if (n.o !== '.') keep(s = n.o); } s = OUT_[s] ?? ''; out.push(s); o += s; } return mend(w, out, vowel); }
/** What vowel letters in a row say, if no better is known. */
const ROWS = { ee: 'i', ie: 'i', ou: 'X', oo: 'V', ea: 'i', ei: 'Y', ai: 'e', au: 'O', oa: 'o', eu: 'V', ae: 'E', oi: 'Q', ey: 'i', ay: 'e', oy: 'Q', ia: 'iu' };
/** Each letter has a tree of its own, and in words that nobody taught them all of a row can leave the sound to another: "seedy" was "sdy". A row of vowel letters that says nothing gets its sound back (ROWS, or the last vowel that a letter's tree thought of), and so does a single A, and the first vowel letter of a word that would begin as no English word does. Not a silent E, the UE of "league", "-ically", and where the next sound is a vowel anyway ("maraud"). Of 958 rare words and names that it changes 274 are right now and were not, 1 the other way. L.lost: that it had to. */
function given(w, L, vowel) {
  const p = L.join(''), v = [...p].findIndex(isV), begins = v < 0 ? p : p.slice(0, v); let odd = !starts(begins) && begins.length > 1 || v < 0;
  for (const { 0: g, index: i } of w.matchAll(/[aeiouy]+/g)) { const to = i + g.length, rest = L.slice(to).join(''); if (L.slice(i, to).some(s => [...s].some(isV)) || rest && isV(rest[0])) { odd = false; continue; }
    const silent = g === 'a' ? w.startsWith('ally', i) : g.length < 2 || /^[uy]e$/.test(g) || to === w.length && g.endsWith('e') && !/^[eia]e$/.test(g); if (silent && !(odd && i)) continue;
    const k = ROWS[g] ? i : [...g].findIndex((_, q) => vowel[i + q]) + i; if (k < i) continue; L[k] = ROWS[g] ?? vowel[k]; for (let q = k + 1; q < to; q++) if (ROWS[g]) L[q] = ''; odd = false; L.lost = true; }
  const k = L.findLastIndex(s => s === 'r' || s === 'l'), before = k > 0 && v >= 0 && L.slice(0, k).join('').at(-1); if (before && !isV(before) && /^[zds]?$/.test(L.slice(k + 1).join('')) && !(L[k] === 'l' && before === 'r')) { L[k] = L[k] === 'r' ? 'R' : 'ul'; L.lost = true; }   // an R or L behind a consonant at the end is a syllable: "erasure", "hassles"
  return L;
}

// ---- which syllable is heavy
/** What a syllable can get points for, one list for each. */
function marks(w, p) {
  const S = []; for (const c of p) if (isV(c)) S.push({ v: c, c: 0 }); else if (S.length) S.at(-1).c++; const n = S.length;
  return S.map((s, i) => { const e = Math.min(n - i, 5), F = ['p' + Math.min(n, 5) + e, 'v' + s.v + Math.min(e, 3) + (i ? '' : 0), 'c' + Math.min(s.c, 2) + (e < 2 ? 1 : 2) + ('IEaA'.includes(s.v) ? 's' : 't')]; for (let k = 1; k < 6; k++) if (w.length > k) F.push('e' + w.slice(-k) + e); for (let k = 1; k < 5; k++) if (w.length > k + 1 && i < 3) F.push('b' + w.slice(0, k) + i); if (i + 1 < n) F.push('n' + s.v + S[i + 1].v + Math.min(e, 4)); if (i) F.push('l' + S[i - 1].v + s.v + (i < 2 ? 0 : 1)); return F; });
}
function heaviest(w, p, P_ = P) { let best = -1e9, at = 0; marks(w, p).forEach((F, i) => { let s = 0; for (const f of F) s += P_[f] ?? 0; if (s > best) { best = s; at = i; } }); return at; }

// ---- syllables
const TWO = new Set('pl pr pj bl br bj tr tw dr dw kl kr kw kj gl gr gw gj fl fr fj Tr Tw Sr sl sw sp st sk sm sn hj mj vj'.split(' ')), THREE = new Set('spl spr spj str skr skw skj'.split(' ')), starts = c => c.length < 2 ? c !== 'N' : c.length < 3 ? TWO.has(c) : THREE.has(c), OWN = /(?:ly|ment|ments|ness|less|ful|fully|ward|wards)$/;
/** Sounds with / between syllables, ' before the heavy one: as many sounds as English allows begin the next syllable, but the S of "sister" stays, and so does what belongs to the word before -ly and the like. L: what every letter makes. */
function cut(p, heavy, w = '', L) {
  let edge = -1; const m = L && w.match(OWN); if (m && /[aeiouy]/.test(w.slice(0, m.index))) edge = L.slice(0, m.index).join('').length; const V = [...p].map((c, i) => isV(c) ? i : -1).filter(i => i >= 0); if (!V.length) return p; let out = '', from = 0;
  V.forEach((v, q) => { let to = p.length; if (q < V.length - 1) { const c = p.slice(v + 1, V[q + 1]); let k = 0; while (k < c.length && !starts(c.slice(k))) k++; if (q + 1 !== heavy && c[k] === 's' && c.length > k + 1) k++; to = v + 1 + k; if (edge > v && edge <= V[q + 1]) to = edge; } out += (q ? '/' : '') + (q === heavy ? "'" : '') + p.slice(from, to); from = to; }); return out;
}
/** A word -> sounds as cut() gives them. */
export function said(w) {
  wake(); w = w.replace(/(.)\1{2,}/g, '$1'); const x = Object.hasOwn(X, w) ? X[w] : undefined; if (x?.[0] === '=') return x.slice(1);
  if (x === undefined) { const m = w.match(/^(.+?)('s|'ll|'d|'ve|'re|')$/) ?? w.match(/^(.+s)(')$/); if (m) return ending(said(m[1]), m[2]); if (w.includes("'")) return said(w.replaceAll("'", '')); }
  const L = byRules(w); let heavy; if (x) { let k = 0; if (/\d/.test(x[0])) heavy = +x[k++]; for (; k < x.length; k += 2) L[x.charCodeAt(k) - 65] = OUT[x[k + 1]]; } const p = L.join(''), mute = ![...p].some(isV); return x === undefined && (mute || L.lost) && fromBase(w) || (mute ? spelled(w) || p : cut(p, heavy ?? heaviest(w, p), w, L));
}
/** A word that lost a vowel, from the one it is made of, if the list has that: "regrouping" from "regroup"; with an S at its end also if the rules can say it: "yaks" from "yak". Right four times as often as what given() makes of it. */
function fromBase(w) {
  const m = w.match(/^(.{2,}?)(ing|ed|e?s)$/); if (!m || w.endsWith('ss')) return; const [, b, e] = m, s = e.at(-1) === 's', B = s ? [w.slice(0, -1), b] : [b, b + 'e', b.replace(/(.)\1$/, '$1')], from = B.find(b => b.length > 2 && Object.hasOwn(X, b)) ?? (s && B.find(b => { const L = b.length > 2 && byRules(b); return L && !L.lost && L.some(l => [...l].some(isV)); })); if (!from) return;
  const p = said(from), l = p.at(-1); return s ? ending(p, "'s") : e === 'ing' ? p + '/IN' : p + ('td'.includes(l) ? '/ud' : 'pkfTsSC'.includes(l) ? 't' : 'd');
}
/** Nobody can say a word without a vowel, and plan() refuses it: "js" and the x of "x's" letter by letter. */
const spelled = w => [...w].map(c => SPELLED[c]).filter(Boolean).join('/');
function ending(p, e) { const l = p.at(-1); return e === "'s" ? 'szCJSZ'.includes(l) ? p.slice(0, -1) + '/' + l + 'uz' : p + ('ptkfT'.includes(l) ? 's' : 'z') : e === "'ll" ? p + '/ul' : e === "'d" ? 'td'.includes(l) ? p + '/ud' : p + 'd' : e === "'ve" ? p + '/uv' : e === "'re" ? p + '/R' : p; }
const syllables = p => p.split('/').map(s => ({ ph: [...s.replace("'", '')].flatMap(c => SOUND[c].split(' ')), heavy: s[0] === "'" ? 1 : 0 }));

// ---- numbers
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split(' '), BIG = ['', 'thousand', 'million', 'billion', 'trillion'], TH = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
const under = n => [...(n >= 100 ? [ONES[n / 100 | 0], 'hundred'] : []), ...(n % 100 >= 20 ? [TENS[n % 100 / 10 | 0], ...(n % 10 ? [ONES[n % 10]] : [])] : n % 100 || !n ? [ONES[n % 100]] : [])], digits = s => [...s].map(d => ONES[d] ?? 'point');
const count = s => { s = s.replace(/^0+(?=\d)/, ''); if (s.length > 15) return digits(s); const out = []; for (let k = Math.ceil(s.length / 3) - 1; k >= 0; k--) { const g = +s.slice(Math.max(0, s.length - 3 * k - 3), s.length - 3 * k); if (g) out.push(...under(g), ...(k ? [BIG[k]] : [])); } return out.length ? out : ['zero']; };
const year = s => { const a = +s.slice(0, 2), b = +s.slice(2); return a % 10 === 0 && b < 10 ? count(s) : [...under(a), ...(b ? b < 10 ? ['oh', ONES[b]] : under(b) : ['hundred'])]; }, nth = W => { const l = W.at(-1); return [...W.slice(0, -1), TH[l] ?? (l.endsWith('y') ? l.slice(0, -1) + 'ieth' : l + 'th')]; }, many = w => w.endsWith('y') ? w.slice(0, -1) + 'ies' : w.endsWith('x') ? w + 'es' : w + 's';
const whole = s => /^(1[1-9]|20)\d\d$/.test(s) ? year(s) : /^0\d/.test(s) ? digits(s) : count(s.replaceAll(',', '')), number = s => { const [a, b] = s.split('.'); return [...(b === undefined ? whole(a) : count(a.replaceAll(',', '') || '0')), ...(b !== undefined ? ['point', ...digits(b)] : [])]; };
const FRACTION = { '1/2': 'one half', '1/3': 'one third', '2/3': 'two thirds', '1/4': 'one quarter', '3/4': 'three quarters' }, COINS = { $: ['dollar', 'dollars', 'cent', 'cents'], '€': ['euro', 'euros', 'cent', 'cents'], '£': ['pound', 'pounds', 'penny', 'pence'], '¥': ['yen', 'yen', '', ''] };
const UNITS = { km: 'kilometers', cm: 'centimeters', mm: 'millimeters', m: 'meters', kg: 'kilograms', g: 'grams', mg: 'milligrams', l: 'liters', ml: 'milliliters', ft: 'feet', lb: 'pounds', lbs: 'pounds', oz: 'ounces', mph: 'miles per hour', 'km/h': 'kilometers per hour', hz: 'hertz', khz: 'kilohertz', mhz: 'megahertz', ghz: 'gigahertz', kb: 'kilobytes', mb: 'megabytes', gb: 'gigabytes', tb: 'terabytes', db: 'decibels', ms: 'milliseconds', min: 'minutes', sec: 'seconds', hrs: 'hours', hr: 'hours', w: 'watts', kw: 'kilowatts', v: 'volts', '°c': 'degrees celsius', '°f': 'degrees fahrenheit', '°': 'degrees', '%': 'percent' };

// ---- signs, capitals, short forms
const SHORT = { mr: 'mister', mrs: 'missus', ms: 'miz', dr: 'doctor', prof: 'professor', st: 'saint', jr: 'junior', sr: 'senior', vs: 'versus', etc: 'et cetera', approx: 'approximately', dept: 'department', ave: 'avenue', rd: 'road', blvd: 'boulevard', ltd: 'limited', inc: 'incorporated', gen: 'general', capt: 'captain', sgt: 'sergeant', fig: 'figure', vol: 'volume', jan: 'january', feb: 'february', mar: 'march', apr: 'april', jun: 'june', jul: 'july', aug: 'august', sep: 'september', sept: 'september', oct: 'october', nov: 'november', dec: 'december', mon: 'monday', tue: 'tuesday', wed: 'wednesday', thu: 'thursday', fri: 'friday', sat: 'saturday', sun: 'sunday' }, ONLY_CAPITAL = /^(gen|fig|vol|jan|mar|jun|jul|dec|mon|wed|sat|sun|ave|inc|st|ms|sep)$/;
const SPELLED = { a: "'e", b: "'bi", c: "'si", d: "'di", e: "'i", f: "'Ef", g: "'Ji", h: "'eC", i: "'Y", j: "'Je", k: "'ke", l: "'El", m: "'Em", n: "'En", o: "'o", p: "'pi", q: "'kjV", r: "'Ar", s: "'Es", t: "'ti", u: "'jV", v: "'vi", w: "'d7/bu/ljV", x: "'Eks", y: "'wY", z: "'zi" };
const SIGNS = { '&': 'and', '+': 'plus', '=': 'equals', '@': 'at', '×': 'times', '÷': 'divided by', '%': 'percent', '°': 'degrees', '$': 'dollar', '€': 'euro', '£': 'pound' };
/** Capitals that are said as a word, and those that look like one and are not. */
const AS_WORD = new Set('nasa nato midi ram rom gif jpeg laser radar pin sim aids unicef unesco opec ikea lego ascii gui wasm yaml toml ok'.split(' ')), AS_LETTERS = new Set('us uk eu usa un it ai tv id ip pc cd dvd ceo faq diy dj mc api url ios sos led usb gm tts asap vip ufo eta atm rip bbc cnn fbi cia adhd html http https json sql gpu cpu ui ux pdf'.split(' '));
const LONE = { a: 'u', o: "'o", ok: "o/'ke" };
/** Words that nobody stresses inside a sentence. */
const SMALL = new Set("a an the my your our their his her its i i'm i've i'd i'll you you're you've you'd you'll he he's he'd he'll she she's she'd she'll we we're we've we'd we'll they they're they've they'd they'll it it's it'd it'll me him us them to of in on at by with from for into than as and but or nor if that is are was were be been am can could will would do does did has have had so there there's".split(' '));
const WH = /^(who|what|when|where|why|how|which|whose|whom|who's|what's|where's|how's|what're)$/;

// ---- words that are written alike
const VERBY = new Set("to will can could would should must may might shall i you we they please let's don't didn't doesn't won't can't cannot not i'll we'll you'll they'll i'd who".split(' ')), HAD = new Set("have has had i've we've you've they've was were been being be is are he's she's it's haven't hasn't hadn't".split(' ')), BETWEEN = new Set('already never not just always ever also often only'.split(' ')), THE = new Set('a the an of no any its our their your my his her this that what good better fair first much little one every each single'.split(' ')), WHAT = new Set('a an the it them him her me us my your our their his these those this some all yourself'.split(' '));
const TWICE = { record: ["'rE/kRd", "rI/'kOrd"], present: ["'prE/zunt", "prI/'zEnt"], object: ["'Ab/JIkt", "ub/'JEkt"], project: ["'prA/JEkt", "pru/'JEkt"], contract: ["'kAn/trakt", "kun/'trakt"], conduct: ["'kAn/d7kt", "kun/'d7kt"], permit: ["'pR/mIt", "pR/'mIt"], produce: ["'pro/dVs", "pru/'dVs"], progress: ["'prA/grEs", "pru/'grEs"], protest: ["'pro/tEst", "pru/'tEst"], increase: ["'In/kris", "In/'kris"], decrease: ["'di/kris", "dI/'kris"], export: ["'Ek/spOrt", "Ik/'spOrt"], import: ["'Im/pOrt", "Im/'pOrt"], insult: ["'In/s7lt", "In/'s7lt"], conflict: ["'kAn/flIkt", "kun/'flIkt"], contest: ["'kAn/tEst", "kun/'tEst"], subject: ["'s7b/JIkt", "sub/'JEkt"], suspect: ["'s7/spEkt", "su/'spEkt"], rebel: ["'rE/bul", "rI/'bEl"], refund: ["'ri/f7nd", "rI/'f7nd"], use: ["'jVs", "'jVz"], abuse: ["u/'bjVs", "u/'bjVz"], excuse: ["Ik/'skjVs", "Ik/'skjVz"], separate: ["'sE/prut", "'sE/pR/et"], estimate: ["'E/stu/mut", "'E/stu/met"], duplicate: ["'dV/plu/kut", "'dV/plu/ket"], graduate: ["'gra/JV/ut", "'gra/JV/et"], moderate: ["'mA/dR/ut", "'mA/dR/et"], alternate: ["'Ol/tR/nut", "'Ol/tR/net"] };
/** w[i] by what stands around it: sounds, or nothing if there is only one way. */
function byPlace(w, i) {
  const a = w[i - 1] ?? '', b = w[i + 1] ?? '', z = BETWEEN.has(a) ? w[i - 2] ?? '' : a; if (Object.hasOwn(TWICE, w[i])) { const verb = !THE.has(a) && (VERBY.has(z) || WHAT.has(b) || w[i] === 'use' && b && a !== 'in' && !/^(of|is|was|for)$/.test(b)); return TWICE[w[i]][verb ? 1 : 0]; }
  switch (w[i]) {
    case 'read': return HAD.has(z) || /^(he|she|it)$/.test(z) ? "'rEd" : "'rid";
    case 'live': return /^(music|shows?|bands?|concerts?|broadcasts?|streams?|streaming|performances?|recordings?|audience|version|album|tv|radio|coverage|wire|events?|chat|demo|on)$/.test(b) && !VERBY.has(z) || /^(goes|go|went|going|broadcast)$/.test(a) ? "'lYv" : "'lIv";
    case 'lead': return /^(pipes?|paint|poisoning|free)$/.test(b) ? "'lEd" : "'lid";
    case 'close': return /^(to|by|calls?|friends?|enough|together|behind)$/.test(b) && a !== 'to' || /^(so|very|too|is|are|was|were|come|came|comes|get|got|gets|getting|stay|as|how|really|pretty|that|quite)$/.test(a) ? "'klos" : "'kloz";
    case 'wind': return !THE.has(a) && (VERBY.has(z) && a !== 'not' || /^(up|down|around|back|it|them|the)$/.test(b)) ? "'wYnd" : "'wInd";
    case 'tear': return THE.has(a) && b !== 'in' ? "'tIr" : "'tEr";
    case 'bow': return /^(ties?|and)$/.test(b) ? "'bo" : "'bX";
    case 'wound': return THE.has(a) ? "'wVnd" : "'wXnd";
    case 'the': return /^(?!(uni|use|usu|eu|one|once|ur?i)\w*)[aeiou]/.test(b) || /^(hours?|honest|honou?r|heir)/.test(b) ? 'Di' : 'Du';
  }
}

// ---- the text
const PLAIN = { ß: 'ss', æ: 'ae', Æ: 'Ae', ø: 'o', Ø: 'O', œ: 'oe', Œ: 'Oe', đ: 'd', ł: 'l', Ł: 'L', ð: 'th', þ: 'th', ı: 'i', '‘': "'", '’': "'", '‛': "'", 'ʼ': "'", '´': "'", '`': "'", '“': '"', '”': '"', '„': '"', '«': '"', '»': '"', '–': '—', '―': '—', '‐': '-', '‑': '-', '−': '-', '½': ' 1/2', '¼': ' 1/4', '¾': ' 3/4', '⅓': ' 1/3', '⅔': ' 2/3', '\u00a0': ' ', '\t': ' ', '\r': ' ', '\u2028': '\n', '¡': ' ', '¿': ' ', '℃': '°C', '℉': '°F', '™': ' ', '®': ' ', '©': ' ' };
const TOKEN = new RegExp([
  String.raw`(?<web>(?:https?:\/\/|www\.)[^\s<>"]*[\w/]|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\b[a-z\d-]+(?:\.[a-z\d-]+)*\.(?:com|org|net|io|dev|ai|edu|gov|uk|de)\b(?:\/[\w./-]*\w)?)`,
  String.raw`(?<coin>[$€£¥])\s?(?<sum>\d[\d,]*(?:\.\d+)?)(?<k>[kKmMbB]\b|\s(?:hundred|thousand|million|billion|trillion)\b)?`,
  String.raw`(?<time>\b(?:[01]?\d|2[0-4]):[0-5]\d\b)(?<half>\s?[ap]\.?m\b\.?)?`,
  String.raw`(?<part>\b\d{1,2}\/\d{1,3}\b)(?!\/)`,
  String.raw`(?<sign>(?<![\w)])-(?=\.?\d))?(?<num>\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d*\.\d+|\d+)(?:(?<th>st|nd|rd|th)\b|(?<dec>'?s)\b|\s?(?<unit>%|°[CFcf]?|(?:km\/h|km|cm|mm|m|kg|g|mg|ml|l|ft|lbs?|oz|mph|[kKMG]?[hH]z|[kKMGT]B|dB|ms|min|sec|hrs?|kW|W|V)(?![\w'-])))?`,
  String.raw`(?<word>[A-Za-z]+(?:'[A-Za-z]+)*'?)`, String.raw`(?<stop>[.?!…]+|[,;:—()\[\]{}\n]|-{2,}|-)`, String.raw`(?<other>\S)`].join('|'), 'gu');
/** One word of the text as the words that are said for it: [text, sounds or nothing]. */
const spell = w => [...w.toLowerCase()].filter(c => SPELLED[c]).map(c => [c.toUpperCase(), SPELLED[c]]), mute = w => !/[aeiouy]/i.test(w);
function named(w, loud) {
  const l = w.toLowerCase(); if (w.length > 1 && w === w.toUpperCase() && /[A-Z]/.test(w)) { const b = l.replace(/'?s$/, ''); if (AS_WORD.has(l)) return [[w, LONE[l]]]; if (loud ? AS_LETTERS.has(l) && !/^(us|it|id|un|os)$/.test(l) : (AS_LETTERS.has(l) || l.length < 4 && !SMALL.has(l) && !/^(yes|not|all|new|now|one|two|six|ten|out|off|top|big|bad|see|get|got|let|how|why|who|any|end|may|day|way|man|men|old|own|run|say|no|go|up|oh|hey|hi|wow|yay|ha|ah|aah|ooh|too|try|try|use|buy|max|the|act|add|ask|best|don)$/.test(l)) || mute(b)) return spell(w.replace(/'/g, '')); return [[w]]; }
  const m = w.match(/^([A-Z]{2,})('?s)$/); if (m) { const L = named(m[1], loud); if (L.length > 1 || L[0][1]) { L.at(-1)[1] = ending(L.at(-1)[1] ?? said(L.at(-1)[0].toLowerCase()), "'s"); return L; } }
  if (w === 'I') return [[w]]; if (w.length === 1) return [[w, LONE[l] ?? SPELLED[l]]]; if (mute(l) && Object.hasOwn(SHORT, l)) return SHORT[l].split(' ').map(x => [x]); if (mute(l) && !Object.hasOwn(X, l) && !l.includes("'")) return /^(.)\1+$/.test(l) || /^(h*m+|p*s+t+|s+h+)$/.test(l) ? /m/.test(l) ? [[w, "'hum"]] : [[w, /^p/.test(l) ? "'psut" : "'Sut"]] : spell(w);
  if (/^(?!Mc|Mac|O'|De|Di|La|Le|Van|Fitz)[A-Za-z]?[a-z]*[A-Z][a-z]/.test(w) && /[a-z][A-Z]/.test(w)) return w.split(/(?<=[a-z])(?=[A-Z])/).flatMap(x => named(x)); return [[w]];
}
/** text -> [{ words: [{ text, from, to, syl: [{ ph, heavy }], small }], end, wh }]. from, to: where the word stands in the text; several words may stand for one number. small: a word that carries no weight. end: the sign that ends the clause, or ''. */
export function clauses(text) {
  wake(); text = String(text ?? ''); let s = ''; const at = [], to = []; { let i = 0; for (const c of text) { let x = PLAIN[c] ?? (c.codePointAt(0) < 128 || '…—°×÷€£¥'.includes(c) ? c : c.normalize('NFKD').replace(/[^\x20-\x7e]/g, '')); if (!x && !/\p{M}|\u200d|\ufe0f/u.test(c)) x = ' '; for (let q = 0; q < x.length; q++) { at.push(i); to.push(i + c.length); } s += x; i += c.length; } }
  s = s.replace(/\.{3,}/g, m => '…'.padEnd(m.length)); const out = [], loud = (s.match(/\b[A-Z]{2,}\b/g) ?? []).join('').length > .6 * (s.match(/[A-Za-z]/g) ?? []).length && s.length > 6; let W = [], quiet = '';
  const put = (words, a, b) => { for (const w of words) { const [t, p] = Array.isArray(w) ? w : [w]; if (/[A-Za-z]/.test(t)) W.push({ text: t, from: at[a], to: to[b - 1], p }); } }, close = end => { if (W.length) { out.push({ words: W, end }); W = []; } else if (out.length && /[.?!…]/.test(end) && /[,;:\-]/.test(out.at(-1).end)) out.at(-1).end = end; else if (out.length && !out.at(-1).end) out.at(-1).end = end; };
  const next = i => s.slice(i).match(/^[\s"')\]]*(\S)?/)[1] ?? '', short = /^[\s)"'\]]*(?:[a-z\d,;:]|$)/;
  for (const m of s.matchAll(TOKEN)) {
    const g = m.groups, a = m.index; let b = a + m[0].length; if (a < quiet) continue;
    if (g.web) { const w = g.web.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, ''); put(w.split(/([.@/_+-])/).filter(Boolean).flatMap(x => x === '.' ? 'dot' : x === '@' ? 'at' : x === '/' ? 'slash' : x === '-' ? 'dash' : x === '_' ? 'underscore' : x === '+' ? 'plus' : (x.match(/\d+|[a-z]+/gi) ?? []).flatMap(y => /\d/.test(y) ? number(y) : /^(io|ai|uk|tv|gm)$/i.test(y) ? spell(y) : named(y))), a, b); }
    else if (g.coin) { const [one, more, bit, bits] = COINS[g.coin], [x, y] = g.sum.split('.'), k = g.k?.trim().toLowerCase(), big = { k: 'thousand', m: 'million', b: 'billion' }[k] ?? k; put(big ? [...number(g.sum), big, more] : y?.length === 2 && bit ? [...(+x.replaceAll(',', '') || !+y ? [...count(x.replaceAll(',', '')), +x === 1 ? one : more] : []), ...(+x.replaceAll(',', '') && +y ? ['and'] : []), ...(+y ? [...count(y), +y === 1 ? bit : bits] : [])] : [...(y ? number(g.sum) : count(x.replaceAll(',', ''))), +g.sum === 1 ? one : more], a, b); }
    else if (g.time) { const [h, q] = g.time.split(':'); put([...count(h), ...(q === '00' ? g.half ? [] : +h > 12 ? ['hundred'] : ["o'clock"] : q[0] === '0' ? ['oh', ONES[+q]] : count(q)), ...(g.half ? spell(g.half) : [])], a, b); if (g.half?.endsWith('.') && !short.test(s.slice(b))) close('.'); }
    else if (g.part) { const [x, y] = g.part.split('/'), f = FRACTION[g.part]?.split(' ') ?? (+x < +y && +y > 3 ? [...count(x), ...(L => +x === 1 ? L : [...L.slice(0, -1), many(L.at(-1))])(nth(count(y)))] : [...count(x), ...count(y)]); put(/\d$/.test(s.slice(0, a).trimEnd()) && FRACTION[g.part] ? ['and', ...(x === '1' ? ['a', ...f.slice(1)] : f)] : f, a, b); }
    else if (g.num) {
      const v = s.slice(a).match(/^\d+(?:\.\d+){2,}/); if (v) { b = quiet = a + v[0].length; put(v[0].split('.').flatMap((x, i) => [...(i ? ['point'] : []), ...count(x)]), a, b); continue; }
      const x = g.num, on = s.slice(b).match(/^(?:[-—]| [-—] )(\d+)(?![\d.:/-])/), glued = /[A-Za-z]$/.test(s.slice(0, a)); const n = g.th ? nth(count(x.replaceAll(',', ''))) : g.dec ? (L => [...L.slice(0, -1), many(L.at(-1))])(whole(x)) : glued && x.length > 2 || /^\d{3}-\d{4}\b/.test(s.slice(a)) || /(?<!\d)\d{3}-$/.test(s.slice(0, a)) ? digits(x) : number(x), u = g.unit && UNITS[g.unit.toLowerCase()].split(' ');
      put([...(g.sign ? ['minus'] : []), ...n, ...(u ? x === '1' ? [u[0].replace(/^(?!hertz|percent|celsius)(feet|.*?)s?$/, (_, y) => y === 'feet' ? 'foot' : y.replace(/inche$/, 'inch')), ...u.slice(1)] : u : [])], a, b); if (on && +on[1] > +x && !g.unit && on[1].length < 5 && x.length < 5) { put(['to'], a, b); quiet = b + on[0].length - on[1].length; }
    } else if (g.word) {
      let w = g.word; if (w.endsWith("'") && !/s'$/i.test(w)) w = w.slice(0, -1); const l = w.toLowerCase(), dot = s[b] === '.', rest = s.slice(b + 1); let q;
      if (dot && (q = s.slice(a).match(/^(?:[A-Za-z]\.){2,}/))) { const x = q[0].toLowerCase(); b = a + q[0].length; quiet = b; put(x === 'e.g.' ? ['for', 'example'] : x === 'i.e.' ? ['that', 'is'] : spell(q[0]), a, b); if (!short.test(s.slice(b)) && !/^[a-z]\.[a-z]\.$/i.test(x) || !next(b)) close('.'); continue; }
      if (dot && Object.hasOwn(SHORT, l) && (!ONLY_CAPITAL.test(l) || /^[A-Z]/.test(w)) && !(l === 'sat' || l === 'sun' || l === 'mar' || l === 'fig' && !/^\s?\d/.test(rest))) { put(l === 'dr' && !/^\s*[A-Z]/.test(rest) ? ['drive'] : l === 'st' && !/^\s*[A-Z][a-z]/.test(rest) ? ['street'] : SHORT[l].split(' '), a, b); quiet = b + 1; if (!next(b + 1) || l === 'etc' && !short.test(rest)) close('.'); continue; }
      if (dot && l === 'no' && /^\s?\d/.test(rest)) { put(['number'], a, b); quiet = b + 1; continue; } if (dot && l === 'p' && /^\s?\d/.test(rest)) { put(['page'], a, b); quiet = b + 1; continue; } if (dot && /^[A-Z]$/.test(w) && w !== 'I' && /^\s+[A-Z]/.test(rest)) { put(spell(w), a, b); quiet = b + 1; continue; } if (l === 'vs' || l === 'etc') { put(SHORT[l].split(' '), a, b); continue; }
      put(named(w, loud), a, b);
    } else if (g.stop) { const c = g.stop; if (c === '-') { if (/\s$/.test(s.slice(0, a)) && /^\s/.test(s.slice(b))) close('-'); } else if (c === '—' || c[0] === '-') close('-'); else if (/[()\[\]{}]/.test(c)) close(/[([{]/.test(c) || /^\s*[\w"']/.test(s.slice(b)) ? ',' : ''); else if (c === '\n') { if (W.length || out.length && !out.at(-1).end) close('\n'); } else close(c.includes('?') ? '?' : c.includes('!') ? '!' : c.includes('…') ? '…' : c[0]); }
    else if (g.other === '#') put(/^\d/.test(s.slice(b)) ? ['number'] : [], a, b); else if (Object.hasOwn(SIGNS, g.other)) put(SIGNS[g.other].split(' '), a, b);
  }
  close('');
  for (const c of out) { const L = c.words.map(w => w.text.toLowerCase()); c.words = c.words.map(({ p, ...w }, i) => { const l = L[i], small = !p && SMALL.has(l) || p === 'u', x = p ?? byPlace(L, i) ?? said(l); return { ...w, syl: syllables(x).map(y => small ? { ...y, heavy: 0 } : y), ...(small && { small: true }) }; }); if (c.end === '?' && WH.test(L[0]) || c.end === '?' && /^(and|but|so|then|well|oh)$/.test(L[0]) && WH.test(L[1])) c.wh = true; }
  return out;
}
/** For tools/read-rules.mjs, which learns with the same eyes. */
export const READING = { ORDERS, seen, byRules, marks, heaviest, cut };
