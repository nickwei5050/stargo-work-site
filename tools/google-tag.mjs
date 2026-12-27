/**
 * Google tag for GA4 Measurement ID G-DCWXTW90X2 (2026-12-24). Google asks for it right after <head>, once per page.
 * This writes it into every published page (root *.html, en/, blog/), replacing any earlier copy so it is never
 * doubled; `--check` only reports pages that lack it or carry it more than once. It runs at the end of `npm run build`
 * and as a check in make-dist, so a rebuilt page cannot ship without it.
 *
 * The block goes right after <head> (after the <meta charset> when that comes first, so the encoding stays the first
 * thing in <head>). It opens with Consent Mode v2: ad_* signals denied everywhere (no ads here), analytics_storage
 * denied by default for EEA/UK/CH visitors, a choice saved by js/consent-banner.js (Reject/Accept, shown in those
 * countries' time zones; a "#cookie-settings" link reopens it) replayed. The banner script is versioned by content
 * because /js/* is cached for a year.
 */
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SITE } from './paths.mjs';

export const GTM_ID = 'G-DCWXTW90X2';
/* Umami (stats.stargogrowth.com): reserved hook. Checked 2026-12-27 — stargowork.com has not yet
 * been assigned a data-website-id in stats.stargogrowth.com (see growthos/brand-status.json).
 * Keep empty until Scott creates the site in Umami; never inject a placeholder ID or 404 request.
 * CSP in tools/headers.mjs already allows https://stats.stargogrowth.com when enabled. */
export const UMAMI_WEBSITE_ID = '';
const CONSENT_DEFAULT = `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});gtag('consent','default',{analytics_storage:'denied',wait_for_update:500,region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH']});try{var c=localStorage.getItem('gos-consent');if(c==='granted'||c==='denied')gtag('consent','update',{analytics_storage:c});}catch(e){}</script>`;
const BANNER_V = createHash('sha256').update(readFileSync(`${SITE}/js/consent-banner.js`)).digest('hex').slice(0, 10);
export const GOOGLE_TAG = `<!-- Google tag (${GTM_ID}) -->${CONSENT_DEFAULT}<script async src="https://www.googletagmanager.com/gtag/js?id=${GTM_ID}"></script><script>window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${GTM_ID}', { allow_google_signals: false, allow_ad_personalization_signals: false });</script><script src="/js/consent-banner.js?v=${BANNER_V}" defer></script><!-- /Google tag -->`;
const BLOCK = /<!-- Google tag \((?:GTM|G)-[A-Z0-9]+\) -->[\s\S]*?<!-- \/Google tag -->/g;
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
  const n = html.split(`gtag/js?id=${GTM_ID}`).length - 1;
  if (n !== 1) return `${rel}: Google tag appears ${n} times`;
  const at = html.match(HEAD_START);
  if (!at || !html.startsWith(GOOGLE_TAG, at.index + at[0].length)) return `${rel}: Google tag (with consent default) is not right after <head>`;
  if (/googletagmanager\.com\/gtm\.js/.test(html)) return `${rel}: a separate gtm.js tag is present`;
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
    console.log(`google-tag: ${pages().length} pages carry ${GTM_ID} once, right after <head>`);
  } else console.log(`google-tag: ${changed} pages updated`);
}

export const GTM_HOST = 'www.googletagmanager.com';
export async function stubGoogleTag(page) {
  const seen = [];
  await page.route(`https://${GTM_HOST}/**`, (route) => { seen.push(route.request().url()); return route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }); });
  return seen;
}
