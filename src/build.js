/* Build index.html (single-file web app) from the sources in src/ */
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const PARTS = [['/*__I18N__*/', 'i18n.js'], ['/*__ENGINE__*/', 'engine.js'], ['/*__KB__*/', 'kb.js'], ['/*__KBEN__*/', 'kb_en.js'],
  ['/*__STAFF__*/', 'staff.js'], ['/*__GROOVE__*/', 'groove.js'], ['/*__APP__*/', 'app.js']];
let html = read('template.html');
for (const [mark, file] of PARTS) {
  if (!html.includes(mark)) throw new Error('template is missing ' + mark);
  html = html.replace(mark, () => read(file));
}
if (/\/\*__[A-Z]+__\*\//.test(html)) throw new Error('unreplaced placeholder left in template');
fs.writeFileSync(path.join(__dirname, '..', 'index.html'), html);
console.log('index.html written:', html.length, 'bytes');
