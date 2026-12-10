/* 調調助手 — UI, playback and export */
(function () {
'use strict';
const I = window.I18N;
const L = (tw, en) => I.tr(tw, en);
const isEN = () => I.lang === 'en';
const LETTERS_IDX = lab => 'CDEFGAB'.indexOf(lab[0].toUpperCase());
const KV = (o, f) => { const v = o[f]; if (I.lang === 'en') { const e = o.i18nEn && o.i18nEn[f]; return e != null ? e : v; } return I.lang === 'cn' && typeof v === 'string' ? I.toSC(v) : v; };
const KA = (o, f) => { const v = o[f]; if (I.lang === 'en') { const e = o.i18nEn && o.i18nEn[f]; return e != null ? e : v; } return I.lang === 'cn' && Array.isArray(v) ? v.map(x => I.toSC(x)) : v; };
const QNAME_EN = { maj: 'major triad', min: 'minor triad', dim: 'diminished triad', aug: 'augmented triad', sus4: 'sus4 chord', sus2: 'sus2 chord', add9: 'add9 chord', maj6: 'major sixth', min6: 'minor sixth', dom7: 'dominant seventh', maj7: 'major seventh', min7: 'minor seventh', m7b5: 'half-diminished seventh', dim7: 'diminished seventh', sus47: 'dominant 7sus4', dom9: 'dominant ninth', dom7b9: 'dominant 7♭9', dom13: 'dominant thirteenth', maj9: 'major ninth', min9: 'minor ninth', ger6: 'German sixth' };
const TAG_EN = { '樞紐': 'pivot', '等音改拼': 'respelled', '新樂句': 'new phrase', '三全音代理': 'tritone sub', '終止六四': 'cadential 6/4', '借用 iv': 'borrowed iv', '共同音樞紐': 'common-tone hinge', '等音': 'enharmonic', '序進起點': 'sequence start', '暫時主和弦': 'temporary tonic', '調式特徵和弦': 'modal color chord', '新調式直接開始': 'new mode starts', '拿坡里和弦': 'Neapolitan', '抵達新調': 'arrival', '借用和弦': 'borrowed', '次屬和弦': 'secondary dominant', '旋律小音階': 'melodic minor', 'ii': 'ii' };
const starsEN = () => { const c = M.STAR_CUT; return `Stars use one shared set of cutoffs: ${c[0]}+ = 5★, ${c[1]}–${c[0] - 1} = 4★, ${c[2]}–${c[1] - 1} = 3★, ${c[3]}–${c[2] - 1} = 2★, below ${c[3]} = 1★. The cutoffs come from measuring 15,336 key-pair × style combinations (139,950 method results): the top 20% get 5★, the next 30% 4★, then 25% 3★, 15% 2★ and the bottom 10% 1★.`; };
const STARS_TXT = () => (isEN() ? starsEN() : L(KB.scoring.stars));

const M = window.ME, KB = window.KB;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mod = M.mod;

const TONICS = {
  major: [[0, 0], [0, 1], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, -1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0], [0, -1]],
  minor: [[0, 0], [0, 1], [1, 0], [1, 1], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, -1], [5, 0], [5, 1], [6, -1], [6, 0]]
};
const CADS_SRC = [['V7', 'V7 → I', 'V7 → I'], ['iiV', 'ii – V7 – I', 'ii – V7 – I'], ['subV', 'ii – ♭II7 – I（三全音代理）', 'ii – ♭II7 – I (tritone sub)'], ['cad64', 'I⁶₄ – V7 – I（古典）', 'I⁶₄ – V7 – I (classical)'], ['sus4', 'V7sus4 – V7 – I（流行）', 'V7sus4 – V7 – I (pop)'], ['ivV', 'iv – V7 – I（流行、敬拜）', 'iv – V7 – I (pop, worship)']];
const DEP_LAB = { major: { I: 'I 主和弦', IV: 'IV 下屬和弦', V: 'V 屬和弦（半終止）', vi: 'vi 關係小調和弦' }, minor: { I: 'i 主和弦', IV: 'iv 下屬和弦', V: 'V 屬和弦（半終止）', vi: 'VI 關係大調和弦' } };
const VOICE_SRC = [['B 男低', 'B bass'], ['T 男高', 'T tenor'], ['A 女低', 'A alto'], ['S 女高', 'S soprano']];
const VOICEN = vi => L(VOICE_SRC[vi][0], VOICE_SRC[vi][1]);
const KIND_SRC = { passing: ['經過音', 'passing tone'], chromatic: ['半音經過音', 'chromatic passing tone'], approach: ['半音趨近音', 'chromatic approach tone'], leadin: ['旋律引句', 'melodic lead-in'] };
const KINDN = k => (KIND_SRC[k] ? L(KIND_SRC[k][0], KIND_SRC[k][1]) : '');
const DEMO = {
  pivot: [[0, 0, 'major'], [4, 0, 'major']], parallel: [[0, 0, 'major'], [0, 0, 'minor']],
  modal: [[0, 0, 'major'], [0, 0, 'mixolydian']], modalshift: [[1, 0, 'dorian'], [2, -1, 'dorian']], modalcenter: [[0, 0, 'major'], [1, 0, 'dorian']],
  chromatic: [[0, 0, 'major'], [2, -1, 'major']], neapolitan: [[0, 0, 'major'], [5, -1, 'major']],
  secdom: [[0, 0, 'major'], [1, 0, 'major']], direct: [[0, 0, 'major'], [2, -1, 'major']],
  truck: [[0, 0, 'major'], [1, -1, 'major']], melodic: [[0, 0, 'major'], [1, 0, 'major']],
  commontone: [[0, 0, 'major'], [5, -1, 'major']], dim7: [[0, 0, 'major'], [3, 1, 'major']],
  ger6: [[0, 0, 'major'], [6, 0, 'major']], sequence: [[0, 0, 'major'], [2, -1, 'major']],
  mario: [[0, 0, 'major'], [2, 0, 'major']], coltrane: [[0, 0, 'major'], [2, 0, 'major']]
};
const RELATED = {};
KB.methods.forEach(k => { (RELATED[k.app] = RELATED[k.app] || []).push(k.id); });
const KBM = {}; KB.methods.forEach(k => { KBM[k.id] = k; });

const S = {
  from: [0, 0, 'major'], to: [1, 0, 'major'], dep: 'I', prog: null, style: 'pop', cad: 'V7', pt: 'outer',
  chrom: true, intro: true, confirm: true, lead: true, tail: true, beats: 4, bpm: 96, timbre: 'ep', sel: null, pinned: false, adv: true, openRoll: false, openSatb: false, openStaff: false, openSongs: false,
  groove: 'whole', drums: true, prog2: null, prog2On: false
};
const MODE_OPTS = [['major', '大調', 'major'], ['minor', '小調', 'minor'], ['dorian', 'Dorian', 'Dorian'], ['phrygian', 'Phrygian', 'Phrygian'], ['lydian', 'Lydian', 'Lydian'], ['mixolydian', 'Mixolydian', 'Mixolydian']];
const VIS = () => R.filter(r => S.adv || r.level === 'common');
const visKB = () => new Set(KB.methods.filter(k => S.adv || k.level !== 'advanced').map(k => k.id));
const keyOf = a => (a[2] === 'major' || a[2] === 'minor') ? M.mkKey(M.note(a[0], a[1]), a[2]) : M.mkKey(M.note(a[0], a[1]), M.MODES[a[2]].fam, a[2]);
const CAND = [[0, -1], [0, 0], [0, 1], [1, -1], [1, 0], [1, 1], [2, -1], [2, 0], [3, 0], [3, 1], [4, -1], [4, 0], [4, 1], [5, -1], [5, 0], [5, 1], [6, -1], [6, 0]];
const tonicList = mode => CAND.filter(([L, a]) => Math.abs(M.keySig(keyOf([L, a, mode]))) <= 7).sort((x, y) => M.pc(M.note(x[0], x[1])) - M.pc(M.note(y[0], y[1])) || x[1] - y[1]);
let R = [], CUR = null, SELR = null, POPT = null;

/* ---------- audio ---------- */
const AU = (() => {
  let ac = null, master = null, bus = null, nodes = [];
  function ctx() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0.8;
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -18; comp.ratio.value = 3; comp.attack.value = 0.005; comp.release.value = 0.2;
      master.connect(comp); comp.connect(ac.destination);
    }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not supported */ }
    if (ac.state === 'suspended') ac.resume();
    if (!bus) { bus = ac.createGain(); bus.gain.value = 1; bus.connect(master); }
    return ac;
  }
  function note(midi, t, dur, vel, timbre) {
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    const g = ac.createGain(); g.connect(bus);
    const end = t + dur;
    const osc = (type, freq, dest) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = freq; o.connect(dest); nodes.push(o); return o; };
    if (timbre === 'organ') {
      [[1, 0.55], [2, 0.25], [3, 0.1], [4, 0.05]].forEach(([h, a]) => {
        const og = ac.createGain(); og.gain.value = a; og.connect(g);
        const o = osc('sine', f * h, og); o.start(t); o.stop(end + 0.25);
      });
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vel * 0.2, t + 0.03);
      g.gain.setValueAtTime(vel * 0.2, Math.max(t + 0.031, end));
      g.gain.linearRampToValueAtTime(0, end + 0.1);
    } else if (timbre === 'bass') {
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.connect(g);
      lp.frequency.setValueAtTime(1100, t); lp.frequency.exponentialRampToValueAtTime(380, t + 0.22);
      const o = osc('triangle', f, lp), o2 = osc('sine', f, lp);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vel * 0.6, t + 0.008);
      g.gain.exponentialRampToValueAtTime(vel * 0.32, t + Math.min(0.18, Math.max(0.02, dur)));
      g.gain.setTargetAtTime(0.0001, Math.max(t + 0.02, end), 0.05);
      [o, o2].forEach(x => { x.start(t); x.stop(end + 0.35); });
    } else if (timbre === 'pluck') {
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2; lp.connect(g);
      lp.frequency.setValueAtTime(Math.min(9000, f * 9), t);
      lp.frequency.exponentialRampToValueAtTime(Math.max(220, f * 1.6), t + 0.45);
      const o = osc('sawtooth', f, lp); const o2 = osc('triangle', f * 1.003, lp);
      const life = Math.min(2.2, dur + 0.8);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vel * 0.2, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0006, t + life);
      [o, o2].forEach(x => { x.start(t); x.stop(t + life + 0.05); });
    } else {
      const car = osc('sine', f, g);
      const mg = ac.createGain(); mg.connect(car.frequency);
      const mo = osc('sine', f, mg);
      mg.gain.setValueAtTime(f * 1.5, t); mg.gain.exponentialRampToValueAtTime(f * 0.06 + 1, t + 0.8);
      const bg = ac.createGain(); bg.connect(g);
      const bell = osc('sine', f * 4.01, bg);
      bg.gain.setValueAtTime(vel * 0.06, t); bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      const a = t + 0.006, d = Math.max(a + 0.02, Math.min(t + 0.45, end));
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vel * 0.3, a);
      g.gain.exponentialRampToValueAtTime(vel * 0.12, d);
      if (end > d + 0.02) g.gain.setTargetAtTime(vel * 0.05, d, 1.3);
      g.gain.setTargetAtTime(0.0001, Math.max(d, end), 0.09);
      [car, mo, bell].forEach(x => { x.start(t); x.stop(Math.max(d, end) + 0.7); });
    }
  }
  let noise = null;
  function noiseBuf() {
    if (!noise) { const len = ac.sampleRate; noise = ac.createBuffer(1, len, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; }
    return noise;
  }
  function drum(inst, t, vel) {
    const burst = (type, freq, q, dec, lvl) => {
      const g = ac.createGain(); g.connect(bus);
      const s = ac.createBufferSource(); s.buffer = noiseBuf();
      const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = freq; if (q) fl.Q.value = q;
      s.connect(fl); fl.connect(g);
      g.gain.setValueAtTime(lvl, t); g.gain.exponentialRampToValueAtTime(0.0006, t + dec);
      s.start(t, Math.random() * 0.5); s.stop(t + dec + 0.03); nodes.push(s);
    };
    const tone = (type, f0, f1, dec, lvl) => {
      const g = ac.createGain(); g.connect(bus);
      const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dec * 0.45);
      o.connect(g); g.gain.setValueAtTime(lvl, t); g.gain.exponentialRampToValueAtTime(0.0006, t + dec);
      o.start(t); o.stop(t + dec + 0.03); nodes.push(o);
    };
    switch (inst) {
      case 'kick': tone('sine', 140, 46, 0.34, vel * 0.95); break;
      case 'snare': burst('bandpass', 1900, 0.7, 0.17, vel * 0.5); tone('triangle', 210, 0, 0.09, vel * 0.25); break;
      case 'ghost': burst('bandpass', 1900, 0.7, 0.08, vel * 0.12); break;
      case 'hat': burst('highpass', 7500, 0, 0.045, vel * 0.22); break;
      case 'hatFoot': burst('highpass', 6500, 0, 0.06, vel * 0.14); break;
      case 'ride': burst('bandpass', 6200, 1.2, 0.4, vel * 0.16); break;
      case 'crash': burst('highpass', 4500, 0, 1.2, vel * 0.22); break;
      case 'rim': burst('bandpass', 2600, 4, 0.045, vel * 0.5); break;
      case 'shaker': burst('highpass', 9000, 0, 0.05, vel * 0.1); break;
      case 'tamb': burst('highpass', 8000, 0, 0.13, vel * 0.14); break;
    }
  }
  function stopAll() {
    if (!ac || !bus) return;
    const old = bus, oldNodes = nodes; nodes = [];
    const now = ac.currentTime;
    old.gain.cancelScheduledValues(now); old.gain.setValueAtTime(old.gain.value, now); old.gain.setTargetAtTime(0, now, 0.015);
    setTimeout(() => { oldNodes.forEach(o => { try { o.stop(); } catch (e) { /* already stopped */ } }); try { old.disconnect(); } catch (e) { /* ignore */ } }, 160);
    bus = ac.createGain(); bus.gain.value = 1; bus.connect(master);
  }
  return { ctx, note, drum, stopAll, now: () => (ac ? ac.currentTime : 0) };
})();

