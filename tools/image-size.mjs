/**
 * Every picture says its size (2026-12-20).
 *
 * The templates wrote most of their <img> tags without width and height (2,226
 * of them on the built pages, counted 2026-12-19): the wordmark, the side menu's
 * arrows, the icons and avatars of the donor blocks. Until such a file arrives
 * the browser does not know how much room it needs, so what follows can move.
 * imageSizes() reads the pixels of the file a tag names and writes them on the
 * tag; tags the build already sized (tools/editorial-images.mjs, the logos that
 * carry their own) are left alone.
 *
 * What is drawn does not change:
 *   - a class that sets a width or a height still wins, an attribute is the
 *     weakest rule there is;
 *   - where no class sets the height, `:where(img[width][height]) { height: auto }`
 *     (css/stargo-fusion.css) keeps it in proportion to the width;
 *   - a class that sets only a height needs `width: auto` beside that rule, or the
 *     picture is drawn as wide as its file (the about page's wordmarks and star);
 *   - a tag with only a width (the template's width="256" arrows) keeps it and
 *     gets the height that belongs to it.
 *
 * tools/verify-integrity.mjs fails when a built page holds an <img> without both
 * sizes, or with a pair that is not the picture's own shape (the browser's reading
 * of the file, not this module's); tools/verify-site.mjs fails when the two
 * attributes stretch a picture on the page.
 */
import { existsSync, readFileSync } from 'node:fs';
import { SITE } from './paths.mjs';

const ascii = (b, from, to) => b.toString('latin1', from, to);

/** [width, height] in CSS pixels of an image file's bytes; throws when the format is not one the site uses. */
export function imagePixels(b, name = 'image') {
  if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP') {
    const kind = ascii(b, 12, 16);
    if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
    if (kind === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >>> 14) & 0x3fff) + 1]; }
    if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  }
  if (ascii(b, 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (ascii(b, 0, 3) === 'GIF') return [b.readUInt16LE(6), b.readUInt16LE(8)];
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length - 8 && b[i] === 0xff; i += 2 + b.readUInt16BE(i + 2)) {
      while (b[i + 1] === 0xff) i++;
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    }
  }
  if (ascii(b, 4, 8) === 'ftyp') {
    // AVIF: one `ispe` box per coded picture (a grid's tiles, the alpha plane); the whole picture's is the largest.
    let best = null;
    for (let at = b.indexOf('ispe', 0, 'latin1'); at > -1 && at + 16 <= b.length; at = b.indexOf('ispe', at + 4, 'latin1')) {
      if (at < 4 || b.readUInt32BE(at - 4) !== 20 || b.readUInt32BE(at + 4) !== 0) continue;
      const size = [b.readUInt32BE(at + 8), b.readUInt32BE(at + 12)];
      if (!best || size[0] * size[1] > best[0] * best[1]) best = size;
    }
    if (best) return best;
  }
  const root = b.toString('utf8', 0, 4096).match(/<svg\b[^>]*>/)?.[0];
  if (root) {
    const length = (key) => { const m = root.match(new RegExp(`\\s${key}="\\s*([\\d.]+)(?:px)?\\s*"`)); return m ? Number(m[1]) : 0; };
    const box = (root.match(/\sviewBox="([^"]*)"/)?.[1] ?? '').trim().split(/[\s,]+/).map(Number);
    const [w, h] = [length('width'), length('height')];
    if (w && h) return [w, h];
    if (box.length === 4 && box[2] > 0 && box[3] > 0) return w ? [w, (w * box[3]) / box[2]] : h ? [(h * box[2]) / box[3], h] : [box[2], box[3]];
  }
  throw new Error(`image-size: cannot read the size of ${name}`);
}

const cache = new Map();
function bytesOf(src) {
  const inline = src.match(/^data:image\/[\w.+-]+(?:;[\w-]+=[^;,]+)*(;base64)?,([\s\S]*)$/);
  if (inline) return inline[1] ? Buffer.from(inline[2], 'base64') : Buffer.from(decodeURIComponent(inline[2]));
  const path = src.split(/[?#]/)[0];
  const file = [path, decodeURIComponent(path)].map((p) => `${SITE}/${p}`).find((p) => existsSync(p));
  if (!file) throw new Error(`image-size: no such file ${src}`);
  return readFileSync(file);
}
function pixelsOf(src) {
  if (!cache.has(src)) cache.set(src, imagePixels(bytesOf(src), src.slice(0, 160)));
  return cache.get(src);
}

const whole = (n) => Math.max(1, Math.round(n));
// Keep quoted strings intact: neither a '>' in alt text nor a width mentioned
// in a title may be mistaken for the end of the tag or a size attribute.
const attributes = /\s+([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
function dimensions(tag) {
  const values = new Map();
  const bare = tag.replace(attributes, (whole, name, d, q, plain) => {
    const key = name.toLowerCase();
    if (!values.has(key)) values.set(key, d ?? q ?? plain);
    return key === 'width' || key === 'height' ? '' : whole;
  });
  return { bare, src: values.get('src'), w: values.get('width'), h: values.get('height') };
}
const isSize = (v) => /^[1-9]\d*$/.test(v ?? '');

/**
 * Width and height on every <img> of a page that lacks either. Paths are still
 * the ones the build writes for a page at the site root (`assets/…`), so this
 * runs before tools/chrome.mjs relocateAssets. Scripts and comments are left as
 * they are.
 */
export function imageSizes(html, label = '') {
  return html.replace(/<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<img\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi, (tag) => {
    if (!/^<img\b/i.test(tag)) return tag;
    const { w, h, src, bare } = dimensions(tag);
    if (isSize(w) && isSize(h)) return tag;
    if (!src) throw new Error(`image-size: [${label}] an <img> without a src: ${tag.slice(0, 160)}`);
    const [pw, ph] = pixelsOf(src);
    const width = isSize(w) ? Number(w) : isSize(h) ? whole((Number(h) * pw) / ph) : whole(pw);
    const height = isSize(h) ? Number(h) : whole((width * ph) / pw);
    return bare.replace(/\s*\/?>$/, ` width="${width}" height="${height}"/>`);
  });
}
