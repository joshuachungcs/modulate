/* 轉調橋 — grand-staff (五線譜) renderer and MusicXML export */
(function (G) {
'use strict';
const LET = 'CDEFGAB';
const SH = [3, 0, 4, 1, 5, 2, 6], FL = [6, 2, 5, 1, 4, 0, 3];
const KS_T = { s: [38, 35, 39, 36, 33, 37, 34], f: [34, 37, 33, 36, 32, 35, 31] };
const GL = { '1': '♯', '-1': '♭', '0': '♮', '2': '×', '-2': '♭♭' };
const XML_ACC = { '♯': 'sharp', '♭': 'flat', '♮': 'natural', '×': 'double-sharp', '♭♭': 'flat-flat' };
const KIND = { maj: 'major', min: 'minor', dim: 'diminished', aug: 'augmented', sus4: 'suspended-fourth', sus2: 'suspended-second', add9: 'major',
  maj6: 'major-sixth', min6: 'minor-sixth', dom7: 'dominant', maj7: 'major-seventh', min7: 'minor-seventh', m7b5: 'half-diminished',
  dim7: 'diminished-seventh', sus47: 'suspended-fourth', dom9: 'dominant-ninth', dom7b9: 'dominant', dom13: 'dominant-13th', maj9: 'major-ninth', min9: 'minor-ninth', ger6: 'dominant' };
const getM = () => G.ME || (typeof require !== 'undefined' ? require('./engine.js') : null);
const f1 = v => Math.round(v * 10) / 10;
const escX = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function ksMap(n) { const m = [0, 0, 0, 0, 0, 0, 0]; const c = Math.min(Math.abs(n), 7); for (let i = 0; i < c; i++) { if (n > 0) m[SH[i]] = 1; else m[FL[i]] = -1; } return m; }
function parseName(s) {
  const r = /^([A-G])(♭♭|♭|♯|×)?(-?\d+)$/.exec(s); if (!r) return null;
  const L = LET.indexOf(r[1]), acc = ({ '♯': 1, '♭': -1, '×': 2, '♭♭': -2 })[r[2] || ''] || 0, oct = +r[3];
  return { L, acc, oct, d: oct * 7 + L };
}
function prepare(M, CUR, beats) {
  const { chords, tl, O, N } = CUR;
  const nBars = Math.max(1, Math.ceil(tl.beats / 4 - 1e-9));
  const chordStart = chords.map((c, i) => i * beats);
  const firstNew = chords.findIndex(c => c.zone === 'new');
  const sigO = M.keySig(O), sigN = M.keySig(N);
  let kcBar = firstNew < 0 ? Infinity : Math.ceil(chordStart[firstNew] / 4 - 1e-9);
  if (sigO === sigN || kcBar >= nBars) kcBar = Infinity;
  const sigAt = b => (b >= kcBar ? sigN : sigO);
  const notes = [];
  for (const e of tl.events) { const p = parseName(e.name); if (p) notes.push(Object.assign({}, e, p, { staff: e.voice >= 2 ? 0 : 1, bar: Math.floor(e.t / 4 + 1e-9) })); }
  notes.sort((a, b) => a.t - b.t || a.staff - b.staff || b.d - a.d);
  const state = {};
  for (const n of notes) {
    const k = n.staff + ':' + n.bar + ':' + n.d;
    const cur = k in state ? state[k] : ksMap(sigAt(n.bar))[n.L];
    n.show = cur !== n.acc ? GL[String(n.acc)] : null;
    state[k] = n.acc;
  }
  return { notes, nBars, kcBar, sigAt, sigO, sigN, chordStart };
}

/* ---------- SVG ---------- */
const TREBLE = 'M12.2 44.5C9.5 46.5 6 44.5 7.2 41.2C8.3 38.4 12.3 39.2 12.1 42.2L13.6 -7C14 -13.5 20 -12 18.4 -4C17 3.5 5.5 9.5 3.6 19C1.8 28.5 8 34.6 13.2 33.8C19 33 21.4 26.8 18.4 22.6C15.4 18.2 8.6 19.6 8.8 25.4C9 29 12.2 30.4 14.2 29.2';
const BASS = 'M5 8.2C4.2 1.2 16.5 -1.8 18.8 7C20.8 15.5 13 24.5 3 30';
const STYLE_EXPORT = '.st-l{stroke:#333;stroke-width:1}.st-b{stroke:#111;stroke-width:1.2}.st-bb{stroke:#111;stroke-width:3.2}.st-n{fill:#111;stroke:#111}.st-n.o{fill:none;stroke-width:1.4}.st-p{fill:#777;stroke:#777}.st-p.o{fill:none;stroke-width:1.4}.st-q{fill:#9a6a00;stroke:#9a6a00}.st-q.o{fill:none;stroke-width:1.4}.st-s{stroke-width:1.2;fill:none}.st-cl{fill:none;stroke:#111;stroke-width:1.7;stroke-linecap:round}.st-fill{fill:#111}text{font-family:Georgia,"Times New Roman",serif;fill:#111}.st-c{font-size:15px}.st-k{font-size:12px;fill:#555}.st-a{font-size:14px}.st-ts{font-size:17px;font-weight:700}.st-3{font-size:10px;font-style:italic}';
const BW = 168, topPad = 72, staffGap = 60, bot = 46, sysH = topPad + 32 + staffGap + 32 + bot, sysGap = 12, x0 = 22;
const keyW = n => Math.min(7, Math.abs(n)) * 8 + (n ? 8 : 0);
function buildSystems(P, avail) {
  const systems = [];
  for (let b = 0; b < P.nBars;) {
    const hw = 34 + keyW(P.sigAt(b)) + (b === 0 ? 22 : 0);
    let w = x0 + hw; const bars = [];
    while (b < P.nBars) {
      const pw = (b === P.kcBar && bars.length) ? keyW(P.sigN) + 14 : 0;
      if (bars.length && w + BW + pw > avail - 6) break;
      bars.push({ b, pw }); w += BW + pw; b++;
    }
    systems.push({ hw, bars });
  }
  return systems;
}
const heightFor = (P, avail) => 8 + buildSystems(P, avail).length * (sysH + sysGap);
function fit(M, CUR, beats, viewW, maxH, opt) {
  const P = prepare(M, CUR, beats);
  viewW = Math.max(280, viewW || 900);
  let w = Math.max(360, Math.round(viewW)), pick = null;
  for (let i = 0; i < 18; i++) {
    const h = heightFor(P, w), sc = viewW / w;
    pick = { w, h, sc };
    if (h * sc <= maxH || sc <= 0.4) break;
    w = Math.round(w * 1.12);
  }
  return Object.assign(pick, { svg: render(M, CUR, beats, pick.w, Object.assign({}, opt, { P })) });
}
function render(M, CUR, beats, width, opt) {
  opt = opt || {};
  const P = opt.P || prepare(M, CUR, beats);
  const avail = Math.max(360, width || 900);
  const systems = buildSystems(P, avail);
  const out = [];
  const L = (xa, ya, xb, yb, c) => out.push(`<line x1="${f1(xa)}" y1="${f1(ya)}" x2="${f1(xb)}" y2="${f1(yb)}" class="${c || 'st-l'}"/>`);
  const T = (x, y, s, c, anchor) => out.push(`<text x="${f1(x)}" y="${f1(y)}" class="${c}" text-anchor="${anchor || 'middle'}" dominant-baseline="central">${escX(s)}</text>`);
  let Y = 4;
  systems.forEach((sy, si) => {
    const yT = Y + topPad, yB = yT + 32 + staffGap, last = si === systems.length - 1;
    const yN = (staff, d) => staff === 0 ? yT + 32 - (d - 30) * 4 : yB + 32 - (d - 18) * 4;
    const totalPw = sy.bars.reduce((a, x) => a + x.pw, 0);
    const scale = last ? Math.min(1, (avail - x0 - sy.hw - totalPw - 6) / (sy.bars.length * BW)) : (avail - x0 - sy.hw - totalPw - 6) / (sy.bars.length * BW);
    const xEnd = x0 + sy.hw + totalPw + sy.bars.length * BW * scale;
    for (let i = 0; i < 5; i++) { L(x0, yT + i * 8, xEnd, yT + i * 8); L(x0, yB + i * 8, xEnd, yB + i * 8); }
    L(x0, yT, x0, yB + 32, 'st-b');
    out.push(`<path d="M${x0 - 4} ${yT} C${x0 - 12} ${yT + 18} ${x0 - 4} ${(yT + yB + 32) / 2 - 16} ${x0 - 12} ${(yT + yB + 32) / 2} C${x0 - 4} ${(yT + yB + 32) / 2 + 16} ${x0 - 12} ${yB + 14} ${x0 - 4} ${yB + 32}" class="st-cl"/>`);
    out.push(`<path d="${TREBLE}" transform="translate(${x0 + 3} ${yT})" class="st-cl"/>`);
    out.push(`<g transform="translate(${x0 + 3} ${yB})"><path d="${BASS}" class="st-cl" style="stroke-width:2.2"/><circle cx="5" cy="8.2" r="2.6" class="st-fill"/><circle cx="23.5" cy="4" r="1.6" class="st-fill"/><circle cx="23.5" cy="12" r="1.6" class="st-fill"/></g>`);
    const drawKey = (n, kx) => {
      const c = Math.min(7, Math.abs(n)), ds = n > 0 ? KS_T.s : KS_T.f, g = n > 0 ? '♯' : '♭';
      for (let i = 0; i < c; i++) { T(kx + i * 8, yN(0, ds[i]) + (n < 0 ? -2 : 0), g, 'st-a'); T(kx + i * 8, yN(1, ds[i] - 14) + (n < 0 ? -2 : 0), g, 'st-a'); }
    };
    const b0 = sy.bars[0].b;
    drawKey(P.sigAt(b0), x0 + 36);
    if (si === 0) {
      const tx = x0 + 36 + keyW(P.sigAt(0)) + 6;
      [yT, yB].forEach(yy => { T(tx, yy + 8, '4', 'st-ts'); T(tx, yy + 24, '4', 'st-ts'); });
      T(x0 - 8, Y + 14, M.keyName(CUR.O), 'st-k', 'start');
    }
    if (b0 === P.kcBar && si > 0) T(x0 - 8, Y + 14, '→ ' + M.keyName(CUR.N), 'st-k', 'start');
    let x = x0 + sy.hw;
    sy.bars.forEach(({ b, pw }) => {
      let bx = x;
      if (pw) {
        L(bx - 3, yT, bx - 3, yB + 32, 'st-b');
        drawKey(P.sigN, bx + 8);
        T(bx + 2, Y + 14, '→ ' + M.keyName(CUR.N), 'st-k', 'start');
        bx += pw;
      }
      const bw = BW * scale;
      const nx = t => bx + 16 + ((t - b * 4) / 4) * (bw - 26);
      const ns = P.notes.filter(n => n.bar === b);
      CUR.chords.forEach((c, i) => { const st = P.chordStart[i]; if (st >= b * 4 - 1e-9 && st < b * 4 + 4 - 1e-9) T(nx(st) - 4, yT - 40, M.sym(c), 'st-c', 'start'); });
      for (const n of ns) {
        let hx = nx(n.t);
        const yy = yN(n.staff, n.d), up = n.voice === 3 || n.voice === 1;
        const partner = ns.find(m => m !== n && m.staff === n.staff && Math.abs(m.t - n.t) < 1e-6 && Math.abs(m.d - n.d) === 1);
        if (partner && !up) hx -= 9;
        if (n.staff === 0) { for (let dd = 28; dd >= n.d; dd -= 2) L(hx - 7.5, yN(0, dd), hx + 7.5, yN(0, dd)); for (let dd = 40; dd <= n.d; dd += 2) L(hx - 7.5, yN(0, dd), hx + 7.5, yN(0, dd)); }
        else { for (let dd = 16; dd >= n.d; dd -= 2) L(hx - 7.5, yN(1, dd), hx + 7.5, yN(1, dd)); for (let dd = 28; dd <= n.d; dd += 2) L(hx - 7.5, yN(1, dd), hx + 7.5, yN(1, dd)); }
        if (n.show) T(hx - 12.5, yy + (n.show.indexOf('♭') >= 0 ? -2 : 0), n.show, 'st-a');
        const open = n.dur >= 2 - 1e-6, base = n.kind === 'chord' ? 'st-n' : n.newTone ? 'st-q' : 'st-p';
        out.push(`<ellipse cx="${f1(hx)}" cy="${f1(yy)}" rx="4.7" ry="3.3" transform="rotate(-20 ${f1(hx)} ${f1(yy)})" class="${base}${open ? ' o' : ''}"><title>${escX(n.name)}</title></ellipse>`);
        if (n.dur < 4 - 1e-6) {
          if (up) L(hx + 4.4, yy - 1, hx + 4.4, yy - 27, base + ' st-s'); else L(hx - 4.4, yy + 1, hx - 4.4, yy + 27, base + ' st-s');
          if (n.dur < 1 - 1e-6) out.push(up ? `<path d="M${f1(hx + 4.4)} ${f1(yy - 27)} q7 5 5 12" class="${base} st-s" fill="none"/>` : `<path d="M${f1(hx - 4.4)} ${f1(yy + 27)} q7 -5 5 -12" class="${base} st-s" fill="none"/>`);
        }
        if (Math.abs(n.dur - 3) < 1e-6) { const onLine = (((n.staff === 0 ? n.d - 30 : n.d - 18) % 2) + 2) % 2 === 0; out.push(`<circle cx="${f1(hx + 9)}" cy="${f1(yy - (onLine ? 4 : 0))}" r="1.5" class="${base}"/>`); }
        if (Math.abs(n.dur - 1 / 3) < 1e-3) {
          const prev = ns.find(m => m.voice === n.voice && Math.abs(m.t + m.dur - n.t) < 1e-6 && Math.abs(m.dur - 1 / 3) < 1e-3);
          if (!prev) T(hx + 6, up ? yy - 34 : yy + 36, '3', 'st-3');
        }
      }
      x = bx + bw;
      if (!(last && b === sy.bars[sy.bars.length - 1].b)) L(x, yT, x, yB + 32, 'st-b');
    });
    if (last) { L(xEnd - 4, yT, xEnd - 4, yB + 32, 'st-b'); L(xEnd, yT, xEnd, yB + 32, 'st-bb'); }
    Y += sysH + sysGap;
  });
  const H = Y + 4;
  const style = opt.export ? `<style>${STYLE_EXPORT}</style><rect width="100%" height="100%" fill="#fff"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="staffsvg" width="${avail}" height="${H}" viewBox="0 0 ${avail} ${H}" role="img" aria-label="${escX((G.I18N ? G.I18N.tr('五線譜：', 'Staff: ') : '五線譜：') + M.keyName(CUR.O) + ' → ' + M.keyName(CUR.N))}">${style}${out.join('')}</svg>`;
}

/* ---------- MusicXML ---------- */
function musicXML(M, CUR, beats, title) {
  const P = prepare(M, CUR, beats), DIV = 6;
  const modeName = k => (M.isModal(k) ? k.modal : M.isMaj(k) ? 'major' : 'minor');
  const typeOf = d => d >= 4 - 1e-6 ? ['whole', 0, 0] : d >= 3 - 1e-6 ? ['half', 1, 0] : d >= 2 - 1e-6 ? ['half', 0, 0] : d >= 1 - 1e-6 ? ['quarter', 0, 0] : d >= 0.5 - 1e-6 ? ['eighth', 0, 0] : ['eighth', 0, 1];
  const restType = u => u >= 24 ? 'whole' : u >= 12 ? 'half' : u >= 6 ? 'quarter' : 'eighth';
  const harm = (c, off) => {
    const r = c.root, b = M.bassNote(c), txt = M.Q[c.q].sym.replace(/♭/g, 'b').replace(/♯/g, '#');
    let s = `<harmony><root><root-step>${LET[r.L]}</root-step>${r.acc ? `<root-alter>${r.acc}</root-alter>` : ''}</root><kind text="${escX(txt)}">${KIND[c.q] || 'major'}</kind>`;
    if (M.pc(b) !== M.pc(r)) s += `<bass><bass-step>${LET[b.L]}</bass-step>${b.acc ? `<bass-alter>${b.acc}</bass-alter>` : ''}</bass>`;
    if (off) s += `<offset>${off}</offset>`;
    return s + '</harmony>';
  };
  const note = (n, xv, st, stem) => {
    const [type, dot, trip] = typeOf(n.dur), dur = Math.round(n.dur * DIV);
    let s = `<note><pitch><step>${LET[n.L]}</step>${n.acc ? `<alter>${n.acc}</alter>` : ''}<octave>${n.oct}</octave></pitch><duration>${dur}</duration><voice>${xv}</voice><type>${type}</type>${dot ? '<dot/>' : ''}`;
    if (n.show) s += `<accidental>${XML_ACC[n.show]}</accidental>`;
    if (trip) s += '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>';
    if (type !== 'whole') s += `<stem>${stem}</stem>`;
    return { s: s + `<staff>${st}</staff></note>`, dur };
  };
  let x = '<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n';
  x += `<score-partwise version="4.0"><work><work-title>${escX(title || '調調助手 Modulate')}</work-title></work><identification><encoding><software>調調助手 Modulate</software></encoding></identification>`;
  x += '<part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">';
  for (let b = 0; b < P.nBars; b++) {
    x += `<measure number="${b + 1}">`;
    if (b === 0) x += `<attributes><divisions>${DIV}</divisions><key><fifths>${P.sigO}</fifths><mode>${modeName(CUR.O)}</mode></key><time><beats>4</beats><beat-type>4</beat-type></time><staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>F</sign><line>4</line></clef></attributes>`;
    else if (b === P.kcBar) x += `<barline location="left"><bar-style>light-light</bar-style></barline><attributes><key><fifths>${P.sigN}</fifths><mode>${modeName(CUR.N)}</mode></key></attributes>`;
    CUR.chords.forEach((c, i) => { const st = P.chordStart[i]; if (st >= b * 4 - 1e-9 && st < b * 4 + 4 - 1e-9) x += harm(c, Math.round((st - b * 4) * DIV)); });
    [[3, 1, 1, 'up'], [2, 2, 1, 'down'], [1, 3, 2, 'up'], [0, 4, 2, 'down']].forEach(([vi, xv, st, stem], k) => {
      let used = 0;
      P.notes.filter(n => n.voice === vi && n.bar === b).sort((a, c) => a.t - c.t).forEach(n => { const r = note(n, xv, st, stem); x += r.s; used += r.dur; });
      if (used < 4 * DIV) { const u = 4 * DIV - used; x += `<note><rest/><duration>${u}</duration><voice>${xv}</voice><type>${restType(u)}</type><staff>${st}</staff></note>`; used = 4 * DIV; }
      if (k < 3) x += `<backup><duration>${used}</duration></backup>`;
    });
    if (b === P.nBars - 1) x += '<barline location="right"><bar-style>light-heavy</bar-style></barline>';
    x += '</measure>';
  }
  return x + '</part></score-partwise>\n';
}

const API = {
  prepare: (CUR, beats) => prepare(getM(), CUR, beats),
  render: (CUR, beats, width, opt) => render(getM(), CUR, beats, width, opt),
  fit: (CUR, beats, viewW, maxH, opt) => fit(getM(), CUR, beats, viewW, maxH, opt),
  musicXML: (CUR, beats, title) => musicXML(getM(), CUR, beats, title)
};
if (typeof module !== 'undefined' && module.exports) module.exports = API; else G.STAFF = API;
})(typeof window !== 'undefined' ? window : globalThis);
