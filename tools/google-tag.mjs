/**
 * The two privacy scripts in the <head> of every published page (root *.html, en/, blog/), replacing any earlier copy
 * so that they are never doubled; `--check` only reports pages that lack them or carry them more than once. It runs at
 * the end of `npm run build` and as a check in make-dist, so a rebuilt page cannot ship without them.
 *
 *   js/gos-privacy.js      which consent texts a form and the chat show, by page language and browser time zone.
 *   js/consent-banner.js   visit statistics. It is given GA4_ID and asks Google for it only after the visitor has
 *                          pressed Accept, in every country (2026-12-24, privacy review).
 *
 * GA4_ID is the one place that holds the Google Analytics 4 measurement id of this site; run `npm run build` after a
 * change. While it is a placeholder (not of the form G-XXXXXXXXXX) the shared script asks nothing, loads nothing and
 * hides the "Cookie settings" links. Until 2026-12-24 this block held Google's own Tag Manager snippet, which loaded on
 * every page before any choice. There must be no other Google code on a page: a second copy would count every visit
 * twice, and it would run without consent.
 *
 * Both files are byte-identical copies of a file that several of the company's sites share: change them there, never
 * here. They are versioned by content because /js/* is cached for a year, and `defer` keeps their order: gos-privacy.js
 * first, because consent-banner.js asks it for the visitor's region.
 */
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SITE } from './paths.mjs';

export const GA4_ID = 'G-DCWXTW90X2';
const version = (rel) => createHash('sha256').update(readFileSync(`${SITE}/${rel}`)).digest('hex').slice(0, 10);
export const GOOGLE_TAG = `<!-- Google tag --><script defer src="/js/gos-privacy.js?v=${version('js/gos-privacy.js')}"></script><script defer src="/js/consent-banner.js?v=${version('js/consent-banner.js')}" data-ga4="${GA4_ID}"></script><!-- /Google tag -->`;
/* The opening comment carried the container's name until 2026-12-24. */
const BLOCK = /<!-- Google tag(?: \([A-Z0-9-]+\))? -->[\s\S]*?<!-- \/Google tag -->/g;
const HEAD_START = /<head>(<meta charset="[^"]*"\/?>)?/;

export function pages() {
  const out = readdirSync(SITE).filter((f) => f.endsWith('.html'));
  const walk = (dir) => {
    if (!existsSync(`${SITE}/${dir}`)) return;
    for (const e of readdirSync(`${SITE}/${dir}`, { withFileTypes: true })) {
      if (e.isDirectory()) walk(`${dir}/${e.name}`);
      else if (e.name.endsWith('.html')) out.push(`${dir}/${e.name}`);
    }
  };
  walk('en'); walk('blog');
  return out;
}

export function withTag(html) {
  const clean = html.replace(BLOCK, '');
  if (!/<head>/.test(clean)) throw new Error('google-tag: page has no <head>');
  return clean.replace(HEAD_START, (m) => `${m}${GOOGLE_TAG}`);
}

export function problems(rel, html) {
  for (const [what, needle] of [['js/gos-privacy.js', '/js/gos-privacy.js'], ['js/consent-banner.js', '/js/consent-banner.js'], ['the Google id', 'data-ga4="']]) {
    const n = html.split(needle).length - 1;
    if (n !== 1) return `${rel}: ${what} appears ${n} times, expected once`;
  }
  const at = html.match(HEAD_START);
  if (!at || !html.startsWith(GOOGLE_TAG, at.index + at[0].length)) return `${rel}: the privacy scripts are not right after <head>`;
  if (/googletagmanager\.com|google-analytics\.com|gtm\.start|gtag\(|\bGTM-[A-Z0-9]{4,}|data-gtm=/.test(html)) return `${rel}: Google code stands in the page itself; only js/consent-banner.js may load it, after Accept`;
  return null;
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('google-tag.mjs')) {
  const check = process.argv.includes('--check');
  const bad = [];
  let changed = 0;
  for (const rel of pages()) {
    const html = readFileSync(`${SITE}/${rel}`, 'utf8');
    if (check) { const p = problems(rel, html); if (p) bad.push(p); continue; }
    const next = withTag(html);
    if (next !== html) { writeFileSync(`${SITE}/${rel}`, next); changed++; }
  }
  if (check) {
    if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
    console.log(`google-tag: ${pages().length} pages carry the privacy scripts and the Google id (${GA4_ID}) once, right after <head>, and no Google code of their own`);
  } else console.log(`google-tag: ${changed} pages updated`);
}

/**
 * For the browser checks: answer the request for Google's script with an empty one, so that a run neither depends on
 * reaching Google (blocked in mainland China, where these checks also run) nor sends test visits. Returns the list of
 * addresses the page asked for: a check requires none before Accept (tools/verify-site.mjs) and exactly one after it
 * (tools/verify-privacy.mjs). The host is then not an off-origin request the page made on its own: callers leave
 * GOOGLE_HOST out of their "external" list.
 */
export const GOOGLE_HOST = 'www.googletagmanager.com';
export async function stubGoogleTag(page) {
  const seen = [];
  await page.route(`https://${GOOGLE_HOST}/**`, (route) => { seen.push(route.request().url()); return route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }); });
  return seen;
}
