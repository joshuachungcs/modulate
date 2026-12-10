/* 調調助手 Modulate — quick mode (極簡版) */
(function () {
'use strict';
try { if (new URLSearchParams(location.search).get('m')) { location.replace('full.html' + location.search + location.hash); return; } } catch (err) { /* no URL */ }
const M = window.ME, I = window.I18N, ST = window.STAFF, CC = window.CC;
const ICON = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>' };
const L = (tw, en) => I.tr(tw, en);
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mod = (n, m) => ((n % m) + m) % m;
const mod12 = n => mod(n, 12);

/* ---------- keys ---------- */
const keyOf = a => M.mkKey(M.note(a[0], a[1]), a[2]);
const pcOf = a => M.kpc(keyOf(a));
const keyFor = (pc, mode) => { const k = M.defaultKey(mod12(pc), mode); return [k.tonic.L, k.tonic.acc, mode]; };
const same = (a, b) => pcOf(a) === pcOf(b) && a[2] === b[2];
const nameOf = a => { const n = M.nm(M.note(a[0], a[1])); return a[2] === 'major' ? n : n.toLowerCase(); };
const kp = a => 'CDEFGAB'[a[0]] + (a[1] > 0 ? 's' : a[1] < 0 ? 'b' : '') + '-' + a[2];
function parseKp(v) {
  const m = /^([A-Ga-g])(s|b|#)?-(major|minor)$/.exec(v || ''); if (!m) return null;
  const a = ['CDEFGAB'.indexOf(m[1].toUpperCase()), !m[2] ? 0 : m[2] === 'b' ? -1 : 1, m[3]];
  return keyFor(pcOf(a), a[2]);
}
let FROM = keyFor(0, 'major'), TO = keyFor(2, 'major');

/* ---------- circle of fifths ---------- */
const C = 170, RMAJ = 138, RMIN = 98, VB = 340, HR = 21;
const idxOf = a => (a[2] === 'major' ? mod12(pcOf(a) * 7) : mod12((pcOf(a) - 9) * 7));
const pcAt = (i, mode) => (mode === 'major' ? mod12(i * 7) : mod12(9 + i * 7));
const xy = (i, r) => { const t = (i * 30 - 90) * Math.PI / 180; return [C + r * Math.cos(t), C + r * Math.sin(t)]; };
const posOf = a => xy(idxOf(a), a[2] === 'major' ? RMAJ : RMIN);
const svg = $('#qcof');
function drawStatic() {
  let h = '<defs><linearGradient id="qg" gradientUnits="userSpaceOnUse"><stop offset="0" class="s-old"/><stop offset="1" class="s-new"/></linearGradient></defs>';
  h += `<circle class="band" cx="${C}" cy="${C}" r="${RMAJ + 20}"/>`;
  /* chordcolors.com colours: every key wears the colour of its tonic (outer ring major, inner ring minor) */
  h += CC.ring(C, C, 120, 157, 0, 1.5) + CC.ring(C, C, 80, 116, 90, 1.5);
  for (let i = 0; i < 12; i++) {
    for (const [mode, r] of [['major', RMAJ], ['minor', RMIN]]) {
      const [x, y] = xy(i, r);
      h += `<g class="k"><circle class="hit" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${mode === 'major' ? 19 : 15}"/><text class="lab${mode === 'minor' ? ' mn' : ''}" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${esc(nameOf(keyFor(pcAt(i, mode), mode)))}</text></g>`;
    }
  }
  svg.innerHTML = h + '<g id="dyn"></g>';
}
function intervalName() {
  const d = mod12(pcOf(TO) - pcOf(FROM)), mc = FROM[2] !== TO[2];
  const T = { 1: ['升半音', 'up ½ step'], 2: ['升全音', 'up 1 step'], 3: ['升小三度', 'up a minor 3rd'], 4: ['升大三度', 'up a major 3rd'], 5: ['升四度', 'up a 4th'], 6: ['三全音', 'tritone'],
    7: ['升五度', 'up a 5th'], 8: ['降大三度', 'down a major 3rd'], 9: ['降小三度', 'down a minor 3rd'], 10: ['降全音', 'down 1 step'], 11: ['降半音', 'down ½ step'] };
  if (d === 0) return mc ? L('換大小調', 'major ↔ minor') : L('同一個調', 'same key');
  return L(T[d][0], T[d][1]) + (mc ? L('・換大小調', ' · major ↔ minor') : '');
}
/* the same curve as the full version: a quadratic Bézier with its control point at the centre */
function arrowSVG() {
  const p0 = posOf(FROM), p2 = posOf(TO), straight = idxOf(FROM) === idxOf(TO);
  const B = t => straight ? [p0[0] + (p2[0] - p0[0]) * t, p0[1] + (p2[1] - p0[1]) * t]
    : [(1 - t) * (1 - t) * p0[0] + 2 * t * (1 - t) * C + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * t * (1 - t) * C + t * t * p2[1]];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  let ts = 0; while (ts < 1 && dist(B(ts), p0) < HR + 4) ts += 0.004;
  let tb = 1; while (tb > ts && dist(B(tb), p2) < HR + 4 + 15) tb -= 0.004;
  if (tb - ts < 0.04) return '';
  const pts = []; for (let k = 0; k <= 36; k++) pts.push(B(ts + (tb - ts) * k / 36));
  const [bx, by] = pts[36], [ax, ay] = pts[35], dl = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / dl, uy = (by - ay) / dl;
  const tx = bx + ux * 15, ty = by + uy * 15;
  const g = $('#qg'); g.setAttribute('x1', pts[0][0]); g.setAttribute('y1', pts[0][1]); g.setAttribute('x2', tx); g.setAttribute('y2', ty);
  return `<path class="arc" d="M${pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L')}"/><path class="ahead" d="M${tx.toFixed(1)} ${ty.toFixed(1)} L${(bx - uy * 8.5).toFixed(1)} ${(by + ux * 8.5).toFixed(1)} L${(bx + uy * 8.5).toFixed(1)} ${(by - ux * 8.5).toFixed(1)} Z"/>`;
}
const dragging = new Set();
function drawDyn() {
  let h = same(FROM, TO) ? '' : arrowSVG();
  h += `<text class="ctr" x="${C}" y="${C}">${esc(intervalName())}</text>`;
  for (const [cls, a, w] of [['h-o', FROM, 'o'], ['h-n', TO, 'n']]) {
    const [x, y] = posOf(a);
    h += `<g class="h ${cls}${dragging.has(w) ? ' drag' : ''}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="glow" r="31"/><circle class="dot" r="${HR}"/><text>${esc(nameOf(a))}</text></g>`;
  }
  $('#dyn').innerHTML = h;
}
const pointers = new Map();
let tap = null;
function svgPt(e) { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * VB / r.width, (e.clientY - r.top) * VB / r.height]; }
function keyAt(x, y) {
  const dx = x - C, dy = y - C, r = Math.hypot(dx, dy); if (r < 58 || r > 172) return null;
  const i = mod12(Math.round((Math.atan2(dy, dx) * 180 / Math.PI + 90) / 30)), mode = r > (RMAJ + RMIN) / 2 ? 'major' : 'minor';
  return keyFor(pcAt(i, mode), mode);
}
function pickHandle(x, y) {
  const taken = new Set(pointers.values()), cand = [];
  if (!taken.has('n')) { const [hx, hy] = posOf(TO); cand.push(['n', Math.hypot(hx - x, hy - y)]); }
  if (!taken.has('o')) { const [hx, hy] = posOf(FROM); cand.push(['o', Math.hypot(hx - x, hy - y)]); }
  cand.sort((a, b) => a[1] - b[1]);
  const sc = (svg.getBoundingClientRect().width || VB) / VB, thr = Math.max(34, 26 / sc);
  return cand.length && cand[0][1] < thr ? cand[0][0] : null;
}
svg.addEventListener('pointerdown', e => {
  const [x, y] = svgPt(e), h = pickHandle(x, y);
  if (h) { pointers.set(e.pointerId, h); dragging.add(h); try { svg.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ } e.preventDefault(); drawDyn(); }
  else tap = { id: e.pointerId, x, y };
});
svg.addEventListener('pointermove', e => {
  const h = pointers.get(e.pointerId); if (!h) return;
  e.preventDefault();
  const [x, y] = svgPt(e), k = keyAt(x, y); if (!k) return;
  if (h === 'o' && !same(FROM, k)) { FROM = k; update(); } else if (h === 'n' && !same(TO, k)) { TO = k; update(); }
});
function endPointer(e) {
  const h = pointers.get(e.pointerId);
  if (h) { pointers.delete(e.pointerId); dragging.delete(h); update(); return; }
  if (tap && tap.id === e.pointerId) {
    const [x, y] = svgPt(e);
    if (Math.hypot(x - tap.x, y - tap.y) < 12) { const k = keyAt(x, y); if (k && !same(k, FROM)) { TO = k; update(); } }
    tap = null;
  }
}
svg.addEventListener('pointerup', endPointer);
svg.addEventListener('pointercancel', endPointer);

/* ---------- selects (tonic only) and quick buttons ---------- */
function fillKeys(sel, cur) {
  sel.innerHTML = Array.from({ length: 12 }, (_, pc) => { const a = keyFor(pc, cur[2]); return `<option value="${a[0]},${a[1]}">${esc(M.keyName(keyOf(a)))}</option>`; }).join('');
  sel.value = `${cur[0]},${cur[1]}`;
  $('#' + sel.id + 'v').textContent = M.nm(M.note(cur[0], cur[1]));
  $('#' + sel.id + 'm').textContent = cur[2] === 'major' ? L('大調', 'major') : L('小調', 'minor');
}
function syncSelects() { fillKeys($('#fT'), FROM); fillKeys($('#tT'), TO); }
const fromSel = (sel, mode) => { const [l, acc] = $(sel).value.split(',').map(Number); return keyFor(pcOf([l, acc, mode]), mode); };
$('#fT').addEventListener('change', () => { FROM = fromSel('#fT', FROM[2]); update(); });
$('#tT').addEventListener('change', () => { TO = fromSel('#tT', TO[2]); update(); });
$('#swap').addEventListener('click', () => { [FROM, TO] = [TO, FROM]; update(); });
$('#qbtns').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; TO = keyFor(pcOf(FROM) + Number(b.dataset.d), FROM[2]); update(); });