/* ---------- helpers ---------- */
function symHTML(c) {
  const b = M.bassNote(c); const q = M.Q[c.q].sym;
  return esc(M.nm(c.root)) + (q ? `<small>${esc(q)}</small>` : '') + (M.pc(b) !== M.pc(c.root) ? `<i>/${esc(M.nm(b))}</i>` : '');
}
function uniqTones(c) { const seen = new Set(); return c.tones.filter(t => { const p = M.pc(t.n); if (seen.has(p)) return false; seen.add(p); return true; }); }
function shortTag(t) {
  let s = t;
  if (t === '樞紐和弦') s = '樞紐'; else if (t === '等音重新拼寫') s = '等音改拼'; else if (t === '新樂句直接開始') s = '新樂句'; else if (t.indexOf('從原調聽起來是 ') === 0) s = '原調的 ' + t.slice(8);
  if (!isEN()) return L(s);
  let m;
  if (TAG_EN[s]) return TAG_EN[s];
  if ((m = /^原調的 ?(.+)$/.exec(s))) return 'old key: ' + (TAG_EN[m[1]] || m[1]);
  if ((m = /^新調的(.+)$/.exec(s))) return 'new key: ' + (TAG_EN[m[1]] || m[1]);
  if ((m = /^模進第 (\d+) 組$/.exec(s))) return 'sequence ' + m[1];
  if ((m = /^(.+) 的 (ii|V7)$/.exec(s))) return m[2] + ' of ' + m[1];
  if ((m = /^暫時調中心 (.+)$/.exec(s))) return 'temp. center ' + m[1];
  return s;
}
function starHTML(n) { return '★'.repeat(n) + `<span class="e">${'★'.repeat(5 - n)}</span>`; }
function songsFor(appId) { const vk = visKB(); const ids = (RELATED[appId] || [appId]).filter(id => vk.has(id)); return KB.songs.filter(s => s.m.some(m => ids.includes(m))); }
function refLink(id) { const r = KB.refs[id]; if (!r) return ''; const t = isEN() && KB.refsEn && KB.refsEn[id] ? KB.refsEn[id] : L(r[0]); return `<a href="${esc(r[1])}" target="_blank" rel="noopener">${esc(t)}</a>`; }
function sameKey(a, b) { return M.kpc(a) === M.kpc(b) && M.modeOf(a) === M.modeOf(b); }
function fmtT(x) { return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); }
function videoHTML(s) {
  const v = s.v; if (!v) return '';
  const ve = v.i18nEn || {};
  const src = isEN() ? (ve.src || v.src) : L(v.src || '');
  const at = isEN() ? (ve.at != null ? ve.at : (/[\u3400-\u9fff]/.test(v.at || '') ? '' : v.at)) : L(v.at || '');
  const meta = (src ? `<span class="yt-src">${esc(src)}</span>` : '') + (at ? `<span class="yt-at">${L('轉調點：', 'Key change: ')}${esc(at)}</span>` : '');
  if (v.id) {
    const url = `https://www.youtube.com/watch?v=${v.id}${v.s ? '&t=' + v.s + 's' : ''}`;
    const seg = v.s != null ? (v.e ? `${fmtT(v.s)}–${fmtT(v.e)}` : L(`從 ${fmtT(v.s)} 播放`, `from ${fmtT(v.s)}`)) : L('從頭播放', 'from the start');
    return `<a class="yt" href="${url}" target="_blank" rel="noopener">▶ YouTube ${seg}</a>${meta}`;
  }
  return `<a class="yt search" href="https://www.youtube.com/results?search_query=${encodeURIComponent(v.q)}" target="_blank" rel="noopener">${L('在 YouTube 搜尋', 'Search YouTube')}</a>${meta}`;
}

/* ---------- selects ---------- */
function fillTonic(sel, arr) {
  const mode = arr[2];
  sel.innerHTML = tonicList(mode).map(([L, a]) => {
    const v = L + ',' + a;
    return `<option value="${v}"${L === arr[0] && a === arr[1] ? ' selected' : ''}>${esc(M.nm(M.note(L, a)))}</option>`;
  }).join('');
}
function fitTonic(arr) {
  const list = tonicList(arr[2]);
  if (list.some(([L, a]) => L === arr[0] && a === arr[1])) return arr;
  const p = M.pc(M.note(arr[0], arr[1]));
  const hit = list.find(([L, a]) => M.pc(M.note(L, a)) === p);
  return [hit[0], hit[1], arr[2]];
}
function syncKeySelects() {
  const mo = MODE_OPTS.filter(([v]) => S.adv || v === 'major' || v === 'minor').map(([v, l, e]) => `<option value="${v}">${esc(L(l, e))}</option>`).join('');
  $('#fromM').innerHTML = mo; $('#toM').innerHTML = mo;
  fillTonic($('#fromT'), S.from); fillTonic($('#toT'), S.to);
  $('#fromM').value = S.from[2]; $('#toM').value = S.to[2];
}
function fromDefault(k) { return [k.tonic.L, k.tonic.acc, k.modal || k.mode]; }

/* ---------- compute ---------- */
function compute() {
  const O = keyOf(S.from), N = keyOf(S.to), style = S.style;
  let intro = [], dep;
  if (S.prog && S.prog.length) {
    const uc = S.prog.map(c => M.clone(M.respellToKey(c, O), { zone: 'old', user: true }));
    dep = uc[uc.length - 1];
    intro = uc.slice(0, -1).map(c => Object.assign(c, { intro: true }));
  } else {
    dep = M.depChord(O, S.dep, style);
    if (S.intro) {
      intro = M.introChords(O, style);
      if (intro.length && M.samePcs(intro[intro.length - 1], dep)) intro.pop();
    }
  }
  const cx = { O, N, dep, style, type: S.cad, confirm: S.confirm, leadIn: S.lead };
  R = sameKey(O, N) ? [] : M.generateAll(cx);
  return { O, N, cx, intro };
}

/* ---------- relation panel ---------- */
const COF = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5];
const COF_MJ = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'D♭', 'A♭', 'E♭', 'B♭', 'F'];
const COF_MN = ['a', 'e', 'b', 'f♯', 'c♯', 'g♯', 'e♭', 'b♭', 'f', 'c', 'g', 'd'];
const COFDRAG = new Map(); let cofMoved = false, cofRaf = 0;
function updateBreath() { const bpm = S.bpm || 96; document.documentElement.style.setProperty('--breath', (60 / bpm).toFixed(3) + 's'); }
function cofPos(k) { const c = 64, rel = M.isMaj(k) ? M.kpc(k) : mod(M.kpc(k) + 3); const i = COF.indexOf(rel); const ang = (i / 12) * Math.PI * 2 - Math.PI / 2; const r = M.isMaj(k) ? 47 : 29; return [c + r * Math.cos(ang), c + r * Math.sin(ang), i]; }
function cofSVG(O, N) {
  const c = 64, r1 = 47, r2 = 29;
  const pos = cofPos;
  const [x1, y1, i1] = pos(O), [x2, y2, i2] = pos(N);
  let s = L(`<svg class="cof" viewBox="0 0 128 128" role="img" aria-label="五度圈：原調與目標調的位置"><defs><linearGradient id="cofg" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" class="s-old"/><stop offset="1" class="s-new"/></linearGradient></defs>`, `<svg class="cof" viewBox="0 0 128 128" role="img" aria-label="Circle of fifths: positions of the old and new keys"><defs><linearGradient id="cofg" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" class="s-old"/><stop offset="1" class="s-new"/></linearGradient></defs>`);
  if (window.CC) s += window.CC.ring(c, c, 49.8, 63.6, 0, 4) + window.CC.ring(c, c, 13.4, 27.4, 90, 4);
  s += `<circle class="ring" cx="${c}" cy="${c}" r="${r1}"/><circle class="ring" cx="${c}" cy="${c}" r="${r2}"/>`;
  if (!(x1 === x2 && y1 === y2)) {
    const straight = i1 === i2;
    const B = t => straight ? [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t] : [(1 - t) * (1 - t) * x1 + 2 * t * (1 - t) * c + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * c + t * t * y2];
    let tb = 1; while (tb > 0.02 && Math.hypot(B(tb)[0] - x2, B(tb)[1] - y2) < 9.4) tb -= 0.01;
    const pts = []; for (let k = 0; k <= 30; k++) pts.push(B(tb * k / 30));
    const [bx, by] = pts[30], [ax, ay] = pts[29], dl = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / dl, uy = (by - ay) / dl;
    const tx = bx + ux * 5.2, ty = by + uy * 5.2;
    s += `<path class="arc" d="M${pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L')}"/><path class="ahead" d="M${tx.toFixed(1)} ${ty.toFixed(1)} L${(bx - uy * 3.3).toFixed(1)} ${(by + ux * 3.3).toFixed(1)} L${(bx + uy * 3.3).toFixed(1)} ${(by - ux * 3.3).toFixed(1)} Z"/>`;
  }
  const key = (lab, mode, x, y, hi) => {
    const nameTW = mode === 'major' ? `${lab} 大調` : `${lab[0].toUpperCase() + lab.slice(1)} 小調`;
    const nameEN = mode === 'major' ? `${lab} major` : `${lab[0].toUpperCase() + lab.slice(1)} minor`;
    return `<g class="ck ${mode === 'major' ? 'mj' : 'mn'}${hi}" data-k="${lab}|${mode}" role="button" tabindex="0" aria-label="${esc(L('設為目標調：' + nameTW, 'Set target key: ' + nameEN))}"><title>${esc(L(nameTW + '（點一下設為目標調）', nameEN + ' (click to set as target)'))}</title><circle class="hit" cx="${x}" cy="${y}" r="${mode === 'major' ? 7.6 : 6.2}"/><text x="${x}" y="${y}">${lab}</text></g>`;
  };
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const hm = (M.isMaj(O) && i === i1) ? ' hi-o' : (M.isMaj(N) && i === i2) ? ' hi-n' : '';
    const hn = (!M.isMaj(O) && i === i1) ? ' hi-o' : (!M.isMaj(N) && i === i2) ? ' hi-n' : '';
    s += key(COF_MJ[i], 'major', (c + (r1 + 9.5) * Math.cos(ang)).toFixed(1), (c + (r1 + 9.5) * Math.sin(ang)).toFixed(1), hm);
    s += key(COF_MN[i], 'minor', (c + (r2 - 8.5) * Math.cos(ang)).toFixed(1), (c + (r2 - 8.5) * Math.sin(ang)).toFixed(1), hn);
  }
  s += `<circle class="dot-o" cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="3.6"/><circle class="dot-n" cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${x1 === x2 && y1 === y2 ? 2.2 : 3.6}"/>`;
  return s + '</svg>';
}

function relFactsHTML(O, N) {
  const rel = M.relation(O, N);
  const facts = [[L('關係', 'Relation'), rel.tags.join(L('、', ', '))], [L('音程', 'Interval'), rel.up === 0 ? L('同主音', 'same tonic') : L(`上行${rel.upName}（＝下行${rel.downName}）`, `up a ${rel.upName} (= down a ${rel.downName})`)], [L('調號', 'Key signature'), `${M.sigStr(rel.sigO)} → ${M.sigStr(rel.sigN)}`], [L('五度圈距離', 'Circle-of-fifths distance'), L(`${Math.abs(rel.fifthsDist)} 步`, `${Math.abs(rel.fifthsDist)} steps`)], [L('新調特徵音', 'New-key notes'), rel.added.length ? rel.added.join(' ') : L('無', 'none')], [L('相同音', 'Shared notes'), `${rel.common}／7`]];
  if (rel.color) facts.splice(4, 0, [L('調式色彩音', 'Modal color note'), `${rel.color.note}（${rel.color.name}）`]);
  return `<h4>${esc(M.keyName(O))} → ${esc(M.keyName(N))}</h4><dl class="facts">${facts.map(([k, v]) => `<div class="fact"><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
}
function renderRelation(O, N) {
  const cb = $('#cofbox'); if (cb) cb.innerHTML = cofSVG(O, N);
  const el = $('#relation');
  if (sameKey(O, N)) { el.innerHTML = L('<span class="pill warn">兩個調相同，請換一個目標調</span>', '<span class="pill warn">The keys are the same — choose another target</span>'); return; }
  const rel = M.relation(O, N);
  const pills = [...rel.tags, rel.up === 0 ? L('同主音', 'same tonic') : L('上行', 'up a ') + rel.upName, `${M.sigStr(rel.sigO)} → ${M.sigStr(rel.sigN)}`];
  el.innerHTML = pills.map(t => `<span class="pill">${esc(t)}</span>`).join('') + ib('rel', L('調性關係細節', 'Key relationship details'));
}

/* ---------- dep & cadence selects ---------- */
function renderDep(O) {
  const sel = $('#dep');
  sel.innerHTML = ['I', 'IV', 'V', 'vi'].map(v => { const c = M.depChord(O, v, S.style); return `<option value="${v}"${v === S.dep ? ' selected' : ''}>${esc(M.label(O, c))}${L('：', ': ')}${esc(M.sym(c))}${v === 'I' ? L('（主和弦）', ' (tonic)') : ''}</option>`; }).join('');
  sel.disabled = !!(S.prog && S.prog.length);
}

