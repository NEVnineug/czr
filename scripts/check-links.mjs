// Crawls dist/ and reports broken internal links, missing assets (img src/srcset, css, js, fonts) and anchors.
// Usage: node scripts/check-links.mjs  (exit code 1 on problems); BASE_PATH=/czr for a sub-path build
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', process.env.OUT_DIR || 'dist');
const BASE = (process.env.BASE_PATH || '').replace(/\/+$/, '');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); f.isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(root);

const exists = (url) => {
  const clean = decodeURIComponent(url.split(/[?#]/)[0]);
  const p = path.join(root, clean);
  if (fs.existsSync(p) && fs.statSync(p).isFile()) return true;
  return fs.existsSync(path.join(p, 'index.html'));
};
const idsCache = new Map();
const idsOf = (file) => {
  if (!idsCache.has(file)) idsCache.set(file, new Set([...fs.readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return idsCache.get(file);
};
const pageFile = (url) => { const p = path.join(root, decodeURIComponent(url.split(/[?#]/)[0])); return p.endsWith('.html') ? p : path.join(p, 'index.html'); };

const problems = [];
let checked = 0;
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const rel = '/' + path.relative(root, file).replace(/index\.html$/, '');
  const urls = [];
  for (const m of html.matchAll(/\s(?:href|src|data-src|poster)="([^"]+)"/g)) urls.push(m[1]);
  for (const m of html.matchAll(/\ssrcset="([^"]+)"/g)) m[1].split(',').forEach((s) => urls.push(s.trim().split(/\s+/)[0]));
  for (const m of html.matchAll(/url\((['"]?)(\/[^)'"]+)\1\)/g)) urls.push(m[2]);
  for (let u of urls) {
    u = u.replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|tel:|viber:|data:|javascript:)/.test(u) || u.startsWith('//')) continue;
    checked++;
    if (u.startsWith('#')) { if (u.length > 1 && !idsOf(file).has(u.slice(1))) problems.push(`${rel}: missing anchor ${u}`); continue; }
    if (!u.startsWith('/')) { problems.push(`${rel}: relative url ${u}`); continue; }
    if (BASE) { if (u !== BASE && !u.startsWith(BASE + '/')) { problems.push(`${rel}: url outside base ${u}`); continue; } u = u.slice(BASE.length) || '/'; }
    if (!exists(u)) { problems.push(`${rel}: broken ${u}`); continue; }
    const hash = u.split('#')[1];
    if (hash && !idsOf(pageFile(u)).has(hash)) problems.push(`${rel}: missing anchor ${u}`);
  }
}
// assets referenced from CSS
for (const css of fs.readdirSync(path.join(root, 'assets')).filter((f) => f.endsWith('.css'))) {
  for (const m of fs.readFileSync(path.join(root, 'assets', css), 'utf8').matchAll(/url\((['"]?)(\/[^)'"]+)\1\)/g)) { checked++; if (!exists(m[2].slice(BASE.length))) problems.push(`assets/${css}: broken ${m[2]}`); }
}
console.log(`${files.length} pages, ${checked} references checked, ${problems.length} problems`);
problems.slice(0, 100).forEach((p) => console.log('  ' + p));
process.exit(problems.length ? 1 : 0);