/* ---------- method cards ---------- */
let CARDS = [], CARD_HTML = [];
function computeCards() {
  if (same(FROM, TO)) return [];
  const O = keyOf(FROM), N = keyOf(TO);
  const cx = { O, N, dep: M.depChord(O, 'I', 'pop'), style: 'pop', type: 'V7', confirm: false, leadIn: false };
  try { return M.generateAll(cx).filter(r => r.ok && !r.dupOf).sort((a, b) => b.score - a.score).slice(0, 5).map(r => ({ r, cx, O, N })); }
  catch (err) { return []; }
}
function cardHTML(it, k) {
  const r = it.r, V = it.V || (it.V = M.voiceLead(r.chords)), g = CC.backgrounds(r.chords, V);
  return `<article class="card${k === 0 ? ' top' : ''}" data-k="${k}" data-pts="${g.pts.map(p => `${p.pc}@${(+p.x.toFixed(3))},${(+p.y.toFixed(3))}`).join(' ')}" style="--g-l:${g.light};--g-d:${g.dark}">
    <div class="ch"><span class="rank">${k + 1}</span><div class="mt"><h3>${esc(r.name)}</h3><button type="button" class="ib" data-info="m:${k}" aria-label="${esc(L('這個方法的說明', 'About this method'))}" aria-expanded="false">i</button></div>
    <button type="button" class="play" data-k="${k}" aria-pressed="false" aria-label="${esc(L('播放', 'Play'))}">${ICON.play}</button></div>
    <div class="stars" aria-label="${esc(L(`適用度 ${r.score} 分`, `Suitability ${r.score}`))}">${'★'.repeat(r.stars)}<span class="e">${'★'.repeat(5 - r.stars)}</span><b>${r.score}</b></div>
    <div class="seq">${r.chords.map((c, i) => `<span class="c z-${c.zone || 'old'}" data-ci="${i}" role="button" tabindex="0" aria-label="${esc(L('播放和弦 ', 'Play chord ') + M.sym(c))}">${esc(M.sym(c))}</span>`).join('<i aria-hidden="true">→</i>')}</div>
    <button type="button" class="stfbtn" data-k="${k}" aria-expanded="false">${esc(L('五線譜', 'Staff'))}</button><div class="stf" hidden></div></article>`;
}
function renderCards() {
  stop();
  CARDS = computeCards();
  $('#cnt').textContent = CARDS.length ? L(`${CARDS.length} 種，依評分排序`, `${CARDS.length}, ranked by score`) : '';
  if (!CARDS.length) {
    N = 0; LOOP = false; track.style.setProperty('--per', 1);
    track.innerHTML = `<p class="na">${esc(same(FROM, TO) ? L('兩個調一樣，請換一個目標調。', 'Both keys are the same — pick another target.') : L('這兩個調找不到合適的方法，請到完整版調整。', 'No method fits these keys — try the full version.'))}</p>`;
    $('#prev').hidden = $('#next').hidden = true; dotsBox.innerHTML = ''; updateFull(); return;
  }
  CARD_HTML = CARDS.map(cardHTML); STAFF_SVG.clear();
  buildCarousel(0);
  updateFull();
}