/* ---------- method list ---------- */
/* keep every chord of a method preview on one line: shrink the font only when a long progression needs it */
/* phones: every method card as wide as the widest one (normally the one with the most chords), capped so the next card still peeks in */
const PHONE = window.matchMedia ? window.matchMedia('(max-width: 700px)') : { matches: false };
function sizeCards() {
  const list = $('#methodList'); if (!list) return;
  if (!PHONE.matches) { list.style.removeProperty('--mcw'); return; }
  if (!list.clientWidth) return;
  list.querySelectorAll('.mprev').forEach(el => { el.style.fontSize = ''; });
  list.classList.add('measure');
  const widths = [...list.querySelectorAll('.m')].map(m => m.getBoundingClientRect().width);
  list.classList.remove('measure');
  if (!widths.length) return;
  const cap = Math.max(180, list.clientWidth - 28);
  list.style.setProperty('--mcw', Math.ceil(Math.min(Math.max(...widths), cap)) + 'px');
}
function fitPreviews() {
  document.querySelectorAll('#methodList .mprev').forEach(el => {
    el.style.fontSize = '';
    if (!el.clientWidth) return;
    let size = parseFloat(getComputedStyle(el).fontSize) || 13;
    for (let k = 0; k < 5 && el.scrollWidth > el.clientWidth + 0.5 && size > 10; k++) {
      size = Math.max(10, Math.floor(size * (el.clientWidth / el.scrollWidth) * 10) / 10 - 0.1);
      el.style.fontSize = size + 'px';
    }
  });
}
let fitT = 0;
window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(() => { sizeCards(); fitPreviews(); }, 120); });
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.tabs button')) setTimeout(() => { sizeCards(); fitPreviews(); }, 0); });
function renderMethods() {
  const list = $('#methodList');
  if (!R.length) { list.innerHTML = ''; return; }
  const vis = VIS(), hidden = R.length - vis.length;
  const firstOk = vis.find(r => r.ok);
  list.innerHTML = vis.map(r => {
    const prev = r.ok ? r.chords.map(M.sym).join(' – ') : L('這兩個調不適用', 'Not applicable to these keys');
    const badge = (r === firstOk ? L('<span class="badge rec">最推薦</span>', '<span class="badge rec">Top pick</span>') : '') + (r.level === 'advanced' ? L('<span class="badge lvl">進階</span>', '<span class="badge lvl">Advanced</span>') : '');
    const grad = r.ok && window.CC ? ` style="${window.CC.style(r.chords, M.voiceLead(r.chords))}"` : '';
    return `<li><button type="button" class="m${r.ok ? '' : ' off'}${r.id === S.sel ? ' on' : ''}" data-id="${r.id}" aria-pressed="${r.id === S.sel}"${grad}><span class="mname">${esc(r.name)}</span><span class="stars" aria-label="${r.ok ? L(`適用度 ${r.score} 分，${r.stars} 顆星`, `Suitability ${r.score}, ${r.stars} stars`) : L('不適用', 'not applicable')}">${r.ok ? starHTML(r.stars) + `<b class="pts">${r.score}</b>` : L('<span class="nat">不適用</span>', '<span class="nat">n/a</span>')}</span><span class="men">${esc(r.en)}</span><span class="mprev">${esc(prev)}</span><span class="mbadges">${badge}</span></button></li>`;
  }).join('') + (hidden ? L(`<li class="advnote">另有 ${hidden} 種進階方法</li>`, `<li class="advnote">${hidden} more advanced methods</li>`) : '');
  sizeCards(); fitPreviews();
}

/* ---------- score ---------- */
function rollSVG(tl, chords, colW) {
  const B = S.beats, ppb = colW / B, W = chords.length * colW;
  const ms = tl.events.map(e => e.midi);
  const lo = Math.min(...ms) - 2, hi = Math.max(...ms) + 3;
  const rh = 7, top = 12, H = (hi - lo + 1) * rh + top + 4;
  const y = m => (hi - m) * rh + top;
  let s = L(`<svg class="roll" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="鋼琴捲簾：實心是和弦音，空心是經過音">`, `<svg class="roll" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Piano roll: filled notes are chord tones, outlined notes are passing tones">`);
  s += `<defs><linearGradient id="gpv" x1="0" x2="1"><stop offset="0" class="s-old"/><stop offset="1" class="s-new"/></linearGradient>`;
  s += `<linearGradient id="gpvb" x1="0" x2="1"><stop offset="0" class="s-old" stop-opacity=".12"/><stop offset="1" class="s-new" stop-opacity=".16"/></linearGradient></defs>`;
  chords.forEach((c, i) => {
    s += `<rect class="band z-${c.zone}" x="${i * colW}" y="0" width="${colW}" height="${H}"/>`;
    if (i) s += `<line class="bar" x1="${i * colW}" x2="${i * colW}" y1="0" y2="${H}"/>`;
  });
  for (let m = lo; m <= hi; m++) {
    const p = mod(m);
    if ([1, 3, 6, 8, 10].includes(p)) s += `<rect class="blk" x="0" y="${y(m)}" width="${W}" height="${rh}"/>`;
    if (p === 0) s += `<line class="cline" x1="0" x2="${W}" y1="${y(m) + rh}" y2="${y(m) + rh}"/><text class="clab" x="3" y="${y(m) + rh - 1}">C${m / 12 - 1}</text>`;
  }
  tl.events.forEach(e => {
    const x = (e.t * ppb + 1).toFixed(1), w = Math.max(3, e.dur * ppb - 2).toFixed(1), yy = (y(e.midi) + 0.5).toFixed(1);
    if (e.kind === 'chord') {
      s += `<rect class="nt-${chords[e.ci].zone}" x="${x}" y="${yy}" width="${w}" height="${rh - 1}" rx="2"><title>${esc(e.name)}</title></rect>`;
    } else {
      const nw = e.newTone ? ' newt' : '';
      s += L(`<rect class="ptn${nw}" x="${x}" y="${yy}" width="${w}" height="${rh - 1}" rx="2"><title>${KINDN(e.kind) || '經過音'} ${esc(e.name)}${e.newTone ? '（新調特徵音）' : ''}</title></rect>`, `<rect class="ptn${nw}" x="${x}" y="${yy}" width="${w}" height="${rh - 1}" rx="2"><title>${KINDN(e.kind) || 'passing tone'} ${esc(e.name)}${e.newTone ? ' (new-key note)' : ''}</title></rect>`);
      if (e.dur * ppb >= 13) s += `<text class="ptl${nw}" x="${x}" y="${(y(e.midi) - 1.5).toFixed(1)}">${esc(e.name.replace(/-?\d+$/, ''))}</text>`;
    }
  });
  s += `<line id="ph" class="ph" x1="0" x2="0" y1="0" y2="${H}" style="display:none"/>`;
  return s + '</svg>';
}
function kbdSVG() {
  const lo = 36, hi = 84, ww = 20, H = 84;
  const blackPc = [1, 3, 6, 8, 10];
  const whites = []; for (let m = lo; m <= hi; m++) if (!blackPc.includes(mod(m))) whites.push(m);
  let s = L(`<svg class="kbd" viewBox="0 0 ${whites.length * ww} ${H}" role="img" aria-label="鍵盤：顯示正在發聲的音"><defs><linearGradient id="gkb" x1="0" x2="1"><stop offset="0" class="s-old"/><stop offset="1" class="s-new"/></linearGradient></defs>`, `<svg class="kbd" viewBox="0 0 ${whites.length * ww} ${H}" role="img" aria-label="Keyboard: notes that are sounding"><defs><linearGradient id="gkb" x1="0" x2="1"><stop offset="0" class="s-old"/><stop offset="1" class="s-new"/></linearGradient></defs>`);
  whites.forEach((m, i) => {
    s += `<rect class="wk" id="k${m}" x="${i * ww + .5}" y=".5" width="${ww - 1}" height="${H - 1}" rx="2"/>`;
    if (mod(m) === 0) s += `<text class="klab" x="${i * ww + ww / 2}" y="${H - 7}">C${m / 12 - 1}</text>`;
  });
  whites.forEach((m, i) => { const b = m + 1; if (b <= hi && blackPc.includes(mod(b))) s += `<rect class="bk" id="k${b}" x="${(i + 1) * ww - 6}" y=".5" width="12" height="${Math.round(H * 0.6)}" rx="1.5"/>`; });
  return s + '</svg>';
}
function setKeys(list) {
  $$('.kbd .on-old, .kbd .on-new, .kbd .on-pivot, .kbd .on-pt').forEach(k => k.classList.remove('on-old', 'on-new', 'on-pivot', 'on-pt'));
  list.forEach(({ m, c }) => { const k = document.getElementById('k' + m); if (k) k.classList.add('on-' + c); });
}

function cardHTML(c, i) {
  const notes = uniqTones(c).map(t => M.nm(t.n)).join(' ');
  const tags = [];
  if (c.isDep) tags.push([L('出發', 'start'), 't-old']);
  (c.tags || []).forEach(t => { const s = shortTag(t); if (!tags.some(x => x[0] === s)) tags.push([s, '']); });
  if (c.common) tags.unshift([L('共同音 ', 'common tone ') + c.common.newName, '']);
  if (c.simplified) tags.push([L('簡寫自 ', 'respelled from ') + c.simplified, '']);
  const rs = c.respell && c.respell.length ? `<span class="rs">${c.respell.map(([a, b]) => esc(a) + '＝' + esc(b)).join(' ')}</span>` : '';
  const dim = (c.intro || c.tail) ? ' dim' : '';
  const qn = isEN() ? (QNAME_EN[c.q] || '') : L(M.QNAME[c.q] || '');
  const title = L(`${M.sym(c)}（${qn}）：${notes}${tags.length ? '｜' + tags.map(t => t[0]).join('、') : ''}。點一下試聽`, `${M.sym(c)} (${qn}): ${notes}${tags.length ? ' | ' + tags.map(t => t[0]).join(', ') : ''}. Click to hear it.`);
  return `<button type="button" class="card z-${c.zone}${dim} anim" style="--i:${i}" data-i="${i}" title="${esc(title)}"><span class="sym">${symHTML(c)}</span><span class="cn">${esc(notes)}</span>${rs}${tags.slice(0, 2).map(([t, cl]) => `<span class="tg ${cl}">${esc(t)}</span>`).join('')}</button>`;
}

