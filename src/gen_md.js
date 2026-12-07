/* Build docs/knowledge-base*.md (Traditional Chinese, Simplified Chinese, English) from src/kb.js and src/kb_en.js */
const fs = require('fs'), path = require('path');
const I = require('./i18n.js'); const M = require('./engine.js'); const KB = require('./kb.js'); const KBEN = require('./kb_en.js');
const fmtT = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function build(en) {
  I.set(en ? 'en' : 'tw');
  const T = (tw, e) => (en ? e : tw);
  const KV = (o, f) => (en && o.i18nEn && o.i18nEn[f] != null ? o.i18nEn[f] : o[f]);
  const ref = id => { const r = KB.refs[id]; if (!r) return ''; return `[${en ? (KB.refsEn[id] || r[0].replace(/：/g, ': ')) : r[0]}](${r[1]})`; };
  const refs = ids => T('來源：', 'Sources: ') + (ids || []).map(ref).join(T('、', ', '));
  const L = [];
  L.push(T('# 轉調知識庫', '# Modulation knowledge base'), '');
  L.push(T('> 調調助手（Modulate）的知識庫：整理大學樂理教材、Berklee 線上課程、爵士理論與華語樂評中的轉調方法、曲例與連接技巧。web app 會依這些規則產生轉調和弦、聲部與經過音。',
           '> The knowledge base behind Modulate: modulation methods, song examples and connecting techniques gathered from university theory textbooks, Berklee Online, jazz theory and Chinese-language music writing. The web app generates chords, voicings and passing tones from these rules.'), '');
  L.push(T('## 一、基本觀念', '## 1. Basics'), '');
  KB.concepts.forEach(c => { L.push(`### ${KV(c, 'h')}`, ''); KV(c, 'p').forEach(p => L.push(p, '')); L.push(refs(c.refs), ''); });
  L.push(T('### 七種調式一覽', '### The seven modes'), '', T('| 調式 | 和大小調的差別 | 色彩音 | 特徵和弦 | 常見進行 | 聽聽看 |', '| Mode | Compared with major/minor | Color note | Color chord | Typical progression | Listen |'), '|---|---|---|---|---|---|');
  KB.modes.forEach(x => L.push(`| ${['name', 'rel', 'color', 'chord', 'prog', 'ex'].map(f => KV(x, f)).join(' | ')} |`));
  L.push('', refs(KB.modesRefs), '');
  const MS = [...KB.methods.filter(m => m.level !== 'advanced'), ...KB.methods.filter(m => m.level === 'advanced')];
  L.push(T('## 二、轉調方法', '## 2. Methods'), '', T(`共 ${MS.length} 種，分成常用與進階兩級。`, `${MS.length} methods in two levels: common and advanced.`), '');
  let lv = '';
  MS.forEach((k, i) => {
    const level = k.level === 'advanced' ? 'adv' : 'com';
    if (level !== lv) { lv = level; L.push(level === 'com' ? T('### 常用方法', '### Common methods') : T('### 進階方法', '### Advanced methods'), '', level === 'com' ? T('編曲最常用的三種方法（共同和弦、屬和弦導入、直接轉調）與它們的變化；web app 預設的「常用」模式只顯示這三種。', 'The three methods arrangers use most (pivot chord, dominant approach, direct modulation) and their variants; the web app’s default Basic mode shows only these three.') : T('需要半音、等音、爵士或調式觀念的方法；web app 切換到「進階」後才顯示。', 'Methods that need chromatic, enharmonic, jazz or modal ideas; the web app shows them after switching to Advanced.'), ''); }
    L.push(`#### ${i + 1}. ${KV(k, 'name')}${en ? '' : '（' + k.en + '）'}`, '');
    L.push(T(`類別：${k.family}；分級：${level === 'adv' ? '進階' : '常用'}。${k.summary}`, `Family: ${KV(k, 'family')}; level: ${level === 'adv' ? 'advanced' : 'common'}. ${KV(k, 'summary')}`), '');
    L.push(`**${T('原理', 'How it works')}**${T('：', ': ')}${KV(k, 'how')}`, '', `**${T('寫法', 'How to write it')}**`, '');
    KV(k, 'steps').forEach((x, j) => L.push(`${j + 1}. ${x}`));
    L.push('', `**${T('例子', 'Example')}**${T('：', ': ')}${KV(k, 'example')}`, '', `**${T('注意', 'Watch out')}**${T('：', ': ')}${KV(k, 'pitfalls')}`, '');
    const ss = KB.songs.filter(s => s.m.includes(k.id)).map(s => en ? `“${KV(s, 't')}”` : `〈${s.t}〉`);
    if (ss.length) L.push(`**${T('曲例', 'Songs')}**${T('：', ': ')}${ss.join(T('、', ', '))}`, '');
    L.push(refs(k.refs), '');
  });
  const cheat = en ? KB.cheatEn : KB.cheat;
  L.push(T('## 三、依音程選方法', '## 3. Choosing a method by interval'), '', T('| 目標調和原調的關係 | 推薦方法 | 例子（從 C 大調出發） |', '| Target relative to the old key | Recommended methods | Example (from C major) |'), '|---|---|---|');
  cheat.forEach(([a, b, c]) => L.push(`| ${a} | ${b} | ${c} |`));
  L.push('', T('## 四、經過音與連接技巧', '## 4. Passing tones and connections'), '');
  (en ? KB.connectEn : KB.connect).forEach(([a, b]) => L.push(`- **${a}**${T('：', ': ')}${b}`));
  L.push('', T('## 五、常見錯誤', '## 5. Common mistakes'), '');
  (en ? KB.pitfallsEn : KB.pitfalls).forEach(p => L.push('- ' + p));
  L.push('', T('## 六、練習建議', '## 6. Practice suggestions'), '');
  (en ? KB.practiceEn : KB.practice).forEach((p, j) => L.push(`${j + 1}. ${p}`));
  const sc = en ? KB.scoringEn : KB.scoring;
  L.push('', T('## 七、適用度評分方式', '## 7. How suitability is scored'), '', sc.intro, '', T('| 指標 | 配分 | 怎麼量 |', '| Criterion | Points | How it is measured |'), '|---|---|---|');
  KB.scoring.items.forEach(([x, y, z], j) => L.push(`| ${en ? sc.items[j][0] : x} | ${y} | ${en ? sc.items[j][1] : z} |`));
  const c = M.STAR_CUT;
  L.push('', en ? `Stars use one shared set of cutoffs: ${c[0]}+ = 5★, ${c[1]}–${c[0] - 1} = 4★, ${c[2]}–${c[1] - 1} = 3★, ${c[3]}–${c[2] - 1} = 2★, below ${c[3]} = 1★. The cutoffs come from measuring 15,336 key-pair × style combinations (139,950 method results): the top 20% get 5★, the next 30% 4★, then 25% 3★, 15% 2★ and the bottom 10% 1★.` : KB.scoring.stars, '', sc.limits, '');
  L.push(T('## 八、曲例', '## 8. Song examples'), '', T('| 曲名 | 歌手 | 年份 | 類別 | 轉調 | 手法 | 影片 |', '| Title | Artist | Year | Genre | Key change | Methods | Video |'), '|---|---|---|---|---|---|---|');
  KB.songs.forEach(s => {
    const v = s.v; let vid = '';
    if (v) {
      const ve = v.i18nEn || {}, src = en ? ve.src || v.src : v.src, at = en ? (ve.at != null ? ve.at : (/[\u3400-\u9fff]/.test(v.at || '') ? '' : v.at)) : v.at;
      const meta = [src, at ? T('轉調點 ', 'key change ') + at : ''].filter(Boolean).join(T('；', '; '));
      vid = v.id ? `[▶ ${v.s ? T(fmtT(v.s) + ' 起', 'from ' + fmtT(v.s)) : T('從頭', 'from the start')}](https://www.youtube.com/watch?v=${v.id}${v.s ? '&t=' + v.s + 's' : ''})` : `[${T('YouTube 搜尋', 'YouTube search')}](https://www.youtube.com/results?search_query=${encodeURIComponent(v.q)})`;
      if (meta) vid += en ? ` (${meta})` : `（${meta}）`;
    }
    const ms = s.m.map(id => { const k = KB.methods.find(x => x.id === id); return k ? KV(k, 'name') : id; }).join(T('、', ', '));
    L.push(`| ${KV(s, 't')} | ${KV(s, 'a')} | ${s.y || ''} | ${en ? (KBEN.genre[s.g] || s.g) : s.g} | ${KV(s, 'c')} | ${ms} | ${vid} |`);
  });
  L.push('', T('## 九、參考來源', '## 9. References'), '');
  Object.keys(KB.refs).forEach((id, j) => L.push(`${j + 1}. ${ref(id)}`));
  L.push('');
  return L.join('\n');
}
const tw = build(false), enDoc = build(true), cn = I.toSC(tw);
const out = path.join(__dirname, '..', 'docs'); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'knowledge-base.md'), tw);
fs.writeFileSync(path.join(out, 'knowledge-base.zh-CN.md'), cn);
fs.writeFileSync(path.join(out, 'knowledge-base.en.md'), enDoc);
console.log('md lines', tw.split('\n').length, '/', cn.split('\n').length, '/', enDoc.split('\n').length);