/* ---------- carousel: responsive, equal-size cards, endless loop ---------- */
const track = $('#track'), dotsBox = $('#dots');
let PER = 1, N = 0, LOOP = false, STEP = 0, CUR = 0, settleT = 0;
const MINW = 250, GAP = 12;
const perFor = () => Math.max(1, Math.min(3, Math.floor(((track.clientWidth || 300) + GAP) / (MINW + GAP))));
const measure = () => { STEP = ((track.clientWidth || 300) + GAP) / PER; };
const cloneOf = h => h.replace('<article class="card', '<article aria-hidden="true" class="card clone').replace(/<button /g, '<button tabindex="-1" ').replace(/tabindex="0"/g, 'tabindex="-1"');
function jumpTo(i) { track.style.scrollSnapType = 'none'; track.scrollLeft = i * STEP; void track.offsetWidth; track.style.scrollSnapType = ''; }
function buildCarousel(real) {
  N = CARD_HTML.length; PER = Math.min(perFor(), N); LOOP = N > PER;
  track.style.setProperty('--per', PER);
  track.innerHTML = (LOOP ? [...CARD_HTML.slice(-PER).map(cloneOf), ...CARD_HTML, ...CARD_HTML.slice(0, PER).map(cloneOf)] : CARD_HTML).join('');
  $('#prev').hidden = $('#next').hidden = !LOOP;
  applyStaffState();
  dotsBox.innerHTML = LOOP ? CARD_HTML.map((_, k) => `<button type="button" data-go="${k}" aria-label="${esc(L(`第 ${k + 1} 個方法`, `Method ${k + 1}`))}"></button>`).join('') : '';
  CUR = real || 0; measure(); jumpTo((LOOP ? PER : 0) + CUR); updateDots();
}
function settle() {
  if (!STEP || !N) return;
  let i = Math.round(track.scrollLeft / STEP);
  if (LOOP) { if (i < PER) { i += N; jumpTo(i); } else if (i >= N + PER) { i -= N; jumpTo(i); } }
  CUR = LOOP ? mod(i - PER, N) : i; updateDots();
}
function updateDots() { [...dotsBox.children].forEach((b, k) => b.classList.toggle('on', k === CUR)); }
track.addEventListener('scroll', () => { clearTimeout(settleT); settleT = setTimeout(settle, 130); }, { passive: true });
if ('onscrollend' in window) track.addEventListener('scrollend', () => { clearTimeout(settleT); settle(); });
$('#prev').addEventListener('click', () => track.scrollBy({ left: -STEP, behavior: 'smooth' }));
$('#next').addEventListener('click', () => track.scrollBy({ left: STEP, behavior: 'smooth' }));
dotsBox.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) track.scrollTo({ left: ((LOOP ? PER : 0) + Number(b.dataset.go)) * STEP, behavior: 'smooth' }); });
if (window.ResizeObserver) new ResizeObserver(() => {
  if (!N) return;
  if (Math.min(perFor(), N) !== PER) buildCarousel(CUR); else { measure(); jumpTo((LOOP ? PER : 0) + CUR); }
}).observe(track);
track.addEventListener('click', e => {
  const ch = e.target.closest('.seq .c'); if (ch) { playChordAt(+ch.closest('.card').dataset.k, +ch.dataset.ci); return; }
  const p = e.target.closest('.play'); if (p) { const k = +p.dataset.k; if (PLAY && PLAY.k === k) stop(); else play(k); return; }
  const s = e.target.closest('.stfbtn'); if (s) { STAFF_OPEN = s.getAttribute('aria-expanded') !== 'true'; applyStaffState(); }
});
track.addEventListener('keydown', e => {
  const ch = e.target.closest && e.target.closest('.seq .c');
  if (ch && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); playChordAt(+ch.closest('.card').dataset.k, +ch.dataset.ci); }
});
const copies = k => document.querySelectorAll(`.card[data-k="${k}"]`);
/* one shared staff setting: open or close it on any card and every card (and its loop copies) follows */
let STAFF_OPEN = false, STAFF_W = 0;
const STAFF_SVG = new Map();
function staffSVG(k, width) {
  if (STAFF_SVG.has(k)) return STAFF_SVG.get(k);
  const it = CARDS[k]; if (!it) return '';
  let svgHTML;
  try {
    const chords = it.r.chords, V = it.V || (it.V = M.voiceLead(chords)), tl = M.buildTimeline(chords, V, it.cx, { beats: 4, ptMode: 'none', chromatic: false });
    svgHTML = ST.fit({ chords, V, tl, O: it.O, N: it.N }, 4, width, 360).svg;
  } catch (err) { svgHTML = `<p class="na">${esc(err.message)}</p>`; }
  STAFF_SVG.set(k, svgHTML); return svgHTML;
}
function applyStaffState() {
  const cards = document.querySelectorAll('#track .card');
  cards.forEach(card => { card.querySelector('.stfbtn').setAttribute('aria-expanded', String(STAFF_OPEN)); card.querySelector('.stf').hidden = !STAFF_OPEN; });
  if (!STAFF_OPEN || !cards.length) return;
  const w = Math.max(240, Math.round(cards[0].querySelector('.stf').clientWidth) - 2);
  if (Math.abs(w - STAFF_W) > 4) { STAFF_SVG.clear(); STAFF_W = w; document.querySelectorAll('#track .stf').forEach(el => { delete el.dataset.done; }); }
  cards.forEach(card => { const el = card.querySelector('.stf'); if (!el.dataset.done) { el.innerHTML = staffSVG(+card.dataset.k, STAFF_W); el.dataset.done = '1'; } });
}