function renderDetail(r, O, N, cx, intro) {
  const det = $('#detail');
  stop();
  if (!r) { det.innerHTML = L('<p class="na">請選一個和原調不同的目標調。</p>', '<p class="na">Choose a target key different from the old key.</p>'); CUR = null; return; }
  const head = extra => L(`<header class="dhead"><div class="dtitle"><h2>${esc(r.name)}<span class="en">${esc(r.en)}</span></h2>${ib('method', r.name + ' 的說明')}${extra || ''}</div>`, `<header class="dhead"><div class="dtitle"><h2>${esc(r.name)}<span class="en">${esc(r.en)}</span></h2>${ib('method', 'About ' + r.name)}${extra || ''}</div>`);
  if (!r.ok) { det.innerHTML = head() + L(`</header><p class="na">這兩個調不適用這個方法${ib('na', '不適用的原因')}</p>`, `</header><p class="na">This method does not apply to these keys${ib('na', 'Why not')}</p>`); CUR = null; return; }
  let tail = [], tailUser = false;
  if (S.prog2On && S.prog2 && S.prog2.length) { tail = S.prog2.map(c => M.clone(M.respellToKey(c, N), { zone: 'new', tail: true, user: true })); tailUser = true; }
  else if (S.prog && S.prog.length && S.tail) tail = S.prog.map(c => M.transposeTo(M.respellToKey(c, O), O, N));
  intro.forEach(c => { c.zone = 'old'; c.labels = { old: M.label(O, c) }; });
  tail.forEach(c => { c.zone = 'new'; c.tail = true; c.labels = { new: M.label(N, c) }; });
  let bridge = r.chords;
  const lastB = bridge[bridge.length - 1];
  if (tail.length && bridge.length > 1 && M.samePcs(lastB, tail[0]) && M.pc(M.bassNote(lastB)) === M.pc(M.bassNote(tail[0]))) {
    bridge = bridge.slice(0, -1);
    tail[0].tags = (tail[0].tags || []).concat('抵達新調');
  }
  const chords = [...intro, ...bridge, ...tail];
  const V = M.voiceLead(chords);
  const tl = M.buildTimeline(chords, V, cx, { beats: S.beats, ptMode: S.pt, chromatic: S.chrom });
  const colW = Math.max(98, S.beats * 26);
  CUR = { r, chords, V, tl, O, N, colW, nIntro: intro.length, nBridge: bridge.length, nTail: tail.length, tailUser };
  let h = head(L(`<button type="button" class="scorepill" data-info="score" aria-expanded="false" aria-label="適用度 ${r.score} 分，查看評分細節">${starHTML(r.stars)}<b>${r.score}</b></button>`, `<button type="button" class="scorepill" data-info="score" aria-expanded="false" aria-label="Suitability ${r.score}, see the score details">${starHTML(r.stars)}<b>${r.score}</b></button>`));
  h += L('<div class="actions"><button type="button" class="btn primary" id="play" aria-pressed="false">▶ 播放</button><button type="button" class="btn" id="exportBtn" aria-haspopup="true" aria-expanded="false">匯出 ▾</button></div></header>', '<div class="actions"><button type="button" class="btn primary" id="play" aria-pressed="false">▶ Play</button><button type="button" class="btn" id="exportBtn" aria-haspopup="true" aria-expanded="false">Export ▾</button></div></header>');
  h += L(`<div class="legend"><span><span class="sw old"></span>原調</span><span><span class="sw pivot"></span>樞紐</span><span><span class="sw new"></span>新調</span><span><span class="sw pt"></span>經過音</span><span><span class="sw ntn"></span>新調特徵音</span>${ib('legend', '圖例與操作說明')}</div>`, `<div class="legend"><span><span class="sw old"></span>Old key</span><span><span class="sw pivot"></span>Pivot</span><span><span class="sw new"></span>New key</span><span><span class="sw pt"></span>Passing tone</span><span><span class="sw ntn"></span>New-key note</span>${ib('legend', 'Legend and controls')}</div>`);
  const n = chords.length;
  h += `<div class="scoreScroll" id="scoreScroll"><div class="score${S.openRoll ? ' open-roll' : ''}${S.openSatb ? ' open-satb' : ''}" style="grid-template-columns:72px repeat(${n}, ${colW}px)">`;
  h += '<div class="lbl"></div>';
  if (CUR.nIntro) h += L(`<div class="grp" style="grid-column:span ${CUR.nIntro}">${S.prog ? '你的和弦進行' : '原調前導句'}</div>`, `<div class="grp" style="grid-column:span ${CUR.nIntro}">${S.prog ? 'Your progression' : 'Intro in the old key'}</div>`);
  h += L(`<div class="grp bridge" style="grid-column:span ${CUR.nBridge}">轉調段</div>`, `<div class="grp bridge" style="grid-column:span ${CUR.nBridge}">Modulation</div>`);
  if (CUR.nTail) h += L(`<div class="grp" style="grid-column:span ${CUR.nTail}">${tailUser ? '轉調後：你的進行' : '新調接續（移調）'}</div>`, `<div class="grp" style="grid-column:span ${CUR.nTail}">${tailUser ? 'After: your progression' : 'Continues in the new key (transposed)'}</div>`);
  h += L('<div class="lbl">和弦</div>', '<div class="lbl">Chord</div>') + chords.map(cardHTML).join('');
  h += L(`<div class="lbl kOld" title="原調 ${esc(M.keyName(O))} 的級數分析">${esc(M.keyTag(O))}:</div>`, `<div class="lbl kOld" title="Roman numerals in the old key, ${esc(M.keyName(O))}">${esc(M.keyTag(O))}:</div>`);
  h += chords.map(c => `<div class="ana o${c.zone === 'pivot' ? ' pv' : ''}">${esc(c.labels.old || '')}</div>`).join('');
  h += L(`<div class="lbl kNew" title="新調 ${esc(M.keyName(N))} 的級數分析">${esc(M.keyTag(N))}:</div>`, `<div class="lbl kNew" title="Roman numerals in the new key, ${esc(M.keyName(N))}">${esc(M.keyTag(N))}:</div>`);
  h += chords.map(c => `<div class="ana n${c.zone === 'pivot' ? ' pv' : ''}">${esc(c.labels.new || '')}</div>`).join('');
  h += L(`<div class="tog" style="grid-column:1/-1"><button type="button" class="disc" data-sec="roll" aria-expanded="${S.openRoll}">鋼琴捲簾</button>${ib('roll', '鋼琴捲簾說明')}</div>`, `<div class="tog" style="grid-column:1/-1"><button type="button" class="disc" data-sec="roll" aria-expanded="${S.openRoll}">Piano roll</button>${ib('roll', 'About the piano roll')}</div>`);
  h += L(`<div class="lbl sec-roll">捲簾</div><div class="rollcell sec-roll">${rollSVG(tl, chords, colW)}</div>`, `<div class="lbl sec-roll">Roll</div><div class="rollcell sec-roll">${rollSVG(tl, chords, colW)}</div>`);
  h += L(`<div class="tog" style="grid-column:1/-1"><button type="button" class="disc" data-sec="satb" aria-expanded="${S.openSatb}">四聲部 SATB</button>${ib('satb', '四聲部說明')}</div>`, `<div class="tog" style="grid-column:1/-1"><button type="button" class="disc" data-sec="satb" aria-expanded="${S.openSatb}">SATB voices</button>${ib('satb', 'About the voices')}</div>`);
  for (let vi = 3; vi >= 0; vi--) {
    h += `<div class="lbl vl sec-satb">${VOICEN(vi)}</div>`;
    h += chords.map((c, i) => {
      const m = V[i][vi], nmn = M.nmo(M.toneAt(c, m), m), pts = tl.pts[i][vi];
      const ptxt = pts.length ? ` <span class="p${pts.some(p => p.newTone) ? ' nw' : ''}">› ${pts.map(p => esc(p.name)).join(' ')}</span>` : '';
      return L(`<div class="vc sec-satb" title="${esc(nmn + (pts.length ? '，接著 ' + pts.map(p => (KINDN(p.kind) || '') + ' ' + p.name).join('、') : ''))}">${esc(nmn)}${ptxt}</div>`, `<div class="vc sec-satb" title="${esc(nmn + (pts.length ? ', then ' + pts.map(p => (KINDN(p.kind) || '') + ' ' + p.name).join(', ') : ''))}">${esc(nmn)}${ptxt}</div>`);
    }).join('');
  }
  h += '</div></div>';
  h += L(`<section class="sec"><div class="sechead"><button type="button" class="disc" data-sec="staff" aria-expanded="${S.openStaff}" aria-controls="staff">五線譜</button>${ib('staff', '五線譜說明')}</div><div class="staff" id="staff"${S.openStaff ? '' : ' hidden'}></div></section>`, `<section class="sec"><div class="sechead"><button type="button" class="disc" data-sec="staff" aria-expanded="${S.openStaff}" aria-controls="staff">Staff</button>${ib('staff', 'About the staff')}</div><div class="staff" id="staff"${S.openStaff ? '' : ' hidden'}></div></section>`);
  const songs = songsFor(r.id);
  if (songs.length) h += L(`<section class="sec"><div class="sechead"><button type="button" class="disc" data-sec="songs" aria-expanded="${S.openSongs}" aria-controls="songsBox">相關歌曲（${songs.length}）</button>${ib('songs', '相關歌曲說明')}</div><div class="songsbox" id="songsBox"${S.openSongs ? '' : ' hidden'}>${songsListHTML(songs, r.id)}</div></section>`, `<section class="sec"><div class="sechead"><button type="button" class="disc" data-sec="songs" aria-expanded="${S.openSongs}" aria-controls="songsBox">Songs (${songs.length})</button>${ib('songs', 'About the songs')}</div><div class="songsbox" id="songsBox"${S.openSongs ? '' : ' hidden'}>${songsListHTML(songs, r.id)}</div></section>`);
  h += `<div class="kbdwrap">${kbdSVG()}</div>`;
  det.innerHTML = h;
  $('#play').addEventListener('click', () => (PLAY ? stop() : play()));
  $$('.card', det).forEach(b => b.addEventListener('click', () => playChord(+b.dataset.i)));
  $$('.disc', det).forEach(b => b.addEventListener('click', () => toggleSec(b.dataset.sec)));
  renderStaff();
}

