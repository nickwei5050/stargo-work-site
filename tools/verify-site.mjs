import { changedImageBoxes } from './image-layout.mjs';
/**
 * Load every built page in a real browser and report what actually happened.
 *
 *   node tools/verify-site.mjs            # expects the site served at BASE_URL
 *
 * Checks, per page: JavaScript errors, failed requests, requests that leave
 * the origin (this site must make none — its audience is behind the GFW and
 * a blocked CDN means a broken page; Google's script too must not be asked for:
 * it loads only after Accept, tools/verify-privacy.mjs), pictures stretched by their size
 * attributes, internal links that resolve to nothing, and Latin text that
 * survived localisation. Also takes a full-page
 * screenshot for the human pass.
 *
 * Exits non-zero if any page could not be loaded: "nothing verified" is a
 * failure, not a pass.
 */
import { SITE, req } from './paths.mjs';
import { stubGoogleTag, GOOGLE_HOST } from './google-tag.mjs';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { SITE_PAGES } from './chrome.mjs';
import { launchOptions, noticeAnswered } from './browser-options.mjs';

const { chromium } = req('@playwright/test');

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4200';
const SHOTS = process.env.SHOTS ?? `${SITE}/.wrangler/site-qa/shots`;
mkdirSync(SHOTS, { recursive: true });

const NAMES = [...SITE_PAGES, '404.html'];
const PAGES = process.env.ONLY ? process.env.ONLY.split(',') : [...NAMES, ...NAMES.map((n) => `en/${n}`)];

/** Latin tokens that are supposed to be there. */
const ALLOWED = /^(STARGO|WORK|7\.0|AI|CRM|R[0-4]|E\d\d|WF\d\d|jq|json|fp\.[a-z-]+|tests?\/[\w./-]+|[\w.-]+\.(mjs|json)|Activepieces|Chatwoot|MoneyPrinterTurbo|WeKnora|Yente|OpenSanctions|Evolution|Console|Reddit|GEO|Identity|Spine|Playwright|Twenty|Firecrawl|Univer|ModLens|AgentTeams|Infinite|Canvas|Corey|Haines|Marketing|Skills|Puter|Windmill|ERPNext|Medusa|StaffDeck|PostHog|OpenAI|Codex|Channel|Plugin|SDK|Ava|Leo|Mia|Emma|Noah|Scout|Alex|Luna|Owen|Felix|Fiona|Sara|Tara|Moto|Verde|Distribuidora|Subscribe|CIF|Santos|IP67|INMETRO|SG-EM-750|Type-2|PROV-O|SQLite|MIT|OFL|SIL|GSAP|SplitText|ScrollTrigger|Lenis|Lottie|Webflow|jQuery|Inter|Display|Instrument|Serif|Mōno™?|Scalora|Startup|GreenSock|LICENSE|live-verified|demo-verified|pilot|roadmap|research-preview|test-[\w-]+|approval\/asked|DEMO-[\w-]+|first-party|registry|capabilities|workflows|providers|length|select|approvalRequired|true|campaign|DNA|GTM|KYC|MCP|ETL|provider|Open|Font|License|SIL|OFL|STARGO|Nothing|SG|Ontology|Forward|Deployed|Proactive|Evolution|Engine|Observer|Evaluation|Canary|Promote|Rollback|Foundation|Launch|Growth|Global|Acquisition|Enterprise|Custom|Cloud|Reddit|LinkedIn|Facebook|YouTube|WhatsApp|Email|Alibaba|Google|Maps|Trade|Signal|Revenue|Excel|ERP|Loop|Intelligence|Capabilities|Workforce|Quote|Studio|Execution|Customer|Unified|Inbox|Agent|Agents|Teams|Orchestrator|Follow-up|Market|Research|Importer|Dealer|Discovery|Buying|Committee|Product|Matching|Approval|Gate|Human-in-the-Loop|Scheduled|Routines|Event-Driven|Always-On|Pages|Cloudflare|Resend|HTML|CSS|tools\/visuals|WORK|Boss|Cockpit|Command|Center|Orbital|Workspace|Mission|Control|Execution|View|System|Map|App|Library|Desktop|Shell|Mobile|Companion|Notification|Voice|Console)$/;

