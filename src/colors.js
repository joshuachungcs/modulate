/* 調調助手 Modulate — chord colours.
   Same rule as chordcolors.com: a colour wheel laid over the circle of fifths, 30° of hue per fifth, C = red, so
   neighbouring fifths get neighbouring colours and tritones sit opposite. Shades are generated in OKLCH (equal
   lightness for every note). A chord takes the colour of its root. Arrays are indexed by pitch class (C = 0). */
(function (G) {
  'use strict';
  const CARD_LIGHT = ["#FFC6BD", "#ADDDFF", "#F4D279", "#DCCCFF", "#9FEBAC", "#FEC3D5", "#6CEBFE", "#FECAA2", "#C5D5FF", "#CDE188", "#FEBCF9", "#76EFD7"], CARD_DARK = ["#682019", "#004061", "#4B3903", "#442C6A", "#02491C", "#641E3B", "#01444D", "#5A2F02", "#263672", "#374101", "#582356", "#01473C"];
  const WHEEL_LIGHT = ["#FFB5AA", "#94D3FE", "#EEC658", "#D2BEFE", "#88E399", "#FEB1C9", "#36E2FA", "#FEBA84", "#B6C9FE", "#C1D76C", "#FBAAF6", "#4AE7CC"], WHEEL_DARK = ["#833128", "#03567E", "#634D01", "#593E85", "#0D6029", "#7F2F4E", "#045A65", "#783F00", "#364A8E", "#4A5704", "#71356E", "#045D51"], VIVID = ["#FD8170", "#34B6FF", "#D1A404", "#B992FE", "#50C76E", "#FB79A8", "#12C0D5", "#F58D23", "#88A6FF", "#A0B821", "#E281DD", "#10C6AC"];
  const NAT = [0, 2, 4, 5, 7, 9, 11];
  const pcOf = ch => ((NAT[ch.root.L] + ch.root.acc) % 12 + 12) % 12;
  /* each root with its octave: the root at or just below the bass note you hear (so C/E counts as the C below E) */
  function roots(chords, V) {
    return chords.map((ch, i) => { const pc = pcOf(ch); if (V && V[i] && V[i].length) { const b = V[i][0]; return b - ((((b % 12) - pc) % 12) + 12) % 12; } return 48 + pc; });
  }
  /* every chord gets a point: x = its place in the progression (left → right), y = its root pitch between the lowest
     root (bottom) and the highest (top). e.g. C3 A2 D3 → C at the left 3/5 up, A at the bottom middle, D top right. */
  function points(chords, V) {
    const r = roots(chords, V), lo = Math.min(...r), hi = Math.max(...r), n = chords.length;
    return chords.map((ch, i) => ({ pc: pcOf(ch), midi: r[i], x: n > 1 ? i / (n - 1) : 0.5, y: hi > lo ? (r[i] - lo) / (hi - lo) : 0.5 }));
  }
  const pct = v => (Math.round(v * 1000) / 10) + '%';
  function field(pts, pal) {
    const n = pts.length, rx = Math.round(100 / Math.max(1, n - 1) + 28), layers = pts.map(p => { const c = pal[p.pc]; return `radial-gradient(ellipse ${rx}% 88% at ${pct(p.x)} ${pct(1 - p.y)}, ${c} 0%, ${c}00 100%)`; });
    const base = pts.length > 1 ? `linear-gradient(90deg, ${pts.map(p => pal[p.pc]).join(', ')})` : pal[pts[0].pc];
    return layers.concat(base).join(', ');
  }
  function backgrounds(chords, V) { const pts = points(chords, V); return { light: field(pts, CARD_LIGHT), dark: field(pts, CARD_DARK), pts }; }
  const style = (chords, V) => { const b = backgrounds(chords, V); return `--g-l:${b.light};--g-d:${b.dark}`; };

  /* a continuous colour wheel: any angle gets the hue the circle of fifths gives it (C = red at the top, +30° hue per
     fifth), so each key keeps its exact colour at its own position and the colours in between blend smoothly */
  function oklchHex(L, C, h) {
    for (let k = 0; k < 60; k++, C *= 0.96) {
      const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
      const l_ = L + 0.3963377774 * a + 0.2158037573 * b, m_ = L - 0.1055613458 * a - 0.0638541728 * b, s_ = L - 0.0894841775 * a - 1.2914855480 * b;
      const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
      const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
      if (rgb.every(v => v >= -1e-4 && v <= 1 + 1e-4) || C < 0.002) {
        return '#' + rgb.map(v => { v = Math.min(1, Math.max(0, v)); v = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055; return Math.round(v * 255).toString(16).padStart(2, '0'); }).join('').toUpperCase();
      }
    }
    return '#808080';
  }
  const WHEEL_TONE = { light: [0.84, 0.135], dark: [0.43, 0.115] }, RINGS = new Map();
  /* hueOffset 0 = major ring; 90 = minor ring (each minor tonic sits three fifths away from its relative major) */
  function ring(cx, cy, r0, r1, hueOffset, step) {
    const key = [cx, cy, r0, r1, hueOffset, step].join(','); if (RINGS.has(key)) return RINGS.get(key);
    const P = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return (cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy + r * Math.sin(a)).toFixed(2); };
    let s = '';
    for (let th = 0; th < 360; th += step) {
      const d0 = th - 0.35, d1 = th + step + 0.35, h = 29 + hueOffset + th + step / 2;
      s += `<path class="wslice" d="M${P(r1, d0)} A${r1} ${r1} 0 0 1 ${P(r1, d1)} L${P(r0, d1)} A${r0} ${r0} 0 0 0 ${P(r0, d0)} Z" style="--l:${oklchHex(WHEEL_TONE.light[0], WHEEL_TONE.light[1], h)};--d:${oklchHex(WHEEL_TONE.dark[0], WHEEL_TONE.dark[1], h)}"/>`;
    }
    RINGS.set(key, s); return s;
  }
  /* wheel colours as CSS variables (--cc0 … --cc11), light and dark */
  if (typeof document !== 'undefined') {
    const v = pal => pal.map((c, i) => `--cc${i}:${c}`).join(';');
    const st = document.createElement('style'); st.id = 'chordcolors';
    st.textContent = `:root{${v(WHEEL_LIGHT)};${VIVID.map((c, i) => `--cv${i}:${c}`).join(';')}}.wslice{fill:var(--l)}@media (prefers-color-scheme: dark){:root{${v(WHEEL_DARK)}}.wslice{fill:var(--d)}}`;
    (document.head || document.documentElement).appendChild(st);
  }
  G.CC = { ring, oklchHex, pcOf, roots, points, backgrounds, style, CARD_LIGHT, CARD_DARK, WHEEL_LIGHT, WHEEL_DARK, VIVID };
})(typeof window !== 'undefined' ? window : globalThis);