function dynamicNotes(r) {
  const out = [];
  out.push(esc(r.why));
  if (r.alts && r.alts.length) out.push(L('其他也行的樞紐：', 'Other pivots that work: ') + r.alts.map(a => `${esc(a.sym)}（${esc(M.keyTag(CUR.O))}: ${esc(a.old)} ＝ ${esc(M.keyTag(CUR.N))}: ${esc(a.nw)}）`).join('、') + '。');
  if (r.common) out.push(L(`共同音 ${esc(r.common.oldName)}${r.common.oldName !== r.common.newName ? '＝' + esc(r.common.newName) : ''} 會放在最上面的聲部延長，讓耳朵抓住這個鉸鏈。`, `The common tone ${esc(r.common.oldName)}${r.common.oldName !== r.common.newName ? ' = ' + esc(r.common.newName) : ''} is held in the top voice so the ear catches the hinge.`));
  if (r.fourKeys) out.push(L(`同一個減七和弦換個拼法，也能解決到 ${r.fourKeys.map(esc).join('、')}（大調或小調都可以）。`, `The same diminished seventh, respelled, can also resolve to ${r.fourKeys.map(esc).join(', ')} (major or minor).`));
  CUR.chords.forEach(c => { if (c.respell && c.respell.length) out.push(L(`等音改拼：${esc(M.sym(c))} 的 ${c.respell.map(([a, b]) => esc(a) + ' 改讀成 ' + esc(b)).join('、')}。`, `Enharmonic respelling: in ${esc(M.sym(c))}, ${c.respell.map(([a, b]) => esc(a) + ' is reread as ' + esc(b)).join(', ')}.`)); });
  const nts = new Set(), leads = [];
  CUR.tl.pts.forEach((arr, i) => arr.forEach((pts, vi) => pts.forEach(p => { if (p.newTone) nts.add(p.name.replace(/-?\d+$/, '')); if (p.kind === 'leadin') leads.push(p.name); })));
  if (leads.length) out.push(L(`旋律引句：${leads.map(esc).join(' – ')}，在新調和弦出現前先唱出新調的音。`, `Melodic lead-in: ${leads.map(esc).join(' – ')} sings the new key’s notes before its chords arrive.`));
  if (nts.size) out.push(L(`經過音裡已經提前帶進新調特徵音：${[...nts].map(esc).join('、')}。`, `The passing tones already bring in the new key’s notes: ${[...nts].map(esc).join(', ')}.`));
  const rel = M.relation(CUR.O, CUR.N);
  if (r.id === 'direct' && CUR.O.mode === CUR.N.mode && (rel.up === 1 || rel.up === 2)) out.push(esc(KBM.truck.how));
  return out;
}
function songsListHTML(songs, appId) {
  return L(`<ul class="minisongs">${songs.slice(0, 12).map(s => `<li><b>${esc(s.t)}</b>（${esc(s.a)}）${esc(s.c)}${s.v ? '<br>' + videoHTML(s) : ''}</li>`).join('')}</ul><p><a href="#" data-songs="${esc(appId)}">看全部曲例</a></p>`, `<ul class="minisongs">${songs.slice(0, 12).map(s => `<li><b>${esc(KV(s, 't'))}</b> (${esc(KV(s, 'a'))}) ${esc(KV(s, 'c'))}${s.v ? '<br>' + videoHTML(s) : ''}</li>`).join('')}</ul><p><a href="#" data-songs="${esc(appId)}">See all songs</a></p>`);
}
function methodInfoHTML() {
  const r = SELR; if (!r) return '';
  const k = KBM[r.id];
  let h = `<h4>${esc(r.name)}<span class="en">${esc(r.en)}</span></h4>`;
  if (!r.ok) h += `<p>${esc(r.why)}</p>`;
  else { h += dynamicNotes(r).map(p => `<p>${p}</p>`).join(''); if (r.dupOf) h += L(`<p class="muted">和弦與「${esc(r.dupOf)}」相同，只是解讀方式不同。</p>`, `<p class="muted">Same chords as “${esc(r.dupOf)}”, just interpreted differently.</p>`); }
  if (k) h += L(`<h5>寫法</h5><ol>${k.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="ex">${esc(k.example)}</p><h5>原理</h5><p>${esc(k.how)}</p><p class="muted">注意：${esc(k.pitfalls)}</p>`, `<h5>How to write it</h5><ol>${KA(k, 'steps').map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="ex">${esc(KV(k, 'example'))}</p><h5>Why it works</h5><p>${esc(KV(k, 'how'))}</p><p class="muted">Watch out: ${esc(KV(k, 'pitfalls'))}</p>`);
  (RELATED[r.id] || []).filter(id => id !== r.id).map(id => KBM[id]).filter(x => x && (S.adv || x.level !== 'advanced')).forEach(x => { h += L(`<p><b>${esc(x.name)}</b>：${esc(x.summary)}</p>`, `<p><b>${esc(KV(x, 'name'))}</b>: ${esc(KV(x, 'summary'))}</p>`); });
  return h;
}
function scoreInfoHTML() {
  const r = SELR; if (!r || !r.parts) return L('<p>這個方法不適用，沒有評分。</p>', '<p>This method does not apply, so there is no score.</p>');
  return L(`<h4>適用度 ${r.score} 分　${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</h4>`, `<h4>Suitability ${r.score}　${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</h4>`) + r.parts.map(p => `<div class="sc"><div class="sc-h"><span>${esc(p.name)}</span><span>${p.pts} / ${p.max}</span></div><div class="sc-bar"><i style="width:${Math.round(p.s * 100)}%"></i></div><p class="sc-raw">${esc(p.raw)}</p></div>`).join('') + L(`<p class="muted">十種方法都用同一組量尺。${esc(KB.scoring.stars)}</p>`, `<p class="muted">All methods are measured with the same yardstick. ${esc(starsEN())}</p>`);
}
function ib(key, label) { return `<button type="button" class="ib" data-info="${key}" aria-label="${esc(label || L('說明', 'Info'))}" aria-expanded="false">i</button>`; }
const GUIDE_LINK = () => (window.__GUIDE ? L('<p><a href="guide.html" target="_blank" rel="noopener">完整使用說明（附截圖）</a></p>', '<p><a href="guide.en.html" target="_blank" rel="noopener">Illustrated user guide</a></p>') : '');
const CAD_INFO = () => [['V7 → I', L('最基本的正格終止。', 'The most basic authentic cadence.')], ['ii – V7 – I', L('爵士與流行最常用，先放新調的 ii 再到 V7。', 'The most common in jazz and pop: the new ii first, then V7.')], ['ii – ♭II7 – I', L('三全音代理：用 ♭II7 取代 V7，低音半音下行。', 'Tritone substitution: ♭II7 replaces V7 and the bass falls by half step.')], ['I⁶₄ – V7 – I', L('古典的終止六四，收尾感最強。', 'The classical cadential six-four — the strongest sense of closure.')], ['V7sus4 – V7 – I', L('先懸掛再解決，流行歌常用來製造期待。', 'Suspend, then resolve — a favorite way to build anticipation in pop.')], ['iv – V7 – I', L('借用小調 iv，教會司琴與抒情歌常用。', 'Borrowed minor iv, common in worship music and ballads.')]];
const INFO = {
  app: () => L('<h4>調調助手</h4><p>選兩個調，自動產生轉調要用的和弦、四聲部與經過音，可以試聽、看五線譜，並匯出 MIDI、MusicXML 或 SVG。</p><p>臨時要升 Key？按右上角的「⚡ 極簡版」，兩三秒就有轉調和弦。</p><ol><li>在上方選原調與目標調（也可以點五度圈上的調名，或直接拖動藍點、金點），或貼上你的和弦進行。</li><li>從「轉調方法」挑一種，點 i 看說明與評分。</li><li>按「播放」試聽；需要時展開捲簾、SATB 或五線譜。</li><li>用「匯出」帶進編曲軟體。</li></ol><p class="muted">右上角切換「常用／進階」：常用只顯示編曲最常用的三種轉調。</p><p class="muted">網址：<a href="https://joshuachungcs.github.io/modulate/" target="_blank" rel="noopener">joshuachungcs.github.io/modulate</a></p>', '<h4>Modulate</h4><p>Pick two keys and Modulate writes the chords, four-part voicing and passing tones you need to change key. Listen, view the staff, and export MIDI, MusicXML or SVG.</p><p>Need a key change right now? Tap “⚡ Quick mode” at the top right for the chords in seconds.</p><ol><li>Choose the old and new keys above (or tap a key on the circle of fifths, or drag its blue and gold dots), or paste your chord progression.</li><li>Pick a method under “Methods”; tap i for its explanation and score.</li><li>Press “Play” to listen; open the piano roll, SATB voices or staff when needed.</li><li>Use “Export” to take it into your arranging software.</li></ol><p class="muted">Basic / Advanced (top right): Basic shows only the three most common key changes.</p><p class="muted">Web: <a href="https://joshuachungcs.github.io/modulate/?lang=en" target="_blank" rel="noopener">joshuachungcs.github.io/modulate</a></p>') + GUIDE_LINK(),
  rel: () => { const O = keyOf(S.from), N = keyOf(S.to); return sameKey(O, N) ? L('<p>兩個調相同，請換一個目標調。</p>', '<p>The two keys are the same — choose another target key.</p>') : relFactsHTML(O, N); },
  prog: () => L('<h4>和弦進行</h4><p>用空白、逗號或 | 分隔，例如 C G Am F、Dm7 G7 Cmaj7、Bm7b5 E7、D/F#。</p><p><b>轉調前</b>：最後一個和弦就是轉調起點；「偵測」會判斷原調。</p><p><b>轉調後</b>：勾選後輸入新調的進行，它會接在轉調段後面；「偵測」會把它設為目標調。第一個和弦若是新調主和弦，就由它當抵達點。</p>', '<h4>Chord progression</h4><p>Separate chords with spaces, commas or |, e.g. C G Am F, Dm7 G7 Cmaj7, Bm7b5 E7, D/F#.</p><p><b>Before</b>: the last chord is where the modulation starts; “Detect” works out the old key.</p><p><b>After</b>: check the box and enter the new-key progression; it follows the bridge, and “Detect” makes its key the target. If it starts on the new tonic, that chord becomes the arrival.</p>'),
  dep: () => L('<h4>出發和弦</h4><p>沒有輸入和弦進行時，用原調的這個和弦當轉調起點；輸入和弦進行後，改用你的最後一個和弦。</p>', '<h4>Departure chord</h4><p>Without a progression, the modulation starts from this chord of the old key; once you enter a progression, its last chord is used instead.</p>'),
  style: () => L('<h4>風格</h4><p><b>古典</b>：三和弦與 ii⁶ 等古典終止。</p><p><b>流行</b>：三和弦，常用 IV 當下屬。</p><p><b>爵士</b>：七和弦、九和弦與 ii–V。</p>', '<h4>Style</h4><p><b>Classical</b>: triads and classical cadences such as ii⁶.</p><p><b>Pop</b>: triads, with IV as the usual predominant.</p><p><b>Jazz</b>: seventh and ninth chords and ii–V.</p>'),
  cad: () => L(`<h4>終止式</h4>${CAD_INFO().map(([a, b]) => `<p><b>${a}</b>：${b}</p>`).join('')}<p class="muted">決定抵達新調時用哪一種終止。</p>`, `<h4>Cadence</h4>${CAD_INFO().map(([a, b]) => `<p><b>${a}</b>: ${b}</p>`).join('')}<p class="muted">Sets which cadence arrives in the new key.</p>`),
  pt: () => L('<h4>經過音</h4><p>在兩個和弦之間用音階填空的音，可以只加在低音、外聲部（低音與最高音），或全部聲部。</p><p class="muted">半音經過音與旋律引句的開關在「更多設定」。</p>', '<h4>Passing tones</h4><p>Scale notes that fill the space between two chords. Add them to the bass only, the outer voices (bass and soprano) or all voices.</p><p class="muted">Chromatic passing tones and melodic lead-ins are switched in “More settings”.</p>'),
  groove: () => { const st = window.GROOVE.BYID[S.groove]; return L(`<h4>伴奏：${esc(st.name)}</h4><p>${esc(st.desc)}</p>${st.bpm ? `<p class="muted">選擇時會把速度設為 ${st.bpm}，可在「更多設定」調整。</p>` : ''}<p class="muted">伴奏只影響播放與 MIDI；五線譜與 MusicXML 仍是四聲部和聲。「鼓」可關閉鼓組。</p>`, `<h4>Groove: ${esc(st.nameEn)}</h4><p>${esc(st.descEn)}</p>${st.bpm ? `<p class="muted">Choosing it sets the tempo to ${st.bpm}; adjust it in “More settings”.</p>` : ''}<p class="muted">The groove affects playback and MIDI only; the staff and MusicXML stay in four-part harmony. Uncheck “Drums” to mute the kit.</p>`); },
  methods: () => L(`<h4>轉調方法</h4><p>依這兩個調的適用度排序，點一個看細節；標題旁的 i 是方法說明，星星是評分細節。</p><p>卡片的底色是用到的和弦顏色（依 chordcolors.com 的五度圈配色，取根音的顏色）：每個和弦的顏色放在卡片上的一個位置，左到右依和弦的順序，高低依根音的音高，最低的根音在最下面、最高的在最上面。</p><p class="muted">${esc(KB.scoring.stars)}</p>${S.adv ? '' : '<p class="muted">目前是「常用」：只顯示共同和弦、屬和弦導入與直接轉調；切換到「進階」可看全部方法與調式。</p>'}`, `<h4>Methods</h4><p>Sorted by suitability for these two keys; tap one for details. The i next to its title explains the method, and the stars open the score breakdown.</p><p>Each card’s background places every chord’s root color (the chordcolors.com circle-of-fifths palette) at its own spot: left to right in chord order, and bottom to top by the root’s pitch, from the lowest root to the highest.</p><p class="muted">${esc(starsEN())}</p>${S.adv ? '' : '<p class="muted">Basic mode shows only Pivot chord, Dominant approach and Direct modulation; switch to Advanced for every method and mode.</p>'}`),
  method: () => methodInfoHTML(),
  score: () => scoreInfoHTML(),
  na: () => (SELR ? `<p>${esc(SELR.why)}</p>` : ''),
  legend: () => L('<h4>圖例</h4><p><span class="sw old"></span>原調　<span class="sw pivot"></span>兩調共用的樞紐　<span class="sw new"></span>新調</p><p><span class="sw pt"></span>經過音　<span class="sw ntn"></span>新調特徵音（新調才有的音）</p><p class="muted">點和弦卡片可單獨試聽；按空白鍵播放或停止。</p>', '<h4>Legend</h4><p><span class="sw old"></span>old key　<span class="sw pivot"></span>pivot shared by both keys　<span class="sw new"></span>new key</p><p><span class="sw pt"></span>passing tone　<span class="sw ntn"></span>new-key note (only in the new key)</p><p class="muted">Tap a chord card to hear it; press Space to play or stop.</p>'),
  roll: () => L('<h4>鋼琴捲簾</h4><p>橫軸是時間、縱軸是音高。實心是和弦音，空心是經過音，金框是新調特徵音。</p>', '<h4>Piano roll</h4><p>Time runs left to right and pitch bottom to top. Filled notes are chord tones, outlined ones passing tones, and gold outlines mark new-key notes.</p>'),
  satb: () => L('<h4>四聲部 SATB</h4><p>女高、女低、男高、男低四個聲部的音名；「›」後面是經過音，金色是新調特徵音。</p>', '<h4>SATB voices</h4><p>Note names for soprano, alto, tenor and bass; notes after “›” are passing tones, and gold ones are new-key notes.</p>'),
  staff: () => L('<h4>五線譜</h4><p>大譜表：高音譜是 S、A，低音譜是 T、B。灰色音符是經過音，金色是新調特徵音；新調段落開頭用雙縱線換調號。</p><p class="muted">譜會自動縮放到一個畫面；「匯出」可下載 MusicXML 或 SVG。</p>', '<h4>Staff</h4><p>Grand staff: S and A on the treble staff, T and B on the bass staff. Gray notes are passing tones and gold ones new-key notes; a double barline and new key signature mark the new-key section.</p><p class="muted">The score scales to fit one screen; download MusicXML or SVG from “Export”.</p>'),
  songs: () => L('<h4>相關歌曲</h4><p>用到這種手法的曲例。黑色按鈕會從轉調前幾秒開始播放；「在 YouTube 搜尋」表示沒找到可確認的影片版本。</p>', '<h4>Songs</h4><p>Songs that use this technique. Black buttons start a few seconds before the key change; “Search YouTube” means no confirmable video version was found.</p>')
};
function placePanel(panel, trigger) {
  const small = window.innerWidth < 700;
  panel.classList.toggle('sheet', small);
  panel.hidden = false;
  $('#popbg').hidden = !small;
  if (small) { panel.style.left = ''; panel.style.top = ''; return; }
  const r = trigger.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const pw = panel.offsetWidth, ph = panel.offsetHeight;
  const left = Math.min(Math.max(8, r.left - 8), vw - pw - 8);
  let top = r.bottom + 6;
  if (top + ph > vh - 8) top = r.top - ph - 6 > 8 ? r.top - ph - 6 : Math.max(8, vh - 8 - ph);
  panel.style.left = Math.round(left + window.scrollX) + 'px';
  panel.style.top = Math.round(top + window.scrollY) + 'px';
}
function closePanels() {
  ['#pop', '#morePanel', '#exportPanel', '#popbg'].forEach(sel => { const p = $(sel); if (p) p.hidden = true; });
  if (POPT) { POPT.setAttribute('aria-expanded', 'false'); POPT = null; }
}
function togglePanel(panel, trigger, fill) {
  const same = POPT === trigger && !panel.hidden;
  closePanels();
  if (same) return;
  if (fill) fill();
  placePanel(panel, trigger);
  POPT = trigger; trigger.setAttribute('aria-expanded', 'true');
}
function openInfo(trigger) {
  const fn = INFO[trigger.dataset.info]; if (!fn) return;
  togglePanel($('#pop'), trigger, () => { $('#pop .popbody').innerHTML = fn(); });
}
let toastT = 0;
function toast(t, err) {
  const el = $('#toast'); if (!el) return;
  clearTimeout(toastT);
  if (!t) { el.classList.remove('show'); return; }
  el.textContent = t; el.classList.toggle('err', !!err); el.classList.add('show');
  toastT = setTimeout(() => el.classList.remove('show'), err ? 5200 : 3400);
}

/* ---------- playback ---------- */
let PLAY = null;
function play() {
  if (!CUR) return;
  stop();
  const ac = AU.ctx();
  const spb = 60 / S.bpm, t0 = ac.currentTime + 0.12;
  const perf = window.GROOVE.build(CUR, { style: S.groove, beats: S.beats, drums: S.drums });
  perf.events.forEach(e => { const at = t0 + e.t * spb; if (e.ch === 9) AU.drum(e.inst, at, e.vel); else AU.note(e.midi, at, Math.max(0.06, e.dur * spb), e.vel, e.ch === 1 ? 'bass' : S.timbre); });
  PLAY = { t0, spb, raf: 0, last: -1, ev: perf.events.filter(e => e.ch !== 9) };
  const btn = $('#play'); btn.textContent = L('■ 停止', '■ Stop'); btn.setAttribute('aria-pressed', 'true');
  const ph = $('#ph'), sc = $('#scoreScroll'), cards = $$('#detail .card'), ppb = CUR.colW / S.beats, total = CUR.tl.beats;
  const tick = () => {
    if (!PLAY) return;
    const beat = (AU.now() - PLAY.t0) / PLAY.spb;
    if (beat > total + 0.4) { stop(); return; }
    if (beat >= 0) {
      const x = beat * ppb;
      if (ph) { ph.style.display = ''; ph.setAttribute('x1', x); ph.setAttribute('x2', x); }
      const ci = Math.min(CUR.chords.length - 1, Math.floor(beat / S.beats));
      if (ci !== PLAY.last) {
        PLAY.last = ci;
        cards.forEach((c, i) => c.classList.toggle('now', i === ci));
        const left = 72 + ci * CUR.colW;
        if (sc && (left < sc.scrollLeft + 72 || left + CUR.colW > sc.scrollLeft + sc.clientWidth)) sc.scrollLeft = Math.max(0, left - 72 - CUR.colW);
      }
      setKeys(PLAY.ev.filter(e => beat >= e.t && beat < e.t + e.dur).map(e => ({ m: e.midi, c: (e.kind === 'chord' || e.kind === 'comp' || e.kind === 'bass') && CUR.chords[e.ci] ? CUR.chords[e.ci].zone : 'pt' })));
    }
    PLAY.raf = requestAnimationFrame(tick);
  };
  PLAY.raf = requestAnimationFrame(tick);
}
function stop() {
  if (PLAY) cancelAnimationFrame(PLAY.raf);
  PLAY = null;
  AU.stopAll();
  const b = $('#play'); if (b) { b.textContent = L('▶ 播放', '▶ Play'); b.setAttribute('aria-pressed', 'false'); }
  const ph = $('#ph'); if (ph) ph.style.display = 'none';
  $$('#detail .card.now').forEach(c => c.classList.remove('now'));
  setKeys([]);
}
let chordTimer = 0;
function playChord(i) {
  if (!CUR) return;
  stop();
  const ac = AU.ctx(); const t = ac.currentTime + 0.03;
  CUR.V[i].forEach((m, vi) => AU.note(m, t, 1.5, vi === 0 ? 0.95 : 0.72, S.timbre));
  setKeys(CUR.V[i].map(m => ({ m, c: CUR.chords[i].zone })));
  const cards = $$('#detail .card'); cards.forEach((c, k) => c.classList.toggle('now', k === i));
  clearTimeout(chordTimer);
  chordTimer = setTimeout(() => { if (!PLAY) { setKeys([]); cards.forEach(c => c.classList.remove('now')); } }, 1600);
}