/* ---------- playback ---------- */
let AC = null, PLAY = null;
function actx() {
  if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (err) { /* not supported */ }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(midi, t, dur, vel, dest, nodes) {
  const f = 440 * Math.pow(2, (midi - 69) / 12), g = AC.createGain(); g.connect(dest);
  const o1 = AC.createOscillator(), o2 = AC.createOscillator(), g2 = AC.createGain();
  o1.type = 'triangle'; o1.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2; g2.gain.value = 0.22;
  o1.connect(g); o2.connect(g2); g2.connect(g);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.012);
  g.gain.exponentialRampToValueAtTime(vel * 0.42, t + 0.4); g.gain.setTargetAtTime(0.0001, t + dur, 0.12);
  o1.start(t); o2.start(t); o1.stop(t + dur + 0.7); o2.stop(t + dur + 0.7); nodes.push(o1, o2);
}
/* tap a chord: like the full version — stop playback, sound that chord in the same voicing for 1.5 s, highlight it */
let CHORD = null, chordTimer = 0;
const clearChordHi = () => document.querySelectorAll('#track .seq .c.now').forEach(x => x.classList.remove('now'));
function playChordAt(k, i) {
  const it = CARDS[k]; if (!it || !it.r.chords[i]) return;
  stop(); actx();
  if (CHORD) { try { CHORD.master.gain.setTargetAtTime(0.0001, AC.currentTime, 0.03); CHORD.nodes.forEach(n => n.stop(AC.currentTime + 0.1)); } catch (err) { /* already stopped */ } }
  const V = it.V || (it.V = M.voiceLead(it.r.chords)), master = AC.createGain(), nodes = [], t = AC.currentTime + 0.03;
  master.gain.value = 0.2; master.connect(AC.destination);
  V[i].forEach((m, vi) => tone(m, t, 1.5, vi === 0 ? 0.95 : 0.72, master, nodes));
  CHORD = { master, nodes, k, i, midi: V[i].slice() };
  clearChordHi(); copies(k).forEach(card => card.querySelectorAll('.seq .c').forEach(x => x.classList.toggle('now', +x.dataset.ci === i)));
  clearTimeout(chordTimer); chordTimer = setTimeout(() => { if (!PLAY) clearChordHi(); }, 1600);
}
function setPlayUI(k, on) { copies(k).forEach(card => { const b = card.querySelector('.play'); b.innerHTML = on ? ICON.stop : ICON.play; b.setAttribute('aria-pressed', String(on)); if (!on) card.querySelectorAll('.seq .c.now').forEach(x => x.classList.remove('now')); }); }
function play(k) {
  stop(); const it = CARDS[k]; if (!it) return;
  clearTimeout(chordTimer); clearChordHi();
  actx(); const chords = it.r.chords, V = it.V || (it.V = M.voiceLead(chords)), spc = 1.05, t0 = AC.currentTime + 0.06, master = AC.createGain(), nodes = [];
  master.gain.value = 0.2; master.connect(AC.destination);
  chords.forEach((c, i) => V[i].forEach((m, vi) => tone(m, t0 + i * spc, spc * 0.96, vi === 0 ? 0.85 : 0.55, master, nodes)));
  setPlayUI(k, true);
  PLAY = { k, master, nodes, t0, spc, n: chords.length, raf: 0, last: -1 };
  const tick = () => {
    if (!PLAY) return;
    const i = Math.floor((AC.currentTime - PLAY.t0) / PLAY.spc);
    if (i >= PLAY.n) { stop(); return; }
    if (i !== PLAY.last && i >= 0) { copies(k).forEach(card => card.querySelectorAll('.seq .c').forEach(x => x.classList.toggle('now', +x.dataset.ci === i))); PLAY.last = i; }
    PLAY.raf = requestAnimationFrame(tick);
  };
  PLAY.raf = requestAnimationFrame(tick);
}
function stop() {
  if (!PLAY) return;
  cancelAnimationFrame(PLAY.raf);
  try { PLAY.master.gain.setTargetAtTime(0.0001, AC.currentTime, 0.03); PLAY.nodes.forEach(n => n.stop(AC.currentTime + 0.12)); } catch (err) { /* already stopped */ }
  setPlayUI(PLAY.k, false); PLAY = null;
}

