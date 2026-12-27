/**
 * The `_headers` file Cloudflare Pages reads from dist/. tools/make-dist.mjs writes it; it is kept
 * apart from the writer so that tools/verify-integrity.mjs can read the same text without a dist/.
 *
 * Pages puts these on every static answer, pages behind functions/_middleware.js included. An answer
 * a Function writes itself (functions/api/contact.js) sets its own headers.
 */

/**
 * Strict-Transport-Security (2026-12-20): a browser that has been here once goes straight to https
 * for a year. This host only: no includeSubDomains (other hosts under the domain decide for
 * themselves) and no preload (a listing takes months to undo). To withdraw it, serve `max-age=0`
 * for a while first: deleting the line leaves the year in the browsers that already have it.
 */
export const HSTS = 'max-age=31536000';

/**
 * Content-Security-Policy (2026-12-27): restricts script/style/media/connect/frame origins to this
 * site plus the explicitly approved services (GA4 G-DCWXTW90X2, Chatwoot chat.stargogrowth.com,
 * and Umami stats.stargogrowth.com once enabled), while blocking object embeds, foreign form
 * actions, base-uri hijacking and cross-origin framing.
 */
export const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://chat.stargogrowth.com https://stats.stargogrowth.com",
  "style-src 'self' 'unsafe-inline' https://chat.stargogrowth.com",
  "img-src 'self' data: blob: https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com https://chat.stargogrowth.com",
  "font-src 'self' data: https://chat.stargogrowth.com",
  "media-src 'self' blob:",
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://chat.stargogrowth.com wss://chat.stargogrowth.com https://stats.stargogrowth.com",
  "frame-src 'self' https://chat.stargogrowth.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

// Long cache for the hashed template assets, short for pages; the specific
// rule clears the general one first, otherwise Pages appends both values.
export const HEADERS = [
  '/*',
  '  Cache-Control: public, max-age=600',
  `  Strict-Transport-Security: ${HSTS}`,
  `  Content-Security-Policy: ${CSP}`,
  '  X-Content-Type-Options: nosniff',
  '  Referrer-Policy: strict-origin-when-cross-origin',
  '  X-Frame-Options: SAMEORIGIN',
  '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
  '/assets/*',
  '  ! Cache-Control',
  '  Cache-Control: public, max-age=31536000, immutable',
  // Every page links its stylesheets and scripts with a content hash (?v=…), so
  // a changed file is a new URL and the old one can be kept for good.
  '/css/*',
  '  ! Cache-Control',
  '  Cache-Control: public, max-age=31536000, immutable',
  '/js/*',
  '  ! Cache-Control',
  '  Cache-Control: public, max-age=31536000, immutable',
  '/api/*',
  '  ! Cache-Control',
  '  Cache-Control: no-store',
  '  X-Robots-Tag: noindex',
  // llms.txt carries Chinese as well as English: say it is UTF-8 text.
  '/llms.txt',
  '  Content-Type: text/plain; charset=utf-8',
  '',
].join('\n');

/** The rules of a `_headers` text: [{ path, set: { name: value }, clear: [name] }], names in lower case. */
export function headerRules(text) {
  const rules = [];
  for (const line of text.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#'))) {
    if (!/^\s/.test(line)) { rules.push({ path: line.trim(), set: {}, clear: [] }); continue; }
    const clear = line.match(/^\s+!\s*(\S+)\s*$/);
    const set = line.match(/^\s+([^:\s]+):\s*(.*?)\s*$/);
    if (!rules.length || !(clear || set)) throw new Error(`_headers: cannot read the line ${JSON.stringify(line)}`);
    if (clear) rules.at(-1).clear.push(clear[1].toLowerCase());
    else {
      const key = set[1].toLowerCase();
      if (Object.hasOwn(rules.at(-1).set, key)) throw new Error('_headers: duplicate ' + key);
      rules.at(-1).set[key] = set[2];
    }
  }
  return rules;
}
