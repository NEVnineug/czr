// Static site build: content/*.json + src/templates -> dist/
//   npm run build           production build (root-relative clean URLs)
//   npm run build:preview   same pages with relative links to index.html files (open from disk / any sub-path)
//   npm run build:pages     demo for GitHub Pages: BASE_PATH prefix (e.g. /czr), noindex, forms in demo mode, no PHP/.htaccess
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { setData, esc, img } from '../src/templates/render.mjs';
import * as P from '../src/templates/pages.mjs';
import { site, directionMeta, servicePriceMatch, homePrices } from '../src/templates/site.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PREVIEW = !!process.env.PREVIEW;
const PAGES = !!process.env.PAGES; // GitHub Pages demo build (static hosting, no PHP)
const BASE = (process.env.BASE_PATH || '').replace(/\/+$/, ''); // site sub-path, e.g. "/czr" on <user>.github.io/czr/
const OUT = path.join(root, process.env.OUT_DIR || 'dist');
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, 'content', f), 'utf8'));

/* ------------------------------------------------------------ data */
const images = read('images.json');
setData({ images });
const directions = read('directions.json');
const services = read('services.json');
const doctors = read('doctors.json');
const blog = read('blog.json');
const prices = read('prices.json');
const gallery = read('gallery.json');
const reviews = read('reviews.json').sort((a, b) => b.date.localeCompare(a.date));
const homeFaq = read('home-faq.json');
const extra = read('pages-extra.json');

