/* Build index.html (single-file web app) from the sources in src/ */
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const PARTS = [['/*__I18N__*/', 'i18n.js'], ['/*__ENGINE__*/', 'engine.js'], ['/*__KB__*/', 'kb.js'], ['/*__KBEN__*/', 'kb_en.js'],
  ['/*__STAFF__*/', 'staff.js'], ['/*__GROOVE__*/', 'groove.js'], ['/*__APP__*/', 'app.js']];
let html = read('template.html');
html = html.replace('/*__COLORS__*/', () => read('colors.js'));
for (const [mark, file] of PARTS) {
  if (!html.includes(mark)) throw new Error('template is missing ' + mark);
  html = html.replace(mark, () => read(file));
}
if (/\/\*__[A-Z]+__\*\//.test(html)) throw new Error('unreplaced placeholder left in template');
fs.writeFileSync(path.join(__dirname, '..', 'full.html'), html);
console.log('full.html written:', html.length, 'bytes');
const MARK = (read('template.html').match(/<div class="brand">\s*(<svg[\s\S]*?<\/svg>)/) || [])[1] || '';
let quick = read('quick.html').replace('/*__MARK__*/', () => MARK);
for (const [mark, file] of [['/*__COLORS__*/', 'colors.js'], ['/*__I18N__*/', 'i18n.js'], ['/*__ENGINE__*/', 'engine.js'], ['/*__STAFF__*/', 'staff.js'], ['/*__QUICK__*/', 'quick.js']]) {
  if (!quick.includes(mark)) throw new Error('quick.html is missing ' + mark);
  quick = quick.replace(mark, () => read(file));
}
fs.writeFileSync(path.join(__dirname, '..', 'index.html'), quick);
console.log('index.html (quick mode) written:', quick.length, 'bytes');