/* ---------- info bubbles ---------- */
const INFO = key => {
  if (key === 'page') return L('<h4>極簡版</h4><p>給臨時要轉調時用：兩三秒選好兩個調，下面就有評分最高的幾種轉調和弦。</p><p>要調整風格、伴奏，或輸入自己的和弦進行，按最底下的「進入完整版」，會帶著同樣的調和方法過去。</p>',
    '<h4>Quick mode</h4><p>For key changes on the spot: pick two keys in two or three seconds and the best-scoring transitions appear below.</p><p>To change the style or groove, or enter your own progression, tap “Open the full version” at the bottom — it keeps the same keys and method.</p>');
  if (key === 'pick') return L('<h4>選調</h4><p>拖藍點設定原調、拖金點設定目標調，兩根手指可以同時拖。外圈是大調、內圈是小調；點一下調名就設為目標調。</p><p>下面的選單也能直接選，⇄ 會交換兩個調。</p>',
    '<h4>Choose keys</h4><p>Drag the blue dot for the old key and the gold dot for the new key — two fingers can drag both at once. Outer ring = major, inner ring = minor; tap a key name to make it the target.</p><p>You can also use the menus below; ⇄ swaps the two keys.</p>');
  if (key === 'quick') return L('<h4>快速鍵</h4><p>以原調為準，一鍵設定目標調。唱到一半要升 Key，最常用的是「升全音」或「升半音」。</p>',
    '<h4>Quick buttons</h4><p>Each button sets the target relative to the old key. For a mid-song lift, “+1 step” and “+½ step” are the usual choices.</p>');
  if (key === 'methods') return L('<h4>轉調方法</h4><p>依評分排序的幾種方法，只顯示轉調段：從原調主和弦到新調主和弦，沒有前導句和確認新調的和弦。</p><p>左右滑動或按兩側的箭頭切換，最後一張會接回第一張。按 ▶ 試聽整段，點一下卡片上的和弦可以單獨聽；按「五線譜」展開樂譜，所有卡片會一起展開或合起來；卡片標題旁的 i 說明這個方法怎麼運作。</p><p>卡片的底色是用到的和弦顏色（依 chordcolors.com 的五度圈配色，取根音的顏色）：每個和弦的顏色放在卡片上的一個位置，左到右依和弦的順序，高低依根音的音高，最低的根音在最下面、最高的在最上面。</p>',
    '<h4>Methods</h4><p>The best methods for these keys, ranked by score, showing only the transition — from the old tonic to the new tonic, without the intro or the confirming chords.</p><p>Swipe or use the side arrows; after the last card it loops back to the first. Tap ▶ to hear the whole transition or tap any chord to hear it alone; “Staff” opens the notation on every card at once (and closes it on all of them); the i next to each title explains the method.</p><p>Each card’s background places every chord’s root color (the chordcolors.com circle-of-fifths palette) at its own spot: left to right in chord order, and bottom to top by the root’s pitch, from the lowest root to the highest.</p>');
  if (key.indexOf('m:') === 0) { const it = CARDS[+key.slice(2)]; if (!it) return ''; return `<h4>${esc(it.r.name)}</h4><p>${esc(it.r.why)}</p><p>${esc(L(`適用度 ${it.r.score} 分`, `Suitability: ${it.r.score}`))}</p>`; }
  return '';
};
let POPT = null;
function closePop() { $('#pop').hidden = true; $('#popbg').hidden = true; if (POPT) { POPT.setAttribute('aria-expanded', 'false'); POPT = null; } }
function openInfo(btn) {
  if (POPT === btn) { closePop(); return; }
  closePop(); const html = INFO(btn.dataset.info); if (!html) return;
  const p = $('#pop'); p.querySelector('.popbody').innerHTML = html;
  const small = window.innerWidth < 700; p.classList.toggle('sheet', small); p.hidden = false; $('#popbg').hidden = !small;
  if (!small) {
    const r = btn.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight, pw = p.offsetWidth, ph = p.offsetHeight;
    const left = Math.min(Math.max(8, r.left - 8), vw - pw - 8); let top = r.bottom + 6;
    if (top + ph > vh - 8) top = r.top - ph - 6 > 8 ? r.top - ph - 6 : Math.max(8, vh - 8 - ph);
    p.style.left = Math.round(left + window.scrollX) + 'px'; p.style.top = Math.round(top + window.scrollY) + 'px';
  } else { p.style.left = ''; p.style.top = ''; }
  POPT = btn; btn.setAttribute('aria-expanded', 'true');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-info]');
  if (b) { e.preventDefault(); e.stopPropagation(); openInfo(b); return; }
  if (POPT && (e.target.closest('.popx') || !e.target.closest('#pop'))) closePop();
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && POPT) { const t = POPT; closePop(); t.focus(); } });
window.addEventListener('resize', () => { if (POPT) closePop(); });