// Some original sections had headings that only wrapped an image (moved out during migration): drop them
for (const x of [...services, ...blog]) {
  x.html = x.html.replace(/<h([2-4])[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/h\1>/g, '');
  x.toc = x.toc.filter((t) => t.text.trim());
  // never skip heading levels (h2 → h4): clamp each heading to at most one level below the previous one
  let prev = 2;
  x.html = x.html.replace(/<(\/?)h([2-6])\b/g, (m, close, n) => {
    n = +n;
    if (!close) { n = Math.min(n, prev + 1); prev = n; return `<h${n}`; }
    return `</h${prev}`;
  });
}

const servicesByPath = Object.fromEntries(services.map((s) => [s.path, s]));
const doctorsByPath = Object.fromEntries(doctors.map((d) => [d.path, d]));
const DIRECTION_LEADS = {
  pregnancy: 'Планування вагітності, постановка на облік і ведення, експертне УЗД, скринінги, доплерометрія та КТГ.',
  genetics: 'Консультації генетика, медико-генетичне консультування, інвазивна та неінвазивна пренатальна діагностика.',
  gynecology: 'Профілактичні огляди, кольпоскопія, діагностика та лікування гінекологічних захворювань.',
  ultrasound: 'УЗД органів малого таза, молочних і щитовидної залоз, внутрішніх органів, урологічне та дитяче УЗД.',
  endocrinology: 'Діагностика та лікування порушень роботи щитовидної залози та гормонального балансу.',
  rheumatology: 'Діагностика та лікування ревматоїдного й реактивного артриту, остеоартрозу.',
  urology: 'Консультація уролога та ультразвукова діагностика в урології.',
};
for (const d of directions) {
  d.lead = DIRECTION_LEADS[d.id] || d.short;
  d.services = d.items.map((p) => servicesByPath[p]);
}
// Duplicate "Ведення вагітності" page (gynecology sub-page) stays reachable but is not listed twice in menus
servicesByPath['/services/konsultatsiya-ginekologa/vedennia-vahitnosti/'].hiddenInNav = true;
const directionsById = Object.fromEntries(directions.map((d) => [d.id, d]));

const allPriceRows = prices.flatMap((c) => c.rows.map((r) => ({ ...r, cat: c.title })));
const norm = (s) => s.replace(/\s+/g, ' ').trim();
for (const s of services) {
  let rows = s.prices || [];
  if (!rows.length && servicePriceMatch[s.path]) rows = allPriceRows.filter((r) => servicePriceMatch[s.path].test(norm(r.name)));
  if (s.path === '/services/konsultatsiya-ginekologa/' && rows.length > 12) rows = rows.slice(0, 12);
  s.priceRows = rows;
  // doctors: listed on the original page, otherwise by direction specialisation
  let list = (s.doctors || []).map((p) => doctorsByPath[p]).filter(Boolean);
  const tag = directionMeta[s.direction].doctorTag;
  if (!list.length && tag) list = doctors.filter((d) => d.tags.includes(tag));
  s.doctorList = list;
}
const homePriceRows = homePrices.map((n) => {
  const r = allPriceRows.find((x) => norm(x.name) === norm(n));
  if (!r) throw new Error('home price not found: ' + n);
  const label = { 'Первинна консультація': 'Первинна консультація гінеколога' }[n] || r.name;
  return { ...r, name: label };
});

const rating = { count: reviews.length, avg: reviews.reduce((s, r) => s + r.rating, 0) / reviews.length };
const galleryByName = Object.fromEntries(gallery.map((g) => [g.src.split('/').pop().replace(/\.\w+$/, ''), g.src]));

/* ------------------------------------------------------------ content HTML post-processing */
const knownPaths = new Set(['/', '/services/', '/doctors/', '/price/', '/vidhuky/', '/blog/', '/contact/', '/fotohalereia/', '/pro-kliniku/',
  ...services.map((s) => s.path), ...doctors.map((d) => d.path), ...blog.map((b) => b.path)]);
const REDIRECTS = {
  '/our-clinic/': '/doctors/', '/our-clinic/prices/': '/price/', '/our-clinic/testimonials/': '/vidhuky/', '/departments/': '/services/',
  '/departments/department-page/': '/services/', '/news/': '/blog/', '/981-2/': '/', '/blog/our-clinic/': '/doctors/',
  '/blog/clinic-gallery/': '/fotohalereia/', '/blog/clinic-gallery/halereia/': '/fotohalereia/',
};
const brokenLinks = new Set();
function prose(html) {
  if (!html) return '';
  // standalone images -> responsive figures
  html = html.replace(/<img alt="([^"]*)" src="([^"]+)"\/?>/g, (_, alt, src) => `<figure>${img(src, { alt: alt.replace(/&amp;/g, '&'), sizes: '(min-width: 960px) 720px, 100vw' })}</figure>`);
  html = html.replace(/<img src="([^"]+)" alt="([^"]*)"\/?>/g, (_, src, alt) => `<figure>${img(src, { alt, sizes: '(min-width: 960px) 720px, 100vw' })}</figure>`);
  // links
  html = html.replace(/<a href="([^"]*)">/g, (m, href) => {
    href = href.trim().replace(/&amp;/g, '&');
    if (href.startsWith('/')) {
      const [p, hash] = href.split('#');
      let target = p.endsWith('/') || p.includes('.') ? p : p + '/';
      if (REDIRECTS[target]) target = REDIRECTS[target];
      if (!knownPaths.has(target)) { brokenLinks.add(href); return '<a data-dead>'; }
      return `<a href="${esc(target + (hash ? '#' + hash : ''))}">`;
    }
    if (/^https?:/.test(href)) return `<a href="${esc(href)}" target="_blank" rel="noopener">`;
    if (/^(tel|mailto):/.test(href)) return `<a href="${esc(href.replace(/\s|\(|\)/g, ''))}">`;
    return '<a data-dead>';
  });
  html = html.replace(/<a data-dead>([\s\S]*?)<\/a>/g, '$1');
  html = html.replace(/<a href="[^"]*">\s*<\/a>/g, '');
  html = html.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, '</table></div>');
  return html;
}
for (const s of services) s.bodyHtml = prose(s.html);
for (const b of blog) b.bodyHtml = prose(b.html);
// unwrap wrapper <div>s so .prose spacing applies to the bio's own paragraphs and lists
for (const d of doctors) d.bioHtml = prose((d.bio || '').replace(/<\/?div[^>]*>/g, '').replace(/<(\/?)h[456]\b/g, '<$1h3'));
const faqProse = (list) => list.forEach((f) => { f.a = prose(f.a); });
services.forEach((s) => faqProse(s.faq)); blog.forEach((b) => faqProse(b.faq));

// Home "about" SEO text: original sections 2–4 (without the duplicated intro, FAQ heading and map heading)
const hs = extra.home.html.split(/(?=<h2 id="s\d+">)/);
const homeSections = prose(hs.filter((x) => /<h2 id="s[234]">/.test(x)).join('\n').replace(/<h2 id="s(\d)">/g, '<h2 id="about-$1">'));
const servicesHtml = prose(extra.services.html.replace(/<h4>/g, '<p class="lead-p">').replace(/<\/h4>/g, '</p>').replace(/<h3([^>]*)>/g, '<h2$1>').replace(/<\/h3>/g, '</h2>'));

const popular = ['/services/ultrazvukova-diagnostyka/uzd-pid-chas-vahitnosti-ta-osoblyvosti-kombinovanoho-prenatalnoho-skryninhu/', '/services/konsultatsiya-genetyka/',
  '/services/konsultatsiya-ginekologa/', '/services/vedennia-vahitnosti/', '/services/prenatalna-diahnostyka/', '/services/ultrazvukova-diagnostyka/'].map((p) => servicesByPath[p]);