/* ---------- export ---------- */
function chartText() {
  const { chords, V, tl, O, N, r } = CUR;
  const pad = (x, w) => { x = String(x); let len = 0; for (const ch of x) len += /[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 2 : 1; return x + ' '.repeat(Math.max(1, w - len)); };
  const W = 9, lines = [];
  const styleN = S.style === 'classical' ? L('古典', 'classical') : S.style === 'jazz' ? L('爵士', 'jazz') : L('流行', 'pop');
  const st = window.GROOVE.BYID[S.groove];
  lines.push(L(`調調助手：${M.keyName(O)} → ${M.keyName(N)}｜${r.name}（${styleN}風格）`, `Modulate: ${M.keyName(O)} → ${M.keyName(N)} | ${r.name} (${styleN} style)`));
  lines.push(r.why, '', L(`伴奏：${st.name}，速度 ${S.bpm}`, `Groove: ${st.nameEn}, tempo ${S.bpm}`), '');
  lines.push(pad('', 6) + chords.map(c => pad(M.sym(c), W)).join(''));
  lines.push(pad(M.keyTag(O) + ':', 6) + chords.map(c => pad(c.labels.old || '', W)).join(''));
  lines.push(pad(M.keyTag(N) + ':', 6) + chords.map(c => pad(c.labels.new || '', W)).join(''));
  lines.push('', L('聲部（› 後面是經過音）：', 'Voices (› = passing tones):'));
  for (let vi = 3; vi >= 0; vi--) {
    lines.push(VOICEN(vi) + L('：', ': ') + chords.map((c, i) => { const m = V[i][vi]; const pts = tl.pts[i][vi]; return M.nmo(M.toneAt(c, m), m) + (pts.length ? ' › ' + pts.map(p => p.name).join(' ') : ''); }).join(' | '));
  }
  lines.push('', L('和弦譜：| ', 'Chord chart: | ') + chords.map(c => M.sym(c)).join(' | ') + ' |');
  return lines.join('\n');
}
function openChart() {
  if (!CUR) return;
  const d = $('#dlg'); $('#dlgText').value = chartText(); $('#dlgMsg').textContent = '';
  if (d.showModal) d.showModal(); else d.setAttribute('open', '');
}
function copyChart() {
  const ta = $('#dlgText'); const txt = ta.value;
  const done = () => { $('#dlgMsg').textContent = L('已複製到剪貼簿', 'Copied to clipboard'); };
  const fallback = () => { ta.focus(); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { $('#dlgMsg').textContent = L('請按 Ctrl/⌘ + C 複製', 'Press Ctrl/⌘ + C to copy'); } };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
}
function downloadMidi() {
  if (!CUR) return;
  const perf = window.GROOVE.build(CUR, { style: S.groove, beats: S.beats, drums: S.drums });
  const bytes = window.GROOVE.toMidi(perf, S.bpm, { piano: { ep: 4, organ: 16, pluck: 24 }[S.timbre] || 0, bass: ['jazz', 'blues', 'bossa'].includes(S.groove) ? 32 : 33 });
  const blob = new Blob([bytes], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = L(`轉調_${M.nm(CUR.O.tonic)}${CUR.O.mode === 'major' ? '大調' : '小調'}_到_${M.nm(CUR.N.tonic)}${CUR.N.mode === 'major' ? '大調' : '小調'}_${CUR.r.id}.mid`, `Modulate_${M.nm(CUR.O.tonic)}${CUR.O.mode === 'major' ? 'major' : 'minor'}_to_${M.nm(CUR.N.tonic)}${CUR.N.mode === 'major' ? 'major' : 'minor'}_${CUR.r.id}.mid`).replace(/[♯]/g, 'sharp').replace(/[♭]/g, 'flat');
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function toggleSec(sec) {
  const key = { roll: 'openRoll', satb: 'openSatb', staff: 'openStaff', songs: 'openSongs' }[sec];
  S[key] = !S[key];
  const btn = $(`#detail .disc[data-sec="${sec}"]`); if (btn) btn.setAttribute('aria-expanded', String(S[key]));
  if (sec === 'staff') { const el = $('#staff'); el.hidden = !S.openStaff; if (S.openStaff) renderStaff(); }
  else if (sec === 'songs') { const el = $('#songsBox'); if (el) el.hidden = !S.openSongs; }
  else { const sc = $('#detail .score'); if (sc) sc.classList.toggle('open-' + sec, S[key]); }
}
function renderStaff() {
  const el = $('#staff'); if (!el || !CUR || !window.STAFF || !S.openStaff) return;
  try {
    const r = window.STAFF.fit(CUR, S.beats, Math.max(280, el.clientWidth - 2), Math.max(320, window.innerHeight - 150));
    el.innerHTML = r.svg + L(`<p class="staffnote">${r.sc < 0.995 ? `已縮放為 ${Math.round(r.sc * 100)}%，整份譜放進一個畫面` : '原尺寸即可放進一個畫面'}</p>`, `<p class="staffnote">${r.sc < 0.995 ? `Scaled to ${Math.round(r.sc * 100)}% so the whole score fits on one screen` : 'Fits on one screen at full size'}</p>`);
  }
  catch (e) { el.innerHTML = L(`<p class="msg err">五線譜產生失敗：${esc(e.message)}</p>`, `<p class="msg err">Could not draw the staff: ${esc(e.message)}</p>`); if (window.console) console.error(e); }
}
let rsT = 0;
window.addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(renderStaff, 160); });
function fileBase() { return L(`轉調_${M.nm(CUR.O.tonic)}_${M.nm(CUR.N.tonic)}_${CUR.r.id}`, `Modulate_${M.nm(CUR.O.tonic)}_${M.nm(CUR.N.tonic)}_${CUR.r.id}`).replace(/♯/g, 'sharp').replace(/♭/g, 'flat'); }
function saveBlob(data, type, name) { const blob = new Blob([data], { type }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 3000); }
function downloadXML() { if (!CUR) return; saveBlob(window.STAFF.musicXML(CUR, S.beats, `${M.keyName(CUR.O)} → ${M.keyName(CUR.N)}｜${CUR.r.name}`), 'application/vnd.recordare.musicxml+xml', fileBase() + '.musicxml'); }
function downloadSVG() { if (!CUR) return; saveBlob(window.STAFF.fit(CUR, S.beats, 1000, 1414, { export: true }).svg, 'image/svg+xml', fileBase() + '.svg'); }
function demodal(a) { const m = a[2]; return (m === 'major' || m === 'minor') ? a : fitTonic([a[0], a[1], M.MODES[m].fam]); }
function setAdv(on) {
  S.adv = on; const sw = $('#adv'); if (sw) sw.setAttribute('aria-checked', String(on)); document.body.classList.toggle('is-adv', on); $('#quickModeSel').hidden = !on;
  if (!on) {
    S.from = demodal(S.from); S.to = demodal(S.to);
    if (sameKey(keyOf(S.from), keyOf(S.to))) S.to = fitTonic(fromDefault(M.defaultKey(M.pc(M.note(S.from[0], S.from[1])) + 2, S.from[2])));
  }
  syncKeySelects(); renderKB(); $('#songPage').dataset.ready = ''; if (!$('#songs').hidden) renderSongs();
}

/* ---------- main render ---------- */
function render() {
  updateBreath();
  try {
    const { O, N, cx, intro } = compute();
    renderRelation(O, N);
    renderDep(O);
    const vis = VIS();
    let r = vis.find(x => x.id === S.sel);
    if (!r || (!r.ok && !S.pinned)) r = vis.find(x => x.ok) || vis[0];
    S.sel = r ? r.id : null; S.pinned = false; SELR = r || null;
    renderMethods();
    renderDetail(r, O, N, cx, intro);
    updateQuickLink();
    if (POPT && !document.body.contains(POPT)) closePanels();
  } catch (e) {
    $('#detail').innerHTML = L(`<p class="na">產生時發生錯誤：${esc(e.message)}</p>`, `<p class="na">Generation error: ${esc(e.message)}</p>`);
    if (window.console) console.error(e);
  }
}

/* ---------- knowledge base & songs pages ---------- */
function renderKB() {
  const page = $('#kbPage'), en = isEN();
  const songTitles = id => KB.songs.filter(s => s.m.includes(id)).map(s => (en ? `“${esc(KV(s, 't'))}”` : `〈${esc(KV(s, 't'))}〉`)).join(L('、', ', '));
  const X = v => (I.lang === 'cn' && typeof v === 'string' ? I.toSC(v) : v);
  const src = refs => `<p class="src">${L('來源：', 'Sources: ')}${(refs || []).map(refLink).join(L('、', ', '))}</p>`;
  let h = `<h1>${L('轉調知識庫', 'Modulation knowledge base')}</h1><p class="lead">${L('整理大學樂理教材、Berklee 線上課程文章、爵士理論資料與華語樂評裡的轉調知識。每個方法都附原理、寫法、例子與曲例，也可以直接送到工作台試聽。', 'Key-change knowledge gathered from university theory textbooks, Berklee Online articles, jazz theory resources and Chinese-language music writing. Every method comes with how it works, how to write it, an example and songs, and you can send it straight to the studio to hear it.')}</p>`;
  h += `<nav class="toc" aria-label="${L('知識庫目錄', 'Contents')}"><a href="#kb-concepts">${L('基本觀念', 'Basics')}</a>${S.adv ? `<a href="#kb-modes">${L('七種調式', 'The seven modes')}</a>` : ''}<a href="#kb-methods">${L('轉調方法', 'Methods')}</a><a href="#kb-cheat">${L('依音程選方法', 'Choose by interval')}</a><a href="#kb-score">${L('適用度評分', 'Scoring')}</a><a href="#kb-connect">${L('經過音與連接技巧', 'Passing tones & connections')}</a><a href="#kb-pitfalls">${L('常見錯誤', 'Common mistakes')}</a><a href="#kb-practice">${L('練習建議', 'Practice')}</a><a href="#kb-refs">${L('參考來源', 'References')}</a></nav>`;
  h += `<h2 id="kb-concepts">${L('基本觀念', 'Basics')}</h2>` + KB.concepts.filter(c => S.adv || c.level !== 'advanced').map(c => `<div class="concept"><h3>${esc(KV(c, 'h'))}</h3>${KA(c, 'p').map(p => `<p>${esc(p)}</p>`).join('')}${src(c.refs)}</div>`).join('');
  if (S.adv) h += `<h2 id="kb-modes">${L('七種調式一覽', 'The seven modes')}</h2><div class="tablewrap"><table class="cheat modes"><thead><tr><th>${L('調式', 'Mode')}</th><th>${L('和大小調的差別', 'Compared with major/minor')}</th><th>${L('色彩音', 'Color note')}</th><th>${L('特徵和弦', 'Color chord')}</th><th>${L('常見進行', 'Typical progression')}</th><th>${L('聽聽看', 'Listen')}</th></tr></thead><tbody>${KB.modes.map(x => `<tr><td>${esc(KV(x, 'name'))}</td><td>${esc(KV(x, 'rel'))}</td><td>${esc(KV(x, 'color'))}</td><td>${esc(KV(x, 'chord'))}</td><td>${esc(KV(x, 'prog'))}</td><td>${esc(KV(x, 'ex'))}</td></tr>`).join('')}</tbody></table></div>${src(KB.modesRefs)}`;
  h += `<h2 id="kb-methods">${L('轉調方法', 'Methods')}</h2>${S.adv ? '' : `<p class="lead">${L('目前只顯示常用方法；把右上角切換到「進階」可看全部方法（含調式）。', 'Showing the common methods only; switch to Advanced (top right) for every method, including modes.')}</p>`}` + KB.methods.filter(k => S.adv || k.level !== 'advanced').map(k => `<article class="method" id="m-${k.id}"><div class="mh"><h3>${esc(KV(k, 'name'))}</h3><p class="en">${esc(en ? '' : L(k.en))}</p><span class="tag">${esc(KV(k, 'family'))}</span><span class="tag">${k.level === 'advanced' ? L('進階', 'Advanced') : L('常用', 'Common')}</span><br>${DEMO[k.id] ? `<button type="button" class="btn" data-demo="${k.id}">${L('在工作台試聽', 'Try it in the studio')}</button>` : ''}</div>
    <div><p class="sum">${esc(KV(k, 'summary'))}</p><p>${esc(KV(k, 'how'))}</p><h4>${L('寫法', 'How to write it')}</h4><ol>${KA(k, 'steps').map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="ex">${esc(KV(k, 'example'))}</p><p>${L('注意：', 'Watch out: ')}${esc(KV(k, 'pitfalls'))}</p>${songTitles(k.id) ? `<p>${L('曲例：', 'Songs: ')}${songTitles(k.id)}</p>` : ''}${src(k.refs)}</div></article>`).join('');
  const cheat = en ? KB.cheatEn : KB.cheat;
  h += `<h2 id="kb-cheat">${L('依音程選方法', 'Choose a method by interval')}</h2><div class="tablewrap"><table class="cheat"><thead><tr><th>${L('目標調和原調的關係', 'Target relative to the old key')}</th><th>${L('推薦方法', 'Recommended methods')}</th><th>${L('例子（從 C 大調出發）', 'Example (from C major)')}</th></tr></thead><tbody>${cheat.map((row, i) => [row, i]).filter(([, i]) => S.adv || KB.cheatLevel[i] !== 'advanced').map(([[a, b, c]]) => `<tr><td>${esc(X(a))}</td><td>${esc(X(b))}</td><td>${esc(X(c))}</td></tr>`).join('')}</tbody></table></div>`;
  const sc = en ? KB.scoringEn : KB.scoring;
  h += `<h2 id="kb-score">${L('適用度評分方式', 'How suitability is scored')}</h2><p class="lead">${esc(X(sc.intro))}</p><div class="tablewrap"><table class="cheat scoretbl"><thead><tr><th>${L('指標', 'Criterion')}</th><th>${L('配分', 'Points')}</th><th>${L('怎麼量', 'How it is measured')}</th></tr></thead><tbody>${KB.scoring.items.map(([x, y, z], i) => `<tr><td>${esc(en ? sc.items[i][0] : X(x))}</td><td>${y}</td><td>${esc(en ? sc.items[i][1] : X(z))}</td></tr>`).join('')}</tbody></table></div><p class="lead" style="margin-top:12px">${esc(STARS_TXT())}</p><p class="lead">${esc(X(sc.limits))}</p>`;
  h += `<h2 id="kb-connect">${L('經過音與連接技巧', 'Passing tones and connections')}</h2><dl class="connect">${(en ? KB.connectEn : KB.connect).map(([a, b]) => `<dt>${esc(X(a))}</dt><dd>${esc(X(b))}</dd>`).join('')}</dl>`;
  h += `<h2 id="kb-pitfalls">${L('常見錯誤', 'Common mistakes')}</h2><ul class="plain">${(en ? KB.pitfallsEn : KB.pitfalls).map(p => `<li>${esc(X(p))}</li>`).join('')}</ul>`;
  h += `<h2 id="kb-practice">${L('練習建議', 'Practice suggestions')}</h2><ol class="plain">${(en ? KB.practiceEn : KB.practice).map(p => `<li>${esc(X(p))}</li>`).join('')}</ol>`;
  h += `<h2 id="kb-refs">${L('參考來源', 'References')}</h2><ol class="refs">${Object.keys(KB.refs).map(id => `<li>${refLink(id)}</li>`).join('')}</ol>`;
  page.innerHTML = h;
}
const SF = { g: '全部', m: '全部', q: '' };
function genreLabel(g) { return g === '全部' ? L('全部', 'All') : isEN() ? ((window.KB_EN && window.KB_EN.genre[g]) || g) : L(g); }
function renderSongs() {
  const vk = visKB();
  const pool = KB.songs.filter(s => s.m.some(id => vk.has(id)));
  if (SF.m !== '全部' && !vk.has(SF.m)) SF.m = '全部';
  const genres = ['全部', ...new Set(pool.map(s => s.g))];
  if (!genres.includes(SF.g)) SF.g = '全部';
  const page = $('#songPage');
  if (!page.dataset.ready) {
    page.innerHTML = `<h1>${L('歌曲範例', 'Song examples')}</h1><p class="lead">${L('從流行、華語、古典、爵士到電影配樂的轉調實例。黑色按鈕會直接從轉調前幾秒開始播放（時間取自各來源標示）；沒有找到可靠影片版本的曲子提供 YouTube 搜尋，並註明原曲錄音的轉調時間。', 'Key changes from pop, Mandopop, classical, jazz and film music. Black buttons start a few seconds before the key change (times as given by each source); songs without a confirmable video link to a YouTube search and give the time in the original recording.')}</p>
      <div class="filters"><div class="chips" id="gChips"></div>
      <label>${L('手法', 'Method')} <select id="mSel"><option value="全部">${L('全部手法', 'All methods')}</option>${KB.methods.filter(k => vk.has(k.id)).map(k => `<option value="${k.id}">${esc(KV(k, 'name'))}</option>`).join('')}</select></label>
      <label>${L('搜尋', 'Search')} <input type="search" id="sQ" placeholder="${L('曲名、歌手或調性', 'Title, artist or key')}"></label><span class="count" id="sCount"></span></div><div class="songgrid" id="sGrid"></div>`;
    page.dataset.ready = '1';
    $('#mSel').addEventListener('change', e => { SF.m = e.target.value; renderSongs(); });
    $('#sQ').value = SF.q;
    $('#sQ').addEventListener('input', e => { SF.q = e.target.value.trim(); renderSongs(); });
    if (!page.dataset.bound) {
      page.dataset.bound = '1';
      page.addEventListener('click', e => {
        const g = e.target.closest('[data-g]'); if (g) { SF.g = g.dataset.g; renderSongs(); return; }
        const t = e.target.closest('[data-m]'); if (t) { SF.m = t.dataset.m; $('#mSel').value = SF.m; renderSongs(); }
      });
    }
  }
  $('#mSel').value = SF.m;
  $('#gChips').innerHTML = genres.map(g => `<button type="button" class="chip" data-g="${esc(g)}" aria-pressed="${g === SF.g}">${esc(genreLabel(g))}</button>`).join('');
  const q = SF.q.toLowerCase();
  const hay = x => { const e = x.i18nEn || {}; const t = [x.t, x.a, x.c, x.n].join(' '); return (t + ' ' + I.toSC(t) + ' ' + [e.t, e.a, e.c, e.n].join(' ')).toLowerCase(); };
  const list = pool.filter(x => (SF.g === '全部' || x.g === SF.g) && (SF.m === '全部' || x.m.includes(SF.m)) && (!q || hay(x).includes(q)));
  const hid = KB.songs.length - pool.length;
  $('#sCount').textContent = L(`共 ${list.length} 首`, `${list.length} songs`) + (hid ? L(`（另有 ${hid} 首只用到進階手法，切換到「進階」顯示）`, ` (${hid} more use only advanced methods; switch to Advanced)`) : '');
  $('#sGrid').innerHTML = list.length ? list.map(x => `<article class="song"><h3>${esc(KV(x, 't'))}</h3><p class="by">${esc(KV(x, 'a'))}${x.y ? L('，', ', ') + x.y : ''}${L('，', ', ')}${esc(genreLabel(x.g))}</p><p class="chg">${esc(KV(x, 'c'))}</p><p class="nt">${esc(KV(x, 'n'))}</p><p class="vids">${videoHTML(x)}</p><p>${x.m.filter(id => vk.has(id)).map(id => `<button type="button" class="mtag" data-m="${id}">${esc(KBM[id] ? KV(KBM[id], 'name') : id)}</button>`).join('')}</p><p class="src">${L('來源：', 'Source: ')}${refLink(x.r)}</p></article>`).join('')
    : `<p class="na">${L('沒有符合條件的曲例，換個篩選試試。', 'No songs match — try another filter.')}</p>`;
}

/* ---------- tabs ---------- */
function showTab(id) {
  $$('.tabs [role=tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === id)));
  $$('.view').forEach(v => { v.hidden = v.id !== id; });
  if (id !== 'studio') stop();
  if (id === 'songs') renderSongs();
  window.scrollTo(0, 0);
}

/* ---------- events ---------- */
function setSeg(id, val) { $$(`#${id} button`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === val))); }
function applyQuick(q) {
  const O = keyOf(S.from); const p = M.kpc(O);
  let k;
  if (q === 'dom') k = M.defaultKey(p + 7, O.mode);
  else if (q === 'sub') k = M.defaultKey(p + 5, O.mode);
  else if (q === 'rel') k = O.mode === 'major' ? M.defaultKey(p + 9, 'minor') : M.defaultKey(p + 3, 'major');
  else if (q === 'par') k = M.mkKey(O.tonic, O.mode === 'major' ? 'minor' : 'major');
  else if (q.indexOf('m:') === 0) { S.to = fitTonic([O.tonic.L, O.tonic.acc, q.slice(2)]); if (sameKey(keyOf(S.from), keyOf(S.to)) && M.modeOf(keyOf(S.from)) === M.modeOf(keyOf(S.to))) return; syncKeySelects(); render(); return; }
  else k = M.defaultKey(p + Number(q), O.mode);
  S.to = fitTonic(fromDefault(k));
  syncKeySelects(); render();
}
const ATTRS = [['aria-label', 'AriaLabel'], ['title', 'Title'], ['placeholder', 'Placeholder']];
function parseKeyParam(v) {
  const m = /^([A-Ga-g])(s|b|#)?-(major|minor)$/.exec(v || ''); if (!m) return null;
  return ['CDEFGAB'.indexOf(m[1].toUpperCase()), !m[2] ? 0 : m[2] === 'b' ? -1 : 1, m[3]];
}
function applyParams() {
  let q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
  const f = parseKeyParam(q.get('from')), t = parseKeyParam(q.get('to')), m = q.get('m');
  if (f) S.from = fitTonic(f);
  if (t) S.to = fitTonic(t);
  if (m && M.LEVEL[m]) { S.sel = m; S.pinned = true; if (M.LEVEL[m] === 'advanced') setAdv(true); }
  if (f || t) syncKeySelects();
}
function kpOf(a) { const k = keyOf(a), t = k.tonic; return 'CDEFGAB'[t.L] + (t.acc > 0 ? 's' : t.acc < 0 ? 'b' : '') + '-' + k.mode; }
function updateQuickLink() { const ql = $('#quickLink'); if (ql) ql.setAttribute('href', `index.html?from=${kpOf(S.from)}&to=${kpOf(S.to)}&lang=${I.lang}`); }
function manualHref() {
  const f = I.lang === 'en' ? 'manual.en.md' : 'manual.md';
  const h = location.hostname, parts = location.pathname.split('/').filter(Boolean);
  if (/\.github\.io$/.test(h)) { const user = h.split('.')[0]; const repo = parts.length && !/\.html?$/.test(parts[0]) ? parts[0] : user + '.github.io'; return `https://github.com/${user}/${repo}/blob/main/docs/${f}`; }
  return 'docs/' + f;
}
function applyStatic() {
  document.querySelectorAll('[data-en]').forEach(el => { if (el.dataset.tw == null) el.dataset.tw = el.textContent; el.textContent = L(el.dataset.tw, el.dataset.en); });
  ATTRS.forEach(([a, k]) => document.querySelectorAll(`[data-en-${a}]`).forEach(el => { if (el.dataset['tw' + k] == null) el.dataset['tw' + k] = el.getAttribute(a) || ''; el.setAttribute(a, L(el.dataset['tw' + k], el.dataset['en' + k])); }));
  document.documentElement.lang = I.HTML_LANG[I.lang];
  document.title = L('調調助手｜完整版', 'Modulate — full version');
  const kb = $('#dlKb'); if (kb) kb.setAttribute('href', { tw: 'docs/knowledge-base.md', cn: 'docs/knowledge-base.zh-CN.md', en: 'docs/knowledge-base.en.md' }[I.lang]);
  const ls = $('#lang'); if (ls) ls.value = I.lang;
  const gd = $('#dlGuide'); if (gd) gd.setAttribute('href', I.lang === 'en' ? 'guide.en.html' : 'guide.html');
}
function fillOptions() {
  $('#cad').innerHTML = CADS_SRC.map(([v, tw, en]) => `<option value="${v}">${esc(L(tw, en))}</option>`).join(''); $('#cad').value = S.cad;
  $('#groove').innerHTML = window.GROOVE.STYLES.map(st => `<option value="${st.id}">${esc(L(st.name, st.nameEn))}</option>`).join(''); $('#groove').value = S.groove;
}
function setLang(l, keepUrl) {
  I.set(l); closePanels(); applyStatic(); fillOptions(); syncKeySelects(); renderKB();
  $('#songPage').dataset.ready = ''; if (!$('#songs').hidden) renderSongs();
  render();
  if (keepUrl) { try { const u = new URL(location.href); u.searchParams.set('lang', I.lang); history.replaceState(null, '', u.toString()); } catch (e) { /* sandboxed */ } }
}
function wire() {
  fillOptions();
  syncKeySelects(); setSeg('style', S.style); setSeg('pt', S.pt);
  const onKey = (which) => () => {
    const t = $(which === 'from' ? '#fromT' : '#toT').value.split(',').map(Number);
    const md = $(which === 'from' ? '#fromM' : '#toM').value;
    S[which] = fitTonic([t[0], t[1], md]);
    syncKeySelects(); render();
  };
  ['fromT', 'fromM'].forEach(id => $('#' + id).addEventListener('change', onKey('from')));
  ['toT', 'toM'].forEach(id => $('#' + id).addEventListener('change', onKey('to')));
  $('#swap').addEventListener('click', () => { const t = S.from; S.from = S.to; S.to = t; syncKeySelects(); render(); });
  $('#quick').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) applyQuick(b.dataset.q); });
  $('#quickModeSel').addEventListener('change', e => { const v = e.target.value; e.target.value = ''; if (v) applyQuick('m:' + v); });
  $('#dep').addEventListener('change', e => { S.dep = e.target.value; render(); });
  $('#style').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; S.style = b.dataset.v; setSeg('style', S.style); render(); });
  $('#pt').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; S.pt = b.dataset.v; setSeg('pt', S.pt); render(); });
  $('#cad').addEventListener('change', e => { S.cad = e.target.value; render(); });
  [['chrom', 'chrom'], ['intro', 'intro'], ['confirm', 'confirm'], ['lead', 'lead'], ['tail', 'tail']].forEach(([id, k]) => $('#' + id).addEventListener('change', e => { S[k] = e.target.checked; render(); }));
  $('#beats').addEventListener('change', e => { S.beats = Number(e.target.value); render(); });
  $('#bpm').addEventListener('input', e => { S.bpm = Number(e.target.value); $('#bpmOut').textContent = S.bpm; updateBreath(); if (PLAY) stop(); });
  $('#timbre').addEventListener('change', e => { S.timbre = e.target.value; });
  const msg = (t, err) => toast(t, err);
  const parse = (sel) => {
    const txt = $(sel || '#prog').value.trim();
    if (!txt) { msg(L('先輸入和弦，例如：C G Am F', 'Enter chords first, e.g. C G Am F'), true); return null; }
    const { chords, errors } = M.parseProgression(txt);
    if (errors.length) { msg(L(`看不懂這些和弦：${errors.join('、')}。可用寫法如 C、Am、G7、Fmaj7、Bm7b5、D/F#。`, `Couldn’t read these chords: ${errors.join(', ')}. Use names like C, Am, G7, Fmaj7, Bm7b5, D/F#.`), true); return null; }
    if (!chords.length) { msg(L('沒有讀到和弦。', 'No chords found.'), true); return null; }
    return chords;
  };
  $('#progApply').addEventListener('click', () => {
    const ch = parse(); if (!ch) return;
    S.prog = ch; $('#progClear').disabled = false;
    msg(L(`已套用 ${ch.length} 個和弦，從最後一個 ${M.sym(ch[ch.length - 1])} 開始轉調。調性不對可按「偵測」。`, `Applied ${ch.length} chords; the modulation starts from the last one, ${M.sym(ch[ch.length - 1])}. If the key is wrong, press “Detect”.`));
    render();
  });
  $('#prog').addEventListener('keydown', e => { if (e.key === 'Enter') $('#progApply').click(); });
  $('#progDetect').addEventListener('click', () => {
    const ch = parse(); if (!ch) return;
    const k = M.detectKey(ch);
    S.prog = ch; $('#progClear').disabled = false;
    S.from = fitTonic(fromDefault(k));
    if (sameKey(keyOf(S.from), keyOf(S.to))) S.to = fitTonic(fromDefault(M.defaultKey(M.kpc(k) + 2, k.mode)));
    syncKeySelects();
    msg(L(`看起來是 ${M.keyName(k)}，已設為原調並套用 ${ch.length} 個和弦。`, `Looks like ${M.keyName(k)}; set as the old key and applied ${ch.length} chords.`));
    render();
  });
  $('#progClear').addEventListener('click', () => { S.prog = null; $('#prog').value = ''; $('#progClear').disabled = true; msg(''); render(); });
  $('#prog2On').addEventListener('change', e => { S.prog2On = e.target.checked; ['#prog2', '#prog2Apply', '#prog2Detect'].forEach(x => { $(x).disabled = !S.prog2On; }); $('#prog2Clear').disabled = !S.prog2On || !S.prog2; render(); });
  $('#prog2Apply').addEventListener('click', () => {
    const ch = parse('#prog2'); if (!ch) return;
    S.prog2 = ch; $('#prog2Clear').disabled = false;
    const k = M.detectKey(ch), cur = keyOf(S.to);
    msg(L(`已套用轉調後的 ${ch.length} 個和弦，會接在轉調段後面；第一個和弦若是新調主和弦，就由它當抵達點。`, `Applied ${ch.length} chords for after the key change; they follow the bridge, and a new-key tonic at the start becomes the arrival.`) + (k && !sameKey(k, cur) ? L(`這段看起來比較像 ${M.keyName(k)}，按「偵測」可設為目標調。`, ` This looks more like ${M.keyName(k)} — press “Detect” to make it the target key.`) : ''));
    render();
  });
  $('#prog2').addEventListener('keydown', e => { if (e.key === 'Enter') $('#prog2Apply').click(); });
  $('#prog2Detect').addEventListener('click', () => {
    const ch = parse('#prog2'); if (!ch) return;
    const k = M.detectKey(ch);
    S.prog2 = ch; $('#prog2Clear').disabled = false;
    if (sameKey(k, keyOf(S.from))) { msg(L(`轉調後的進行看起來也是 ${M.keyName(k)}，和原調相同；請確認原調，或改選其他目標調。`, `The “after” progression also looks like ${M.keyName(k)}, the same as the old key; check the old key or choose another target.`), true); render(); return; }
    S.to = fitTonic(fromDefault(k)); syncKeySelects();
    msg(L(`轉調後的進行看起來是 ${M.keyName(k)}，已設為目標調。`, `The “after” progression looks like ${M.keyName(k)}; set as the target key.`));
    render();
  });
  $('#prog2Clear').addEventListener('click', () => { S.prog2 = null; $('#prog2').value = ''; $('#prog2Clear').disabled = true; msg(''); render(); });
  $('#groove').addEventListener('change', e => {
    S.groove = e.target.value; const st = window.GROOVE.BYID[S.groove];
    if (st.bpm) { S.bpm = st.bpm; $('#bpm').value = st.bpm; $('#bpmOut').textContent = st.bpm; } updateBreath();
    if (st.bpm) toast(L(`${st.name}：速度設為 ${st.bpm}`, `${st.nameEn}: tempo set to ${st.bpm}`));
    if (PLAY) stop();
  });
  $('#drums').addEventListener('change', e => { S.drums = e.target.checked; if (PLAY) stop(); });
  $('#methodList').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (!b) return; S.sel = b.dataset.id; S.pinned = true; render(); });
  $('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) showTab(b.dataset.tab); });
  document.addEventListener('click', e => {
    const d = e.target.closest('[data-demo]');
    if (d) {
      if (KBM[d.dataset.demo].level === 'advanced' && !S.adv) setAdv(true);
      const [f, t] = DEMO[d.dataset.demo];
      S.from = f.slice(); S.to = t.slice(); S.prog = null; $('#prog').value = ''; $('#progClear').disabled = true; msg('');
      S.sel = KBM[d.dataset.demo].app; S.pinned = true;
      syncKeySelects(); showTab('studio'); render(); return;
    }
    const j = e.target.closest('[data-kbjump]');
    if (j) { e.preventDefault(); showTab('kb'); const el = document.getElementById(j.dataset.kbjump); if (el) el.scrollIntoView(); return; }
    const s = e.target.closest('[data-songs]');
    if (s) { e.preventDefault(); SF.m = (RELATED[s.dataset.songs] || [s.dataset.songs])[0]; SF.g = '全部'; showTab('songs'); const sel = $('#mSel'); if (sel) sel.value = SF.m; renderSongs(); }
  });
  $('#dlgCopy').addEventListener('click', copyChart);
  $('#dlgClose').addEventListener('click', () => { const d = $('#dlg'); if (d.close) d.close(); else d.removeAttribute('open'); });
  $('#lang').addEventListener('change', e => setLang(e.target.value, true));
  const cofPick = g => {
    const [lab, mode] = g.dataset.k.split('|');
    const nk = [LETTERS_IDX(lab), lab.indexOf('♯') >= 0 ? 1 : lab.indexOf('♭') >= 0 ? -1 : 0, mode];
    if (sameKey(keyOf(nk), keyOf(S.from))) { toast(L('這就是原調，請點另一個調。', 'That is the old key — pick another one.')); return; }
    S.to = fitTonic(nk); syncKeySelects(); render();
    const again = $(`#cofbox .ck[data-k="${g.dataset.k}"]`); if (again && document.activeElement && document.activeElement.closest && document.activeElement.closest('#cofbox')) again.focus();
  };
  $('#cofbox').addEventListener('click', e => { if (cofMoved) { cofMoved = false; return; } const g = e.target.closest('.ck'); if (g) cofPick(g); });
  /* drag the blue (old) and gold (new) dots like quick mode — each finger moves its own dot */
  const box = $('#cofbox');
  const geom = () => { const sv = box.querySelector('svg.cof'); if (!sv) return null; const q = sv.getBoundingClientRect(); return { q, k: 128 / (q.width || 128) }; };
  const ptOf = (e, g) => [(e.clientX - g.q.left) * g.k, (e.clientY - g.q.top) * g.k];
  const keyAt = (x, y, cur) => {
    const dx = x - 64, dy = y - 64, rr = Math.hypot(dx, dy); if (rr < 10 || rr > 68) return null;
    const i = mod(Math.round((Math.atan2(dy, dx) + Math.PI / 2) / (Math.PI / 6))), major = rr > 38;
    const mode = M.isMaj(keyOf(cur)) === major ? cur[2] : (major ? 'major' : 'minor');
    const pc = major ? COF[i] : mod(COF[i] - 3);
    let k; try { k = M.defaultKey(pc, mode); } catch (err) { k = M.defaultKey(pc, major ? 'major' : 'minor'); }
    return fitTonic([k.tonic.L, k.tonic.acc, mode]);
  };
  box.addEventListener('pointerdown', e => {
    const g = geom(); if (!g) return; const [x, y] = ptOf(e, g), taken = new Set(COFDRAG.values()), cand = [];
    const po = cofPos(keyOf(S.from)), pn = cofPos(keyOf(S.to)), thr = Math.max(9, 24 * g.k);
    if (!taken.has('n')) cand.push(['n', Math.hypot(pn[0] - x, pn[1] - y)]);
    if (!taken.has('o')) cand.push(['o', Math.hypot(po[0] - x, po[1] - y)]);
    cand.sort((p, q) => p[1] - q[1]); if (!cand.length || cand[0][1] > thr) return;
    COFDRAG.set(e.pointerId, cand[0][0]); try { box.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ }
    e.preventDefault(); cofMoved = false; box.classList.add('dragging');
  });
  box.addEventListener('pointermove', e => {
    const h = COFDRAG.get(e.pointerId); if (!h) return; e.preventDefault();
    const g = geom(); if (!g) return; const [x, y] = ptOf(e, g), cur = h === 'o' ? S.from : S.to, k = keyAt(x, y, cur);
    if (!k || sameKey(keyOf(k), keyOf(cur))) return;
    if (h === 'o') S.from = k; else S.to = k; cofMoved = true;
    if (!cofRaf) cofRaf = requestAnimationFrame(() => { cofRaf = 0; box.innerHTML = cofSVG(keyOf(S.from), keyOf(S.to)); syncKeySelects(); });
  });
  const cofEnd = e => { if (!COFDRAG.has(e.pointerId)) return; COFDRAG.delete(e.pointerId); if (!COFDRAG.size) box.classList.remove('dragging'); if (cofMoved) { S.pinned = false; render(); setTimeout(() => { cofMoved = false; }, 0); } };
  box.addEventListener('pointerup', cofEnd); box.addEventListener('pointercancel', cofEnd);
  $('#cofbox').addEventListener('keydown', e => { const g = e.target.closest && e.target.closest('.ck'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); cofPick(g); } });
  $('#copy').addEventListener('click', () => { closePanels(); openChart(); });
  $('#midi').addEventListener('click', () => { closePanels(); downloadMidi(); toast(L('已下載 MIDI', 'MIDI downloaded')); });
  $('#xmlBtn').addEventListener('click', () => { closePanels(); downloadXML(); toast(L('已下載 MusicXML', 'MusicXML downloaded')); });
  $('#svgBtn').addEventListener('click', () => { closePanels(); downloadSVG(); toast(L('已下載五線譜 SVG', 'Staff SVG downloaded')); });
  document.addEventListener('click', e => {
    const info = e.target.closest('[data-info]');
    if (info) { e.preventDefault(); e.stopPropagation(); openInfo(info); return; }
    const exp = e.target.closest('#exportBtn');
    if (exp) { e.stopPropagation(); togglePanel($('#exportPanel'), exp); return; }
    const more = e.target.closest('#moreBtn');
    if (more) { e.stopPropagation(); togglePanel($('#morePanel'), more); return; }
    if (e.target.closest('.popx')) { closePanels(); return; }
    if (!e.target.closest('.pop')) closePanels();
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && POPT) { const t = POPT; closePanels(); t.focus(); } });
  window.addEventListener('resize', () => { if (POPT && !$('#morePanel').hidden) return; closePanels(); });
  document.addEventListener('keydown', e => {
    if (e.code !== 'Space' || $('#studio').hidden) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (['input', 'select', 'textarea', 'button', 'summary'].includes(tag) || $('#dlg').open) return;
    e.preventDefault(); PLAY ? stop() : play();
  });
}

I.set(I.detect());
applyStatic();
wire();
setAdv(true);
applyParams();
renderKB();
render();
(function siteSetup() {
  const web = location.protocol === 'https:' || location.protocol === 'http:';
  if (!web || window.self !== window.top) return;
  const add = (rel, href, type) => { const l = document.createElement('link'); l.rel = rel; l.href = href; if (type) l.type = type; document.head.appendChild(l); };
  fetch('manifest.webmanifest', { method: 'HEAD', cache: 'no-store' }).then(res => {
    if (!res.ok) return;
    add('manifest', 'manifest.webmanifest'); add('apple-touch-icon', 'icons/apple-touch-icon.png'); add('icon', 'icons/favicon-32.png', 'image/png');
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
  }).catch(() => {});
  fetch('guide.html', { method: 'HEAD', cache: 'no-store' }).then(res => { if (res.ok) { window.__GUIDE = true; const g = $('#dlGuide'); if (g) g.hidden = false; } }).catch(() => {});
  fetch('downloads/modulate-offline.zip', { method: 'HEAD', cache: 'no-store' }).then(res => { if (res.ok) $('#dl').hidden = false; }).catch(() => {});
})();
window.__ME_APP = { S, render, get CUR() { return CUR; }, get R() { return R; } };
})();