/* ---------- links, language, update loop ---------- */
function updateFull() {
  const top = CARDS[0] && CARDS[0].r.id;
  $('#full').href = `full.html?from=${kp(FROM)}&to=${kp(TO)}${top ? '&m=' + top : ''}&lang=${I.lang}`;
  $('#brandLink').href = `index.html?lang=${I.lang}`;
  try { const u = new URL(location.href); u.searchParams.set('from', kp(FROM)); u.searchParams.set('to', kp(TO)); u.searchParams.set('lang', I.lang); history.replaceState(null, '', u.toString()); } catch (err) { /* sandboxed */ }
}
let pending = false;
function update() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { pending = false; closePop(); drawDyn(); syncSelects(); renderCards(); });
}
const ATTRS = [['aria-label', 'AriaLabel'], ['title', 'Title']];
function applyStatic() {
  document.querySelectorAll('[data-en]').forEach(el => { if (el.dataset.tw == null) el.dataset.tw = el.textContent; el.textContent = L(el.dataset.tw, el.dataset.en); });
  ATTRS.forEach(([a, k]) => document.querySelectorAll(`[data-en-${a}]`).forEach(el => { if (el.dataset['tw' + k] == null) el.dataset['tw' + k] = el.getAttribute(a) || ''; el.setAttribute(a, L(el.dataset['tw' + k], el.dataset['en' + k])); }));
  document.documentElement.lang = I.HTML_LANG[I.lang];
  document.title = L('調調助手｜極簡版', 'Modulate — Quick mode');
  $('#lang').value = I.lang;
}
$('#lang').addEventListener('change', e => { I.set(e.target.value); applyStatic(); drawStatic(); update(); });

I.set(I.detect());
try { const q = new URLSearchParams(location.search); const f = parseKp(q.get('from')), t = parseKp(q.get('to')); if (f) FROM = f; if (t) TO = t; } catch (err) { /* no URL */ }
applyStatic(); drawStatic(); drawDyn(); syncSelects(); renderCards();
(function siteSetup() {
  if (!/^https?:$/.test(location.protocol) || window.self !== window.top) return;
  fetch('manifest.webmanifest', { method: 'HEAD', cache: 'no-store' }).then(res => {
    if (!res.ok) return;
    [['manifest', 'manifest.webmanifest'], ['apple-touch-icon', 'icons/apple-touch-icon.png'], ['icon', 'icons/favicon-32.png']].forEach(([rel, href]) => { const l = document.createElement('link'); l.rel = rel; l.href = href; document.head.appendChild(l); });
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
  }).catch(() => {});
})();
window.__QUICK = { get STAFF_OPEN() { return STAFF_OPEN; }, get CHORD() { return CHORD && { k: CHORD.k, i: CHORD.i, midi: CHORD.midi }; }, get FROM() { return FROM; }, get TO() { return TO; }, get CARDS() { return CARDS; }, get CAR() { return { PER, N, LOOP, CUR, STEP }; } };
})();
