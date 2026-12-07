// Minimal static server for dist/ with clean URLs (dev / QA only). Usage: node scripts/serve.mjs [port] [dir]
// BASE_PATH=/czr serves the site under that sub-path, like GitHub Pages does for a project site.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const port = +(process.argv[2] || 4173);
const dir = path.resolve(root, process.argv[3] || 'dist');
const BASE = (process.env.BASE_PATH || '').replace(/\/+$/, '');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.json': 'application/json' };

http.createServer((req, res) => {
  let url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (BASE) {
    if (url === BASE) { res.writeHead(301, { Location: BASE + '/' }); return res.end(); }
    if (!url.startsWith(BASE + '/')) { res.writeHead(404); return res.end('outside base path'); }
    url = url.slice(BASE.length);
  }
  if (req.method === 'POST' && url === '/api/send.php') {
    // QA stub: PHP is not executed here; mimic a successful response
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end('{"ok":true}');
  }
  let file = path.join(dir, url);
  if (!file.startsWith(dir)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    if (!url.endsWith('/')) { res.writeHead(301, { Location: BASE + url + '/' }); return res.end(); }
    file = path.join(file, 'index.html');
  }
  if (!fs.existsSync(file)) {
    res.writeHead(404, { 'Content-Type': types['.html'] });
    return res.end(fs.readFileSync(path.join(dir, '404.html')));
  }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(port, () => console.log(`Serving ${path.relative(root, dir)} at http://localhost:${port}`));