const browser = noticeAnswered(await chromium.launch(launchOptions()));
let failures = 0;
const summary = [];

for (const page of PAGES) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 0.45 });
  const p = await ctx.newPage();
  const errors = [];
  const failed = [];
  const external = new Set();
  p.on('pageerror', (e) => errors.push(String(e).split('\n')[0]));
  p.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 160)); });
  p.on('requestfailed', (r) => { if (!/\.(mp4|webm)(?:\?|$)/.test(r.url())) failed.push(r.url()); });
  const google = await stubGoogleTag(p);
  p.on('request', (r) => { const u = new URL(r.url()); if (u.origin !== new URL(BASE).origin && u.host !== GOOGLE_HOST) external.add(u.host); });

  let status = 0;
  try {
    const resp = await p.goto(`${BASE}/${page}`, { waitUntil: 'load', timeout: 90000 });
    status = resp?.status() ?? 0;
    // A film that plays (the about page's first screen) keeps one request open as
    // it streams, so its page never goes network-idle: wait for idle, but not forever.
    await p.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
  } catch (e) {
    console.log(`FAIL ${page}: could not load — ${String(e).split('\n')[0]}`);
    failures++;
    await ctx.close();
    continue;
  }
  await p.waitForTimeout(2500);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 600) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(70); }
  await p.evaluate(() => scrollTo(0, 0));
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${SHOTS}/${page.replace('.html', '').replace(/\//g, '-')}.png`, fullPage: true });

  errors.push(...await p.evaluate(changedImageBoxes));

  // Rendered text that still carries Latin words.
  const latin = await p.evaluate(() => {
    const out = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      const parent = n.parentElement;
      if (!parent || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(parent.tagName)) continue;
      const t = n.textContent.replace(/\s+/g, ' ').trim();
      if (/[A-Za-z]{3,}/.test(t)) out.add(t.slice(0, 120));
    }
    return [...out];
  });
  const residue = page.startsWith('en/') ? [] : latin.filter((t) => !t.split(/[\s·（）()「」【】、，。：:；;/·—–-]+/).filter(Boolean).every((w) => !/[A-Za-z]{3,}/.test(w) || ALLOWED.test(w)));

  // Internal links must resolve to a file in the site root: a relative `.html`
  // link from the page's folder, or a clean root-relative URL (/pricing, /en/,
  // /blog/<slug>) the way the server maps it (tools/chrome.mjs cleanLinks).
  const hrefs = await p.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')));
  const dir = `${SITE}/${page.split('/').slice(0, -1).join('/')}`.replace(/\/$/, '');
  const cleanFile = (h) => { const p = h.split(/[?#]/)[0]; return `${SITE}${p.endsWith('/') ? `${p}index.html` : /\.[a-z0-9]+$/i.test(p) ? p : `${p}.html`}`; };
  const broken = [...new Set([
    ...hrefs.filter((h) => /\.html(#.*)?$/.test(h) && !/^(https?:|\/)/.test(h)).map((h) => h.split('#')[0]).filter((h) => !existsSync(`${dir}/${h}`)),
    ...hrefs.filter((h) => /^\/(?!\/|api\/)/.test(h)).filter((h) => !existsSync(cleanFile(h))),
  ])];
  const dangling = [...new Set(hrefs.filter((h) => h === '#' || h === ''))].length;

  // Visit statistics (tools/google-tag.mjs): nothing goes to Google unless the visitor accepts, and nobody did here.
  if (google.length) errors.push(`Google was asked ${google.length} time(s) without consent: ${google[0]}`);
  const ok = status === 200 && errors.length === 0 && failed.length === 0 && external.size === 0 && broken.length === 0;
  if (!ok) failures++;
  summary.push({ page, status, height: H, errors, failed: failed.slice(0, 5), external: [...external], broken, hashLinks: dangling, latinResidue: residue.slice(0, 25) });
  await ctx.close();
}
await browser.close();
writeFileSync(`${SHOTS}/report.json`, JSON.stringify(summary, null, 2));

for (const s of summary) console.log(JSON.stringify(s));
console.log(failures ? `FAIL: ${failures} page(s) with problems` : `PASS: ${summary.length} pages loaded, 0 errors, 0 failed requests, 0 external requests, 0 broken links`);
process.exit(failures ? 1 : 0);
