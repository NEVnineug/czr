// Optimises the original uploads (downloaded to .cache/img-src by the migration step)
// into responsive WebP files in public/img/u and writes content/images.json:
//   { "<original url>": { "src": "/img/u/<name>-<w>.webp", "srcset": [[path,w],...], "w": .., "h": .. } }
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(root, '.cache/img-src');
const OUT = path.join(root, 'public/img/u');
fs.mkdirSync(OUT, { recursive: true });

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'content/images-manifest.json'), 'utf8'));
const doctors = JSON.parse(fs.readFileSync(path.join(root, 'content/doctors.json'), 'utf8'));
const gallery = JSON.parse(fs.readFileSync(path.join(root, 'content/gallery.json'), 'utf8'));
const doctorPhotos = new Set(doctors.map((d) => d.photo));
const galleryPhotos = new Set(gallery.map((g) => g.src));

const local = (u) => path.join(SRC, u.split('/wp-content/uploads/')[1].replaceAll('/', '_'));
const slug = (u) => u.split('/wp-content/uploads/')[1].replace(/\.[a-z]+$/i, '').replaceAll('/', '-').toLowerCase()
  .replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').slice(-60).replace(/^-/, '');

const result = {};
for (const url of Object.keys(manifest)) {
  const file = local(url);
  if (!fs.existsSync(file)) { console.warn('missing', url); continue; }
  const name = slug(url);
  let img = sharp(file, { failOn: 'none' }).rotate();
  const meta = await img.metadata();
  let widths, crop = null;
  if (doctorPhotos.has(url)) { widths = [360, 640]; crop = 3 / 4; }          // portrait cards
  else if (galleryPhotos.has(url)) widths = [640, 1280];
  else widths = [480, 960, 1400];
  const srcset = [];
  let outH = meta.height, outW = meta.width;
  for (const w0 of widths) {
    const w = Math.min(w0, meta.width);
    if (srcset.length && w <= srcset[srcset.length - 1][1]) break;
    const out = `${name}-${w}.webp`;
    let p = sharp(file, { failOn: 'none' }).rotate();
    if (crop) {
      const h = Math.round(w / crop);
      p = p.resize(w, h, { fit: 'cover', position: sharp.strategy.attention });
      outW = w; outH = h;
    } else {
      p = p.resize({ width: w, withoutEnlargement: true });
      outW = w; outH = Math.round(meta.height * (w / meta.width));
    }
    const dest = path.join(OUT, out);
    if (!fs.existsSync(dest)) await p.webp({ quality: 74, effort: 5 }).toFile(dest);
    srcset.push([`/img/u/${out}`, w]);
  }
  const ratio = crop ? 1 / crop : meta.height / meta.width;
  result[url] = { src: srcset[Math.min(1, srcset.length - 1)][0], srcset, w: srcset[srcset.length - 1][1], h: Math.round(srcset[srcset.length - 1][1] * ratio), alt: manifest[url] };
}
fs.writeFileSync(path.join(root, 'content/images.json'), JSON.stringify(result, null, 1));
const bytes = fs.readdirSync(OUT).reduce((s, f) => s + fs.statSync(path.join(OUT, f)).size, 0);
console.log('images', Object.keys(result).length, 'files', fs.readdirSync(OUT).length, (bytes / 1e6).toFixed(1) + ' MB');
