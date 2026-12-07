/* Build guide.html and guide.en.html (illustrated user guide pages for the website) from docs/manual*.md */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function inline(s, linkMap) {
  s = esc(s);
  s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (m, alt, src) => `<img src="docs/${src}" alt="${alt}" loading="lazy">`);
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, t, href) => `<a href="${linkMap[href] || href}">${t}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
  return s;
}
function md2html(md, linkMap) {
  const lines = md.split('\n'), out = []; let i = 0, title = '';
  const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
  while (i < lines.length) {
    const l = lines[i]; let m;
    if (!l.trim()) { i++; continue; }
    if ((m = /^(#{1,3}) (.*)$/.exec(l))) { const n = m[1].length; if (n === 1 && !title) title = m[2]; out.push(`<h${n}>${inline(m[2], linkMap)}</h${n}>`); i++; continue; }
    if (/^\|/.test(l)) { const rows = []; while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]); out.push(`<div class="tw"><table><thead><tr>${cells(rows[0]).map(c => `<th>${inline(c, linkMap)}</th>`).join('')}</tr></thead><tbody>${rows.slice(2).map(r => `<tr>${cells(r).map(c => `<td>${inline(c, linkMap)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue; }
    if (/^\d+\. /.test(l)) { const it = []; while (i < lines.length && /^\d+\. /.test(lines[i])) it.push(lines[i++].replace(/^\d+\. /, '')); out.push(`<ol>${it.map(x => `<li>${inline(x, linkMap)}</li>`).join('')}</ol>`); continue; }
    if (/^- /.test(l)) { const it = []; while (i < lines.length && /^- /.test(lines[i])) it.push(lines[i++].slice(2)); out.push(`<ul>${it.map(x => `<li>${inline(x, linkMap)}</li>`).join('')}</ul>`); continue; }
    if (/^!\[/.test(l)) { out.push(`<figure>${inline(l, linkMap)}</figure>`); i++; continue; }
    const p = []; while (i < lines.length && lines[i].trim() && !/^(#|\||\d+\. |- |!\[)/.test(lines[i])) p.push(lines[i++]);
    out.push(`<p>${inline(p.join(' '), linkMap)}</p>`);
  }
  return { title, body: out.join('\n') };
}
const CSS = `:root{--paper:#F1F3EF;--surface:#FBFCFA;--ink:#1D2633;--ink2:#4F5A6B;--ink3:#6E7888;--rule:#D3D9D1;--old:#3949A8;--old-ink:#2F3D93;--new:#C08A1E;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--paper:#151A23;--surface:#1C2230;--ink:#E8EBE5;--ink2:#B2BAC6;--ink3:#8F98A6;--rule:#333C4B;--old:#8C9DF0;--old-ink:#AAB7F6;--new:#E1B553;color-scheme:dark}}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.75 "Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,-apple-system,"Segoe UI",sans-serif}
html[lang="en"] body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
header{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px clamp(16px,4vw,40px);background:var(--surface);border-bottom:1px solid var(--rule)}
header a{color:var(--old-ink);text-decoration:none;font-weight:600}.alt{font-weight:500;color:var(--ink2)}
main{max-width:880px;margin:0 auto;padding:24px clamp(16px,4vw,40px) 64px}
h1{font-family:"Noto Serif TC","Songti TC",Georgia,serif;font-size:clamp(28px,4vw,38px);line-height:1.25;margin:10px 0 14px}
h2{font-family:"Noto Serif TC","Songti TC",Georgia,serif;font-size:24px;margin:40px 0 10px;padding-top:12px;border-top:1px solid var(--rule)}
p,li{color:var(--ink2)}strong{color:var(--ink)}a{color:var(--old-ink)}code{font:14px ui-monospace,Menlo,Consolas,monospace;background:var(--surface);border:1px solid var(--rule);border-radius:5px;padding:0 5px}
figure{margin:16px 0 18px}figure img{display:block;max-width:100%;height:auto;border:1px solid var(--rule);border-radius:12px;background:#fff}
.tw{overflow-x:auto}table{border-collapse:collapse;width:100%;min-width:520px;font-size:15px;background:var(--surface);border:1px solid var(--rule);border-radius:10px;overflow:hidden}
th,td{text-align:left;padding:9px 12px;border-bottom:1px solid var(--rule);vertical-align:top}th{font-size:13px;color:var(--ink3);font-weight:600}
td:first-child{font-weight:700;color:var(--new);white-space:nowrap}footer{max-width:880px;margin:0 auto;padding:0 clamp(16px,4vw,40px) 40px;color:var(--ink3);font-size:13px}`;
for (const [src, out, lang, q, back, alt, altHref] of [
  ['manual.md', 'guide.html', 'zh-Hant-TW', 'tw', '← 回到調調助手', 'English', 'guide.en.html'],
  ['manual.en.md', 'guide.en.html', 'en', 'en', '← Back to Modulate', '中文', 'guide.html']]) {
  const md = fs.readFileSync(path.join(root, 'docs', src), 'utf8');
  const { title, body } = md2html(md, { 'manual.en.md': 'guide.en.html', 'manual.md': 'guide.html' });
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="theme-color" content="#3949A8"><link rel="icon" href="icons/favicon-32.png"><style>${CSS}</style></head><body><header><a href="./?lang=${q}">${back}</a><a class="alt" href="${altHref}">${alt}</a></header><main>${body}</main><footer>${lang === 'en' ? 'Modulate (調調助手) — open source on GitHub.' : '調調助手 Modulate，原始碼公開在 GitHub。'}</footer></body></html>`;
  fs.writeFileSync(path.join(root, out), html);
  console.log(out, html.length, 'chars');
}
