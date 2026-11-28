// Checks that every source number used in the game points at an entry in the works cited,
// that no entry is listed twice or never used, and that every entry has a link.
// Run from anywhere:  node tests/cite-check.cjs          (add --links to print every link)
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..');
const content = fs.readFileSync(path.join(dir, 'content.js'), 'utf8');
const game = fs.readFileSync(path.join(dir, 'game.js'), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(content, sandbox);
const C = sandbox.window.WPF_CONTENT;
const all = C.SOURCES.map(s => s.key);
const keys = new Set(all);
const dup = all.filter((k, i) => all.indexOf(k) !== i);
const used = new Set();
const scan = text => { for (const m of text.matchAll(/\[\[([a-z0-9-]+)\]\]/g)) used.add(m[1]); };
const walk = v => { if (typeof v === 'string') scan(v); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
walk(C.RULES); walk(C.IDEAS); walk(C.METHOD);
scan(game);
for (const m of game.matchAll(/\bc\('([a-z0-9-]+)'\)/g)) used.add(m[1]);
['cf2021', 'cf2022', 'cf2023', 'cf2024'].forEach(k => used.add(k));   // built in game.js as 'cf' + year
const missing = [...used].filter(k => !keys.has(k));
const unused = [...keys].filter(k => !used.has(k));
const decode = s => s.replace(/&amp;/g, '&');
const links = C.SOURCES.map(s => { const m = s.mla.match(/href="([^"]+)"/); return { key: s.key, url: m ? decode(m[1]) : null }; });
const noLink = links.filter(l => !l.url).map(l => l.key);
console.log(JSON.stringify({ sources: keys.size, duplicateKeys: dup, citedKeys: used.size, citedButMissing: missing, listedButNeverCited: unused, entriesWithoutLink: noLink }));
if (process.argv.indexOf('--links') >= 0) links.forEach(l => console.log(l.key + '\t' + l.url));
process.exit(dup.length || missing.length || unused.length || noLink.length ? 1 : 0);