const cssSrc = fs.readFileSync(path.join(root, 'src/css/main.css'), 'utf8');
const jsSrc = fs.readFileSync(path.join(root, 'src/js/main.js'), 'utf8');
const version = crypto.createHash('md5').update(cssSrc + jsSrc).digest('hex').slice(0, 8);

const D = {
  images, directions, directionsById, services, doctors, blog, prices, gallery, galleryByName, reviews, rating, homeFaq,
  homePriceRows, priceCount: allPriceRows.length, popular, version, extra: { homeSections, servicesHtml },
};
setData(D);

/* ------------------------------------------------------------ write helpers */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

function relLinks(html, pagePath) {
  // PREVIEW: make every root-relative URL relative to the page and point directories at index.html
  const depth = pagePath === '/' || pagePath.endsWith('.html') ? (pagePath.match(/\//g).length - 1) : pagePath.split('/').filter(Boolean).length;
  const up = depth ? '../'.repeat(depth) : './';
  const fix = (u) => {
    if (!u.startsWith('/') || u.startsWith('//')) return u;
    const [p, hash] = u.split('#');
    let q = p.replace(/^\//, '');
    if (q === '' || q.endsWith('/')) q += 'index.html';
    return up + q + (hash !== undefined ? '#' + hash : '');
  };
  html = html.replace(/(href|src|action)="([^"]*)"/g, (m, a, u) => `${a}="${fix(u)}"`);
  html = html.replace(/srcset="([^"]*)"/g, (m, v) => `srcset="${v.split(', ').map((s) => { const [u, w] = s.split(' '); return fix(u) + ' ' + w; }).join(', ')}"`);
  html = html.replace(/url\("\.\.\/fonts\//g, `url("${up}fonts/`);
  return html.replace(/data-map="[^"]*"/, (m) => m); // external
}

function withBase(html) {
  // prefix every root-relative URL (href/src/action/srcset/url()) with the sub-path the site is served from
  const fix = (u) => (u.startsWith('/') && !u.startsWith('//') ? BASE + u : u);
  html = html.replace(/(href|src|action)="([^"]*)"/g, (m, a, u) => `${a}="${fix(u)}"`);
  html = html.replace(/srcset="([^"]*)"/g, (m, v) => `srcset="${v.split(', ').map((s) => { const [u, w] = s.split(' '); return fix(u) + ' ' + w; }).join(', ')}"`);
  return html.replace(/url\((['"]?)(\/[^/'")][^'")]*)\1\)/g, (m, q, u) => `url(${q}${BASE}${u}${q})`);
}

function write(pagePath, html) {
  const file = pagePath.endsWith('.html') ? path.join(OUT, pagePath) : path.join(OUT, pagePath, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (PAGES) {
    // demo copy must not compete with czr.com.ua in search; forms can't be sent without PHP
    html = html.replace('<meta name="robots" content="noindex">', '').replace('<head>', '<head>\n<meta name="robots" content="noindex, nofollow">')
      .replace('<html lang="uk"', '<html lang="uk" data-demo');
  }
  if (BASE) html = withBase(html);
  if (PREVIEW) html = relLinks(html, pagePath);
  fs.writeFileSync(file, html);
}

/* ------------------------------------------------------------ pages */
let count = 0;
const pages = [];
const add = (p, html, opts = {}) => { write(p, html); count++; if (!opts.noindex) pages.push({ path: p, ...opts }); };
add('/', P.homePage(D), { priority: '1.0' });
add('/services/', P.servicesHub(D), { priority: '0.9' });
for (const s of services) add(s.path, P.servicePage(D, s), { priority: s.path === directionsById[s.direction].hub ? '0.9' : '0.8' });
add('/doctors/', P.doctorsPage(D), { priority: '0.8' });
for (const d of doctors) add(d.path, P.doctorPage(D, d), { priority: '0.6' });
add('/price/', P.pricePage(D), { priority: '0.8' });
add('/vidhuky/', P.reviewsPage(D), { priority: '0.6' });
add('/blog/', P.blogPage(D), { priority: '0.6' });
blog.forEach((b, i) => add(b.path, P.postPage(D, b, i), { priority: '0.5' }));
add('/contact/', P.contactPage(D), { priority: '0.8' });
add('/fotohalereia/', P.galleryPage(D), { priority: '0.4' });
add('/pro-kliniku/', P.aboutPage(D), { priority: '0.7' });
add('/404.html', P.notFoundPage(D), { noindex: true });

/* ------------------------------------------------------------ assets */
function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    const s = path.join(src, f), d = path.join(dst, f);
    if (fs.statSync(s).isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}
copyDir(path.join(root, 'public'), OUT);
const minCss = cssSrc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').replace(/\n+/g, '\n').trim();
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/main.css'), minCss);
fs.writeFileSync(path.join(OUT, 'assets/main.js'), jsSrc.replace(/^\s*\/\/.*$/gm, '').replace(/\n{2,}/g, '\n'));

// favicon / touch icon / OG image (generated once into public/img, then copied)
const pub = (f) => path.join(root, 'public/img', f);
if (!fs.existsSync(pub('favicon-32.png'))) {
  const mark = fs.readFileSync(pub('logo-mark.svg'));
  await sharp(mark, { density: 400 }).resize(32, 32, { fit: 'contain', background: '#ffffff00' }).png().toFile(pub('favicon-32.png'));
  await sharp(mark, { density: 400 }).resize(150, 150, { fit: 'contain', background: '#ffffff' }).extend({ top: 15, bottom: 15, left: 15, right: 15, background: '#ffffff' }).flatten({ background: '#fff' }).png().toFile(pub('apple-touch-icon.png'));
  fs.copyFileSync(pub('logo-mark.svg'), pub('favicon.svg'));
}
if (!fs.existsSync(pub('og.jpg'))) {
  const photoUrl = galleryByName['img_9008-min'];
  const photoFile = path.join(root, 'public', images[photoUrl].srcset.at(-1)[0]);
  const photo = await sharp(photoFile).resize(600, 630, { fit: 'cover', position: 'attention' }).toBuffer();
  const logo = await sharp(fs.readFileSync(pub('logo.svg')), { density: 300 }).resize(480).png().toBuffer();
  const text = Buffer.from(`<svg width="600" height="630" xmlns="http://www.w3.org/2000/svg"><style>.t{font:700 40px Montserrat,Arial,sans-serif;fill:#1d2321}.s{font:500 24px Arial,sans-serif;fill:#46494b}</style>
    <text x="60" y="360" class="t">Генетика, експертне УЗД,</text><text x="60" y="410" class="t">гінекологія у Львові</text>
    <text x="60" y="480" class="s">${esc(site.address)} · з ${site.founded} року</text><rect x="60" y="530" width="80" height="6" rx="3" fill="#83c444"/></svg>`);
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#f7f5ee' } })
    .composite([{ input: logo, left: 60, top: 150 }, { input: text, left: 0, top: 0 }, { input: photo, left: 600, top: 0 }])
    .jpeg({ quality: 82 }).toFile(pub('og.jpg'));
}
for (const f of ['favicon-32.png', 'apple-touch-icon.png', 'favicon.svg', 'og.jpg']) fs.copyFileSync(pub(f), path.join(OUT, 'img', f));

/* ------------------------------------------------------------ SEO + server files */
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${site.url}${p.path}</loc><lastmod>${today}</lastmod><priority>${p.priority || '0.5'}</priority></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), PAGES ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site.url}/sitemap.xml\n`);
if (PAGES) fs.writeFileSync(path.join(OUT, '.nojekyll'), ''); // serve files as-is (no Jekyll processing)
if (!PAGES) fs.writeFileSync(path.join(OUT, '.htaccess'), `# Generated by scripts/build.mjs
Options -Indexes
ErrorDocument 404 /404.html
DirectoryIndex index.html

<IfModule mod_rewrite.c>
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]
RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]
# Old WordPress / theme demo URLs
${Object.entries(REDIRECTS).map(([from, to]) => `RewriteRule ^${from.slice(1).replace(/\./g, '\\.')}?$ ${to} [L,R=301]`).join('\n')}
RewriteRule ^blog/page/\\d+/?$ /blog/ [L,R=301]
RewriteRule ^sitemap_index\\.xml$ /sitemap.xml [L,R=301]
</IfModule>

<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType image/webp "access plus 1 year"
ExpiresByType image/svg+xml "access plus 1 year"
ExpiresByType font/woff2 "access plus 1 year"
ExpiresByType text/css "access plus 1 year"
ExpiresByType application/javascript "access plus 1 year"
ExpiresByType text/html "access plus 0 seconds"
</IfModule>
<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript image/svg+xml application/json text/xml application/xml
</IfModule>
<IfModule mod_headers.c>
Header set X-Content-Type-Options "nosniff"
Header set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
`);
if (!PAGES) {
  fs.mkdirSync(path.join(OUT, 'api'), { recursive: true });
  fs.copyFileSync(path.join(root, 'src/api/send.php'), path.join(OUT, 'api/send.php'));
}

if (brokenLinks.size) console.warn('Unresolved internal links in content (rendered as text):', [...brokenLinks].join(', '));
console.log(`Built ${count} pages -> ${path.relative(root, OUT)}${PREVIEW ? ' (preview mode)' : ''}${PAGES ? ' (GitHub Pages demo)' : ''}${BASE ? ` base=${BASE}` : ''}`);
