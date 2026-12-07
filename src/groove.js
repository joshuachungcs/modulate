/* 轉調橋 — accompaniment grooves: comping, bass lines, drums, swing, multi-channel MIDI */
(function (G) {
'use strict';
const E8 = [0, .5, 1, 1.5, 2, 2.5, 3, 3.5], Q4 = [0, 1, 2, 3], S16 = Array.from({ length: 16 }, (_, i) => i / 4);
const STYLES = [
  { id: 'whole', name: '全音符（長音）', bpm: null, desc: '每個和弦長音持續，最能聽清楚聲部與經過音。' },
  { id: 'ballad', name: '抒情（分解和弦）', bpm: 72, desc: '左手根音、右手八分音符分解和弦，配輕鼓。',
    arp: [[0, 1], [.5, 2], [1, 3], [1.5, 2], [2, 1], [2.5, 2], [3, 3], [3.5, 2]], ring: 1.5, arpVel: .5,
    bass: [[0, 'R', 2, .85], [2, 'R', 2, .55]], drums: { kick: [[0, .5]], rim: [[2, .35]], hat: Q4.map(o => [o, .25]) } },
  { id: 'rock', name: '搖滾／8 Beat', bpm: 116, desc: '八分音符和弦與低音，大鼓 1、3 拍，小鼓 2、4 拍。',
    hits: E8.map(o => [o, .38, o % 1 === 0 ? .62 : .45]), bass: E8.map(o => [o, 'R', .42, o % 2 === 0 ? .9 : .72]),
    drums: { kick: [[0, .95], [2, .9], [2.5, .7]], snare: [[1, .85], [3, .85]], hat: E8.map(o => [o, o % 1 === 0 ? .55 : .4]) }, crash: true },
  { id: 'soul', name: '靈魂／R&B', bpm: 94, desc: '反拍和弦短擊、切分低音與鈴鼓。',
    hits: [[0, .9, .45], [1, .35, .62], [2.5, .35, .55], [3, .35, .62]], bass: [[0, 'R', .9, .9], [1.5, '5', .4, .7], [2, 'R', .9, .85], [3.5, 'A', .45, .72]],
    drums: { kick: [[0, .9], [1.5, .6], [2.5, .75]], snare: [[1, .8], [3, .8]], hat: E8.map(o => [o, .38]), tamb: [[1, .5], [3, .5]] }, crash: true },
  { id: 'jazz', name: '爵士（Swing）', bpm: 132, swing: true, desc: 'Charleston 節奏的和弦、四分音符走路低音、Ride 鈸。',
    hits: [[0, .62, .55], [1.5, .55, .6]], bass: 'walk', drums: { ride: [[0, .6], [1, .5], [1.5, .38], [2, .6], [3, .5], [3.5, .38]], hatFoot: [[1, .5], [3, .5]] } },
  { id: 'blues', name: '藍調（Shuffle）', bpm: 92, swing: true, desc: '三連音 Shuffle 律動與 Boogie 低音（1–3–5–6）。',
    hits: Q4.map(o => [o, .38, .55]), bass: 'boogie', drums: { kick: [[0, .85], [2, .8]], snare: [[1, .75], [3, .75]], hat: E8.map(o => [o, o % 1 === 0 ? .5 : .35]) } },
  { id: 'bossa', name: 'Bossa Nova', bpm: 128, desc: '兩小節一組的切分和弦、根音–五音低音、邊擊（Cross-stick）。',
    hits: [[0, .45, .48], [1.5, .45, .5], [3, .45, .48]], hitsB: [[.5, .45, .45], [2, .45, .5], [3, .45, .45]],
    bass: [[0, 'R', 1.4, .8], [1.5, '5', .45, .62], [2, '5', 1.4, .75], [3.5, 'R', .45, .62]],
    drums: { rim: [[0, .55], [1.5, .5], [3, .55]], rimB: [[1, .5], [2.5, .55]], shaker: E8.map(o => [o, o % 1 === 0 ? .5 : .35]), kick: [[0, .5], [2, .45]] } },
  { id: 'funk', name: '放克／16 Beat', bpm: 100, desc: '十六分音符 Hi-hat、短促和弦切分與跳八度低音。',
    hits: [[.75, .16, .62], [1.5, .16, .55], [2.25, .16, .6], [3.5, .16, .6]],
    bass: [[0, 'R', .3, .95], [.75, '8', .2, .7], [1.5, 'R', .25, .8], [2, '5', .25, .75], [2.75, 'R', .2, .72], [3.5, '8', .25, .75]],
    drums: { kick: [[0, .95], [.75, .7], [2.5, .85]], snare: [[1, .85], [3, .85]], ghost: [[1.75, .5], [3.25, .5]], hat: S16.map(o => [o, o % 1 === 0 ? .45 : .28]) }, crash: true },
  { id: 'reggae', name: '雷鬼（One Drop）', bpm: 76, desc: '反拍短促的 Skank 和弦，大鼓與邊擊只落在第 3 拍。',
    hits: [[.5, .2, .55], [1.5, .2, .5], [2.5, .2, .55], [3.5, .2, .5]], bass: [[0, 'R', .7, .9], [1, '5', .45, .7], [1.5, 'R', .45, .7], [2.5, '8', .45, .75]],
    drums: { kick: [[2, .9]], rim: [[2, .7]], hat: E8.map(o => [o, .35]) } },
  { id: 'country', name: '鄉村（Boom-chick）', bpm: 112, desc: '低音在 1、3 拍交替根音與五音，和弦在 2、4 拍。',
    hits: [[1, .35, .55], [3, .35, .55]], bass: [[0, 'R', .9, .9], [2, '5', .9, .85]], drums: { kick: [[0, .8], [2, .75]], snare: [[1, .7], [3, .7]], hat: Q4.map(o => [o, .35]) } }
];
const STYLE_EN = {
  whole: ['Whole notes (sustained)', 'Each chord sustains, so you can hear every voice and passing tone clearly.'],
  ballad: ['Ballad (arpeggios)', 'Left-hand roots and right-hand eighth-note arpeggios with light drums.'],
  rock: ['Rock / 8-beat', 'Eighth-note chords and bass; kick on 1 and 3, snare on 2 and 4.'],
  soul: ['Soul / R&B', 'Short off-beat chord stabs, syncopated bass and tambourine.'],
  jazz: ['Jazz (swing)', 'Charleston-rhythm comping, a quarter-note walking bass and ride cymbal.'],
  blues: ['Blues (shuffle)', 'A triplet shuffle feel with a boogie bass line (1–3–5–6).'],
  bossa: ['Bossa nova', 'Two-bar syncopated comping, root–fifth bass and cross-stick.'],
  funk: ['Funk / 16-beat', 'Sixteenth-note hi-hat, short syncopated chord stabs and octave-jumping bass.'],
  reggae: ['Reggae (one drop)', 'Short off-beat skank chords; kick and cross-stick only on beat 3.'],
  country: ['Country (boom-chick)', 'Bass alternates root and fifth on 1 and 3, chords on 2 and 4.']
};
STYLES.forEach(s => { s.nameEn = STYLE_EN[s.id][0]; s.descEn = STYLE_EN[s.id][1]; });
const BYID = {}; STYLES.forEach(s => { BYID[s.id] = s; });
const GM = { kick: 36, snare: 38, ghost: 38, rim: 37, hat: 42, hatFoot: 44, ride: 51, crash: 49, shaker: 82, tamb: 54 };
const pcOf = m => ((m % 12) + 12) % 12;
const swingT = x => { const b = Math.floor(x + 1e-9), f = x - b; return Math.abs(f - .5) < 1e-6 ? b + 2 / 3 : x; };
const nearAbove = (base, pc, lo, hi) => { for (let m = base + lo; m <= base + hi; m++) if (pcOf(m) === pc) return m; return null; };
const getM = () => G.ME || (typeof require !== 'undefined' ? require('./engine.js') : null);

function build(M, CUR, opt) {
  const st = BYID[opt.style] || BYID.whole;
  const B = opt.beats, chords = CUR.chords, V = CUR.V, tl = CUR.tl, n = chords.length, total = n * B;
  const ev = [];
  if (st.id === 'whole') {
    tl.events.forEach(e => ev.push({ t: e.t, dur: e.dur, midi: e.midi, ch: 0, vel: e.kind === 'chord' ? (e.voice === 0 ? .95 : .72) : .62, ci: e.ci, kind: e.kind }));
    return { events: ev, total, style: st };
  }
  const rolePc = (c, role) => { const t = c.tones.find(x => x.role === role); return t ? M.pc(t.n) : null; };
  const ws = chords.map((c, i) => [0, 1, 2, 3].map(v => {
    let w = Infinity; tl.events.forEach(e => { if (e.ci === i && e.voice === v && e.kind !== 'chord' && e.t < w) w = e.t; }); return w;
  }));
  const chordAt = t => Math.min(n - 1, Math.max(0, Math.floor(t / B + 1e-9)));
  const cEnd = ci => (ci + 1) * B;
  const nBars = Math.ceil(total / 4 - 1e-9);
  for (let bar = 0; bar < nBars; bar++) {
    if (st.arp) {
      st.arp.forEach(([o, v]) => {
        const t = bar * 4 + o; if (t >= total - 1e-9) return;
        const ci = chordAt(t); if (t >= ws[ci][v]) return;
        ev.push({ t, dur: Math.min(st.ring, cEnd(ci) - t), midi: V[ci][v], ch: 0, vel: st.arpVel, ci, kind: 'comp' });
      });
    } else {
      const hits = (st.hitsB && bar % 2 === 1) ? st.hitsB : st.hits;
      hits.forEach(([o, d, vel]) => {
        const t = bar * 4 + o; if (t >= total - 1e-9) return;
        const ci = chordAt(t);
        [1, 2, 3].forEach(v => { if (t < ws[ci][v]) ev.push({ t, dur: Math.min(d, cEnd(ci) - t), midi: V[ci][v], ch: 0, vel, ci, kind: 'comp' }); });
      });
    }
  }
  tl.events.forEach(e => { if (e.kind !== 'chord' && e.voice >= 1) ev.push({ t: e.t, dur: e.dur, midi: e.midi, ch: 0, vel: .66, ci: e.ci, kind: e.kind }); });
  const bassOf = ci => V[ci][0];
  const approach = ci => { if (ci + 1 >= n) return null; const b = bassOf(ci), nb = bassOf(ci + 1); return nb > b ? nb - 1 : nb + 1; };
  const noteFor = (ci, sym) => {
    const b = bassOf(ci), c = chords[ci];
    if (sym === '8') return b + 12 <= 62 ? b + 12 : b;
    if (sym === '5') { const p = rolePc(c, '5'); const m = p == null ? null : nearAbove(b, p, 5, 9); return m == null ? b + 7 : m; }
    if (sym === 'A') { const a = approach(ci); return a == null ? noteFor(ci, '5') : a; }
    return b;
  };
  if (Array.isArray(st.bass)) {
    for (let bar = 0; bar < nBars; bar++) st.bass.forEach(([o, sym, d, vel]) => {
      const t = bar * 4 + o; if (t >= total - 1e-9) return;
      const ci = chordAt(t); if (t >= ws[ci][0]) return;
      ev.push({ t, dur: Math.min(d, cEnd(ci) - t), midi: noteFor(ci, sym), ch: 1, vel, ci, kind: 'bass' });
    });
  } else if (st.bass === 'walk') {
    for (let ci = 0; ci < n; ci++) {
      const t0 = ci * B, b = bassOf(ci), c = chords[ci];
      const p3 = rolePc(c, '3'), p5 = rolePc(c, '5');
      const m3 = (p3 == null ? null : nearAbove(b, p3, 2, 6)) || b + 4, m5 = (p5 == null ? null : nearAbove(b, p5, 5, 9)) || b + 7;
      const line = B >= 4 ? [b, m3, m5, null] : [b, null];
      line.forEach((m, k) => {
        const t = t0 + k; if (t >= ws[ci][0]) return;
        const mm = m == null ? (approach(ci) == null ? m5 : approach(ci)) : m;
        ev.push({ t, dur: .9, midi: mm, ch: 1, vel: k === 0 ? .9 : .75, ci, kind: 'bass' });
      });
    }
  } else if (st.bass === 'boogie') {
    for (let ci = 0; ci < n; ci++) {
      const t0 = ci * B, c = chords[ci], rp = M.pc(c.root);
      let r = bassOf(ci); while (pcOf(r) !== rp) r--; if (r < 33) r += 12;
      const minor = ['min', 'min7', 'min9', 'min6', 'm7b5', 'dim', 'dim7'].includes(c.q);
      const off = minor ? [0, 0, 3, 3, 7, 7, 10, 10] : [0, 0, 4, 4, 7, 7, 9, 9];
      E8.forEach((o, k) => {
        if (o >= B - 1e-9) return; const t = t0 + o; if (t >= ws[ci][0]) return;
        ev.push({ t, dur: .45, midi: r + off[k], ch: 1, vel: k % 2 ? .65 : .85, ci, kind: 'bass' });
      });
    }
  }
  tl.events.forEach(e => { if (e.kind !== 'chord' && e.voice === 0) ev.push({ t: e.t, dur: e.dur, midi: e.midi, ch: 1, vel: .78, ci: e.ci, kind: e.kind }); });
  if (opt.drums !== false && st.drums) {
    for (let bar = 0; bar < nBars; bar++) {
      Object.keys(st.drums).forEach(inst => {
        if (inst === 'rimB') return;
        const list = (inst === 'rim' && st.drums.rimB && bar % 2 === 1) ? st.drums.rimB : st.drums[inst];
        list.forEach(([o, vel]) => { const t = bar * 4 + o; if (t < total - 1e-9) ev.push({ t, dur: .1, ch: 9, inst, midi: GM[inst], vel, kind: 'drum' }); });
      });
    }
    if (st.crash) {
      ev.push({ t: 0, dur: .1, ch: 9, inst: 'crash', midi: GM.crash, vel: .55, kind: 'drum' });
      const fn = chords.findIndex(c => c.zone === 'new');
      if (fn > 0) ev.push({ t: fn * B, dur: .1, ch: 9, inst: 'crash', midi: GM.crash, vel: .7, kind: 'drum' });
    }
  }
  if (st.swing) ev.forEach(e => { const a = swingT(e.t), z = swingT(e.t + e.dur); e.t = a; e.dur = Math.max(.08, z - a); });
  ev.sort((a, b) => a.t - b.t);
  return { events: ev, total, style: st };
}

function toMidi(perf, bpm, prog) {
  const ppq = 480, evs = [];
  for (const e of perf.events) {
    const on = Math.round(e.t * ppq), off = Math.max(on + 1, Math.round((e.t + e.dur) * ppq) - 1);
    const ch = e.ch || 0, v = Math.max(1, Math.min(127, Math.round((e.vel || .7) * 112)));
    evs.push([on, 1, ch, e.midi, v]); evs.push([off, 0, ch, e.midi, 0]);
  }
  evs.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const vlq = n => { const a = [n & 0x7f]; while ((n >>= 7)) a.unshift((n & 0x7f) | 0x80); return a; };
  const tempo = Math.round(60000000 / bpm);
  const tr = [0, 0xFF, 0x51, 0x03, (tempo >> 16) & 255, (tempo >> 8) & 255, tempo & 255, 0, 0xC0, prog.piano & 127, 0, 0xC1, prog.bass & 127];
  let last = 0;
  for (const [t, on, ch, m, v] of evs) { tr.push(...vlq(Math.max(0, t - last)), (on ? 0x90 : 0x80) | ch, m, v); last = Math.max(last, t); }
  tr.push(0, 0xFF, 0x2F, 0x00);
  const L = tr.length;
  return new Uint8Array([0x4D, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, (ppq >> 8) & 255, ppq & 255,
    0x4D, 0x54, 0x72, 0x6B, (L >>> 24) & 255, (L >>> 16) & 255, (L >>> 8) & 255, L & 255, ...tr]);
}

const API = { STYLES, BYID, build: (CUR, opt) => build(getM(), CUR, opt), toMidi };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else G.GROOVE = API;
})(typeof window !== 'undefined' ? window : globalThis);
