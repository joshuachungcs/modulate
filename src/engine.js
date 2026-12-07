/* 轉調橋 Modulation Bridge — music engine (pure logic, no DOM) */
(function (G) {
'use strict';
const I18 = (typeof window !== 'undefined' && window.I18N) || (typeof require !== 'undefined' ? require('./i18n.js') : null);
const _tr = (tw, en) => (I18 ? I18.tr(tw, en) : tw);
const KIND_EN = { '借用和弦': 'borrowed chord', '拿坡里和弦': 'Neapolitan', '次屬和弦': 'secondary dominant', '旋律小音階': 'melodic minor' };
const kindEN = k => KIND_EN[k] || k;
const ROLE_EN = { '根音': 'root', '三音': 'third', '五音': 'fifth', '七音': 'seventh', '九音': 'ninth', '降九音': 'flat ninth', '十三音': 'thirteenth', '四音': 'fourth', '二音': 'second', '六音': 'sixth', '增六音': 'augmented sixth' };
const roleEN = r => ROLE_EN[r] || r;
const IVN_EN = ['unison', 'minor 2nd', 'major 2nd', 'minor 3rd', 'major 3rd', 'perfect 4th', 'tritone', 'perfect 5th', 'minor 6th', 'major 6th', 'minor 7th', 'major 7th'];
const NAME_EN = { pivot: 'Pivot-chord modulation', chromatic: 'Chromatic pivot', secdom: 'Dominant approach', commontone: 'Common-tone modulation', direct: 'Direct modulation', dim7: 'Enharmonic °7 modulation', ger6: 'Enharmonic German sixth', sequence: 'Sequential modulation', mario: '♭VI–♭VII–I lift', coltrane: 'Coltrane major-third cycle', modal: 'Modal modulation' };


/* ---------- pitch spelling ---------- */
const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const NAT = [0, 2, 4, 5, 7, 9, 11];
const F5 = [0, 2, 4, -1, 1, 3, 5];
const mod = (n, m = 12) => ((n % m) + m) % m;
const MAJ = [0, 2, 4, 5, 7, 9, 11], NMIN = [0, 2, 3, 5, 7, 8, 10];
const HMIN = [0, 2, 3, 5, 7, 8, 11], MMIN = [0, 2, 3, 5, 7, 9, 11];

const note = (L, acc = 0) => ({ L: mod(L, 7), acc });
const pc = n => mod(NAT[n.L] + n.acc);
function spell(L, p) { L = mod(L, 7); let a = mod(p - NAT[L]); if (a > 6) a -= 12; return { L, acc: a }; }
function accStr(a) {
  if (a === 0) return ''; if (a === 1) return '♯'; if (a === -1) return '♭';
  if (a === 2) return '×'; if (a === -2) return '♭♭';
  return a > 0 ? '♯'.repeat(a) : '♭'.repeat(-a);
}
const nm = n => LET[n.L] + accStr(n.acc);
const fifths = n => F5[n.L] + 7 * n.acc;
const sameNote = (a, b) => a.L === b.L && a.acc === b.acc;
const octOf = (n, midi) => Math.floor((midi - n.acc - NAT[n.L]) / 12) - 1;
const nmo = (n, midi) => nm(n) + octOf(n, midi);

/* ---------- keys ---------- */
const mkKey = (tonic, mode, modal) => (modal && MODES[modal] && MODES[modal].cad ? { tonic, mode, modal } : { tonic, mode });
const isMaj = k => k.mode === 'major';
const kpc = k => pc(k.tonic);
const keyName = k => isModal(k) ? nm(k.tonic) + ' ' + MODES[k.modal].zh : nm(k.tonic) + (isMaj(k) ? _tr(' 大調', ' major') : _tr(' 小調', ' minor'));
const keyTag = k => isModal(k) ? nm(k.tonic) + ' ' + MODES[k.modal].short : isMaj(k) ? nm(k.tonic) : LET[k.tonic.L].toLowerCase() + accStr(k.tonic.acc);
const keySig = k => fifths(k.tonic) + (isModal(k) ? MODES[k.modal].off : isMaj(k) ? 0 : -3);
function sigStr(s) { return s === 0 ? _tr('無升降', 'no ♯/♭') : s > 0 ? s + '♯' : (-s) + '♭'; }
const DEF_SP = {
  major: [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]],
  minor: [[0, 0], [0, 1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [6, -1], [6, 0]]
};
function defaultKey(p, mode) { const [L, a] = DEF_SP[mode][mod(p)]; return mkKey(note(L, a), mode); }
function altKey(k) {
  for (const dL of [-1, 1]) {
    const n = spell(k.tonic.L + dL, kpc(k));
    if (Math.abs(n.acc) <= 1) { const k2 = mkKey(n, k.mode); if (Math.abs(keySig(k2)) <= 7) return k2; }
  }
  return null;
}
function scaleSteps(k, v) { return isMaj(k) ? MAJ : v === 'harmonic' ? HMIN : v === 'melodic' ? MMIN : NMIN; }
function scale(k, v) { const t = kpc(k); const st = isModal(k) ? MODES[k.modal].st : scaleSteps(k, v); return st.map((s, i) => spell(k.tonic.L + i, t + s)); }
const dg = (k, d, s) => spell(k.tonic.L + d, kpc(k) + s);

/* ---------- church modes ---------- */
const MODES = {
  ionian: { fam: 'major', st: [0, 2, 4, 5, 7, 9, 11], off: 0, zh: '大調', short: '' },
  dorian: { fam: 'minor', st: [0, 2, 3, 5, 7, 9, 10], off: -2, zh: 'Dorian', short: 'Dor', color: [5, 9, '♮6'], cad: [[5, 'maj', 1, 'IV'], [10, 'maj', 0.9, '♭VII'], [2, 'min', 0.85, 'ii']], intro: [0, 3, 0, 3] },
  phrygian: { fam: 'minor', st: [0, 1, 3, 5, 7, 8, 10], off: -4, zh: 'Phrygian', short: 'Phr', color: [1, 1, '♭2'], cad: [[1, 'maj', 1, '♭II'], [10, 'min', 0.85, '♭vii']], intro: [0, 1, 0, 1] },
  lydian: { fam: 'major', st: [0, 2, 4, 6, 7, 9, 11], off: 1, zh: 'Lydian', short: 'Lyd', color: [3, 6, '♯4'], cad: [[2, 'maj', 1, 'II'], [11, 'min', 0.85, 'vii']], intro: [0, 1, 0, 1] },
  mixolydian: { fam: 'major', st: [0, 2, 4, 5, 7, 9, 10], off: -1, zh: 'Mixolydian', short: 'Mix', color: [6, 10, '♭7'], cad: [[10, 'maj', 1, '♭VII'], [7, 'min', 0.85, 'v'], [5, 'maj', 0.8, 'IV']], intro: [0, 6, 3] },
  aeolian: { fam: 'minor', st: [0, 2, 3, 5, 7, 8, 10], off: -3, zh: '小調', short: '' }
};
const isModal = k => !!(k && k.modal && MODES[k.modal] && MODES[k.modal].cad);
const modeOf = k => (isModal(k) ? k.modal : isMaj(k) ? 'ionian' : 'aeolian');
function modalDset(k) {
  const st = MODES[k.modal].st, t = kpc(k), out = [];
  for (let i = 0; i < 7; i++) {
    const s = st[i], i3 = mod(st[(i + 2) % 7] - s), i5 = mod(st[(i + 4) % 7] - s), i7 = mod(st[(i + 6) % 7] - s);
    const q = i3 === 4 && i5 === 7 ? 'maj' : i3 === 3 && i5 === 7 ? 'min' : i3 === 3 && i5 === 6 ? 'dim' : 'aug';
    const q7 = q === 'maj' ? (i7 === 11 ? 'maj7' : 'dom7') : q === 'min' ? 'min7' : q === 'dim' ? (i7 === 10 ? 'm7b5' : 'dim7') : 'maj7';
    out.push({ d: i, s, q, q7, fn: 'm' + i + q });
  }
  return out;
}

/* ---------- chords ---------- */
const Q = {
  maj: { iv: [[0, 0, 'R'], [2, 4, '3'], [4, 7, '5']], sym: '', up: 1 },
  min: { iv: [[0, 0, 'R'], [2, 3, '3'], [4, 7, '5']], sym: 'm' },
  dim: { iv: [[0, 0, 'R'], [2, 3, '3'], [4, 6, '5']], sym: 'dim' },
  aug: { iv: [[0, 0, 'R'], [2, 4, '3'], [4, 8, '5']], sym: '+', up: 1 },
  sus4: { iv: [[0, 0, 'R'], [3, 5, '4'], [4, 7, '5']], sym: 'sus4', up: 1 },
  sus2: { iv: [[0, 0, 'R'], [1, 2, '2'], [4, 7, '5']], sym: 'sus2', up: 1 },
  add9: { iv: [[0, 0, 'R'], [2, 4, '3'], [4, 7, '5'], [1, 14, '9']], sym: 'add9', up: 1 },
  maj6: { iv: [[0, 0, 'R'], [2, 4, '3'], [4, 7, '5'], [5, 9, '6']], sym: '6', up: 1 },
  min6: { iv: [[0, 0, 'R'], [2, 3, '3'], [4, 7, '5'], [5, 9, '6']], sym: 'm6' },
  dom7: { iv: [[0, 0, 'R'], [2, 4, '3'], [4, 7, '5'], [6, 10, '7']], sym: '7', up: 1, dom: 1 },
  maj7: { iv: [[0, 0, 'R'], [2, 4, '3'], [4, 7, '5'], [6, 11, '7']], sym: 'maj7', up: 1 },
  min7: { iv: [[0, 0, 'R'], [2, 3, '3'], [4, 7, '5'], [6, 10, '7']], sym: 'm7' },
  m7b5: { iv: [[0, 0, 'R'], [2, 3, '3'], [4, 6, '5'], [6, 10, '7']], sym: 'm7♭5' },
  dim7: { iv: [[0, 0, 'R'], [2, 3, '3'], [4, 6, '5'], [6, 9, '7']], sym: 'dim7' },
  sus47: { iv: [[0, 0, 'R'], [3, 5, '4'], [4, 7, '5'], [6, 10, '7']], sym: '7sus4', up: 1, dom: 1 },
  dom9: { iv: [[0, 0, 'R'], [2, 4, '3'], [4, 7, '5'], [6, 10, '7'], [1, 14, '9']], sym: '9', up: 1, dom: 1 },
  dom7b9: { iv: [[0, 0, 'R'], [2, 4, '3'], [4, 7, '5'], [6, 10, '7'], [1, 13, '♭9']], sym: '7♭9', up: 1, dom: 1 },
  dom13: { iv: [[0, 0, 'R'], [2, 4, '3'], [6, 10, '7'], [5, 21, '13']], sym: '13', up: 1, dom: 1 },
  maj9: { iv: [[0, 0, 'R'], [2, 4, '3'], [4, 7, '5'], [6, 11, '7'], [1, 14, '9']], sym: 'maj9', up: 1 },
  min9: { iv: [[0, 0, 'R'], [2, 3, '3'], [4, 7, '5'], [6, 10, '7'], [1, 14, '9']], sym: 'm9' },
  ger6: { sym: '7', up: 1 }
};
const QNAME = {
  maj: '大三和弦', min: '小三和弦', dim: '減三和弦', aug: '增三和弦', sus4: '掛四和弦', sus2: '掛二和弦',
  add9: '加九和弦', maj6: '大六和弦', min6: '小六和弦', dom7: '屬七和弦', maj7: '大七和弦', min7: '小七和弦',
  m7b5: '半減七和弦', dim7: '減七和弦', sus47: '屬七掛四', dom9: '屬九和弦', dom7b9: '屬七降九', dom13: '屬十三和弦',
  maj9: '大九和弦', min9: '小九和弦', ger6: '德國增六和弦'
};
let UID = 0;
function mkChord(root, q, o = {}) {
  const tones = Q[q].iv.map(([ls, st, role]) => ({ n: spell(root.L + ls, pc(root) + st), role }));
  return Object.assign({ id: ++UID, root, q, tones, bassRole: 'R', zone: 'new', labels: {}, tags: [] }, o,
    { tags: (o.tags || []).slice(), labels: Object.assign({}, o.labels || {}) });
}
function mkGer6(k, o = {}) {
  const tones = [{ n: dg(k, 5, 8), role: 'R' }, { n: dg(k, 0, 0), role: '3' }, { n: dg(k, 2, 3), role: '5' }, { n: dg(k, 3, 6), role: '+6' }];
  return Object.assign({ id: ++UID, root: tones[0].n, q: 'ger6', tones, bassRole: 'R', zone: 'new', labels: {}, tags: [] }, o);
}
function clone(c, o = {}) {
  return Object.assign({}, c, { id: ++UID, tags: c.tags.slice(), labels: Object.assign({}, c.labels) }, o);
}
const bassNote = c => (c.tones.find(t => t.role === c.bassRole) || c.tones[0]).n;
const chordPcs = c => c.tones.map(t => pc(t.n));
const pcsKey = c => [...new Set(chordPcs(c))].sort((a, b) => a - b).join(',');
const samePcs = (a, b) => pcsKey(a) === pcsKey(b) && pc(a.root) === pc(b.root);
function sym(c) {
  let s = nm(c.root) + Q[c.q].sym;
  const b = bassNote(c); if (pc(b) !== pc(c.root)) s += '/' + nm(b);
  return s;
}
const isDomQ = q => !!(Q[q] && Q[q].dom);

/* ---------- roman numerals ---------- */
const RN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const RN_SUF = { maj: '', min: '', dim: '°', aug: '+', sus4: 'sus4', sus2: 'sus2', add9: 'add9', maj6: 'add6', min6: 'add6',
  dom7: '7', maj7: 'maj7', min7: '7', m7b5: 'ø7', dim7: '°7', sus47: '7sus4', dom9: '9', dom7b9: '7♭9', dom13: '13', maj9: 'maj9', min9: '9', ger6: '' };
const FIG_TRI = { '3': '⁶', '5': '⁶₄' }, FIG_SEV = { '3': '⁶₅', '5': '⁴₃', '7': '⁴₂' };
function rnBase(k, root, q) {
  const d = mod(root.L - k.tonic.L, 7);
  const s = mod(pc(root) - kpc(k));
  const ref = isMaj(k) ? MAJ : NMIN;
  let alt = s - ref[d]; if (alt > 6) alt -= 12; if (alt < -6) alt += 12;
  let pre = '';
  const raised7dim = !isMaj(k) && d === 6 && alt === 1 && ['dim', 'dim7', 'm7b5'].includes(q);
  if (alt !== 0 && !raised7dim) pre = alt > 0 ? '♯'.repeat(alt) : '♭'.repeat(-alt);
  const upper = !!(Q[q] && Q[q].up);
  return { d, alt, txt: pre + (upper ? RN[d] : RN[d].toLowerCase()) };
}
function invFig(c, sev) {
  if (!c.bassRole || c.bassRole === 'R') return '';
  return (sev ? FIG_SEV : FIG_TRI)[c.bassRole] || '';
}
function roman(k, c) {
  if (c.q === 'ger6') return 'Ger⁺⁶';
  const b = rnBase(k, c.root, c.q);
  let suf = RN_SUF[c.q] || '';
  const sev = c.tones.some(t => t.role === '7');
  const fig = invFig(c, sev);
  if (fig) suf = (sev ? suf.replace('7', '') : suf) + fig;
  return b.txt + suf;
}
function dset(k) {
  if (isModal(k)) return modalDset(k);
  if (isMaj(k)) return [
    { d: 0, s: 0, q: 'maj', q7: 'maj7', fn: 'I' }, { d: 1, s: 2, q: 'min', q7: 'min7', fn: 'ii' },
    { d: 2, s: 4, q: 'min', q7: 'min7', fn: 'iii' }, { d: 3, s: 5, q: 'maj', q7: 'maj7', fn: 'IV' },
    { d: 4, s: 7, q: 'maj', q7: 'dom7', fn: 'V' }, { d: 5, s: 9, q: 'min', q7: 'min7', fn: 'vi' },
    { d: 6, s: 11, q: 'dim', q7: 'm7b5', fn: 'vii°' }];
  return [
    { d: 0, s: 0, q: 'min', q7: 'min7', fn: 'i' }, { d: 1, s: 2, q: 'dim', q7: 'm7b5', fn: 'ii°' },
    { d: 2, s: 3, q: 'maj', q7: 'maj7', fn: 'III' }, { d: 3, s: 5, q: 'min', q7: 'min7', fn: 'iv' },
    { d: 4, s: 7, q: 'maj', q7: 'dom7', fn: 'V' }, { d: 4, s: 7, q: 'min', q7: 'min7', fn: 'v', rare: 1 },
    { d: 5, s: 8, q: 'maj', q7: 'maj7', fn: 'VI' }, { d: 6, s: 10, q: 'maj', q7: 'dom7', fn: 'VII' },
    { d: 6, s: 11, q: 'dim', q7: 'dim7', fn: 'vii°' }];
}
const TRI = { maj: 'maj', add9: 'maj', maj6: 'maj', maj7: 'maj', maj9: 'maj', dom7: 'maj', dom9: 'maj', dom7b9: 'maj', dom13: 'maj',
  sus47: 'sus', sus4: 'sus', sus2: 'sus', min: 'min', min6: 'min', min7: 'min', min9: 'min', dim: 'dim', m7b5: 'dim', dim7: 'dim', aug: 'aug', ger6: 'x' };
const SEV = { maj7: 'M7', maj9: 'M7', dom7: 'm7', dom9: 'm7', dom7b9: 'm7', dom13: 'm7', sus47: 'm7', min7: 'm7', min9: 'm7', m7b5: 'm7', dim7: 'd7' };
const DS7 = { maj7: 'M7', min7: 'm7', dom7: 'm7', m7b5: 'm7', dim7: 'd7' };
function diatonicEntry(k, c, loose) {
  return dset(k).find(e => {
    const r = dg(k, e.d, e.s);
    if (loose ? pc(r) !== pc(c.root) : !sameNote(r, c.root)) return false;
    const tr = TRI[c.q];
    if (tr === 'sus') return e.q !== 'dim';
    if (tr !== e.q) return false;
    const s7 = SEV[c.q]; if (!s7) return true;
    return DS7[e.q7] === s7;
  }) || null;
}
const isDiatonic = (k, c, loose) => !!diatonicEntry(k, c, loose);
function diatonicTriadAt(k, n) {
  const e = dset(k).find(e => !e.rare && sameNote(dg(k, e.d, e.s), n));
  if (!e || e.q === 'dim') return null;
  return e;
}
function secondaryLabel(k, c) {
  const q = c.q;
  const domLike = ['maj', 'dom7', 'dom9', 'dom7b9', 'dom13', 'sus47'].includes(q);
  const ltLike = ['dim', 'dim7', 'm7b5'].includes(q);
  if (!domLike && !ltLike) return null;
  if (!isMaj(k) && q === 'maj' && mod(c.root.L - k.tonic.L, 7) === 3 && mod(pc(c.root) - kpc(k)) === 5) return null; // IV in minor (melodic)
  const tgt = domLike ? spell(c.root.L + 3, pc(c.root) + 5) : spell(c.root.L + 1, pc(c.root) + 1);
  const e = diatonicTriadAt(k, tgt);
  if (!e) return null;
  const sev = c.tones.some(t => t.role === '7');
  const fig = invFig(c, sev);
  let head;
  if (domLike) head = 'V' + (fig ? fig : ({ maj: '', dom7: '7', dom9: '9', dom7b9: '7♭9', dom13: '13', sus47: '7sus4' })[q]);
  else head = 'vii' + ({ dim: '°', dim7: '°', m7b5: 'ø' })[q] + (fig ? fig : (q === 'dim' ? '' : '7'));
  const tl = rnBase(k, tgt, e.q).txt;
  if (e.d === 0) return null;
  return head + '/' + tl;
}
function label(k, c) {
  if (c.q === 'ger6') return 'Ger⁺⁶';
  if (isDiatonic(k, c)) return roman(k, c);
  const s = secondaryLabel(k, c); if (s) return s;
  return roman(k, c);
}
const LABEL_ENTRY_OK = (k, c) => isDiatonic(k, c) || !!secondaryLabel(k, c);

/* ---------- style helpers ---------- */
function T(k, style, o) { return mkChord(k.tonic, isMaj(k) ? (style === 'jazz' ? 'maj7' : 'maj') : (style === 'jazz' ? 'min7' : 'min'), o); }
function V7(k, style, o) { return mkChord(dg(k, 4, 7), style === 'jazz' ? (isMaj(k) ? 'dom9' : 'dom7b9') : 'dom7', Object.assign({ fnD: true }, o)); }
function PRE(k, style) {
  if (isMaj(k)) {
    if (style === 'classical') return mkChord(dg(k, 1, 2), 'min', { bassRole: '3' });
    if (style === 'pop') return mkChord(dg(k, 3, 5), 'maj');
    return mkChord(dg(k, 1, 2), 'min9');
  }
  if (style === 'classical') return mkChord(dg(k, 1, 2), 'dim', { bassRole: '3' });
  if (style === 'pop') return mkChord(dg(k, 3, 5), 'min');
  return mkChord(dg(k, 1, 2), 'm7b5');
}
const INTRINSIC_PRE = { iiV: 1, subV: 1, ivV: 1 };
function cadence(k, style, type, withPre) {
  const ton = T(k, style);
  let pre = [], dom = [];
  switch (type) {
    case 'iiV': pre = [isMaj(k) ? mkChord(dg(k, 1, 2), style === 'jazz' ? 'min9' : 'min7') : mkChord(dg(k, 1, 2), 'm7b5')]; dom = [V7(k, style)]; break;
    case 'subV': pre = [isMaj(k) ? mkChord(dg(k, 1, 2), 'min7') : mkChord(dg(k, 1, 2), 'm7b5')];
      dom = [mkChord(dg(k, 1, 1), style === 'jazz' ? 'dom9' : 'dom7', { fnD: true, tags: ['三全音代理'] })]; break;
    case 'cad64': pre = [PRE(k, style)]; dom = [mkChord(k.tonic, isMaj(k) ? 'maj' : 'min', { bassRole: '5', cad64: true, tags: ['終止六四'] }), V7(k, style)]; break;
    case 'sus4': pre = [PRE(k, style)]; dom = [mkChord(dg(k, 4, 7), 'sus47', { fnD: true }), mkChord(dg(k, 4, 7), 'dom7', { fnD: true })]; break;
    case 'ivV': pre = [mkChord(dg(k, 3, 5), 'min', { tags: isMaj(k) ? ['借用 iv'] : [] })]; dom = [V7(k, style)]; break;
    default: pre = [PRE(k, style)]; dom = [V7(k, style)];
  }
  const usePre = withPre === true || (withPre === 'auto' && INTRINSIC_PRE[type]);
  return [...(usePre ? pre : []), ...dom, ton];
}
function after(cat, cx) {
  const { N, style, type } = cx;
  if (cat === 'T') return cadence(N, style, type, true);
  if (cat === 'PD') return cadence(N, style, type, false);
  if (cat === 'SD') return cadence(N, style, INTRINSIC_PRE[type] ? 'V7' : type, false);
  return [T(N, style)];
}
const CAT = { I: 'T', iii: 'T', vi: 'T', i: 'T', III: 'T', VII: 'T', v: 'T', ii: 'PD', IV: 'PD', 'ii°': 'PD', iv: 'PD', VI: 'PD', V: 'D', 'vii°': 'D' };
const NEWSC = { I: 4, ii: 10, iii: 3, IV: 10, V: 2, vi: 7, 'vii°': 1, i: 4, 'ii°': 9, III: 3, iv: 10, v: 1, VI: 8, VII: 2 };
const OLDSC = { I: 5, ii: 7, iii: 5, IV: 8, V: 4, vi: 8, 'vii°': 2, i: 5, 'ii°': 7, III: 6, iv: 8, v: 3, VI: 8, VII: 5 };

function confirmTail(cx) { return cx.confirm ? cadence(cx.N, cx.style, cx.type, true) : []; }
function fail(id, why) { return { id, ok: false, stars: 0, why, chords: [] }; }

/* ---------- 1. pivot (diatonic common chord) ---------- */
function genPivot(cx) {
  const { O, N, dep, style } = cx;
  const cands = [];
  for (const a of dset(O)) for (const b of dset(N)) {
    const ra = dg(O, a.d, a.s), rb = dg(N, b.d, b.s);
    if (!sameNote(ra, rb) || a.q !== b.q) continue;
    let sc = (NEWSC[b.fn] ?? 3) * 1.2 + (OLDSC[a.fn] ?? 4);
    if (a.rare || b.rare) sc -= 4;
    if (a.q === 'dim') sc -= 3;
    const P = mkChord(ra, a.q);
    if (samePcs(P, dep)) sc -= 1.5;
    cands.push({ a, b, sc, root: ra });
  }
  if (!cands.length) return fail('pivot', _tr(`${keyName(O)} 與 ${keyName(N)} 沒有共同的自然和弦（遠系調）。改用「半音化共同和弦」、「等音轉調」或「屬和弦導入」。`, `${keyName(O)} and ${keyName(N)} share no diatonic chords (distant keys). Try “Chromatic pivot”, an enharmonic method or “Dominant approach”.`));
  cands.sort((x, y) => y.sc - x.sc);
  const uniq = []; const seen = new Set();
  for (const c of cands) { const key = nm(c.root) + c.a.q; if (!seen.has(key)) { seen.add(key); uniq.push(c); } }
  const best = uniq[0];
  let q = best.a.q;
  if (style === 'jazz' && best.a.q7 === best.b.q7) q = best.a.q7;
  const P = mkChord(best.root, q, { zone: 'pivot', tags: ['樞紐和弦'] });
  const chords = [];
  if (samePcs(P, cx.dep)) {
    chords.push(clone(cx.dep, { zone: 'pivot', tags: cx.dep.tags.concat('樞紐和弦') }));
  } else { chords.push(clone(cx.dep)); chords.push(P); }
  chords.push(...after(CAT[best.b.fn] || 'T', cx));
  const n = uniq.length;
  const stars = n >= 4 ? 5 : n >= 2 ? 4 : best.sc >= 12 ? 3 : 2;
  const alts = uniq.slice(1, 7).map(c => {
    const ch = mkChord(c.root, c.a.q);
    return { sym: sym(ch), old: c.a.fn, nw: c.b.fn };
  });
  return {
    id: 'pivot', ok: true, stars, chords, alts,
    why: _tr(`${sym(P)} 同時屬於兩個調：${keyTag(O)}: ${best.a.fn}，${keyTag(N)}: ${best.b.fn}。共有 ${n} 個共同和弦可選。`, `${sym(P)} belongs to both keys: ${keyTag(O)}: ${best.a.fn}, ${keyTag(N)}: ${best.b.fn}. ${n} common chords to choose from.`)
  };
}

/* ---------- 2. chromatic pivot (mixture / secondary / Neapolitan) ---------- */
const OLD_CHR = {
  major: [[3, 5, 'min', '借用和弦', 8], [5, 8, 'maj', '借用和弦', 7], [6, 10, 'maj', '借用和弦', 6], [2, 3, 'maj', '借用和弦', 5],
    [1, 2, 'dim', '借用和弦', 4], [0, 0, 'min', '借用和弦', 3], [4, 7, 'min', '借用和弦', 3], [1, 1, 'maj', '拿坡里和弦', 6],
    [1, 2, 'maj', '次屬和弦', 6], [5, 9, 'maj', '次屬和弦', 5], [2, 4, 'maj', '次屬和弦', 5], [6, 11, 'maj', '次屬和弦', 4]],
  minor: [[0, 0, 'maj', '借用和弦', 3], [1, 2, 'min', '借用和弦', 5], [3, 5, 'maj', '旋律小音階', 6], [5, 9, 'min', '借用和弦', 4],
    [2, 4, 'min', '借用和弦', 3], [1, 1, 'maj', '拿坡里和弦', 7], [1, 2, 'maj', '次屬和弦', 6]]
};
const NEW_CHR = {
  major: [[3, 5, 'min', 9, 'PD', '借用和弦'], [5, 8, 'maj', 8, 'PD', '借用和弦'], [1, 1, 'maj', 8, 'PD', '拿坡里和弦'], [1, 2, 'dim', 7, 'PD', '借用和弦'],
    [6, 10, 'maj', 5, 'D', '借用和弦'], [2, 3, 'maj', 3, 'T', '借用和弦'], [0, 0, 'min', 2, 'T', '借用和弦'], [1, 2, 'maj', 6, 'SD', '次屬和弦']],
  minor: [[1, 1, 'maj', 9, 'PD', '拿坡里和弦'], [3, 5, 'maj', 5, 'PD', '旋律小音階'], [1, 2, 'min', 5, 'PD', '借用和弦'], [1, 2, 'maj', 6, 'SD', '次屬和弦']]
};
function genChromatic(cx) {
  const { O, N, dep, style } = cx;
  const cands = [];
  const oldDia = dset(O).map(e => ({ root: dg(O, e.d, e.s), q: e.q, sc: OLDSC[e.fn] ?? 4, kind: null, rare: e.rare }));
  const newDia = dset(N).map(e => ({ root: dg(N, e.d, e.s), q: e.q, sc: (NEWSC[e.fn] ?? 3) * 1.2, cat: CAT[e.fn] || 'T', kind: null, rare: e.rare }));
  const oldChr = OLD_CHR[O.mode].map(([d, s, q, kind, sc]) => ({ root: dg(O, d, s), q, sc, kind }));
  const newChr = NEW_CHR[N.mode].map(([d, s, q, sc, cat, kind]) => ({ root: dg(N, d, s), q, sc: sc * 1.2, cat, kind }));
  const tryPair = (a, b, bonus) => {
    if (pc(a.root) !== pc(b.root) || a.q !== b.q || a.rare || b.rare) return;
    if (!a.kind && !b.kind) return;
    let sc = a.sc + b.sc + bonus;
    const P = mkChord(a.root, a.q);
    if (samePcs(P, dep)) sc -= 1.5;
    if (a.q === 'dim') sc -= 2;
    cands.push({ a, b, sc });
  };
  for (const a of oldChr) for (const b of newDia) tryPair(a, b, 0);
  for (const a of oldDia) for (const b of newChr) tryPair(a, b, -1);
  for (const a of oldChr) for (const b of newChr) tryPair(a, b, -4);
  if (!cands.length) return fail('chromatic', _tr('找不到能同時解釋成兩個調的借用、次屬或拿坡里和弦。', 'No borrowed, secondary-dominant or Neapolitan chord works in both keys.'));
  cands.sort((x, y) => y.sc - x.sc);
  const best = cands[0];
  let q = best.a.q;
  const P = mkChord(best.a.root, q, { zone: 'pivot', tags: ['樞紐和弦'] });
  if (!sameNote(best.a.root, best.b.root)) {
    const Pn = mkChord(best.b.root, q);
    P.respell = P.tones.map((t, i) => [nm(t.n), nm(Pn.tones[i].n)]).filter(([x, y]) => x !== y);
    P.tags.push('等音重新拼寫');
  }
  if (best.a.kind) P.tags.push(`原調的${best.a.kind}`);
  if (best.b.kind) P.tags.push(`新調的${best.b.kind}`);
  P.labels.old = label(O, P);
  P.labels.new = label(N, best.b.root === best.a.root ? P : mkChord(best.b.root, q));
  const chords = [];
  if (samePcs(P, dep)) chords.push(clone(dep, { zone: 'pivot', tags: P.tags, labels: P.labels }));
  else { chords.push(clone(dep)); chords.push(P); }
  chords.push(...after(best.b.cat, cx));
  const stars = best.sc >= 18 ? 4 : best.sc >= 13 ? 3 : 2;
  const uniq = []; const seen = new Set();
  for (const c of cands.slice(1)) {
    const ch = mkChord(c.a.root, c.a.q); const k = sym(ch);
    if (seen.has(k) || k === sym(P)) continue; seen.add(k);
    uniq.push({ sym: k, old: label(O, ch), nw: label(N, mkChord(c.b.root, c.b.q)) });
    if (uniq.length >= 5) break;
  }
  return {
    id: 'chromatic', ok: true, stars, chords, alts: uniq,
    why: _tr(`${sym(P)} 在 ${keyTag(O)} 是 ${P.labels.old}${best.a.kind ? '（' + best.a.kind + '）' : ''}，在 ${keyTag(N)} 是 ${P.labels.new}${best.b.kind ? '（' + best.b.kind + '）' : ''}。`, `${sym(P)} is ${P.labels.old}${best.a.kind ? ' (' + kindEN(best.a.kind) + ')' : ''} in ${keyTag(O)} and ${P.labels.new}${best.b.kind ? ' (' + kindEN(best.b.kind) + ')' : ''} in ${keyTag(N)}.`)
  };
}

/* ---------- 3. dominant approach (V7 / ii–V / sus4 …) ---------- */
function genSecDom(cx) {
  const { O, N, dep, style, type } = cx;
  const cad = cadence(N, style, type, 'auto');
  const chords = [clone(dep), ...cad];
  const D = cad.find(c => c.fnD) || cad[cad.length - 2];
  const first = cad[0];
  if (!first.cad64 && LABEL_ENTRY_OK(O, first)) { first.zone = 'pivot'; first.tags.push('從原調聽起來是 ' + label(O, first)); }
  const up = mod(kpc(N) - kpc(O));
  const oldLab = secondaryLabel(O, mkChord(D.root, 'dom7'));
  let stars = 3;
  if (O.mode === N.mode && (up === 1 || up === 2)) stars = 5;
  else if (oldLab || isDiatonic(O, mkChord(D.root, 'maj'))) stars = 4;
  const shown = label(O, D);
  let why;
  if (up === 0) why = _tr(`兩個調共用同一個屬和弦 ${sym(D)}，只要讓它改為解決到 ${sym(T(N, style))}。`, `Both keys share the dominant ${sym(D)}; just let it resolve to ${sym(T(N, style))} instead.`);
  else if (oldLab) why = _tr(`新調的屬和弦 ${sym(D)} 在原調裡就是 ${shown}${shown !== oldLab ? '（＝' + oldLab + '）' : ''}，耳朵很容易接受。`, `The new key’s dominant ${sym(D)} is already ${shown}${shown !== oldLab ? ' (= ' + oldLab + ')' : ''} in the old key, so the ear accepts it easily.`);
  else if (O.mode === N.mode && (up === 1 || up === 2)) why = _tr(`上行${up === 1 ? '半音' : '全音'}的升 Key：先放一個新調的屬和弦 ${sym(D)} 當「換檔」，再進入新調。`, `A ${up === 1 ? 'half-step' : 'whole-step'} key lift: play the new key’s dominant ${sym(D)} first as a “gear change”, then enter the new key.`);
  else why = _tr(`直接用新調的屬和弦 ${sym(D)}（在原調是半音外和弦）把耳朵拉到 ${keyName(N)}。`, `The new key’s dominant ${sym(D)} (chromatic in the old key) pulls the ear straight to ${keyName(N)}.`);
  return { id: 'secdom', ok: true, stars, chords, why };
}

/* ---------- 4. direct / phrase modulation ---------- */
function genDirect(cx) {
  const { O, N, dep, style } = cx;
  const up = mod(kpc(N) - kpc(O));
  const d0 = clone(dep, { leadIn: cx.leadIn !== false });
  const I = T(N, style, { tags: ['新樂句直接開始'] });
  const chords = [d0, I, ...confirmTail(cx)];
  let stars = 3;
  if (O.mode === N.mode && (up === 1 || up === 2)) stars = 5;
  else if (O.mode === N.mode && up === 3) stars = 4;
  else if (up === 0) stars = 4;
  if (cx.style === 'classical' && stars < 4) stars = 2;
  return {
    id: 'direct', ok: true, stars, chords,
    why: up === 1 || up === 2 ? _tr(`上行${up === 1 ? '半音' : '全音'}的直接轉調就是「卡車司機轉調」：段落結束後下一段直接在新調開始。`, `A direct ${up === 1 ? 'half-step' : 'whole-step'} lift is the “truck-driver modulation”: when the section ends, the next one simply starts in the new key.`)
      : _tr('樂句結束後，下一句直接從新調的主和弦開始；可用人聲或旋律的引句幫耳朵換調。', 'When the phrase ends, the next one starts right on the new tonic; a vocal or melodic pickup helps the ear switch.')
  };
}

/* ---------- 5. common-tone modulation ---------- */
const ROLE_ZH = { R: '根音', '3': '三音', '5': '五音', '7': '七音', '9': '九音', '♭9': '降九音', '13': '十三音', '4': '四音', '2': '二音', '6': '六音', '+6': '增六音' };
function genCommonTone(cx) {
  const { O, N, dep, style } = cx;
  const depT = dep.tones;
  const cands = [];
  const list = [];
  const push = (ch, fn, base, cat) => list.push({ ch, fn, base, cat });
  push(T(N, style), isMaj(N) ? 'I' : 'i', 6, 'I');
  push(V7(N, 'pop'), 'V7', 4, 'D');
  if (isMaj(N)) {
    push(mkChord(dg(N, 3, 5), 'maj'), 'IV', 3, 'PD'); push(mkChord(dg(N, 1, 2), 'min'), 'ii', 3, 'PD');
    push(mkChord(dg(N, 5, 9), 'min'), 'vi', 2.5, 'T'); push(mkChord(dg(N, 5, 8), 'maj'), '♭VI', 3, 'PD');
    push(mkChord(dg(N, 2, 3), 'maj'), '♭III', 2, 'T'); push(mkChord(dg(N, 3, 5), 'min'), 'iv', 3, 'PD');
  } else {
    push(mkChord(dg(N, 3, 5), 'min'), 'iv', 3, 'PD'); push(mkChord(dg(N, 5, 8), 'maj'), 'VI', 3, 'PD');
    push(mkChord(dg(N, 2, 3), 'maj'), 'III', 2, 'T'); push(mkChord(dg(N, 1, 2), 'dim'), 'ii°', 2, 'PD');
  }
  if (kpc(O) === kpc(N)) return fail('commontone', _tr('平行調本來就共用主音，直接換成另一個調式即可（見「直接轉調」或「共同和弦轉調」）。', 'Parallel keys already share the tonic; just switch the mode (see “Direct modulation” or “Pivot chord”).'));
  const depPcs = new Set(chordPcs(dep));
  const depIsTonic = pc(dep.root) === kpc(O);
  let skipped = 0;
  for (const it of list) {
    if (isDiatonic(O, it.ch)) { skipped++; continue; }
    if (it.cat === 'D' && LABEL_ENTRY_OK(O, it.ch)) { skipped++; continue; }
    const common = it.ch.tones.filter(t => depPcs.has(pc(t.n)));
    if (!common.length) continue;
    let sc = it.base + (common.length === 1 ? 3 : common.length === 2 ? 1 : 0);
    const iv = mod(pc(it.ch.root) - pc(dep.root));
    const sameQ = TRI[it.ch.q] === TRI[dep.q];
    const cm = it.cat === 'I' && depIsTonic && sameQ && [3, 4, 8, 9].includes(iv);
    if (cm) sc += 4;
    cands.push({ it, common, sc, cm });
  }
  if (!cands.length) return fail('commontone', skipped >= list.length - 1
    ? _tr('兩個調太接近：新調的主要和弦本來就在原調裡，直接用「共同和弦轉調」即可。', 'The keys are too close: the new key’s main chords are already in the old key, so use “Pivot chord” instead.')
    : _tr(`出發和弦 ${sym(dep)} 與 ${keyName(N)} 的主要和弦沒有共同音。`, `The departure chord ${sym(dep)} shares no note with the main chords of ${keyName(N)}.`));
  cands.sort((x, y) => y.sc - x.sc);
  const best = cands[0];
  const X = clone(best.it.ch, { zone: 'new', tags: ['共同音樞紐'] });
  const ct = best.common[0];
  X.holdPc = pc(ct.n);
  const dt = depT.find(t => pc(t.n) === pc(ct.n));
  X.common = { oldName: nm(dt.n), newName: nm(ct.n), oldRole: ROLE_ZH[dt.role] || dt.role, newRole: ROLE_ZH[ct.role] || ct.role };
  if (X.common.oldName !== X.common.newName) X.tags.push('等音');
  const chords = [clone(dep, { holdPc: pc(ct.n) }), X];
  if (best.it.cat === 'I') chords.push(...confirmTail(cx));
  else if (best.it.cat === 'D') chords.push(T(N, style));
  else if (best.it.cat === 'PD') chords.push(...cadence(N, style, cx.type, false));
  else chords.push(...cadence(N, style, cx.type, true));
  const stars = best.cm ? 5 : best.it.cat === 'I' ? 4 : 3;
  const c = X.common;
  return {
    id: 'commontone', ok: true, stars, chords, common: c, cm: best.cm,
    why: _tr(`保留共同音 ${c.oldName}${c.oldName !== c.newName ? '＝' + c.newName : ''}：它在 ${sym(dep)} 是${c.oldRole}，到了 ${sym(X)} 變成${c.newRole}${best.cm ? '（兩個主和弦是半音中音關係）' : ''}。`, `Keep the common tone ${c.oldName}${c.oldName !== c.newName ? ' = ' + c.newName : ''}: it is the ${roleEN(c.oldRole)} of ${sym(dep)} and becomes the ${roleEN(c.newRole)} of ${sym(X)}${best.cm ? ' (the two tonics are chromatic mediants)' : ''}.`)
  };
}

/* ---------- 6. enharmonic: diminished seventh ---------- */
function genDim7(cx) {
  const { O, N, dep, style, type } = cx;
  const Dn = mkChord(dg(N, 6, 11), 'dim7');
  const cand = isMaj(O)
    ? [['vii°7', 6, 11, 4], ['vii°7/V', 3, 6, 4], ['vii°7/ii', 0, 1, 3], ['vii°7/vi', 4, 8, 3], ['vii°7/IV', 2, 4, 3], ['vii°7/iii', 1, 3, 3]]
    : [['vii°7', 6, 11, 4], ['vii°7/V', 3, 6, 4], ['vii°7/iv', 2, 4, 3], ['vii°7/III', 1, 2, 3], ['vii°7/VI', 4, 7, 3], ['vii°7/VII', 5, 9, 3]];
  let hit = null;
  for (const [lab, d, s, st] of cand) {
    const Do = mkChord(dg(O, d, s), 'dim7');
    if (pcsKey(Do) === pcsKey(Dn)) { hit = { lab, Do, st }; break; }
  }
  if (!hit) return fail('dim7', _tr('找不到對應的減七和弦。', 'No matching diminished seventh found.'));
  const P = clone(hit.Do, { zone: 'pivot', flexBass: true, tags: ['樞紐和弦', '等音重新拼寫'] });
  P.labels = { old: hit.lab, new: 'vii°7' };
  P.respell = [];
  for (const t of hit.Do.tones) { const m = Dn.tones.find(u => pc(u.n) === pc(t.n)); if (m && nm(m.n) !== nm(t.n)) P.respell.push([nm(t.n), nm(m.n)]); }
  P.newSpell = Dn.tones.map(t => nm(t.n));
  const chords = [clone(dep), P];
  if (type === 'cad64') chords.push(mkChord(N.tonic, isMaj(N) ? 'maj' : 'min', { bassRole: '5', cad64: true, tags: ['終止六四'] }), V7(N, style), T(N, style));
  else chords.push(T(N, style), ...confirmTail(cx));
  // the four keys this dim7 can lead to
  const keys = [];
  for (const t of Dn.tones) {
    const tonic = spell(t.n.L + 1, pc(t.n) + 1);
    const k1 = mkKey(tonic, 'major');
    const good = Math.abs(keySig(k1)) <= 7 ? tonic : (altKey(k1) || k1).tonic;
    keys.push(nm(good));
  }
  return {
    id: 'dim7', ok: true, stars: hit.st, chords, fourKeys: keys,
    why: P.respell.length
      ? _tr(`${sym(hit.Do)} 在 ${keyTag(O)} 是 ${hit.lab}；把它重新拼寫成 ${P.newSpell.join('–')}，就是 ${keyTag(N)} 的 vii°7。`, `${sym(hit.Do)} is ${hit.lab} in ${keyTag(O)}; respelled as ${P.newSpell.join('–')}, it is vii°7 of ${keyTag(N)}.`)
      : _tr(`${sym(hit.Do)} 在 ${keyTag(O)} 是 ${hit.lab}，同時也是 ${keyTag(N)} 的 vii°7，不必改拼寫就能解決到新調。`, `${sym(hit.Do)} is ${hit.lab} in ${keyTag(O)} and also vii°7 of ${keyTag(N)}, so it resolves to the new key without respelling.`)
  };
}

/* ---------- 7. enharmonic: German sixth <-> dominant seventh ---------- */
const GER_FROM_DOM = {
  major: { 7: ['V7', 4, 4], 0: ['V7/IV', 0, 4], 2: ['V7/V', 1, 4], 4: ['V7/vi', 2, 3], 9: ['V7/ii', 5, 3], 11: ['V7/iii', 6, 3],
    10: ['♭VII7', 6, 3], 5: ['IV7', 3, 2], 3: ['♭III7', 2, 2], 1: ['♭II7', 1, 2], 6: ['♯IV7', 3, 2], 8: ['♭VI7', 5, 2] },
  minor: { 7: ['V7', 4, 4], 0: ['V7/iv', 0, 4], 2: ['V7/V', 1, 3], 10: ['V7/III', 6, 3], 3: ['V7/VI', 2, 3], 5: ['V7/VII', 3, 2],
    8: ['VI7', 5, 2], 1: ['♭II7', 1, 2], 9: ['♮VI7', 5, 2], 4: ['♮III7', 2, 2], 11: ['♮VII7', 6, 2], 6: ['♯IV7', 3, 2] }
};
function genGer6(cx) {
  const { O, N, dep, style } = cx;
  const up = mod(kpc(N) - kpc(O));
  const classical = style === 'classical';
  if (up === 1) {
    const G6 = mkGer6(O, { zone: 'pivot', tags: ['樞紐和弦', '等音重新拼寫'] });
    G6.labels = { old: 'Ger⁺⁶', new: 'V7' };
    const Vn = mkChord(dg(N, 4, 7), 'dom7');
    G6.respell = [];
    for (const t of G6.tones) { const m = Vn.tones.find(u => pc(u.n) === pc(t.n)); if (m && nm(m.n) !== nm(t.n)) G6.respell.push([nm(t.n), nm(m.n)]); }
    G6.fnD = true;
    G6.tones = G6.tones.map(t => t.role === '+6' ? { n: t.n, role: '7' } : t);
    const chords = [clone(dep), G6, T(N, style), ...confirmTail(cx)];
    return {
      id: 'ger6', ok: true, stars: 4, chords,
      why: _tr(`原調的德國增六和弦（${G6.tones.map(t => nm(t.n)).join('–')}）聽起來就是 ${sym(Vn)}，於是被重新解讀為 ${keyTag(N)} 的 V7，往上半音進入新調。`, `The old key’s German sixth (${G6.tones.map(t => nm(t.n)).join('–')}) sounds just like ${sym(Vn)}, so it is reinterpreted as V7 of ${keyTag(N)} and moves up a half step into the new key.`)
    };
  }
  const r = mod(kpc(N) + 8);
  const s = mod(r - kpc(O));
  const ent = GER_FROM_DOM[O.mode][s];
  if (!ent || up === 0 && O.mode === N.mode) return fail('ger6', _tr('同一個調不需要等音轉調。', 'No enharmonic modulation is needed within the same key.'));
  const [lab, d, st] = ent;
  const Do = mkChord(dg(O, d, s), 'dom7');
  const Gn = mkGer6(N);
  const P = clone(Do, { zone: 'pivot', tags: ['樞紐和弦', '等音重新拼寫'] });
  P.tones = Do.tones.map(t => t.role === '7' ? { n: t.n, role: '+6' } : t);
  P.labels = { old: lab, new: 'Ger⁺⁶' };
  P.respell = [];
  for (const t of Do.tones) { const m = Gn.tones.find(u => pc(u.n) === pc(t.n)); if (m && nm(m.n) !== nm(t.n)) P.respell.push([nm(t.n), nm(m.n)]); }
  P.newSpell = Gn.tones.map(t => nm(t.n));
  const chords = [clone(dep), P];
  if (classical || cx.type === 'cad64') chords.push(mkChord(N.tonic, isMaj(N) ? 'maj' : 'min', { bassRole: '5', cad64: true, tags: ['終止六四'] }), V7(N, style), T(N, style));
  else chords.push(V7(N, style), T(N, style));
  return {
    id: 'ger6', ok: true, stars: st, chords,
    why: _tr(`${sym(Do)} 在 ${keyTag(O)} 是 ${lab}；把七音重新拼寫後（${P.newSpell.join('–')}）就是 ${keyTag(N)} 的德國增六和弦，自然解決到新調的屬和弦。`, `${sym(Do)} is ${lab} in ${keyTag(O)}; with its seventh respelled (${P.newSpell.join('–')}) it becomes the German sixth of ${keyTag(N)} and resolves naturally to the new dominant.`)
  };
}

/* ---------- 8. sequential (circle-of-fifths dominant chain) ---------- */
function genSequence(cx) {
  const { O, N, dep, style } = cx;
  const starts = isMaj(O)
    ? [[9, 5, 'V7/ii'], [4, 2, 'V7/vi'], [11, 6, 'V7/iii'], [2, 1, 'V7/V'], [7, 4, 'V7'], [0, 0, 'V7/IV']]
    : [[7, 4, 'V7'], [0, 0, 'V7/iv'], [2, 1, 'V7/V'], [10, 6, 'V7/III'], [3, 2, 'V7/VI'], [5, 3, 'V7/VII']];
  const dpc = mod(kpc(N) + 7);
  let best = null;
  for (const [s, d, lab] of starts) {
    const r0 = mod(kpc(O) + s); const k = mod(5 * (dpc - r0));
    if (k < 1 || k > 5) continue;
    if (!best || k < best.k) best = { s, d, lab, k };
  }
  const step = stepSequence(cx);
  if (cx.style === 'jazz' && step) return step;
  if ((!best || best.k > 3) && step) return step;
  if (!best) return fail('sequence', _tr('找不到合適長度的五度循環或級進模進。', 'No fifths chain or stepwise sequence of a suitable length was found.'));
  const n = best.k + 1;
  const fwd = [dg(O, best.d, best.s)];
  for (let i = 1; i < n; i++) { const p = fwd[i - 1]; fwd.push(spell(p.L + 3, pc(p) + 5)); }
  const bwd = new Array(n); bwd[n - 1] = dg(N, 4, 7);
  for (let i = n - 2; i >= 0; i--) { const p = bwd[i + 1]; bwd[i] = spell(p.L - 3, pc(p) - 5); }
  const roots = fwd.map((f, i) => {
    const b = bwd[i]; if (sameNote(f, b)) return f;
    const af = Math.abs(f.acc), ab = Math.abs(b.acc);
    if (af !== ab) return af < ab ? f : b;
    return i < n / 2 ? f : b;
  });
  const chain = [];
  roots.forEach((r, i) => {
    if (style === 'jazz' && n <= 3) chain.push(mkChord(spell(r.L + 4, pc(r) + 7), 'min7', { tags: ['ii'] }));
    chain.push(mkChord(r, style === 'jazz' ? 'dom9' : 'dom7', { fnD: true, tags: i === 0 ? ['序進起點'] : [] }));
  });
  let pivotDone = false;
  for (const c of chain) {
    const oldOK = LABEL_ENTRY_OK(O, c), newOK = LABEL_ENTRY_OK(N, c);
    if (!pivotDone && newOK) { c.zone = oldOK ? 'pivot' : 'new'; pivotDone = true; if (oldOK) c.tags.push('樞紐和弦'); }
    else if (!pivotDone) c.zone = 'old';
    else c.zone = 'new';
  }
  const chords = [clone(dep), ...chain, T(N, style)];
  const stars = best.k <= 2 ? 4 : best.k <= 4 ? 3 : 2;
  return {
    id: 'sequence', ok: true, stars, chords,
    why: _tr(`從原調的 ${best.lab}（${nm(roots[0])}7）開始，每個屬七和弦都解決到下五度的下一個屬七，${n} 步後落在 ${keyTag(N)} 的 V7。`, `Starting from the old key’s ${best.lab} (${nm(roots[0])}7), each dominant seventh resolves to the next one a fifth below; after ${n} steps it lands on V7 of ${keyTag(N)}.`)
  };
}

function stepSequence(cx) {
  const { O, N, style } = cx;
  const up = mod(kpc(N) - kpc(O));
  if (up === 0) return null;
  const asc = up <= 6, dist = asc ? up : 12 - up;
  const steps = []; let rem = dist; while (rem > 0) { const s = rem >= 2 ? 2 : 1; steps.push(s); rem -= s; }
  if (steps.length < 2 || steps.length > 3) return null;
  const jazz = style === 'jazz';
  const q = isMaj(N) ? (jazz ? 'maj7' : 'maj') : (jazz ? 'min7' : 'min');
  let cur = O.tonic; const chain = [];
  steps.forEach((st, i) => {
    let t = spell(cur.L + (asc ? 1 : -1), pc(cur) + (asc ? st : -st));
    const last = i === steps.length - 1;
    if (last) t = N.tonic;
    else if (Math.abs(t.acc) > 1) { const k2 = altKey(mkKey(t, N.mode)); if (k2) t = k2.tonic; }
    const k = mkKey(t, N.mode);
    const tl = s => last ? {} : { new: keyTag(k) + ': ' + s };
    const grp = '模進第 ' + (i + 1) + ' 組';
    if (jazz) chain.push(mkChord(dg(k, 1, 2), isMaj(k) ? 'min7' : 'm7b5', { ptKey: k, labels: tl('ii7'), tags: [grp] }));
    chain.push(mkChord(dg(k, 4, 7), jazz ? 'dom9' : 'dom7', { ptKey: k, fnD: true, labels: tl('V7'), tags: jazz ? [] : [grp] }));
    chain.push(mkChord(t, q, { ptKey: k, labels: tl('I'), tags: last ? [] : ['暫時主和弦'] }));
    cur = t;
  });
  let pivotDone = false;
  for (const c of chain) {
    const oldOK = LABEL_ENTRY_OK(O, c), newOK = LABEL_ENTRY_OK(N, c) || c.labels.new;
    if (!pivotDone && newOK) { c.zone = oldOK && !c.labels.new ? 'pivot' : 'new'; pivotDone = true; }
    else if (!pivotDone) c.zone = 'old';
    else c.zone = 'new';
    if (c.zone === 'old') delete c.labels.new;
  }
  const chords = [clone(cx.dep), ...chain];
  return {
    id: 'sequence', ok: true, stars: 3, chords, seqKind: 'step',
    why: _tr(`把「${jazz ? 'ii–V–I' : 'V7→I'}」當成一個模組，每次${asc ? '上行' : '下行'}${steps.map(x => x === 2 ? '全音' : '半音').join('、')}重複一次，最後一組落在 ${keyTag(N)}。`, `Treat “${jazz ? 'ii–V–I' : 'V7→I'}” as a unit and repeat it ${asc ? 'up' : 'down'} by ${steps.map(x => x === 2 ? 'whole step' : 'half step').join(', ')}; the last unit lands in ${keyTag(N)}.`)
  };
}

/* ---------- 9. ♭VI – ♭VII – I (Aeolian / "Mario" cadence) ---------- */
function genMario(cx) {
  const { O, N, dep, style } = cx;
  const b6 = mkChord(dg(N, 5, 8), style === 'jazz' ? 'maj7' : 'maj');
  const b7 = mkChord(dg(N, 6, 10), style === 'jazz' ? 'dom7' : 'maj');
  const chords = [];
  let stars = 3;
  if (samePcs(dep, b6) || (TRI[dep.q] === 'maj' && pc(dep.root) === pc(b6.root))) {
    chords.push(clone(dep, { zone: 'pivot', tags: ['樞紐和弦'], labels: { new: label(N, b6) } })); chords.push(b7, T(N, style)); stars = 5;
  } else if (samePcs(dep, b7) || (TRI[dep.q] === 'maj' && pc(dep.root) === pc(b7.root))) {
    chords.push(clone(dep, { zone: 'pivot', tags: ['樞紐和弦'], labels: { new: label(N, b7) } })); chords.push(b6, b7, T(N, style)); stars = 5;
  } else {
    const dist = Math.min(mod(pc(b6.root) - pc(dep.root)), mod(pc(dep.root) - pc(b6.root)));
    stars = dist <= 2 ? 4 : 3;
    chords.push(clone(dep), b6, b7, T(N, style));
  }
  if (chords[0].zone !== 'pivot') {
    for (const c of chords.slice(1, -1)) if (c.zone === 'new' && LABEL_ENTRY_OK(O, c)) { c.zone = 'pivot'; c.tags.push('樞紐和弦'); break; }
  }
  return {
    id: 'mario', ok: true, stars, chords,
    why: _tr(`用新調的 ${isMaj(N) ? '♭VI–♭VII–I' : 'VI–VII–i'}（${sym(b6)}–${sym(b7)}–${sym(T(N, style))}）衝進新調，聽起來明亮、有「凱旋」感。`, `Charge into the new key with its ${isMaj(N) ? '♭VI–♭VII–I' : 'VI–VII–i'} (${sym(b6)}–${sym(b7)}–${sym(T(N, style))}) — bright and triumphant.`)
  };
}

/* ---------- 10. Coltrane major-third cycle ---------- */
function genColtrane(cx) {
  const { O, N, dep, style } = cx;
  const up = mod(kpc(N) - kpc(O));
  if (!(up === 4 || up === 8) || !isMaj(N)) return fail('coltrane', _tr('Coltrane 循環只連接相差大三度的大調（例如 C → A♭ → E）。', 'The Coltrane cycle only links major keys a major third apart (e.g. C → A♭ → E).'));
  const steps = up === 8 ? 1 : 2;
  const chords = [clone(dep)];
  let cur = mkKey(O.tonic, 'major');
  for (let i = 0; i < steps; i++) {
    let nt = spell(cur.tonic.L - 2, kpc(cur) - 4);
    if (i === steps - 1) nt = N.tonic;
    else if (Math.abs(nt.acc) > 1 || Math.abs(fifths(nt)) > 6) { const k2 = altKey(mkKey(nt, 'major')); if (k2) nt = k2.tonic; }
    const nk = mkKey(nt, 'major');
    const last = i === steps - 1;
    const tl = s => last ? {} : { new: keyTag(nk) + ': ' + s };
    if (style === 'jazz') chords.push(mkChord(dg(nk, 1, 2), 'min7', { ptKey: nk, labels: tl('ii7'), tags: [keyTag(nk) + ' 的 ii'] }));
    chords.push(mkChord(dg(nk, 4, 7), 'dom7', { ptKey: nk, fnD: true, labels: tl('V7'), tags: [keyTag(nk) + ' 的 V7'] }));
    chords.push(mkChord(nt, 'maj7', { ptKey: nk, labels: tl('I'), tags: last ? [] : ['暫時調中心 ' + keyTag(nk)] }));
    cur = nk;
  }
  for (const c of chords.slice(1)) c.zone = 'new';
  const stars = style === 'jazz' ? 4 : 3;
  return {
    id: 'coltrane', ok: true, stars, chords,
    why: _tr(`調中心每次下行大三度，前面放新調中心的 V7（${steps === 1 ? '一步' : '兩步'}抵達）。這就是〈Giant Steps〉的骨架。`, `The key center drops a major third each time, preceded by the new center’s V7 (arrives in ${steps === 1 ? 'one step' : 'two steps'}). This is the skeleton of “Giant Steps”.`)
  };
}


/* ---------- unified quantitative score: the same six measurements for every method ---------- */
const CORE = ['R', '3', '5', '7', '4', '2', '+6'];
function corePcs(c) { const s = []; for (const t of c.tones) if (CORE.includes(t.role)) { const p = pc(t.n); if (!s.includes(p)) s.push(p); } return s; }
const cdist = (a, b) => { const d = mod(a - b); return Math.min(d, 12 - d); };
function vlDist(A, B) {
  let X = A, Y = B; if (X.length > Y.length) { X = B; Y = A; }
  const m = X.length, n = Y.length, total = Math.pow(m, n); let best = Infinity;
  for (let k = 0; k < total; k++) {
    let t = k, cost = 0; const hit = new Array(m).fill(false);
    for (let j = 0; j < n; j++) { const i = t % m; t = (t - i) / m; hit[i] = true; cost += cdist(X[i], Y[j]); }
    if (cost < best && hit.every(Boolean)) best = cost;
  }
  return best;
}
function isNewTonic(c, N) { return !c.cad64 && pc(c.root) === kpc(N) && TRI[c.q] === (isMaj(N) ? 'maj' : 'min'); }
function prepInfo(p, N) {
  if (!p) return [0.25, _tr('直接抵達，沒有預備', 'Arrives directly, no preparation')];
  const r = mod(pc(p.root) - kpc(N)), tr = TRI[p.q];
  if (isModal(N)) {
    const hit = MODES[N.modal].cad.find(([s, q]) => s === r && tr === q);
    if (hit) return [hit[2], _tr(`抵達前是 ${hit[3]}（${MODES[N.modal].zh} 的調式終止）`, `Before arrival: ${hit[3]} (a ${MODES[N.modal].zh} modal cadence)`)];
    if (r === 7 && tr === 'maj') return [0.75, _tr('抵達前是含導音的屬和弦：主音清楚，但會沖淡調式色彩', 'Before arrival: a dominant with leading tone — a clear tonic, but it weakens the modal color')];
  }
  if (r === 7 && (tr === 'maj' || tr === 'sus' || p.q === 'ger6')) return [1, _tr('抵達前是新調的屬和弦（正格終止）', 'Before arrival: the new dominant (authentic cadence)')];
  if (r === 11 && tr === 'dim') return [0.9, _tr('抵達前是新調的導七和弦', 'Before arrival: the new leading-tone seventh')];
  if (r === 1 && isDomQ(p.q)) return [0.9, _tr('抵達前是三全音代理和弦', 'Before arrival: a tritone-substitute chord')];
  if (p.q === 'ger6') return [0.8, _tr('抵達前是德國增六和弦', 'Before arrival: a German sixth')];
  if (r === 10 && tr === 'maj') return [0.65, _tr('抵達前是 ♭VII（沒有導音）', 'Before arrival: ♭VII (no leading tone)')];
  if (r === 5 && (tr === 'maj' || tr === 'min')) return [0.5, _tr('抵達前是下屬和弦（變格終止）', 'Before arrival: the subdominant (plagal cadence)')];
  return [0.25, _tr('直接抵達，沒有預備', 'Arrives directly, no preparation')];
}
const RECS = { 1: ['direct', 'secdom', 'ger6'], 2: ['secdom', 'mario', 'direct'], 3: ['commontone', 'chromatic', 'sequence'], 4: ['commontone', 'mario', 'ger6'],
  5: ['pivot', 'secdom'], 6: ['dim7', 'ger6', 'chromatic'], 7: ['pivot', 'secdom', 'dim7'], 8: ['commontone', 'chromatic', 'coltrane'],
  9: ['commontone', 'sequence', 'chromatic'], 10: ['sequence', 'direct'], 11: ['ger6', 'direct'] };
function recList(O, N) {
  if (isModal(O) || isModal(N)) return ['modal', 'direct', 'pivot'];
  const up = mod(kpc(N) - kpc(O));
  if (up === 0) return ['secdom', 'chromatic', 'direct'];
  if (relation(O, N).close) return ['pivot', 'secdom', 'dim7'];
  return RECS[up] || [];
}
const SCORE_W = { smooth: 25, arrival: 20, foreign: 15, connect: 10, eff: 15, conv: 15 };
const STAR_CUT = [82, 74, 68, 63];
const starsFor = t => t >= STAR_CUT[0] ? 5 : t >= STAR_CUT[1] ? 4 : t >= STAR_CUT[2] ? 3 : t >= STAR_CUT[3] ? 2 : 1;
function scoreMethod(cx, r) {
  const { O, N } = cx, ch = r.chords;
  let fa = ch.findIndex((c, i) => i > 0 && isNewTonic(c, N)); if (fa < 0) fa = ch.length - 1;
  let sum = 0, cnt = 0;
  for (let i = 1; i <= fa; i++) { const A = corePcs(ch[i - 1]), B = corePcs(ch[i]); sum += vlDist(A, B) / Math.max(A.length, B.length); cnt++; }
  const vbar = cnt ? sum / cnt : 0;
  const sSmooth = Math.max(0, Math.min(1, (2.5 - vbar) / 1.8));
  let [sArr, arrTxt] = prepInfo(ch[fa - 1], N);
  for (let j = fa + 1; j < ch.length; j++) if (isNewTonic(ch[j], N) && prepInfo(ch[j - 1], N)[0] >= 0.9) { if (sArr < 0.85) { sArr = 0.85; arrTxt += _tr('；之後再用終止式確認', '; then confirmed by a cadence'); } break; }
  const rel = relation(O, N), heard = new Set(ch.slice(1).flatMap(chordPcs)), post = new Set(ch.slice(fa).flatMap(chordPcs));
  if (rel.addedPcs.length && !rel.addedPcs.some(p => heard.has(p))) { sArr *= 0.5; arrTxt += _tr(`；新調特徵音 ${rel.added.join('、')} 一直沒有出現`, `; the new key’s characteristic notes ${rel.added.join(', ')} never appear`); }
  const contra = rel.scoreRemoved.filter(x => post.has(x.p));
  if (contra.length) { sArr *= 0.85; arrTxt += _tr(`；抵達後仍出現原調才有的 ${contra.map(x => x.n).join('、')}`, `; old-key-only notes ${contra.map(x => x.n).join(', ')} still appear after arrival`); }
  const mid = ch.slice(1, fa);
  const fv = c => c.zone === 'new'
    ? (isDiatonic(N, c, true) ? 1 : secondaryLabel(N, c) ? 0.7 : 0.35)
    : ((isDiatonic(O, c, true) || isDiatonic(N, c, true)) ? 1 : (secondaryLabel(O, c) || secondaryLabel(N, c)) ? 0.7 : 0.35);
  const sFor = mid.length ? mid.reduce((a, c) => a + fv(c), 0) / mid.length : 1;
  const nOut = mid.filter(c => fv(c) < 1).length;
  const pivot = ch.slice(0, fa).some(c => c.zone === 'pivot');
  const c1 = corePcs(ch[1] || ch[0]); const ct = corePcs(ch[0]).filter(p => c1.includes(p)).length;
  const sCon = pivot ? 1 : ct >= 2 ? 0.8 : ct === 1 ? 0.6 : 0.15;
  const sEff = fa <= 3 ? 1 : fa === 4 ? 0.85 : fa === 5 ? 0.7 : fa === 6 ? 0.55 : 0.4;
  const rank = recList(O, N).indexOf(r.id);
  const sConv = rank === 0 ? 1 : rank === 1 ? 0.85 : rank === 2 ? 0.7 : 0.3;
  const parts = [
    { k: 'smooth', name: _tr('聲部平順', 'Voice-leading smoothness'), s: sSmooth, raw: _tr(`換和弦時每個聲部平均移動 ${vbar.toFixed(2)} 個半音`, `Each voice moves ${vbar.toFixed(2)} semitones on average per chord change`) },
    { k: 'arrival', name: _tr('新調確認', 'Arrival strength'), s: sArr, raw: arrTxt },
    { k: 'foreign', name: _tr('和弦外來度', 'Chord foreignness'), s: sFor, raw: mid.length ? _tr(`中間和弦 ${mid.length} 個，其中 ${nOut} 個不是兩調的自然和弦`, `${mid.length} middle chords, ${nOut} of them outside both keys`) : _tr('沒有中間和弦', 'No middle chords') },
    { k: 'connect', name: _tr('兩調銜接', 'Key connection'), s: sCon, raw: pivot ? _tr('有兩個調都能解釋的樞紐和弦', 'A pivot chord that works in both keys') : _tr(`沒有樞紐；出發和弦與下一個和弦共用 ${ct} 個音`, `No pivot; the departure chord shares ${ct} notes with the next chord`) },
    { k: 'eff', name: _tr('效率', 'Efficiency'), s: sEff, raw: _tr(`第 ${fa} 個和弦抵達新調主和弦`, `Reaches the new tonic at chord ${fa}`) },
    { k: 'conv', name: _tr('常用程度', 'Common practice'), s: sConv, raw: rank >= 0 ? _tr(`速查表把它列為這個音程的第 ${rank + 1} 推薦`, `Ranked #${rank + 1} for this interval in the cheat sheet`) : _tr('速查表沒有把它列為這個音程的推薦', 'Not recommended for this interval in the cheat sheet') }
  ].map(x => Object.assign(x, { max: SCORE_W[x.k], pts: Math.round(x.s * SCORE_W[x.k] * 10) / 10 }));
  const total = Math.round(parts.reduce((a, x) => a + x.s * SCORE_W[x.k], 0));
  return { total, parts, stars: starsFor(total), vbar, firstArrival: fa };
}


/* ---------- 11. modal modulation ---------- */
function genModal(cx) {
  const { O, N, dep, style } = cx;
  if (!isModal(O) && !isModal(N)) return fail('modal', _tr('兩邊都是大調或小調。把任一邊改成 Dorian、Phrygian、Lydian 或 Mixolydian 調式，就能用調式轉調。', 'Both keys are major or minor. Change either one to Dorian, Phrygian, Lydian or Mixolydian to use modal modulation.'));
  const jazz = style === 'jazz';
  const DEG = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6];
  const ds = dset(N);
  const mk = (s, q) => { const e = ds.find(x => x.s === s && x.q === q); return mkChord(dg(N, DEG[s], s), jazz ? (e ? e.q7 : (q === 'maj' ? 'dom7' : 'min7')) : q); };
  const MN = MODES[modeOf(N)];
  let cads;
  if (isModal(N)) cads = MN.cad.map(([s, q, w, name]) => ({ ch: mk(s, q), w, name }));
  else if (isMaj(N)) cads = [{ ch: V7(N, style), w: 1, name: 'V7' }, { ch: mk(5, 'maj'), w: 0.8, name: 'IV' }];
  else cads = [{ ch: mk(10, 'maj'), w: 1, name: '♭VII' }, { ch: mk(8, 'maj'), w: 0.9, name: '♭VI' }];
  const main = cads[0];
  const sameTonic = kpc(O) === kpc(N);
  const sameSet = !sameTonic && mod(keySig(O) - keySig(N), 12) === 0;
  const piv = cads.find(c => isDiatonic(O, c.ch, true));
  const Tn = o => T(N, style, o);
  const chords = [clone(dep)];
  let kind, P = null;
  if (sameTonic) {
    kind = 'parallel';
    const mixo = modeOf(N) === 'mixolydian';
    chords.push(clone(main.ch, { tags: ['調式特徵和弦'] }));
    if (mixo) chords.push(mk(5, 'maj'));
    chords.push(Tn(), clone(main.ch), Tn());
  } else if (piv) {
    kind = sameSet ? 'relative' : 'pivot';
    P = clone(piv.ch, { zone: 'pivot', tags: ['樞紐和弦', '調式特徵和弦'] });
    chords.push(P, Tn(), clone(main.ch), Tn());
  } else {
    kind = 'shift';
    chords.push(Tn({ tags: ['新調式直接開始'] }), clone(main.ch, { tags: ['調式特徵和弦'] }), Tn());
  }
  const color = MN.color ? nm(dg(N, MN.color[0], MN.color[1])) + '（' + MN.color[2] + '）' : null;
  const tn = sym(Tn());
  const why = {
    parallel: _tr(`主音 ${nm(N.tonic)} 不變，音階換成 ${MN.zh}${color ? '，色彩音是 ' + color : ''}。${modeOf(N) === 'mixolydian' ? '用 ♭VII–IV–I（雙重變格）' : '用 ' + main.name + '（' + sym(main.ch) + '）→ ' + tn + ' 的調式終止'}進入，再反覆特徵和弦讓耳朵記住新色彩。`, `Keep the tonic ${nm(N.tonic)} and switch the scale to ${isModal(N) ? MN.zh : (isMaj(N) ? 'major' : 'minor')}${color ? ', color note ' + color : ''}. Enter with ${modeOf(N) === 'mixolydian' ? '♭VII–IV–I (double plagal)' : main.name + ' (' + sym(main.ch) + ') → ' + tn + ' as a modal cadence'}, then repeat the color chord so the ear remembers the new color.`),
    relative: _tr(`兩個調式用同一組音（${sigStr(keySig(N))}），只換中心音：把 ${P ? sym(P) : ''} 當成 ${keyName(N)} 的 ${piv ? piv.name : ''}，再用 ${main.name}–${tn} 反覆站穩新主音。`, `Both modes use the same notes (${sigStr(keySig(N))}) and only the center changes: treat ${P ? sym(P) : ''} as ${piv ? piv.name : ''} of ${keyName(N)}, then repeat ${main.name}–${tn} to settle on the new tonic.`),
    pivot: _tr(`${P ? sym(P) : ''} 在原調是自然和弦，在 ${keyName(N)} 是特徵和弦 ${piv ? piv.name : ''}，一出現就帶出新調式的色彩。`, `${P ? sym(P) : ''} is diatonic in the old key and the color chord ${piv ? piv.name : ''} of ${keyName(N)}, so it brings in the new mode’s color at once.`),
    shift: _tr(`兩個調式沒有共用的特徵和弦，就把整個調式平移過去（像〈So What〉從 D Dorian 升半音到 E♭ Dorian），再用 ${main.name}–${tn} 反覆站穩。`, `The modes share no color chord, so shift the whole mode (like “So What” moving from D Dorian up a half step to E♭ Dorian), then repeat ${main.name}–${tn} to settle.`)
  }[kind];
  return { id: 'modal', ok: true, stars: 3, chords, why, modalKind: kind, color };
}

/* ---------- registry & orchestration ---------- */
const METHODS = [
  ['pivot', '共同和弦轉調', 'Pivot chord', genPivot],
  ['chromatic', '半音化共同和弦', 'Chromatic pivot', genChromatic],
  ['secdom', '屬和弦導入', 'Dominant approach', genSecDom],
  ['commontone', '共同音轉調', 'Common-tone', genCommonTone],
  ['direct', '直接轉調', 'Direct / phrase', genDirect],
  ['dim7', '減七和弦等音轉調', 'Enharmonic °7', genDim7],
  ['ger6', '德國增六等音轉調', 'Enharmonic Ger⁺⁶', genGer6],
  ['sequence', '序進轉調', 'Sequential', genSequence],
  ['mario', '♭VI–♭VII–I 衝刺', 'Aeolian cadence', genMario],
  ['coltrane', 'Coltrane 大三度循環', 'Coltrane changes', genColtrane],
  ['modal', '調式轉調', 'Modal modulation', genModal]
];
const ORDER = METHODS.map(m => m[0]);
const LEVEL = { pivot: 'common', secdom: 'common', direct: 'common', commontone: 'advanced', mario: 'advanced', chromatic: 'advanced', dim7: 'advanced', ger6: 'advanced', sequence: 'advanced', coltrane: 'advanced', modal: 'advanced' };

function readable(n) {
  const awkward = Math.abs(n.acc) >= 2 || (n.acc === -1 && (n.L === 0 || n.L === 3)) || (n.acc === 1 && (n.L === 2 || n.L === 6));
  if (!awkward) return n;
  const p = pc(n); let best = n;
  for (const dL of [-1, 1]) { const m = spell(n.L + dL, p); if (Math.abs(m.acc) < Math.abs(best.acc)) best = m; }
  return best;
}
function simplify(c, k) {
  if (c.keepSpell || c.respell || c.q === 'ger6' || isDiatonic(k, c)) return c;
  const r = readable(c.root);
  if (sameNote(r, c.root)) return c;
  const n = mkChord(r, c.q);
  const br = c.bassRole;
  return Object.assign({}, c, { root: n.root, tones: n.tones, bassRole: br, simplified: nm(c.root) });
}
function finalize(cx, res) {
  const { O, N } = cx;
  const kept = [];
  for (const c of res.chords) {
    const p = kept[kept.length - 1];
    if (p && pcsKey(p) === pcsKey(c) && pc(p.root) === pc(c.root) && pc(bassNote(p)) === pc(bassNote(c))) {
      if (p.zone !== c.zone && c.zone !== 'old') p.zone = 'pivot';
      c.tags.forEach(t => { if (!p.tags.includes(t)) p.tags.push(t); });
      continue;
    }
    kept.push(c);
  }
  res.chords = kept;
  for (const c of res.chords) {
    if (c.zone !== 'new' && !c.labels.old) c.labels.old = label(O, c);
    if (c.zone !== 'old' && !c.labels.new) c.labels.new = label(N, c);
    if (c.zone === 'old') delete c.labels.new;
    if (c.zone === 'new') delete c.labels.old;
    if (c.q === 'maj' && rnBase(c.zone === 'new' ? N : O, c.root, c.q).txt === '♭II' && !c.tags.includes('拿坡里和弦')) c.tags.push('拿坡里和弦');
  }
  res.chords = res.chords.map(c => c.isDepRaw ? c : simplify(c, c.zone === 'old' ? O : N));
  res.chords[0].isDep = true;
  return res;
}

function generateAll(cx) {
  const out = [];
  for (const [id, name, en, fn] of METHODS) {
    let r;
    try { r = fn(cx); } catch (e) { r = fail(id, _tr('產生時發生錯誤：', 'Generation error: ') + e.message); }
    r.name = _tr(name, NAME_EN[id] || en); r.en = (I18 && I18.lang === 'en') ? '' : en; r.level = LEVEL[id];
    if (r.ok) {
      finalize(cx, r);
      const sc = scoreMethod(cx, r);
      r.score = sc.total; r.parts = sc.parts; r.stars = sc.stars;
    } else { r.score = 0; r.stars = 0; }
    out.push(r);
  }
  const sig = r => r.chords.slice(1).map(sym).join(' ');
  const seen = {};
  for (const r of out) {
    if (!r.ok) continue;
    const s = sig(r);
    if (seen[s]) r.dupOf = seen[s]; else seen[s] = r.name;
  }
  out.sort((a, b) => (b.ok - a.ok) || (b.score - a.score) || (ORDER.indexOf(a.id) - ORDER.indexOf(b.id)));
  return out;
}

/* ---------- intro / departure / user progressions ---------- */
function depChord(O, which, style) {
  const j = style === 'jazz';
  if (isModal(O)) { const e = dset(O)[{ I: 0, IV: 3, V: 4, vi: 5 }[which] || 0]; return mkChord(dg(O, e.d, e.s), j ? e.q7 : e.q, { zone: 'old' }); }
  const M = isMaj(O);
  const map = M ? { I: [0, 0, j ? 'maj7' : 'maj'], IV: [3, 5, j ? 'maj7' : 'maj'], V: [4, 7, 'dom7'], vi: [5, 9, j ? 'min7' : 'min'] }
                : { I: [0, 0, j ? 'min7' : 'min'], IV: [3, 5, j ? 'min7' : 'min'], V: [4, 7, 'dom7'], vi: [5, 8, j ? 'maj7' : 'maj'] };
  const [d, s, q] = map[which] || map.I;
  return mkChord(dg(O, d, s), q, { zone: 'old', fnD: which === 'V' });
}
function introChords(O, style) {
  if (isModal(O)) { const ds = dset(O); return MODES[O.modal].intro.map(i => { const e = ds[i]; return mkChord(dg(O, e.d, e.s), style === 'jazz' ? e.q7 : e.q, { zone: 'old', intro: true }); }); }
  const M = isMaj(O);
  let spec;
  if (style === 'classical') spec = M ? [[0, 0, 'maj'], [3, 5, 'maj'], [4, 7, 'dom7']] : [[0, 0, 'min'], [3, 5, 'min'], [4, 7, 'dom7']];
  else if (style === 'jazz') spec = M ? [[0, 0, 'maj7'], [5, 9, 'min7'], [1, 2, 'min7'], [4, 7, 'dom7']] : [[0, 0, 'min7'], [3, 5, 'min7'], [1, 2, 'm7b5'], [4, 7, 'dom7b9']];
  else spec = M ? [[0, 0, 'maj'], [5, 9, 'min'], [3, 5, 'maj'], [4, 7, 'maj']] : [[0, 0, 'min'], [5, 8, 'maj'], [2, 3, 'maj'], [6, 10, 'maj']];
  return spec.map(([d, s, q]) => mkChord(dg(O, d, s), q, { zone: 'old', intro: true, fnD: d === 4 && Q[q].up }));
}
const SUFMAP = [
  [/^(maj7|M7|Δ7|Δ|ma7|maj)$/, 'maj7'], [/^(maj9|M9|Δ9)$/, 'maj9'], [/^(m7b5|m7♭5|ø7|ø|-7b5|min7b5)$/, 'm7b5'],
  [/^(dim7|°7|o7)$/, 'dim7'], [/^(dim|°|o)$/, 'dim'], [/^(m9|min9|-9)$/, 'min9'], [/^(m7|min7|-7)$/, 'min7'],
  [/^(m6|min6|-6)$/, 'min6'], [/^(m|min|-)$/, 'min'], [/^(7sus4|7sus)$/, 'sus47'], [/^(sus4|sus)$/, 'sus4'],
  [/^sus2$/, 'sus2'], [/^(add9|add2|2)$/, 'add9'], [/^(7b9|7♭9)$/, 'dom7b9'], [/^13$/, 'dom13'], [/^9$/, 'dom9'],
  [/^7$/, 'dom7'], [/^6$/, 'maj6'], [/^(aug|\+|\+5)$/, 'aug'], [/^$/, 'maj']
];
function parseNoteTok(s) {
  const m = /^([A-Ga-g])(##|bb|#|b|♯|♭)?/.exec(s);
  if (!m) return null;
  const L = LET.indexOf(m[1].toUpperCase());
  const a = { '#': 1, '♯': 1, b: -1, '♭': -1, '##': 2, bb: -2 }[m[2] || ''] || 0;
  return { n: note(L, a), rest: s.slice(m[0].length) };
}
function parseProgression(text) {
  const toks = text.replace(/[|,，、]/g, ' ').split(/\s+/).filter(Boolean).filter(t => t !== '-' && t !== '–');
  const chords = [], errors = [];
  for (const tok of toks) {
    const [main, bassTxt] = tok.split('/');
    const r = parseNoteTok(main);
    if (!r) { errors.push(tok); continue; }
    const suf = r.rest.replace(/[()]/g, '');
    const hit = SUFMAP.find(([re]) => re.test(suf));
    if (!hit) { errors.push(tok); continue; }
    const c = mkChord(r.n, hit[1], { zone: 'old', user: true });
    if (bassTxt) {
      const b = parseNoteTok(bassTxt);
      if (!b) { errors.push(tok); continue; }
      const t = c.tones.find(t => pc(t.n) === pc(b.n));
      if (t) c.bassRole = t.role; else { errors.push(tok); continue; }
    }
    chords.push(c);
  }
  return { chords, errors };
}
function respellToKey(c, k) {
  const sc = scale(k, isMaj(k) ? null : 'harmonic');
  const hit = sc.find(n => pc(n) === pc(c.root));
  if (!hit || sameNote(hit, c.root)) return c;
  const c2 = mkChord(hit, c.q, { zone: c.zone, user: c.user });
  const b = bassNote(c); const t = c2.tones.find(t => pc(t.n) === pc(b)); if (t) c2.bassRole = t.role;
  return c2;
}
function detectKey(chords) {
  let best = null;
  for (let p = 0; p < 12; p++) for (const mode of ['major', 'minor']) {
    const k = defaultKey(p, mode); let sc = 0;
    const scPcs = scale(k, mode === 'minor' ? 'harmonic' : null).map(pc);
    for (const c of chords) {
      if (isDiatonic(k, c, true)) sc += 2; else if (scPcs.includes(pc(c.root))) sc += 0.4; else sc -= 1.2;
    }
    const isTon = c => pc(c.root) === p && (mode === 'major' ? TRI[c.q] === 'maj' : TRI[c.q] === 'min');
    if (chords.length) { if (isTon(chords[0])) sc += 2; if (isTon(chords[chords.length - 1])) sc += 1.5; }
    if (mode === 'minor') sc -= 0.3;
    if (!best || sc > best.sc) best = { k, sc };
  }
  return best ? best.k : null;
}
function transposeTo(c, O, N) {
  const e = diatonicEntry(O, c);
  if (e) {
    const ents = dset(N).filter(x => x.d === e.d);
    let pick = ents[0];
    if (ents.length > 1) {
      const wantUp = TRI[c.q] === 'maj' || TRI[c.q] === 'sus';
      pick = ents.find(x => (x.q === 'maj') === wantUp && !x.rare) || ents.find(x => !x.rare) || ents[0];
      if (e.d === 6) pick = ents.find(x => x.q === (TRI[c.q] === 'dim' ? 'dim' : 'maj')) || pick;
    }
    let root = dg(N, pick.d, pick.s);
    if (!isMaj(O) && isMaj(N) && e.d === 6 && TRI[c.q] === 'maj') { root = dg(N, 6, 10); pick = { q: 'maj', q7: 'dom7', d: 6, s: 10 }; }
    let q;
    if (SEV[c.q]) q = pick.q7; else if (TRI[c.q] === e.q && c.q !== e.q) q = (c.q === 'add9' && pick.q === 'maj') ? 'add9' : (c.q === 'sus4' || c.q === 'sus2') ? c.q : pick.q;
    else q = pick.q;
    if (c.q === 'dom9' || c.q === 'dom13' || c.q === 'dom7b9') q = pick.q === 'maj' ? c.q : pick.q7;
    const n = mkChord(root, q, { zone: 'new', tail: true });
    const bt = c.tones.find(t => t.role === c.bassRole);
    if (bt && n.tones.find(t => t.role === bt.role)) n.bassRole = bt.role;
    return n;
  }
  const d = mod(c.root.L - O.tonic.L, 7), s = mod(pc(c.root) - kpc(O));
  const n = mkChord(spell(N.tonic.L + d, kpc(N) + s), c.q, { zone: 'new', tail: true });
  n.bassRole = c.bassRole;
  return n;
}

/* ---------- voice leading ---------- */
const RANGE = { B: [38, 60], T: [48, 67], A: [55, 74], S: [60, 79] };
function roleMap(c) { const m = {}; c.tones.forEach(t => { const p = pc(t.n); if (!(p in m)) m[p] = t.role; }); return m; }
function genCands(c, relaxed) {
  const tones = c.tones;
  const all = [...new Set(tones.map(t => pc(t.n)))];
  const roles = roleMap(c);
  const req = new Set();
  const REQ = relaxed ? ['3', '7', '+6'] : ['3', '4', '2', '7', '+6', '9', '♭9', '13', '6'];
  tones.forEach(t => { if (REQ.includes(t.role)) req.add(pc(t.n)); });
  if (!relaxed && tones.length === 3) all.forEach(p => req.add(p));
  if (!relaxed && ['dim7', 'm7b5', 'ger6'].includes(c.q)) all.forEach(p => req.add(p));
  const bassPcs = c.flexBass ? all : [pc(bassNote(c))];
  if (!c.flexBass && pc(bassNote(c)) !== pc(c.root)) req.add(pc(c.root));
  const pick = (lo, hi) => { const a = []; for (let m = lo; m <= hi; m++) if (all.includes(mod(m))) a.push(m); return a; };
  const Bs = []; for (let m = RANGE.B[0]; m <= RANGE.B[1]; m++) if (bassPcs.includes(mod(m))) Bs.push(m);
  const Ts = pick(...RANGE.T), As = pick(...RANGE.A), Ss = pick(...RANGE.S);
  const dom = c.fnD || isDomQ(c.q);
  const out = [];
  for (const b of Bs) for (const t of Ts) {
    if (t <= b || t - b > 24) continue;
    for (const a of As) {
      if (a <= t || a - t > 12) continue;
      for (const s of Ss) {
        if (s <= a || s - a > 12) continue;
        const v = [b, t, a, s];
        const pv = v.map(m => mod(m));
        let ok = true;
        for (const p of req) if (!pv.includes(p)) { ok = false; break; }
        if (!ok) continue;
        const cnt = {}; pv.forEach(p => { cnt[p] = (cnt[p] || 0) + 1; });
        let pen = 0;
        for (const p in cnt) {
          if (cnt[p] < 2) continue;
          const r = roles[p];
          if (['7', '+6', '♭9', '9', '13'].includes(r)) { ok = false; break; }
          if (r === '3') pen += dom ? 9 : (Q[c.q] && Q[c.q].up ? 2 : 0.6);
          if (r === '5') pen += 0.4;
          if (cnt[p] > 2) pen += 3;
        }
        if (!ok) continue;
        if (b < 48 && t - b < 7) pen += 2.5;
        if (t - b < 3) pen += 1.5;
        out.push({ v, pen });
      }
    }
  }
  out.sort((x, y) => x.pen - y.pen);
  return out.slice(0, 320);
}
function trans(p, cur, pch, cch) {
  let cost = 0;
  const w = [0.35, 1, 1, 1.25];
  for (let i = 0; i < 4; i++) cost += w[i] * Math.abs(cur[i] - p[i]);
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    const i1 = mod(p[j] - p[i]), i2 = mod(cur[j] - cur[i]);
    if ((i1 === 7 && i2 === 7) || (i1 === 0 && i2 === 0)) {
      const di = cur[i] - p[i], dj = cur[j] - p[j];
      if (di !== 0 && dj !== 0 && Math.sign(di) === Math.sign(dj)) cost += (i === 0 && j === 3) ? 9 : (i === 0 || j === 3) ? 6 : 4;
    }
  }
  const ds = Math.abs(cur[3] - p[3]); if (ds > 7) cost += (ds - 7) * 1.3;
  for (let i = 1; i < 3; i++) { const d = Math.abs(cur[i] - p[i]); if (d > 7) cost += (d - 7) * 0.8; }
  if (pch.id !== cch.id && pcsKey(pch) !== pcsKey(cch)) {
    const rp = roleMap(pch);
    const v5 = mod(pc(cch.root) - pc(pch.root)) === 5;
    for (let i = 1; i < 4; i++) {
      const r = rp[mod(p[i])]; const d = cur[i] - p[i];
      if (r === '7' && pch.q !== 'maj7' && pch.q !== 'maj9' && !(d === -1 || d === -2 || d === 0)) cost += 2.2;
      if (r === '3' && (pch.fnD || isDomQ(pch.q)) && v5 && d !== 1) cost += i === 3 ? 3 : 1;
      if (r === '+6' && d !== 1) cost += 2;
    }
  }
  if (cch.holdPc != null && mod(cur[3]) === cch.holdPc && cur[3] === p[3]) cost -= 6;
  return cost;
}
function voiceLead(chords) {
  if (!chords.length) return [];
  const C = chords.map(c => { let x = genCands(c, false); if (!x.length) x = genCands(c, true); if (!x.length) x = [{ v: fallbackVoicing(c), pen: 0 }]; return x; });
  let prev = C[0].map(x => x.pen + 0.18 * Math.abs(x.v[3] - 72) + 0.05 * Math.abs(x.v[0] - 48) + (chords[0].holdPc != null && mod(x.v[3]) === chords[0].holdPc ? -2 : 0));
  const back = [];
  for (let i = 1; i < C.length; i++) {
    const cur = C[i], pr = C[i - 1];
    const nc = new Array(cur.length), bk = new Array(cur.length);
    for (let k = 0; k < cur.length; k++) {
      let best = Infinity, bi = 0;
      const cv = cur[k].v;
      for (let j = 0; j < pr.length; j++) {
        const val = prev[j] + trans(pr[j].v, cv, chords[i - 1], chords[i]);
        if (val < best) { best = val; bi = j; }
      }
      nc[k] = best + cur[k].pen; bk[k] = bi;
    }
    prev = nc; back.push(bk);
  }
  let bi = 0; for (let k = 1; k < prev.length; k++) if (prev[k] < prev[bi]) bi = k;
  const res = new Array(C.length);
  for (let i = C.length - 1; i >= 0; i--) { res[i] = C[i][bi].v; if (i > 0) bi = back[i - 1][bi]; }
  return res;
}
function fallbackVoicing(c) {
  const p = chordPcs(c); const b = 48 + mod(pc(bassNote(c)) - 0);
  const up = []; let m = 60; for (const x of p) { let n = m; while (mod(n) !== x) n++; up.push(n); }
  up.sort((a, b) => a - b);
  return [b - 12 >= 38 ? b - 12 : b, up[0], up[1] || up[0] + 4, up[2] || up[0] + 7];
}
function toneAt(c, midi) { const t = c.tones.find(t => pc(t.n) === mod(midi)); return t ? t.n : spell(Math.round(mod(midi) * 7 / 12), midi); }

/* ---------- passing tones & timeline ---------- */
function ptScale(k, up) { return scale(k, isMaj(k) ? null : (up ? 'melodic' : 'natural')); }
function ownKeys(c) {
  const out = [];
  if (c.ptKey) out.push(c.ptKey);
  if (c.fnD || isDomQ(c.q)) out.push(mkKey(spell(c.root.L + 3, pc(c.root) + 5), 'major'));
  else if (TRI[c.q] === 'maj' || TRI[c.q] === 'min') out.push(mkKey(c.root, TRI[c.q] === 'maj' ? 'major' : 'minor'));
  return out;
}
function pickKey(c, nx, cx, up) {
  const zoneKey = nx.zone === 'new' ? cx.N : cx.O;
  const cands = [zoneKey, zoneKey === cx.N ? cx.O : cx.N, ...ownKeys(nx)];
  const np = chordPcs(nx), cp = chordPcs(c);
  let best = null, bs = -1;
  cands.forEach((k, i) => {
    const sp = ptScale(k, up).map(pc);
    let sc = np.filter(p => sp.includes(p)).length * 2 + cp.filter(p => sp.includes(p)).length - i * 0.01;
    if (i === 0) sc += 0.5;
    if (sc > bs) { bs = sc; best = k; }
  });
  return best;
}
function tidy(n, key) {
  const sc = scale(key, isMaj(key) ? null : 'harmonic');
  if (sc.some(x => sameNote(x, n))) return n;
  return readable(n);
}
function passing(a, b, vi, c, nx, cx, opt) {
  const d = b - a, ad = Math.abs(d); if (ad < 2) return [];
  const sgn = Math.sign(d);
  const key = pickKey(c, nx, cx, d > 0);
  const sc = ptScale(key, d > 0); const scP = sc.map(pc);
  const between = []; for (let m = a + sgn; m !== b; m += sgn) between.push(m);
  const inS = between.filter(m => scP.includes(mod(m)));
  const maxN = opt.beats >= 4 ? 3 : 2;
  const na = toneAt(c, a), nb = toneAt(nx, b);
  const scaleName = m => sc.find(n => pc(n) === mod(m));
  const chrom = m => tidy({ L: na.L, acc: na.acc + sgn }, key);
  let pick = [];
  if (ad === 2) { if (opt.chromatic) pick = [{ m: a + sgn, kind: 'chromatic', n: chrom(a + sgn) }]; }
  else if (ad <= 4) {
    if (inS.length) { const m = inS[Math.floor((inS.length - 1) / 2)]; pick = [{ m, kind: 'passing', n: scaleName(m) }]; }
    else if (opt.chromatic) pick = [{ m: a + sgn, kind: 'chromatic', n: chrom(a + sgn) }];
  } else if (ad <= 7) {
    const use = inS.length <= maxN ? inS : inS.slice(inS.length - maxN);
    pick = use.map(m => ({ m, kind: 'passing', n: scaleName(m) }));
  } else if (vi === 0) {
    const m = b - sgn; pick = [{ m, kind: 'approach', n: tidy(spell(nb.L - sgn, m), key) }];
  }
  const oldP = scale(cx.O, isMaj(cx.O) ? null : 'harmonic').map(pc).concat(scale(cx.O, 'natural').map(pc));
  const newP = ptScale(cx.N, d > 0).map(pc);
  return pick.map(p => ({ midi: p.m, kind: p.kind, name: nmo(p.n, p.m), newTone: newP.includes(mod(p.m)) && !oldP.includes(mod(p.m)) && nx.zone !== 'old' }));
}
function leadIn(a, b, nx, cx) {
  const fromAbove = a > b + 2;
  const sc = ptScale(cx.N, !fromAbove); const scP = sc.map(pc);
  const out = [];
  if (fromAbove) { for (let m = b + 1; m < b + 13 && out.length < 3; m++) if (scP.includes(mod(m))) out.unshift(m); }
  else { for (let m = b - 1; m > b - 13 && out.length < 3; m--) if (scP.includes(mod(m))) out.unshift(m); }
  const oldP = scale(cx.O, isMaj(cx.O) ? null : 'harmonic').map(pc).concat(scale(cx.O, 'natural').map(pc));
  return out.map(m => { const n = sc.find(x => pc(x) === mod(m)); return { midi: m, kind: 'leadin', name: nmo(n, m), newTone: !oldP.includes(mod(m)) }; });
}
function buildTimeline(chords, voicings, cx, opt) {
  const ev = []; const B = opt.beats;
  const sel = { none: [], bass: [0], outer: [0, 3], all: [0, 1, 2, 3] }[opt.ptMode] || [];
  const ptsBy = chords.map(() => [[], [], [], []]);
  for (let i = 0; i < chords.length; i++) {
    const t0 = i * B, v = voicings[i], c = chords[i], nx = chords[i + 1], nv = voicings[i + 1];
    for (let vi = 0; vi < 4; vi++) {
      let pt = [];
      if (nx) {
        if (vi === 3 && c.leadIn) pt = leadIn(v[3], nv[3], nx, cx);
        else if (sel.includes(vi)) pt = passing(v[vi], nv[vi], vi, c, nx, cx, opt);
      }
      const span = pt.length ? (B >= 4 ? Math.min(pt.length, 3) : 1) : 0;
      const ps = t0 + B - span;
      const n = toneAt(c, v[vi]);
      ev.push({ t: t0, dur: ps - t0, midi: v[vi], voice: vi, kind: 'chord', ci: i, name: nmo(n, v[vi]) });
      pt.forEach((p, k) => {
        const each = span / pt.length;
        ev.push({ t: ps + k * each, dur: each, midi: p.midi, voice: vi, kind: p.kind, ci: i, name: p.name, newTone: p.newTone });
      });
      ptsBy[i][vi] = pt;
    }
  }
  return { events: ev, pts: ptsBy, beats: chords.length * B };
}

/* ---------- key relationship ---------- */
const IVN = ['同度', '小二度', '大二度', '小三度', '大三度', '完全四度', '三全音', '完全五度', '小六度', '大六度', '小七度', '大七度'];
function relation(O, N) {
  const up = mod(kpc(N) - kpc(O));
  const so = keySig(O), sn = keySig(N);
  let df = sn - so; while (df > 6) df -= 12; while (df < -6) df += 12;
  const tags = [];
  const sameTonicDiff = up === 0 && modeOf(O) !== modeOf(N);
  if (sameTonicDiff) tags.push(isModal(O) || isModal(N) ? _tr('同主音、不同調式', 'same tonic, different mode') : _tr('平行調（同主音）', 'parallel key (same tonic)'));
  if ((isMaj(O) && !isMaj(N) && up === 9) || (!isMaj(O) && isMaj(N) && up === 3)) tags.push(_tr('關係調', 'relative key'));
  if (O.mode === N.mode && up === 7) tags.push(_tr('屬調', 'dominant key'));
  if (O.mode === N.mode && up === 5) tags.push(_tr('下屬調', 'subdominant key'));
  const close = Math.abs(df) <= 1;
  if (!sameTonicDiff) tags.unshift(close ? _tr('近系調', 'closely related') : _tr('遠系調', 'distant key'));
  if ((isModal(O) || isModal(N)) && up !== 0 && mod(so - sn, 12) === 0) tags.push(_tr('同一組音（關係調式）', 'same notes (relative mode)'));
  if (O.mode === N.mode && [3, 4, 8, 9].includes(up) && !close) tags.push(_tr('半音中音關係', 'chromatic mediant'));
  if (O.mode === N.mode && (up === 1 || up === 2)) tags.push(_tr('流行歌常見升調', 'common pop key lift'));
  if (up === 6) tags.push(_tr('三全音（五度圈最遠）', 'tritone (farthest on the circle)'));
  const so7 = scale(O, isMaj(O) ? null : 'harmonic'), sn7 = scale(N, isMaj(N) ? null : 'harmonic');
  const oP = so7.map(pc), nP = sn7.map(pc);
  const addedN = sn7.filter(n => !oP.includes(pc(n))), removedN = so7.filter(n => !nP.includes(pc(n)));
  const added = addedN.map(nm), removed = removedN.map(nm), addedPcs = addedN.map(pc);
  const nAll = new Set(isModal(N) || isMaj(N) ? nP : [...scale(N, 'natural'), ...scale(N, 'harmonic'), ...scale(N, 'melodic')].map(pc));
  const scoreRemoved = so7.filter(n => !nAll.has(pc(n))).map(n => ({ p: pc(n), n: nm(n) }));
  const common = so7.filter(n => nP.includes(pc(n))).length;
  const down = mod(-up);
  const color = isModal(N) ? { name: MODES[N.modal].color[2], note: nm(dg(N, MODES[N.modal].color[0], MODES[N.modal].color[1])), mode: MODES[N.modal].zh } : null;
  return { up, upName: _tr(IVN[up], IVN_EN[up]), downName: _tr(IVN[down], IVN_EN[down]), sigO: so, sigN: sn, fifthsDist: df, tags, close, added, removed, common, color, addedPcs, scoreRemoved };
}

/* ---------- MIDI file ---------- */
function toMidi(events, bpm) {
  const ppq = 480, evs = [];
  for (const e of events) {
    const on = Math.round(e.t * ppq), off = Math.max(on + 1, Math.round((e.t + e.dur) * ppq) - 1);
    const vel = e.kind === 'chord' ? (e.voice === 0 ? 86 : 70) : 62;
    evs.push([on, 1, e.midi, vel]); evs.push([off, 0, e.midi, 0]);
  }
  evs.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const vlq = n => { const a = [n & 0x7f]; while ((n >>= 7)) a.unshift((n & 0x7f) | 0x80); return a; };
  const tempo = Math.round(60000000 / bpm);
  const tr = [0, 0xFF, 0x51, 0x03, (tempo >> 16) & 255, (tempo >> 8) & 255, tempo & 255, 0, 0xC0, 0x04];
  let last = 0;
  for (const [t, on, m, v] of evs) { tr.push(...vlq(Math.max(0, t - last)), on ? 0x90 : 0x80, m, v); last = Math.max(last, t); }
  tr.push(0, 0xFF, 0x2F, 0x00);
  const L = tr.length;
  return new Uint8Array([0x4D, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, (ppq >> 8) & 255, ppq & 255,
    0x4D, 0x54, 0x72, 0x6B, (L >>> 24) & 255, (L >>> 16) & 255, (L >>> 8) & 255, L & 255, ...tr]);
}

const API = {
  LET, NAT, mod, note, pc, spell, nm, nmo, accStr, fifths, sameNote, octOf,
  mkKey, isMaj, kpc, keyName, keyTag, keySig, sigStr, defaultKey, altKey, scale, dg,
  Q, QNAME, mkChord, mkGer6, clone, bassNote, chordPcs, pcsKey, samePcs, sym, roman, label, isDiatonic, secondaryLabel,
  METHODS, generateAll, depChord, introChords, parseProgression, respellToKey, detectKey, transposeTo,
  voiceLead, buildTimeline, relation, toMidi, toneAt, ROLE_ZH, cadence, T, V7,
  scoreMethod, recList, vlDist, SCORE_W, STAR_CUT, MODES, isModal, modeOf, LEVEL, tr: _tr, NAME_EN
};
if (typeof module !== 'undefined' && module.exports) module.exports = API; else G.ME = API;
})(typeof window !== 'undefined' ? window : globalThis);
