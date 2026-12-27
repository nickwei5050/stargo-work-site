/**
 * Build every page of the STARGO WORK site, in Chinese (root) and English
 * (/en/), from three Webflow templates:
 *
 *   Mono      — shell (nav, footer), homepage skeleton, capabilities,
 *               enterprise, contact, notices, 404
 *   Scalora   — three homepage modules and the pricing page
 *   lifelogx  — the Intelligence and AI Workforce pages, About, Blog and the articles
 *
 *   node tools/lifelogx-prepare.mjs   # once per template change
 *   node tools/fuse-ix.mjs            # the one bundle every page loads
 *   node tools/build-site.mjs         # this file
 *
 * Idempotent: reads only tools/templates/*, tools/fragments/* and
 * tools/copy.mjs. Every replacement is asserted — a template string that
 * stops matching fails the build rather than shipping an agency's copy.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { makeSub, findByClass, removeByClass, elementContaining, extractElement, setInner, setEachInner, setLink, escapeHtml, zhWbr, zhKeep as zhKeepWords } from './lib-html.mjs';
import { versionPage, assertVersioned } from './asset-version.mjs';
import { applyChrome, remapLinks, relocateAssets, relocateLinks, cleanLinks, assertInternalLinks, stillImage, WORDMARK } from './chrome.mjs';
import * as C from './copy.mjs';
import { POSTS, BLOG_UI, postPath, featured, others, coverSrc, coverSrcset, coverAlt, formatDate, renderBody, titleHtml } from './blog.mjs';
import { loadBlocks, art, capTitle, DONORS } from './block-lib.mjs';
import { PRODUCT_CAPTION } from './editorial-images.mjs';
// HOME_STAGES and HOME_PRICING_CARD are not placed since 2026-10-23 (homemore: code-drawn scenes); imported so a photo can go back in one line.
// HOME_MODULE_SHOTS / HOME_STAGE_SHOTS: the switcher panels and stage cards that show real screens (lane panels, 2026-10-24).
import { HERO, HOME_MODULES, HOME_MODULE_SHOTS, HOME_STAGE_SHOTS, HOME_STAGES, HOME_ROLE_CARD, HOME_PRICING_CARD, HOME_BLOG_COVERS, NOTICES_CARDS, CAP_PHOTOS, ENTERPRISE_PHOTOS, CONTACT_CARD, WORKFORCE_ROLES, WORKFORCE_BLOG_COVERS } from './replaceables.mjs';
import { SITE } from './paths.mjs';
import { productTour } from './product-tour.mjs';
import { appSuite } from './app-suite.mjs';
import { downloadBand, DOWNLOAD_COPY, DOWNLOAD_NOTES } from './downloads.mjs';   // 下载 (2026-11-13): the client download page
import { motionHost, motionAssets, SCENE_FILE, MOTION_CSS, MOTION_SCRIPTS, PAIN_SCENES } from './motion-scenes.mjs';
import { ATMOS_HOME, nightHalves, codeStill, boardHost, requestHost, plantHost } from './code-art-atmos.mjs';   // lane atmos: atmosphere photographs → code
import { CAPSALES_SCENES } from './motion-capsales.mjs';
import { AREA_SCENES, placeAreaScenes } from './code-art-capareas.mjs'; // capareas: capability area cards
import { theatreTiles } from './real-theatre.mjs';
import { homeStageShots, homePricingScene, homeMoreAssets, swapToMotion } from './code-art-homemore.mjs'; // homemore lane: enterprise card as code; lane panels: the stage cards' real screens
import { realShot, withRealCss } from './real-screens.mjs';   // 真实截图 (2026-10-24): slots that show the system's own screens
import { sceneLeft, withCapRealCss } from './real-capabilities.mjs'; // capabilities: 真实截图 in the scenes' slots
import { roleCard, roleChip, ROLE_CARDS, withSceneAssets } from './code-art-people.mjs'; // lane people
import { webpPage } from './image-refs.mjs';
import { imageSizes } from './image-size.mjs';
import { enterpriseArt } from './code-art-enterprise.mjs';   // enterprise lane: code-drawn pictures
import { a11yPage } from './a11y.mjs';
import { filmSection, FILM_CSS, FILM_JS } from './about-film.mjs';   // the about page's brand film (2026-10-24)
import { speedPage } from './speed.mjs';
/* The owner's photographs on the blog and intelligence pages (group "blog", 2026-10-21). */
import { BLOG_COVERS, INTEL_PHOTOS } from './replaceables.mjs';
import { GROWTH_ROWS } from './replaceables.mjs'; // capgrowth: the Growth OS rows' background scenes
import { blogCover, blogArtSheet } from './blog-art.mjs';   // lane "blog" (2026-10-23): the code-drawn article covers
import { vignettePage } from './code-art-vignettes.mjs';   // lane "vignettes" (2026-10-24): the mosaic and ring photographs drawn in code

/** The capability page's donor blocks, one module each in tools/blocks. */
const CAP_BLOCKS = await loadBlocks();
const TPL = `${SITE}/tools/templates`;
const FRAG = `${SITE}/tools/fragments`;
const tpl = (f) => readFileSync(`${TPL}/${f}`, 'utf8');
const frag = (f) => readFileSync(`${FRAG}/${f}`, 'utf8');

/* The homepage's opening animation ships its behaviour as two inline scripts
   (see homeIntro below): tools/blocks/og-intro-head.js in the <head>, which
   decides before the first paint whether the overlay is shown at all, and
   tools/blocks/og-intro.js straight after the overlay, which starts it on the
   first frame. Inline because either one, as a request, would have to arrive
   before the first paint or arrive too late to matter. Their comments are the
   documentation and stay in tools/blocks; the pages get the code. (og-intro.js
   also rides along in js/capability-blocks.js, written by
   tools/capability-donors.mjs, where it finds no `[data-og-intro]` and
   returns.) */
function inlineScript(file) {
  const src = readFileSync(`${SITE}/tools/blocks/${file}`, 'utf8');
  /* Block comments only, by this site's own convention for these two files;
     a `/*` inside a string would be cut here, so there must be none. */
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
  if (/\/\*|\*\/|<\/script/i.test(code)) throw new Error(`${file}: comment or </script> survives inlining`);
  try { new Function(code); } catch (e) { throw new Error(`${file}: does not parse once inlined — ${e.message}`); }
  return `<script>${code}</script>`;
}
const INTRO_HEAD = inlineScript('og-intro-head.js');
const INTRO_START = inlineScript('og-intro.js');

/**
 * Lifelogx closes every page with a full-bleed wordmark above its footer: a filled
 * headline, a gradient wash over it and a stroked copy that slides across on scroll
 * (two SCROLL_INTO_VIEW interactions, kept as the template wrote them). We use Mono's
 * footer, so tools/lifelogx-prepare.mjs rescues the block on its own; here it goes
 * back where it belongs — the last thing in the body, directly above the footer —
 * carrying STARGO's name.
 */
const bigMark = () => {
  let b = frag('lx-bigmark.html').split('>Lifelogx</h1>').join('>STARGO</h1>');
  if (/Lifelogx/.test(b)) throw new Error('bigmark: template brand survives');
  if ((b.match(/>STARGO<\/h1>/g) ?? []).length !== 2) throw new Error('bigmark: expected the filled and the stroked headline');
  // Lifelogx tags both copies of the wordmark as <h1>. On its own pages that is the page's
  // only heading; here it closes an article or an About page that already has one, and two
  // more "STARGO" level-one headings would compete with it. The type, the gradient wash and
  // both scroll interactions are class- and data-w-id-driven, so the tag can go.
  b = b.replace(/<h1(?=[ >])/g, '<div').replace(/<\/h1>/g, '</div>');
  if (/<h1/.test(b)) throw new Error('bigmark: heading tags remain');
  return b;
};

const SCALORA_CDN = /https:\/\/cdn\.prod\.website-files\.com\/([^"'\s,]+)/g;
const localise = (s) => s.replace(SCALORA_CDN, (_, rel) => `assets/${rel.replace(/%2F/g, '/')}`);
/** Scalora classes renamed when its stylesheet was namespaced (see css/scalora-modules.sc.css). */
const SC_RENAME = new Set(['container', 'hero', 'navbar', 'menu-button', 'footer', 'white', 'faq-item', 'error-message', 'contact-card', 'button-text', 'pricing-card', 'color-block', 'utility-page-wrap', 'utility-page-content']);
const scClasses = (html) => html.replace(/class="([^"]*)"/g, (_, v) => `class="${v.split(/\s+/).filter(Boolean).map((c) => (SC_RENAME.has(c) ? 'sc-' + c : c)).join(' ')}"`);
const addRootClass = (fragment, token) => fragment.replace(/^(<section\b[^>]*class=")/, `$1${token} `);

const ABSTRACT = [
  'assets/699b6466d5f19893993a4c2c/699b6466d5f19893993a4dca_Sleek%20Container%20Set.webp',
  'assets/699b6466d5f19893993a4c2c/699b6466d5f19893993a4d64_blog-2.webp',
  'assets/699b6466d5f19893993a4c2c/699b6466d5f19893993a4e03_Futuristic%20Device%20Design%20(2).webp',
  'assets/699b6466d5f19893993a4c2c/699b6466d5f19893993a4da8_Futuristic-Device-Design-(4).webp',
  'assets/699b6466d5f19893993a4bf2/699b6466d5f19893993a4faf_Coding-Workspace-Close-Up.webp',
];
/** STARGO's own imagery (tools/visuals → assets/stargo). */
const IMG = (n) => `assets/stargo/${n}`;
const OS = { cockpit: IMG('os-cockpit.webp'), desk: IMG('os-sales-desk.webp'), inquiries: IMG('os-inquiries.webp'), agents: IMG('os-agent-center.webp'), quote: IMG('os-quote-studio.webp'), trade: IMG('os-trade-execution.webp'), desktop: IMG('os-desktop.webp'), login: IMG('os-login.webp'), boot: IMG('os-boot.webp'), loading: IMG('os-loading.webp') };
const BRAND = { wide: IMG('brand-glow-wide.webp'), square: IMG('brand-glow-square.webp'), tall: IMG('brand-glow-tall.webp'), ontology: IMG('brand-ontology.webp'), loop: IMG('brand-loop.webp'), family: (n) => IMG(`brand-family-0${n}.webp`) };
/* The owner's own product screenshots (handoff of 2026-09-18, registered in
   tools/imagegen/product-assets.json and described in
   tools/editorial-images.mjs). They ship from their own folder rather than
   through IMG, which editorialImages() rewrites from assets/stargo/; that pass
   recognises both folders and gives every one of these its alt, its width and
   height and its srcset, exactly as it does the editorial artwork. Only the
   screens the owner released are named here: six from the first handoff, the
   Growth OS set from 主动获客.docx and the ERP screen from 配图二.docx. */
/* Released product screenshots, the hero film and the homepage module-card
   pictures live in tools/replaceables.mjs. `teams`, `workflows`, `reorder`
   and `committee` are placed by the gallery, the capability rows and the blog
   covers, which read that same list. */
const AVATARS = Array.from({ length: 12 }, (_, i) => IMG(`avatar-${String(i + 1).padStart(2, '0')}.png`));
/** Replace the src/srcset/sizes of the nth <img> whose src contains `key` (all of them when nth is null). */
function swapImg(html, key, src, { nth = null, alt = '' } = {}) {
  let seen = 0, hit = false;
  const out = html.replace(/<img\b[^>]*>/g, (tag) => {
    if (!tag.includes(key)) return tag;
    const idx = seen++;
    if (nth != null && idx !== nth) return tag;
    hit = true;
    return tag.replace(/\s*srcset="[^"]*"/g, '').replace(/\s*sizes="[^"]*"/g, '').replace(/src="[^"]*"/, `src="${src}"`).replace(/alt="[^"]*"/, `alt="${alt}"`);
  });
  if (!hit) throw new Error(`swapImg: no <img> with ${key}${nth != null ? ` #${nth}` : ''}`);
  return out;
}
/* The scenario slider's four slides on about.html (cn-about-reviews) and
   pricing.html (cn-reviews) keep the template's portraits: the owner asked
   for the models back on 2026-10-23, so tools/replaceables.mjs ROLE_SLIDES is
   no longer applied. */
/* V7-LX: the last clause of a Chinese paragraph as one unit.
   Several paragraphs end with an availability clause (「高级改进仍在完善。」,
   「更深入的团队交流仍在完善。」). Chinese may break between any two
   characters, and `text-wrap: pretty` did not stop 「…仍在」/「完善。」 at 390 or
   「…高级」/「改进仍在完善。」 at 1024. The clause after the last Chinese
   punctuation mark is wrapped in `.lx-v7-tail`, which css/stargo-fusion.css
   (V7-LX) sets as an inline-block on the Chinese pages: it moves to the next
   line whole when it does not fit, and wraps inside itself only if it is
   longer than a whole line. Whatever the clause says, it is never split at
   its end. English is returned unchanged. */
function zhTail(text, lang) {
  if (lang !== 'zh') return text;
  const m = text.match(/^([\s\S]*[，。；：])([^，。；：<>]+。)$/);
  return m ? `${m[1]}<span class="lx-v7-tail">${m[2]}</span>` : text;
}
/* V7-LX: short Chinese phrases kept on one line, for text the page's reveal
   splits into one inline-block per character (js/stargo-splittext-cjk.js),
   where `word-break` cannot reach and any two characters may part: the
   enterprise cockpit paragraph read 「管得」/「住，查得清。」 at 1440, a step
   「定目」/「标与验收标准。」 at 320. Every run of at most `max` characters
   that ends at 、，。；： — and every “quoted term” with the punctuation after
   it — becomes a `.stargo-keep` span (white-space: nowrap, zh only, in
   css/stargo-fusion.css V7-LX); the split happens inside the span, so the
   reveal is unchanged. Longer runs still break anywhere, so nothing can
   overflow a line that holds `max` characters. English is unchanged. */
function zhKeep(text, lang, max = 5) {
  if (lang !== 'zh') return text;
  const wrap = (m) => `<span class="stargo-keep">${m}</span>`;
  return text
    .replace(/“[^“”<>]{1,8}”[。，、；：」]*/g, wrap)
    .replace(new RegExp(`(?<=^|[、，。；：」\\s>])[\\u3400-\\u9fff]{1,${max}}[、，。；：]+(?![^<]*</span>)`, 'g'), wrap);
}
/* V7-LX: an English display line of two or more short sentences, one
   `.lx-v7-sentence` span each (inline-block, balanced; css/stargo-fusion.css
   V7-LX), so a line break falls between sentences before it falls inside
   one: "Know the / company. Keep / work moving." became "Know the company." /
   "Keep work moving.". Chinese and one-sentence lines are returned as they
   are. */
function enSentences(text, lang) {
  if (lang !== 'en') return text;
  const parts = text.split(/(?<=[.!?])\s+/);
  return parts.length < 2 ? text : parts.map((p) => `<span class="lx-v7-sentence">${p}</span>`).join(' ');
}
/* V7-LX r2: an English display line whose last word must not stand alone:
   the space before that word is a no-break space, so the balanced heading
   breaks one word earlier — "Observe / the workflow" (320-390), "not left /
   to memory." (320), "Keep / useful methods." and "Withdraw / ineffective
   changes." (320-1279) instead of a lone "workflow", "memory.", "methods."
   or "changes.". css/stargo-fusion.css (V7-LX) sizes the closing card's two
   lines and the big line so the joined pair fits its column. Chinese is
   returned as it is. */
function enGlue(text, lang) {
  if (lang !== 'en') return text;
  const at = text.lastIndexOf(' ');
  return at < 0 ? text : `${text.slice(0, at)}\u00a0${text.slice(at + 1)}`;
}
const CHECK = 'assets/69a01660589c516ba5f0f917/69a9086623545093091785d8_check-icon.svg';
const CROSS = 'assets/69a01660589c516ba5f0f917/69a91f28a82e2c7b982d5703_cancel-circle-icon.svg';

/* ================================================================ modules */

/** Mono's awards table (studio.html) as a reusable 3-column list. */
function awardsTable({ id, caption, title, total, button, headers, rows }) {
  const studio = tpl('studio.html');
  const sec = elementContaining(studio, '(Awards 23-26©)', 'section');
  const { fn: s } = makeSub('awards');
  let html = sec.text.replace(/^<section class="section">/, `<section id="${id}" class="section">`);
  if (!html.startsWith(`<section id="${id}"`)) throw new Error('awards: unexpected section opener');
  html = s(html, '(Awards 23-26©)', caption);
  html = s(html, '<h2 class="h2">Awards<span class="small-ftd">(7)</span></h2>', `<h2 class="h2">${title}<span class="small-ftd">(${total})</span></h2>`);
  html = setLink(html, 'View all work', { href: button.href, text: button.label });
  html = s(html, '(Awards)', headers[0]);
  html = s(html, '(Recognition)', headers[1]);
  html = s(html, '(Year)', headers[2]);
  const first = findByClass(html, 'div', 'award-wrapper', 0);
  let last = first;
  for (let n = 1; ; n++) { const el = findByClass(html, 'div', 'award-wrapper', n); if (!el) break; last = el; }
  const rowTpl = first.text;
  const cells = rowTpl.match(/class="award-text">[^<]*</g);
  if (!cells || cells.length !== 3) throw new Error('awards: row template does not have 3 cells');
  const renderRow = (r) => { let out = rowTpl; for (let i = 0; i < 3; i++) out = out.replace(cells[i], `class="award-text">${r[i]}<`); return out; };
  html = html.slice(0, first.start) + rows.map(renderRow).join('') + html.slice(last.end);
  if ((html.match(/award-wrapper/g) ?? []).length !== rows.length) throw new Error('awards: row count mismatch');
  return html;
}

function teamCard(html, oldName, oldRole, { name, role, image, alt = null }) {
  const { fn: s } = makeSub(`team:${oldName}`);
  let out = s(html, `>${oldName}<`, `>${name}<`, { count: 1 });
  out = s(out, `>${oldRole}<`, `>${role}<`, { count: 1 });
  if (image) {
    const card = elementContaining(out, `>${name}<`, 'div', { up: 2 });
    if (!card.text.includes('team-wrapper')) throw new Error(`team: card wrapper not found for ${name}`);
    let text = card.text.replace(/src="[^"]*"/, `src="${image}"`);
    if (alt != null) text = text.replace(/alt="[^"]*"/, `alt="${alt}"`);
    out = out.slice(0, card.start) + text + out.slice(card.end);
  }
  return out;
}
const TEAM_TPL = [['Adrian Keller', '(Founder)'], ['Luca Moretti', '(Lead Product Designer)'], ['Elena Novak', '(UI/UX Designer)'], ['Daniel Hartmann', '( Developer)'], ['Maya Laurent', '(Framer Specialist)']];

/** The Mono studio page as a long-form page. */
function fromStudio(spec, lang) {
  const t = (p) => (typeof p === 'string' ? p : p[lang]);
  const { fn: s } = makeSub(spec.name);
  /* The studio layout has fixed places: four sticky hero panels, three stat
     rows and five team cards. Checked by count up front, so a list that grows
     or shrinks in copy.mjs fails here by name instead of as an undefined
     deep inside a replacement. */
  [['story', 4], ['stats', 3], ['cards', 5]].forEach(([k, n]) => {
    if (spec[k]?.length !== n) throw new Error(`${spec.name}: ${k} needs ${n} entries, has ${spec[k]?.length}`);
  });
  if (!spec.approach?.length) throw new Error(`${spec.name}: approach has no lines`);
  /* A stat that lists its items must count them (V6 §8: the number in front
     of 「项管理控制：…」 is the number of controls the sentence names), and
     each item must actually be in the sentence on both pages. The sentence
     joins the items with 「、」 and with commas, so an item that holds one of
     those reads as two and the figure would look wrong to anyone counting. */
  spec.stats.forEach((st, i) => {
    if (!st.items) return;
    if (st.value !== String(st.items.length)) throw new Error(`${spec.name}: stat ${i} says ${st.value} but lists ${st.items.length}`);
    for (const lng of ['zh', 'en']) {
      const missing = st.items.filter((x) => !st.text[lng].includes(x[lng]));
      if (missing.length) throw new Error(`${spec.name}: stat ${i} (${lng}) does not name ${missing.map((x) => x[lng]).join(', ')}`);
      const split = st.items.filter((x) => /[、，,；;]/.test(x[lng]));
      if (split.length) throw new Error(`${spec.name}: stat ${i} (${lng}) item reads as two: ${split.map((x) => x[lng]).join(' | ')}`);
    }
  });
  let h = tpl('studio.html');
  h = s(h, '(Our Studio ©26)', t(spec.eyebrow));
  h = s(h, '>About Mōno™<', `>${t(spec.h1)}<`);
  ['d01', 'd02', 'd03', 'd04'].forEach((d, i) => {
    h = s(h, `<h2 class="h2 for-abt ${d}">(©2${3 + i})</h2>`, `<h2 class="h2 for-abt ${d}">${t(spec.story[i].label)}</h2>`);
    h = setInner(h, `<p class="top-text for-abt t0${i + 1}">`, t(spec.story[i].text));
  });
  h = s(h, '(Introduction)', t(spec.introLabel));
  h = setInner(h, '<h2 class="h2 _01 sm _600">', zhKeep(t(spec.intro), lang, 4));
  h = removeByClass(h, 'div', 'as-seen');
  h = s(h, '(Approach)', t(spec.approachLabel));
  /* Mono's approach block is one paragraph of four short <br/>-separated
     lines. The enterprise page (the only caller) puts its numbered delivery
     order there: six steps, each a name and what it involves, which run to
     two lines in the paragraph's 121 + 363px grid at 1440 (fewer than 15
     characters a line). As bare lines the second line of a step started under
     its number and the next step's number was lost in the text, so each step
     is its own <span class="ent-step">: the number in one track, the words in
     the next (stargo-fusion.css, V6-F block). Spans, not blocks, because a
     <p> may only hold phrasing content. The paragraph is still split into
     words and letters by the Webflow/GSAP reveal; that split keeps nested
     elements, so the reveal is unchanged — checked in the browser. */
  const steps = spec.approach.map((x) => {
    const m = /^(\d{2}) (\S[\s\S]*)$/.exec(t(x));
    if (!m) throw new Error(`${spec.name}: approach line "${t(x)}" does not start with a two-digit step number`);
    return `<span class="ent-step"><span class="ent-step-n">${m[1]}</span><span class="ent-step-t">${zhKeep(m[2], lang, 8)}</span></span>`;
  });
  h = s(h, 'Think clearly. <br/>Design precisely. <br/>Build intelligently. <br/>Refine continuously.<br/>', steps.join(''), { count: 1 });
  h = setLink(h, 'Begin collaboration', { href: spec.approachButton.href, text: t(spec.approachButton.label) });
  h = s(h, '(Stats)', t(spec.statsLabel));
  [['30', spec.stats[0]], ['80', spec.stats[1]], ['+7', spec.stats[2]]].forEach(([old, st]) => {
    const open = `<h2 class="h2 _01">${old}</h2></div><div><p class="top-text">`;
    const i = h.indexOf(open);
    if (i === -1) throw new Error(`${spec.name}: stat ${old} not found`);
    const end = h.indexOf('<br/></p>', i);
    h = h.slice(0, i) + `<h2 class="h2 _01">${st.value}</h2></div><div><p class="top-text">${t(st.text)}` + h.slice(end);
  });
  h = s(h, '(Success stories)', t(spec.quoteLabel));
  h = setInner(h, '<div class="top-text for-sst">', zhKeep(t(spec.quote.text), lang, 4));
  h = s(h, '>Elena Rossi<', `>${t(spec.quote.who)}<`);
  h = s(h, '>Marketing Director at Auralis®<', `>${t(spec.quote.where)}<`);
  h = h.replace(/<img[^>]*class="logo-absolute"[^>]*\/>/, '');
  if (h.includes('logo-absolute')) throw new Error(`${spec.name}: template client logo survives`);
  h = s(h, 'Creative Minds <span class="small-ftd finr">(5)</span>', `${t(spec.cardsTitle)} <span class="small-ftd finr">(5)</span>`);
  /* A concept illustration stands beside text that already says what it
     shows, so it keeps the template's empty alt — which is also how
     editorialImages() is told a picture is decoration. An owner photograph
     (assets/stargo-photo/, the enterprise page's pictures since 2026-10-21)
     gets the marker alt 'STARGO WORK' instead, which editorialImages()
     replaces with the photograph's own sentence from the owner's manifest. */
  const altFor = (src) => (src.startsWith('assets/stargo-photo/') ? 'STARGO WORK' : '');
  TEAM_TPL.forEach(([n, r], i) => { h = teamCard(h, n, r, { name: t(spec.cards[i].name), role: t(spec.cards[i].role), image: spec.images.cards[i], alt: altFor(spec.images.cards[i]) }); });
  // Stock photos (keyboard hands, portraits, a crowd, a face) → STARGO imagery; the four hero
  // backgrounds are CSS and are overridden in stargo-fusion.css (.image-about._01…_04).
  /* (A product screenshot was tried in the third column picture on 2026-09-18
     and reverted the same day; it would have needed a non-empty alt to carry
     its caption.) */
  /* A column picture given as { motion } is a code-drawn scene (tools/motion-scenes.mjs; the enterprise
     cockpit column since 2026-10-23). Its host takes the <img>'s place inside .work-content-wrapper, which
     keeps the frame, the height and the mask, and it keeps the img's class and inline start state (blur,
     scale 1.2): the template's scroll reveal (IX "Mask Work Grid") animates `.work-image-cover` inside the
     wrapper, so it plays on the scene as it did on the photograph. The page loads the scene's files
     (PAGES['enterprise.html']). */
  const motionImg = (html, key, scene) => {
    let n = 0;
    const out = html.replace(/<img\b[^>]*>/g, (tag) => {
      if (!tag.includes(key)) return tag;
      n++;
      if (!/\bclass="work-image-cover"/.test(tag)) throw new Error(`${spec.name}: ${key} is no longer a .work-image-cover, which the scroll reveal animates`);
      const style = /\sstyle="([^"]*)"/.exec(tag)?.[1];
      return motionHost(scene, lang, `work-image-cover sg-mo-${SCENE_FILE[scene] || scene}`).replace(/^<div /, `<div${style ? ` style="${style}"` : ''} `);
    });
    if (n !== 1) throw new Error(`${spec.name}: expected one <img> with ${key}, found ${n}`);
    return out;
  };
  [['699b6466d5f19893993a4faf_Coding-Workspace-Close-Up', spec.images.work[0]], ['699b6466d5f19893993a4fa9_Portrait-of-a-Man', spec.images.work[1]], ['699b6466d5f19893993a4f9c_Diverse-Group-Portrait', spec.images.work[2]], ['699b6466d5f19893993a4fa0_about-6', spec.images.quote]]
    .forEach(([k, src]) => { h = src.motion ? motionImg(h, k, src.motion) : swapImg(h, k, src, { alt: altFor(src) }); });
  h = s(h, '(Leadership)', t(spec.noteLabel));
  h = setInner(h, '<p class="top-text big for-inr">', t(spec.note));
  h = setLink(h, 'Join us', { href: spec.noteButton.href, text: t(spec.noteButton.label) });
  const partners = elementContaining(h, '(Partners)', 'div', { up: 2 });
  if (!partners.text.includes('partner-grid') || !partners.text.startsWith('<div class="margin-150">')) throw new Error(`${spec.name}: partner block boundary`);
  h = h.slice(0, partners.start) + h.slice(partners.end);
  const awards = elementContaining(h, '(Awards 23-26©)', 'section');
  const tb = spec.table;
  h = h.slice(0, awards.start) + awardsTable({
    id: 'table', caption: t(tb.caption), title: t(tb.title), total: tb.rows.length,
    button: { label: t(tb.button.label), href: tb.button.href }, headers: tb.headers.map(t),
    rows: tb.rows.map((r) => r.map((c) => escapeHtml(t(c)))),
  }) + h.slice(awards.end);
  return h;
}

/**
 * Fill a template card list with articles. `list`/`item` are class tokens of the
 * list and its repeated item; the item's image, date and title are located by
 * class. Extra template items are dropped, missing ones cloned from the first.
 */
function blogCards(html, list, item, posts, lang, cls) {
  const t = (p) => (typeof p === 'string' ? p : p[lang]);
  const wrap = findByClass(html, 'div', list);
  if (!wrap) throw new Error(`cards: list ${list} not found`);
  const first = findByClass(wrap.text, 'div', item, 0);
  if (!first) throw new Error(`cards: item ${item} not found`);
  let last = first;
  for (let n = 1; ; n++) { const el = findByClass(wrap.text, 'div', item, n); if (!el) break; last = el; }
  const imgRe = new RegExp(`<img[^>]*class="${cls.image}"[^>]*/>`);
  const render = (p) => {
    let x = first.text;
    x = x.replace(/href="[^"]*"/, `href="${postPath(p)}"`);
    if (!imgRe.test(x)) throw new Error(`cards: image ${cls.image}`);
    // Keep the tag's own attributes (data-w-id and the interaction's initial inline state); swap only the image.
    /* `cls.covers` (slug → owner photograph) puts a photograph in place of
       the article cover; tools/editorial-images.mjs then writes its srcset,
       size and alt over the marker alt. */
    const photo = cls.covers?.[p.slug];
    x = x.replace(imgRe, (tag) => {
      if (cls.art) return coverFor(p, lang, cls.art, tag);   // the article's code-drawn cover (tools/blog-art.mjs)
      const bare = tag.replace(/\s*srcset="[^"]*"/g, '').replace(/\s*sizes="[^"]*"/g, '').replace(/\s*width="[^"]*"|\s*height="[^"]*"/g, '');
      if (photo) return bare.replace(/src="[^"]*"/, `src="${photo}"`).replace(/alt="[^"]*"/, 'alt="STARGO WORK"');
      return bare.replace(/src="[^"]*"/, `src="${coverSrc(p)}" srcset="${coverSrcset(p)}" sizes="${cls.sizes}"`);   // no width/height: the template sizes these by CSS aspect-ratio
    });
    const titleRe = new RegExp(`(<(h4|div)[^>]*class="${cls.title}">)[^<]*(</\\2>)`);
    if (!titleRe.test(x)) throw new Error(`cards: title ${cls.title}`);
    x = x.replace(titleRe, `$1${escapeHtml(t(p.title))}$3`);
    if (cls.date) {
      const dateRe = new RegExp(`(<p[^>]*class="${cls.date}">)[^<]*(</p>)`);
      if (!dateRe.test(x)) throw new Error(`cards: date ${cls.date}`);
      x = x.replace(dateRe, `$1<time datetime="${p.date}">${formatDate(p.date, lang)}</time>$2`);
    }
    if (cls.description) {
      const descRe = new RegExp(`(<div[^>]*class="${cls.description}">)[^<]*(</div>)`);
      if (!descRe.test(x)) throw new Error(`cards: description ${cls.description}`);
      x = x.replace(descRe, `$1${escapeHtml(t(p.description))}<span class="lx-post-date"><time datetime="${p.date}">${formatDate(p.date, lang)}</time></span>$2`);
    }
    return x;
  };
  const inner = wrap.text.slice(0, first.start) + posts.map(render).join('') + wrap.text.slice(last.end);
  return html.slice(0, wrap.start) + inner + html.slice(wrap.end);
}

/* The blog's covers are drawn in code since 2026-10-23 (lane "blog",
   tools/blog-art.mjs): the article hero, the cards of the blog index, of every
   article's 「更多文章」 list, of the homepage's 最新文章 and of workforce's
   文章 strip. The cover takes the picture's place in the template's tag: it
   keeps the picture's class (which sizes the box: ratio, radius, width), its
   data-w-id and its inline start state (the card's scale-in reveal), so
   nothing about the box or its motion changes; only the photograph is gone,
   and with it the download. `slot` is the box's ratio: 'hero' 3:2, 'card'
   1:1, 'home' 3 / 2.3. The share images (og:image, BlogPosting) stay the
   assets/blog/ covers. */
const FIGURES = new Map();
function coverFor(post, lang, slot, tag) {
  const attr = (name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
  const keep = ['data-w-id', 'style'].filter((a) => attr(a) != null).map((a) => `${a}="${attr(a)}"`).join(' ');
  const key = `${post.slug}/${lang}`;
  if (!FIGURES.has(key)) FIGURES.set(key, [...renderBody(post, lang).matchAll(/<figure class="sgc sgc--([\w-]+)"/g)].map((f) => f[1]));   // the figures' kinds, in order (the guide's contact sheet draws each)
  return blogCover(post, lang, slot, { classes: attr('class') ?? '', attrs: keep, no: POSTS.length - POSTS.indexOf(post), figures: FIGURES.get(key) });
}

/** Mono page shell (nav … footer) with a foreign body dropped in. */
function inMonoShell(body, extraCss) {
  const studio = tpl('studio.html');
  const heroAt = studio.search(/<div[^>]*class="hero for-inner/);
  const footerAt = studio.indexOf('<div data-wf--footer--variant="base" class="footer">');
  if (heroAt === -1 || footerAt === -1) throw new Error('shell: studio cut points');
  let html = studio.slice(0, heroAt) + body + studio.slice(footerAt);
  const monoLink = /<link href="css\/monof-template\.app\.shared\.[a-f0-9]+\.css" rel="stylesheet" type="text\/css"\/>/;
  if (!monoLink.test(html)) throw new Error('shell: Mono stylesheet link not found');
  html = html.replace(monoLink, (m) => `${m}\n${extraCss.map((c) => `<link href="css/${c}" rel="stylesheet" type="text/css"/>`).join('\n')}`);
  return html;
}

/* ================================================================== pages */

const PAGES = {};

/* ---- index.html — Mono homepage + three Scalora modules --------------- */
/* The homepage's motion scenes (tools/motion-scenes.mjs): the scene files load before the engine. */
/* homemore: the pricing band's enterprise card (tools/code-art-homemore.mjs). Lane panels (2026-10-24): 'radar',
   'studio' and the five stage-* scenes are no longer on the page — the switcher's Growth OS and AI 创作 panels
   and the five stage cards show real screens (tools/replaceables.mjs HOME_MODULE_SHOTS, HOME_STAGE_SHOTS) — so the
   world map (js/stargo-motion-map.js, radar only) and the stage files (js/stargo-motion-stages.js and its sheet)
   are not loaded here any more. Their code stays for the way back. */
const HOME_MOTION = motionAssets(['loop', ...PAIN_SCENES, 'org', ...ATMOS_HOME]); // + lane atmos (R1 doors, R2 card)
PAGES['index.html'] = (lang) => {
  const t = (p) => (typeof p === 'string' ? p : p[lang]);
  const { fn: s } = makeSub('home');
  let h = tpl('index.en.html');

  // The raw export fetches fonts from Google and every asset from Webflow's CDN.
  // This site makes no request that leaves its origin: Inter is self-hosted
  // (css/inter.css) and the assets were mirrored under assets/.
  h = h.replace(/<link href="https:\/\/(?:cdn\.prod\.website-files\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)" rel="preconnect"\/>/g, '');
  h = h.replace(/<script src="js\/webfont\.js" type="text\/javascript"><\/script>/, '');
  h = h.replace(/<script type="text\/javascript">WebFont\.load\([\s\S]*?<\/script>/, '');
  if (/webfont|WebFont\.load|googleapis/.test(h)) throw new Error('index: Google Fonts loader survives');
  h = localise(h);
  h = h.replace(/<link href="css\/monof-template\.app\.shared\.[a-f0-9]+\.css" rel="stylesheet" type="text\/css"\/>/, (m) => `${m}
<link href="css/inter.css" rel="stylesheet" type="text/css"/>`);

  // Hero list: the five pillars the page then walks through (loop, workforce,
  // ontology, approval, evolution). The template's five service names stay
  // only in the numbered stage list, where HOME_MONO turns them into stages.
  {
    const flex = findByClass(h, 'div', 'flex-top');
    if (!flex) throw new Error('index: hero list');
    const inner = C.HOME_HERO_LIST.map((l) => `<p class="top-text big">${t(l)}<!--$--><br/><!--/$--></p>`).join('');
    h = h.slice(0, flex.start) + `<div class="flex-top">${inner}</div>` + h.slice(flex.end);
  }
  /* V7-HOME: the (从哪里开始？) heading is split into one box per character, so
     any two characters could part (「订/单交付」 at 768-1440, 「交/付」 at 390).
     On the Chinese page each of its words goes in a nowrap `.zh-keep` span, as
     the capability page's closing line does (css/stargo-fusion.css V7-HOME H20). */
  const START_HEADING = 'Expand your scope with marketing, SEO, or content creation.';
  for (const [old, pair, opts] of C.HOME_MONO) h = s(h, old, old === START_HEADING && lang === 'zh' ? zhKeepWords(t(pair)) : t(pair), opts);
  // Shorter hero copy on phones (swapped in before the text animation splits lines).
  h = h.replace(/<p class="top-text big nm">/, `<p class="top-text big nm" data-mobile-text="${escapeHtml(t(C.HOME_MOBILE.heroSupport))}">`);

  // ---- template residue: the "Pages / Get Template" navigator and its dropdown
  {
    const nav = findByClass(h, 'div', 'template-navigator');
    if (!nav) throw new Error('index: template navigator not found');
    h = h.slice(0, nav.start) + h.slice(nav.end);
    if (/template-navigator|Get Template/.test(h)) throw new Error('index: template navigator survives');
  }
  // The template's client logos on the sticky cards and the flip cards → the STARGO mark; the image card's logo goes.
  h = h.replace(/<img[^>]*class="logo-testi-1"[^>]*\/>/g, `<img src="${WORDMARK}" loading="lazy" alt="Stargo Work" class="logo-testi-1 stargo-card-mark"/>`);
  h = h.replace(/<img[^>]*class="logo-absolute"[^>]*\/>/g, '');
  // "Meet the AI workforce" goes to the workforce page, not to a pricing anchor.
  h = s(h, 'href="#Pricing"', 'href="workforce.html"', { count: 1 });
  h = s(h, 'id="Pricing"', 'id="compare"', { count: 1 });
  // The stats block became the pricing ladder: its button goes to pricing.
  {
    const a = h.indexOf('<section class="section drk"'); const z = h.indexOf('<section class="section with-minus"', a);
    if (a === -1 || z === -1) throw new Error('index: stats section');
    let sec = h.slice(a, z);
    const label = t(C.HOME_MONO.find(([o]) => o === 'Let&#x27;s talk')[1]);
    sec = setLink(sec, label, { href: 'pricing.html', text: lang === 'zh' ? '查看定价' : 'See pricing' });
    sec = sec.replace('<p class="top-text half">', `<p class="top-text half" data-mobile-text="${escapeHtml(t(C.HOME_MOBILE.ladder))}">`);
    if (!sec.includes('data-mobile-text')) throw new Error('index: ladder paragraph');
    // The template pins its orb 50px from the left of a centred title and indents the first line
    // past it, which only works for the first line the template happened to have. Inline the orb
    // before the first character so it travels with the text in both languages and at every width.
    const orbOpen = '<div class="video-logo for-sct">';
    const orbAt = sec.indexOf(orbOpen);
    if (orbAt === -1) throw new Error('index: ladder orb');
    const orb = extractElement(sec, orbAt, 'div');
    sec = sec.slice(0, orb.start) + sec.slice(orb.end);
    const inline = `<span class="video-logo for-sct stargo-inline-orb">${orb.text.slice(orbOpen.length, -'</div>'.length)}</span>`;
    sec = sec.replace(/(<h2 id="[^"]*" class="h2 for-stats">)/, (m) => m + inline);
    if (!sec.includes('stargo-inline-orb')) throw new Error('index: ladder orb placement');
    h = h.slice(0, a) + sec + h.slice(z);
  }

  // ---- imagery: the problem cards, the five stages, the OS "theatre", the sticky card, the ladder card, the four doors
  {
    /* The four pain-point cards draw their story in code (js/stargo-motion-pain.js):
       the owner chose on 2026-10-23 to replace his photographs S01–S04 here
       (「换这两处,其余照片保留」; tools/replaceables.mjs HOME_SILOS keeps the
       record). The host takes the template <img>'s place inside
       `.image-wrap.full-width` and keeps its `paralax-image` class, so the card,
       its sticky stacking and the glass title over it are as they were. */
    const cards = ['699b6466d5f19893993a4d79_work-1.webp', '699b6466d5f19893993a4d34_work-5.webp', '699b6466d5f19893993a4d1a_work-4.webp', '699b6466d5f19893993a4d8f_work-8.webp'];
    cards.forEach((k, i) => {
      let hit = 0;
      h = h.replace(/<img\b[^>]*>/g, (tag) => (tag.includes(k) && /class="paralax-image"/.test(tag) ? (hit++, motionHost(PAIN_SCENES[i], lang, 'paralax-image sg-pain-host')) : tag));
      if (hit !== 1) throw new Error(`index: expected one problem-card picture ${k}, found ${hit}`);
    });
    /* The five stages, in order (V6 §4.6). History: product screens until
       2026-10-21, then the owner's photographs P01–P05 (site-images/batch-2),
       fitted by rules in css/stargo-fusion.css that are dormant now. Both sets
       stay listed in tools/replaceables.mjs HOME_STAGES for the owner. */
    /* homemore (2026-10-23): the five cards were code-drawn scenes, one
       host per stage so Mono's switching is untouched
       (tools/code-art-homemore.mjs, js/stargo-motion-stages.js). HOME_STAGES
       keeps P01–P05 and the screens before them for the owner's decision.
       Lane panels (2026-10-24, 「我需要真实系统截图放在特定的地方」): each scene drew
       a product window, so each card shows a real screen of that part of the
       system now, one slot per stage in the same place (HOME_STAGE_SHOTS). */
    h = homeStageShots(h, lang, HOME_STAGE_SHOTS);
    // Retain the original grid/zoom animation. The centre is a real video,
    // sourced from the owner's fourth template; surrounding imagery is separate.
    const theatre = HERO.theatre;
    const ids = [...h.matchAll(/class="video-bg-animation w-background-video w-background-video-atom"><video id="([^"]+)-video"/g)].map((m) => m[1]);
    const inTheatre = ids.filter((id) => h.indexOf(`id="${id}-video"`) > h.indexOf('<section class="video-section"') && h.indexOf(`id="${id}-video"`) < h.indexOf('<section id="compare"'));
    if (inTheatre.length !== 7) throw new Error(`index: expected 7 theatre videos, found ${inTheatre.length}`);
    inTheatre.forEach((id, i) => {
      h = stillImage(h, id, theatre[i], 'STARGO OS');
      if (i === HERO.centreIndex) {
        const marker = `<img src="${theatre[i]}" alt="STARGO OS" loading="lazy" class="stargo-still"/>`;
        if (!h.includes(marker)) throw new Error('index: centre media marker missing');
        h = h.replace(marker, `<video id="stargo-brand-film" data-stargo-video loop muted playsinline preload="none" poster="${HERO.poster}" aria-label="${lang === 'zh' ? '品牌动画：银色轨道同步运转' : 'Brand film: silver orbital forms moving together'}"><source data-src="${HERO.film}" type="video/mp4"/></video>`);
      }
    });
    h = theatreTiles(h, lang);   // 真实截图: the six stills around the film → the owner's real screens (tools/real-theatre.mjs)
    /* The button plays and pauses the centre film only (js/stargo-media.js). From 2026-10-24 01:07 it also
       held the six code-drawn windows round it and said 播放动画 / Play motion for both; since the same
       day's real screens (「我需要真实系统截图放在特定的地方」) the cells are still pictures, so it names
       the one thing that moves: the brand film, which is an animation (品牌概念动画), hence 播放动画 /
       暂停动画 and, in English, Play animation / Pause animation. */
    const mediaLabel = lang === 'zh' ? '播放动画' : 'Play animation';
    h = h.replace('<div class="sticky-video-section">', `<div class="sticky-video-section"><button class="stargo-media-toggle" type="button" aria-controls="stargo-brand-film" aria-pressed="false" data-play-label="${mediaLabel}" data-pause-label="${lang === 'zh' ? '暂停动画' : 'Pause animation'}">${mediaLabel}</button>`);
    const play = elementContaining(h, 'class="play-video w-inline-block w-lightbox"', 'a');
    h = h.slice(0, play.start) + h.slice(play.end);
    if (/youtube|embedly|w-lightbox/.test(h)) throw new Error('index: lightbox survives');
    // The sticky card's portrait film is the owner's photograph R2 since 2026-10-21 (the
    // trade manager at the whiteboard, tools/replaceables.mjs HOME_ROLE_CARD): a still in the
    // film's box, under the card's own washes and text. `stargo-role-photo` sizes and crops it.
    // The contact band behind the form no longer shows the template's group photograph:
    // since 2026-10-21 it is the owner's G01 loading bay at dusk, set as .photo-section's
    // background in css/stargo-fusion.css.
    const stickyVideo = [...h.matchAll(/<video id="([^"]+)-video"/g)].map((m) => m[1]).find((id) => h.slice(h.indexOf('<section class="testimonials-section"'), h.indexOf('<section class="section drk"')).includes(`id="${id}-video"`));
    if (!stickyVideo) throw new Error('index: sticky card video');
    // Since 2026-10-24 (「现场氛围也全部换成代码」) the card draws today's priorities in code instead
    // (tools/code-art-atmos.mjs 'board'), and the two-door picture before the cards is the code-drawn
    // night network ('night') where R1v2 was. HOME_ROLE_CARD is no longer placed here.
    h = codeStill(h, stickyVideo, boardHost(lang));
    h = s(h, '<div class="photo-half _01"></div><div class="photo-half _02"></div>', nightHalves(lang), { count: 1 });
    // Mono's toss ends with the card turned over (rotateX(180deg), back face visible), which
    // drew R2 upside down; js/stargo-card-upright.js turns the picture back over while it is.
    h = s(h, '</body>', '<script src="js/stargo-card-upright.js" defer></script></body>', { count: 1 });
    // The pricing band's image card: the owner's enterprise campus (T01) in place of brand-glow-square.
    // homemore (2026-10-23): T01 (HOME_PRICING_CARD) → the code-drawn 'org' scene, what the 企业版 copy beside it lists.
    h = homePricingScene(h, lang);
    h = swapImg(h, '699b6466d5f19893993a4efc_Smiling%20Bearded', 'assets/brand/stargo-s-mark-256.webp');   // the chat card's bearded-man avatar → the owner's S + star mark
    // The blog grid: the template's four cards, filled with the four newest articles.
    // Since 2026-10-23 the four cards draw their article's cover in code (tools/blog-art.mjs, the 'home'
    // slot); the owner's photographs B01–B04 (HOME_BLOG_COVERS, 2026-10-21) are no longer placed.
    h = blogCards(h, 'blog-grid', 'w-dyn-item', featured(4), lang, { image: 'testimonials-photo', date: 'data-text ab', title: 'blog-txt', sizes: '(max-width: 767px) 100vw, (max-width: 991px) 50vw, 25vw', art: 'home' });
  }
  const D = C.HOME_DUP_DESC;
  h = s(h, D.original, t(D.first), { nth: 0 });
  h = s(h, D.original, t(D.second), { nth: 0 });
  h = h.replace(/(class="(?:top-text logo[^"]*|h1)">)Studio(<)/g, '$1WORK$2');
  h = h.replace(/<title>Mōno™<\/title>/, '<title>STARGO</title>');
  h = s(h, '© 2026 Mōno™ Studio', '© 2026 STARGO WORK');
  h = h.split('Mōno™').join('STARGO');

  // Brand wall: real logos from assets/brands/, or no wall at all.
  const brands = existsSync(`${SITE}/assets/brands`) ? readdirSync(`${SITE}/assets/brands`).filter((f) => /\.(svg|png|webp|jpg|jpeg)$/i.test(f)).sort() : [];
  const grid = elementContaining(h, 'class="partner-grid"', 'div', { up: 1 });
  if (!grid.text.startsWith('<div class="margin-50">')) throw new Error('index: partner grid wrapper');
  if (brands.length) {
    const card = findByClass(grid.text, 'div', 'partner-card');
    const cards = brands.map((f, i) => card.text
      .replace(/card-wrapper _0\d/, `card-wrapper _0${(i % 8) + 1}`)
      .replace(/<img[^>]*class="front-logo-img"[^>]*\/>|(<div class="front-logo">)<img[^>]*\/>/, (m, open) => `${open ?? ''}<img src="assets/brands/${f}" loading="lazy" alt="" class="brand-logo"/>`)
      .replace(/(<div class="back-logo">)<img[^>]*\/>/, `$1<img src="assets/brands/${brands[(i + 1) % brands.length]}" loading="lazy" alt="" class="brand-logo"/>`));
    const inner = findByClass(grid.text, 'div', 'partner-grid');
    const rebuilt = grid.text.slice(0, inner.start) + inner.text.replace(/>[\s\S]*<\/div>$/, `>${cards.join('')}</div>`) + grid.text.slice(inner.end);
    h = h.slice(0, grid.start) + rebuilt + h.slice(grid.end);
    h = s(h, '(Partners)', t(C.HOME_BRAND_WALL.caption));
  } else {
    /* 2026-12-08 (owner: no template demo content on the site): with no real logos in assets/brands/, the
       template's sample wall (its own eight marks — acme, Radius …) and the header row above it are taken
       down, not kept without a caption. */
    h = h.slice(0, grid.start) + h.slice(grid.end);
    const head = elementContaining(h, '(Partners)', 'div', { up: 1 });
    if (!head.text.startsWith('<div><div class="bottom-grid _1 grd">') || !head.text.includes('2026©')) throw new Error('index: partner header row');
    h = h.slice(0, head.start) + h.slice(head.end);
    /* the section's top spacer sat above the wall's header row; without the wall it would leave ~430px of
       blank page between the product tour and 「工具很多，靠人连接」 (measured at 1440), so it goes too */
    const at = h.indexOf('<section class="section gr"><div class="spacer-xxl"></div><div class="container"><div class="margin-150">');
    if (at === -1) throw new Error('index: the section that held the partner wall');
    h = h.slice(0, at) + h.slice(at).replace('<section class="section gr"><div class="spacer-xxl"></div>', '<section class="section gr">');
  }

  // The "work" cards point at the loop table below.
  for (const p of ['project_forma-digital.html', 'project_one-step.html', 'project_nero-vision.html', 'project_bold-moves.html']) h = s(h, `href="${p}"`, 'href="#loop"');
  h = setLink(h, t(C.HOME_MONO.find(([o]) => o === 'View all work')[1]), { href: '#loop' });
  /* V7-HOME: the band just above #loop shrinks by 100px while the page scrolls
     past it, and Webflow's glide aims at where #loop was at click time, so
     「看业务主线」 and the four cards landed with the section's top 100px above
     the screen at 992px and up. js/stargo-anchor-glide.js re-measures the
     target on every frame (as the intelligence page's hero buttons do). */
  {
    let n = 0;
    h = h.replace(/<a\b([^>]*?) href="#loop"/g, (m, pre) => { n++; return `<a${pre} data-stargo-anchor="" href="#loop"`; });
    if (n !== 5) throw new Error(`index: expected 5 links to #loop, found ${n}`);
    h = s(h, '</body>', '<script src="js/stargo-anchor-glide.js" defer></script></body>', { count: 1 });
  }
  /* V8: the five business stages share one sticky picture box, and Mono's own
     interactions dim every one of them once the last stage passes the viewport's
     midline — leaving that box empty until the column itself scrolls out, which
     is half a viewport height of scrolling (488px measured at 768x1024, 420px at
     1440x900, 622px at 1920x1080 — the quantity is the height, not the width),
     and briefly again in the 10px gaps between stages. js/stargo-stage-hold.js
     shows the stage nearest the midline through those gaps and hands the column
     straight back to the runtime the moment it lights one. The interaction data
     is untouched. */
  h = s(h, '</body>', '<script src="js/stargo-stage-hold.js" defer></script></body>', { count: 1 });
  /* Lane parity (2026-10-23): two pieces of copy that only phones and touch
     screens show (css/stargo-phone.css). Both ship `hidden`, so the desktop
     page and a phone that has not loaded that sheet draw exactly what they
     drew before.
       - A one-line summary under each of the five stage titles. Below 480px
         Mono hides the picture box that holds each stage's sentence, so the
         phone list was five titles with nothing under them. It sits inside
         the title box, whose opacity the stage lighting drives, so a line
         lights and dims with its title.
       - A hint above the pricing ladder that a tap turns a card over. */
  {
    let n = 0;
    h = h.replace(/(<h2 [^>]*class="service-title">[^<]*<\/h2>)(<\/div>)/g, (m, title, close) => `${title}<p class="sg-stage-line" hidden>${t(C.PHONE_FX.stageLines[n++])}</p>${close}`);
    if (n !== 5) throw new Error(`index: expected 5 stage titles for their phone lines, found ${n}`);
    const flip = '<svg class="sg-flip-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M13.2 8.6A5.3 5.3 0 1 1 11.6 4.1M13.2 1.9v3.3H9.9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    h = s(h, '<div class="stats-sticky-grid">', `<p class="sg-flip-hint" hidden>${flip}<span>${t(C.PHONE_FX.flipHint)}</span></p><div class="stats-sticky-grid">`, { count: 1 });
  }
  h = h.replace(/<h3 class="work-title">\d\d<\/h3><h3 class="work-title">©<\/h3>/g, (m, i) => m).replace(/<h3 class="work-title">(26|24|25)<\/h3><h3 class="work-title">©<\/h3>/g, (m) => m);
  {
    let n = 0;
    h = h.replace(/<h3 class="work-title">(?:26|25|24)<\/h3><h3 class="work-title">©<\/h3>/g, () => `<h3 class="work-title">0${++n}</h3><h3 class="work-title"></h3>`);
    if (n !== 4) throw new Error(`index: expected 4 work cards, found ${n}`);
  }

  // Scalora modules. The nine-stage table now lives on the capabilities page:
  // the homepage tells the loop once (five stages) and drills into four systems.
  const sub = (name, fragment, list) => { const { fn } = makeSub(name); let f = fragment; for (const [old, pair, opts] of list) f = fn(f, old, t(pair), opts); return f; };
  /* Scalora's hero writes its two title lines as bare `<h1>` tags. The page's
     one h1 is Mono's hero wordmark, so both become h2 — every tag, with or
     without attributes, open and close alike (a `<h1 ` pattern used to miss the
     bare tags and shipped `<h1>…</h2>`). `.sc-scope .hero-title-block h2` in
     stargo-fusion.css restores the h1 type scale, so nothing moves. */
  let hero = frag('hero.html').replace(/<h1(?=[\s>])/g, '<h2').replace(/<\/h1>/g, '</h2>');
  if (/<\/?h1[\s>]/.test(hero)) throw new Error('index: a level-one heading survives in the Scalora hero');
  hero = addRootClass(sub('sc-hero', hero, C.HOME_SC_HERO), 'sc-scope').replace(/^<section class="/, '<section id="loop" class="');
  hero = hero.replace(/<div class="hero-description-block"><div>/, `<div class="hero-description-block"><div data-mobile-text="${escapeHtml(t(C.HOME_MOBILE.scHero))}">`);
  let products = addRootClass(sub('sc-products', frag('products.html'), C.HOME_SC_PRODUCTS), 'sc-scope');
  {
    // The section heading is eight characters a line on desktop and ten on
    // phones; the two languages' strings are shaped for those widths, and the
    // phone form travels the same data-mobile-text route as the hero copy.
    const title = t(C.HOME_SC_PRODUCTS[1][1]);
    const before = products;
    products = products.replace(`<h2>${title}</h2>`, `<h2 data-mobile-text="${escapeHtml(t(C.HOME_MOBILE.products))}">${title}</h2>`);
    if (products === before) throw new Error('index: core-systems heading not found for the mobile variant');
  }
  {
    /* four pictures → the four product slots, desktop and mobile variants alike.
       Keyed on the start of each slot's name (V6 §4.7), in both languages: the
       two engines keep their product names, the two business areas are named
       ERP and AI 创作 / AI Creative.

       Two of the four are the owner's own screens. Growth OS 「发现目标企业，
       查清公司与联系人，分析采购信号与开发优先级」 shows the growth control
       tower (主动获客.docx), the screen this engine is named after. Sales Desk
       「承接主动开发客户与渠道询盘，统一 CRM、沟通历史、产品匹配、回复与跟进」
       shows sw028: an inquiry's facts on one side and a grounded draft reply on
       the other. The other two keep the concept illustration they had — for ERP
       the component matching, packaging and fulfilment handoff, for AI 创作 a
       camera-like aperture. The ERP
       screen the owner sent (配图二.docx, 生产管理) was placed and held the same
       day: it shows a year of rising monthly production beside 未开始生产工单 0,
       在建工作订单 0, 制造品价值 ¥0.00 and 完工率 0%, with the setup guide at 0%
       完成 — an empty tenant carrying a year of production, and those four zeros
       stay legible at the 692x390 this panel renders. Held for a capture against
       seeded data. No released screenshot is an image or video workspace.

       The picture keeps its own shape here. `.prodect-dashboard-image` is
       `width: 100%; height: 100%` inside a `display: flex` block whose own
       height is its content's, so the `height: 100%` resolves against an
       indefinite height and the panel is as tall as the picture makes it —
       measured 692×433.1 for a 1586×992 illustration at 1440 and 692×389.7 for
       a 1268×714 screenshot, both exactly the file's own ratio. Nothing is
       cropped and nothing is stretched, so these panels need no rule. */
    const bySystem = HOME_MODULES;
    const used = new Set();
    let slots = 0;
    products = products.replace(/<div class="products-cards-dashboard-block[^"]*">[\s\S]*?<h3 class="heading-style-h4">([^<]*)<\/h3>/g, (block, title) => {
      const key = Object.keys(bySystem).find((k) => title.startsWith(k));
      if (!key) throw new Error(`index: unknown product slot ${title}`);
      used.add(bySystem[key]); slots++;
      // `title` is already HTML text (it may carry &amp;), so it is not escaped a second time.
      return block.replace(/<img[^>]*class="prodect-dashboard-image"\/>/, `<img src="${bySystem[key]}" loading="lazy" alt="${title.replace(/"/g, '&quot;')}" class="prodect-dashboard-image"/>`);
    });
    if (slots !== 8 || used.size !== 4) throw new Error(`index: expected 8 product panels (4 desktop + 4 phone) showing 4 pictures, found ${slots} showing ${used.size}`);
    if (/prodect-dashboard-0\d\.svg/.test(products)) throw new Error('index: Scalora dashboard drawing survives');
  }
  /* 真实界面 (lane panels, 2026-10-24): the Growth OS and AI 创作 panels show
     the system's own screens again (tools/replaceables.mjs HOME_MODULE_SHOTS).
     The owner, 17:27 UTC: 「你现在也全是代码了，我系统的画面都没有了！我需要真实
     系统截图放在特定的地方」. From 2026-10-23 until now these two panels were the
     code-drawn 'radar' and 'studio' scenes (tools/motion-scenes.mjs), drawings of
     the product's UI; the Sales Desk and ERP panels kept their captures.

     The slot keeps the 1672 × 941 box the scenes had (css/stargo-fusion.css,
     section 4: `.sg-real-panel`, the same rules `.sg-mo-panel` had), so the
     switcher does not move. The desktop tabs and the phone accordion are two
     copies of the four panels; the accordion's Growth OS shows a closer crop of
     the same home, which still reads at the 280–310px a phone gives it. */
  {
    const at = products.indexOf('<div class="products-cards-mobile">');
    if (at === -1) throw new Error('index: the switcher\'s phone accordion is not where it was');
    const SIZES = { desk: '(max-width: 1439px) 52vw, 860px', phone: '(max-width: 767px) 80vw, 86vw' };
    let n = 0;
    const swap = (part, which) => {
      let out = part;
      for (const [key, shot] of Object.entries(HOME_MODULE_SHOTS)) {
        const src = HOME_MODULES[key].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = out.replace(new RegExp(`<img src="${src}"[^>]*class="prodect-dashboard-image"/>`, 'g'), () => { n++; return realShot(shot[which], lang, { sizes: SIZES[which], cls: 'sg-real-panel' }); });
      }
      return out;
    };
    products = swap(products.slice(0, at), 'desk') + swap(products.slice(at), 'phone');
    if (n !== 4) throw new Error(`index: expected 4 real-screen panels (Growth OS and AI 创作, desktop and phone), found ${n}`);
  }
  const integration = addRootClass(sub('sc-integration', frag('integration.html'), C.HOME_SC_INTEGRATION), 'sc-scope');
  const insertBefore = (html, anchor, fragment, label) => { const i = html.indexOf(anchor); if (i === -1) throw new Error(`insertion anchor not found for ${label}`); return html.slice(0, i) + fragment + '\n' + html.slice(i); };
  h = insertBefore(h, '<section class="section with-minus"', hero, 'four-layer stack');
  h = insertBefore(h, '<section class="video-section"', products + integration, 'switcher + channels band');
  /* 真实界面: the product tour of real screenshots goes straight under the hero,
     before the brand wall — the first thing a buyer sees after the headline is
     the system itself (tools/product-tour.mjs). */
  h = insertBefore(h, '<section class="section gr"', productTour(lang), 'product tour');
  h = s(h, '</body>', '<script src="js/stargo-tour.js" defer></script></body>', { count: 1 });
  /* 代码动画: 「一条业务主线」 zooms out of a motion scene instead of the
     os-cockpit still (css/stargo-motion.css drops the background). */
  h = s(h, '<div class="absolute-photo"></div>', `<div class="absolute-photo sg-mo-host">${motionHost('loop', lang, '', { fit: 'viewport' })}</div>`, { count: 1 });
  h = s(h, '</body>', `${HOME_MOTION.js}</body>`, { count: 1 });
  /* 旋转图片展示 — rototo's rotating gallery, in the empty band of the hero's own
     footer: after the four dots and above 「© 2026 STARGO WORK」, which is the box
     the owner drew in red. It goes in as a third child of `.hero`; that element's
     other two children are position:absolute with explicit offsets and so is the
     block, so nothing on the page moves — measured with and without it at
     390/768/991/1366/1920 in both languages, every rect identical. The cut, and
     why each of rototo's three animations had to be replayed as CSS rather than
     carried, is documented in tools/blocks/ro-gallery.mjs. */
  {
    const dots = `${'<div class="circle-divider"></div>'.repeat(4)}</div></div>`;
    const copyright = '<div class="container-bottom bottom add-max-cnt">';
    const at = h.indexOf(dots + copyright);
    if (at === -1) throw new Error('index: the hero band between the four dots and the copyright row is not where it was');
    const promoteDesktop = `<script>(function(){if(!window.matchMedia||!window.matchMedia('(min-width:768px) and (min-height:621px)').matches)return;var imgs=document.querySelectorAll('.ro-gallery img.ro-home-header-img');for(var i=0;i<imgs.length;i++){imgs[i].removeAttribute('loading');if(i===0)imgs[i].setAttribute('fetchpriority','high');}})();</script>`;
    h = h.slice(0, at + dots.length) + renderBlock('ro-gallery', lang) + promoteDesktop + h.slice(at + dots.length);
  }
  const monoLink = /<link href="css\/monof-template\.app\.shared\.[a-f0-9]+\.css" rel="stylesheet" type="text\/css"\/>/;
  /* offgrid's sheet carries the opening animation's block (see homeIntro below)
     and has to be in the <head>: the overlay must be opaque on the first paint,
     or the page it introduces flashes past underneath it. It goes before
     scalora's and before stargo-fusion.css, the same order the capability page
     puts the donor sheets in. */
  h = h.replace(monoLink, (m) => `${m}\n<link href="css/${DONORS.offgrid.sheet}" rel="stylesheet" type="text/css"/>\n<link href="css/${DONORS.rototo.sheet}" rel="stylesheet" type="text/css"/>\n<link href="css/scalora-modules.sc.css" rel="stylesheet" type="text/css"/>\n<link href="css/stargo-fusion.css" rel="stylesheet" type="text/css"/>\n<link href="css/stargo-tour.css" rel="stylesheet" type="text/css"/>\n${HOME_MOTION.css}\n<link href="css/stargo-blue.css" rel="stylesheet" type="text/css"/>`); // 首页蓝: the homepage palette tokens (css/stargo-blue.css), after the scene sheets
  h = withRealCss(h);   // 真实截图: the switcher's two real-screen panels and the five stage cards (css/stargo-real.css)
  /* Mono's own page-load curtain goes. `.preloader` is a fixed black sheet
     with the wordmark on it (Mono's css: z-index 9999, resting at
     translateY(-120%)), dropped over the page and lifted again by the IX3
     load timeline t-7c6ce201 (interaction i-04759f04) the moment Webflow's
     runtime has started up, after the window `load`. On a fast first visit
     that happens under the opening and nobody sees it. Everywhere else it
     arrives after the homepage has been readable for a while — measured 19–26s
     in on Fast 4G and 43–46s on Slow 4G — and blacks it out again; and since
     the opening now plays once a session, every later homepage view would have
     had it too. The markup goes
     here and its two actions, with the whole-page slide that only ever moved
     behind it, go from the timeline in tools/fuse-ix.mjs, which also takes
     this page out of the hero's load-in (below); the menu's part of that
     timeline still plays. */
  {
    const pre = findByClass(h, 'div', 'preloader');
    if (!pre || !pre.text.includes('668513fa-96bc-a471-9254-1244961a6485')) throw new Error('index: Mono\'s preloader is not where it was');
    h = h.slice(0, pre.start) + h.slice(pre.end);
    if (/class="preloader"|668513fa-96bc-a471-9254-1244961a6485&quot;\]/.test(h.slice(h.indexOf('<body')))) throw new Error('index: Mono\'s preloader survives');
  }
  /* The same load timeline then hides the hero and animates it in again,
     after the window `load` — long after the reader (and, on a first visit,
     the opening's lift) has already shown it. tools/fuse-ix.mjs takes the
     homepage out of those actions by this mark; every page shares Mono's page
     id, so the page itself has to say it is the homepage. */
  if ((h.match(/<html(?=[\s>])/g) ?? []).length !== 1) throw new Error('index: no single <html> to mark as the homepage');
  h = h.replace(/<html(?=[\s>])/, '<html data-stargo-home=""');
  /* The 5–7s blocking opening curtain (og-intro) was removed on 2026-12-27 so visitors see
     the value proposition, product visuals and CTA immediately within 1s without a black gate. */
  h = h.replace(
    'class="contact-info for-button w-inline-block"',
    'class="contact-info for-button w-inline-block" data-gos-event="hero_primary_click" data-gos-cta="request-demo"',
  );
  /* Baidu 搜索资源平台 site verification (HTML-tag method, 2026-11-12): Baidu reads it from the homepage only. */
  if ((h.match(/<\/head>/g) ?? []).length !== 1) throw new Error('index: no single </head> for the Baidu verification tag');
  h = h.replace('</head>', '<meta name="baidu-site-verification" content="codeva-2TleHfaQK1" /></head>');
  return h;
};

/**
 * 开场动画 — the opening the owner asked for, over the homepage.
 *
 * OFFGRID's bracket headline reading `[STARGO WORK]`, then rototo's column wipe
 * clearing to the page (the mosaic that once ran between them was cut). It is
 * one block, tools/blocks/og-intro.mjs, and everything about how it was cut and
 * why each animation had to be replayed rather than carried is in that file's
 * header.
 *
 * It is an overlay, not a section: the first child of <body>, `position: fixed`,
 * so not one box of the homepage moves because of it, and it removes itself
 * from the document when the sequence ends. It runs on index.html and
 * en/index.html only — this function is called from the homepage builder and
 * from nowhere else, so the other thirty-six pages never carry the markup, the
 * script or offgrid's stylesheet.
 *
 * `aria-hidden` because it is decoration announcing nothing, and it holds
 * nothing focusable: og-intro.mjs takes the donor's anchors out for exactly
 * that reason.
 *
 * When it plays is decided in two inline scripts this function places. In the
 * <head>, straight after Webflow's `w-mod-js` snippet, tools/blocks/og-intro-head.js
 * adds `og-intro-play` to <html> only if the opening has not started yet in
 * this browser session (og-intro.js marks the session when it starts), within
 * 1.5s of navigation and without reduced motion; og-intro.css displays the overlay only under that class, so a later
 * view of the homepage (logo, 首页, back, reload), a slow connection and a page
 * without JavaScript are never covered, not for one frame. Straight after the
 * overlay, tools/blocks/og-intro.js starts it on the first frame (or removes
 * it), and ends it at the first tap, key or scroll.
 */
/**
 * A donor block, one module each in tools/blocks.
 *
 * Each module knows how to cut its block out of its donor template (used by
 * tools/capability-donors.mjs) and how to fill it with this site's words. Here
 * we only compose them: read the fragment the extraction wrote, hand it the
 * copy, and put it inside the root class its stylesheet is scoped under.
 *
 * It sat inside the capability page's own builder until the homepage's opening
 * animation became a block too; it never used anything of that closure, so it
 * moved out here rather than being written twice.
 */
function renderBlock(id, lang, extra) {
  const mod = CAP_BLOCKS.get(id);
  if (!mod) throw new Error(`no block module ${id}`);
  const frag = readFileSync(`${SITE}/tools/fragments/${id}.html`, 'utf8');
  const t = (v) => (typeof v === 'string' ? v : v[lang]);
  const html = mod.render(frag, { C, lang, t, escapeHtml, capTitle: capTitle(lang), art, ...extra });
  return `<div class="${mod.donor.scope.replace(/^\./, '')}">${html}</div>`;
}

function homeIntro(html, lang) {
  const intro = renderBlock('og-intro', lang);
  const OPEN = '<div class="og-intro">';
  if (!intro.startsWith(OPEN)) throw new Error('index: the intro block did not come back wrapped in its scope');
  /* offgrid tags its bracketed headline <h1>. Here it is an aria-hidden overlay
     that removes itself, and the homepage already has its h1 (Mono's hero), so
     the tag becomes a div. Its look is carried by `.og-intro
     .og-heading-style-h1…` class rules, which outrank offgrid's `.og-intro h1`
     element rules on every property those set; og-intro.js finds it by
     class. */
  const body = intro.slice(OPEN.length).replace(/<h1(?=[\s>])/g, '<div').replace(/<\/h1>/g, '</div>');
  if (/<\/?h1[\s>]/.test(body)) throw new Error('index: the opening animation still carries a level-one heading');
  const overlay = `<div class="og-intro" data-og-intro="" aria-hidden="true">${body}`;
  if (!html.includes('<body>')) throw new Error('index: no <body> to put the opening animation in front of');
  /* Webflow's own head snippet, the one that writes `w-mod-js` on <html>
     before anything renders. The decision goes right after it: the same
     moment, the same element, and behind the page's stylesheets (all but
     lenis.css come before it), whose arrival is what its clock measures. */
  const W_MOD_JS = '<script type="text/javascript">!function(o,c){var n=c.documentElement,t=" w-mod-";n.className+=t+"js",("ontouchstart"in o||o.DocumentTouch&&c instanceof DocumentTouch)&&(n.className+=t+"touch")}(window,document);</script>';
  if (html.split(W_MOD_JS).length !== 2) throw new Error('index: Webflow\'s w-mod-js snippet is not where the opening\'s decision goes');
  if (html.indexOf(W_MOD_JS) > html.indexOf('</head>')) throw new Error('index: the w-mod-js snippet is not in the <head>');
  /* Functions, not strings, as replacements: a `$` in the code must stay a `$`. */
  return html.replace(W_MOD_JS, () => `${W_MOD_JS}${INTRO_HEAD}`).replace('<body>', () => `<body>${overlay}${INTRO_START}`);
}

/* ---- the enterprise ontology list inside the lifelogx sticky section -------
   THE DEFECT: the page shipped six objects (客户 / 询盘 / 报价 / 订单 / 出货 /
   任务) but no viewport ever showed more than three of them. Measured on the
   served page before this change, walking DOWN only (these templates reverse
   their reveal on upward scroll, so a frame taken after scrolling back up is a
   half-closed animation, not the layout):

       width   客户    询盘    报价    订单    出货    任务
       390     358x42 358x42 358x42  0x0    0x0    0x0
       430     398x42 398x42 398x42  0x0    0x0    0x0     <- 412/430 were the
       768      0x0    0x0    0x0   224x42 224x42 224x42      widths no earlier
       1024     0x0    0x0    0x0   309x42 309x42 309x42      pass measured at
       1440     0x0    0x0    0x0   416x42 416x42 416x42

   The 0x0 boxes are not a reveal mid-frame: those headings sit under an
   ancestor at display:none. Half the catalogue was unreachable at every single
   width, while every card's eyebrow already promised 「客户 ▪ 报价 ▪ 订单」.

   WHY IT HAPPENED: the donor ships the SAME three texts twice, in two sibling
   wrappers that css/lifelogx.lx.css switches at 767px —

     .lx-home-features-texts.lx-hide-desktop   display:none,  flex below 768
     .lx-hero-home-text-holder.lx-hide-mobile-landscape   flex,  none below 768

   — so Lifelogx can show its three features inline between the picture cards on
   a phone and in the scroll-synced right-hand column on a desktop. It is a
   REPOSITIONING device for one list, not a way to carry two. This build read
   the six slots as six distinct objects (spec.cards.slice(0, 6) fed straight
   into both wrappers), which silently cut the list in half at the breakpoint.

   THE FIX, and why it is shaped this way: each wrapper now carries the whole
   list, which is exactly what the donor does — the two wrappers are mutually
   exclusive, so nothing is ever on screen twice.

     - 客户 / 询盘 / 报价 lose the `lx-hide-desktop` breakpoint switch and stand
       in the left column at every width. Nothing binds to that class but the
       display rule above; the interactions bind to .lx-expandable-item.lx-_N
       and .lx-home-features-texts.lx-_N, which are untouched here.
     - 订单 / 出货 / 任务 stay in the donor's right-hand sticky column, still
       driven by lx-a-39 / lx-a-65 (STYLE_OPACITY + TRANSFORM_MOVE at y=±100%
       of each block's own height), so the desktop cross-fade is byte-for-byte
       the donor's.
     - and three clones of the donor's own mobile unit — the same markup, the
       same `lx-hide-desktop` class the donor uses for precisely this purpose —
       mirror that trio inline below 768, where the right-hand column is gone.

   Rejected: simply deleting both `lx-hide-*` switches. It measures green (all
   six get a box at all five widths) but it puts the donor's overlapping
   opacity carousel on a phone, where .lx-sitcky-section is height:auto instead
   of 300vh. Measured at 430x900: 订单 and 出货 never reach opacity 0.95 while
   fully inside the viewport — the scroll range is too short for a three-step
   cross-fade — and below 479px .lx-hero-home-text-holder picks up the donor's
   `text-align:center`, so that trio would be centred while the trio above it
   stays ranged left. Cloning the unit the donor already wrote for phones keeps
   the phone layout the donor's plain inline list.

   AFTER, same downward walk, every heading's widest box and the number of
   copies of it that are not under a display:none ancestor:

       width   客户    询盘    报价    订单    出货    任务     copies visible
       320    288x42 288x42 288x42 288x42 288x42 288x42   1 each
       360    328x42 328x42 328x42 328x42 328x42 328x42   1 each
       375    343x42 343x42 343x42 343x42 343x42 343x42   1 each
       390    358x42 358x42 358x42 358x42 358x42 358x42   1 each
       393    361x42 361x42 361x42 361x42 361x42 361x42   1 each
       412    380x42 380x42 380x42 380x42 380x42 380x42   1 each
       430    398x42 398x42 398x42 398x42 398x42 398x42   1 each
       768    224x42 224x42 224x42 224x42 224x42 224x42   1 each
       834    246x42 246x42 246x42 246x42 246x42 246x42   1 each
       1024   309x42 309x42 309x42 309x42 309x42 309x42   1 each
       1440   416x42 416x42 416x42 416x42 416x42 416x42   1 each

   Also walked at the three breakpoint edges the donor switches on — 479/480,
   767/768 and 991/992 — and on en/intelligence.html, with the same result. The
   three phone clones carry the only second DOM copy of 订单 / 出货 / 任务 and
   it is display:none from 768 up, so nothing is ever on screen twice.

   The desktop cross-fade is untouched: sampling the walk every 40px, the
   sticky trio peaks at opacity 0.94 / 0.92 / 1.00 at 1024 with this change and
   at 0.98 / 0.91 / 1.00 with the new left-column texts forced back to
   display:none. Same numbers, so the sub-1.0 readings are the sampling step
   landing beside a continuous cross-fade, not anything this change caused. */
function lxOntologyList(b, spec, t, name, lang) {
  const PLAIN = '<div class="lx-home-features-texts">';
  const MOBILE = '<div class="lx-home-features-texts lx-hide-desktop">';
  const found = b.split(MOBILE).length - 1;
  if (found !== 3) throw new Error(`${name}: expected 3 ${MOBILE} units in the donor, found ${found}`);
  if (b.includes(PLAIN)) throw new Error(`${name}: the donor already has an unswitched features-texts unit`);

  // Off with the breakpoint switch: these three now stand at every width.
  b = b.split(MOBILE).join(PLAIN);

  // Clone the last one three times, switch back on, for the phone mirror of the
  // right-hand column. Same unit, same markup — cloning a unit is how this repo
  // repeats a donor row, and nothing in it carries a data-w-id to collide.
  const unit = extractElement(b, b.lastIndexOf(PLAIN), 'div');
  const clone = MOBILE + unit.text.slice(PLAIN.length);
  for (const marker of ['<h3 class="lx-heading-style-h3 lx-home-feature">', '<div class="lx-text-size-regular lx-text-weight-light">']) {
    if (clone.split(marker).length - 1 !== 1) throw new Error(`${name}: the cloned ontology unit does not hold exactly one ${marker}`);
  }
  b = b.slice(0, unit.end) + clone.repeat(3) + b.slice(unit.end);

  /* Slot order down the document: three unswitched units in the left column,
     three phone-only clones after them, the donor's three sticky units in the
     right column, then the story card, which shares these two classes. */
  const objects = spec.cards.slice(0, 6);
  const inLeftColumn = objects.slice(0, 3);          // 客户 / 询盘 / 报价
  const inStickyColumn = objects.slice(3, 6);        // 订单 / 出货 / 任务
  const slots = [...inLeftColumn, ...inStickyColumn, ...inStickyColumn];
  b = setEachInner(b, '<h3 class="lx-heading-style-h3 lx-home-feature">', [...slots.map((c) => t(c.title)), t(spec.feat2Card.title)]);
  b = setEachInner(b, '<div class="lx-text-size-regular lx-text-weight-light">', [...slots.map((c) => t(c.text)), zhTail(t(spec.feat2Card.text), lang)]);

  // Every object once in each wrapper, and the wrappers never overlap.
  for (const c of objects) {
    const n = b.split(`<h3 class="lx-heading-style-h3 lx-home-feature">${t(c.title)}</h3>`).length - 1;
    if (n !== (inLeftColumn.includes(c) ? 1 : 2)) throw new Error(`${name}: ${t(c.title)} appears ${n} times`);
  }
  return b;
}

/* ---- the plain-explanations section on intelligence.html (V6 §7) ----------
   V6 asks for readable places for enterprise knowledge, the relationship map,
   one customer across systems, proactive work, long-running tasks and memory,
   with the knowledge base and the relationship map explained apart. The
   Lifelogx homepage has no slot that holds a paragraph — its text lives in
   headlines, fixed-height cards and marquee bubbles — so this adds ONE section
   (an approved V6 type-B addition) with the copy in
   C.LX_INTELLIGENCE_CONTEXT.

   Built from the page's own vocabulary: .lx-section / .lx-padding-global /
   .lx-container-medium / .lx-padding-section-medium for the frame, the h2 and
   h4 heading styles, the eyebrow (.lx-home-features-small-texts .lx-subtext)
   and the regular text style. Its grid and card outline are in the V6-E block
   of css/stargo-fusion.css and copy .lx-story-grid (gap, top margin) and
   .lx-story-grid-item.lx-_3 (1px #262627, 23px radius).

   Deliberately static. Nothing in it carries a class that the Lifelogx
   interactions bind to (tools/fragments/lx-ix.json binds .lx-fade-in-*,
   .lx-content, .lx-sitcky-section and others by class), so the IX engine never
   starts it at opacity 0, and it reads the same without JavaScript. It also
   avoids `.lx-home-feature` and `.lx-home-features-texts`: lxOntologyList()
   counts the first, and the sticky cross-fade styles the second.

   It goes in front of the 288-roles section: after 「不再 等提醒 / 等回复 /
   丢上下文」, before the team card and the closing card on improvement, which
   is the one topic of the seven this section leaves to its existing slot. */
function lxContextSection(ctx, t) {
  if (ctx?.items?.length !== 6) throw new Error(`intelligence: expected 6 context items, found ${ctx?.items?.length}`);
  const items = ctx.items.map((it) => {
    for (const k of ['group', 'title', 'text']) if (!t(it[k])) throw new Error(`intelligence: context item without ${k}`);
    // A no-break space before each arrow, so a line never starts with "→".
    if (it.flow && !t(it.flow).includes(' → ')) throw new Error('intelligence: context flow without " → " steps');
    const flow = it.flow ? `<p class="lx-text-size-regular lx-context-flow">${t(it.flow).replaceAll(' → ', '\u00a0→ ')}</p>` : '';
    return `<div class="lx-context-item"><div class="lx-home-features-small-texts"><div class="lx-subtext">${t(it.group)}</div></div>`
      + `<h3 class="lx-heading-style-h4">${t(it.title)}</h3>`
      + `<p class="lx-text-size-regular lx-text-weight-light">${t(it.text)}</p>${flow}</div>`;
  }).join('');
  return `<div id="lx-context" class="lx-section lx-context"><div class="lx-padding-global"><div class="lx-container-medium"><div class="lx-padding-section-medium">`
    + `<div class="lx-context-head"><h2 class="lx-heading-style-h2 lx-context-title"><span class="lx-context-pink">${t(ctx.title)}</span><span>${t(ctx.titleSub)}</span></h2>`
    + `<p class="lx-text-size-medium lx-context-lede">${t(ctx.lede)}</p></div>`
    + `<div class="lx-context-grid">${items}</div>`
    + `<div class="lx-context-note"><div class="lx-home-features-small-texts"><div class="lx-subtext">${t(ctx.noteLabel)}</div></div>`
    + `<p class="lx-text-size-regular lx-text-color-grey">${t(ctx.note)}</p></div>`
    + `</div></div></div></div>`;
}

/* ---- intelligence.html — lifelogx homepage -----------------------------
   The only caller is PAGES['intelligence.html'] below; workforce.html moved to
   the Lifelogx feature template and no longer comes through here. */
function lxPage(spec, lang, name) {
  const t = (p) => (typeof p === 'string' ? p : p[lang]);
  const { fn: s } = makeSub(name);
  let b = frag('lx-home.html');
  b = s(b, '<div class="lx-hero-text">Lifelogx</div>', `<div class="lx-hero-text">${t(spec.heroWord)}</div>`);
  b = s(b, '>Tomato Store<', `>${t(spec.store1.name)}<`);
  b = s(b, 'Download on the Tomato Store', t(spec.store1.sub));
  b = s(b, '>Market Play<', `>${t(spec.store2.name)}<`);
  b = s(b, 'Get it on Market Play', t(spec.store2.sub));
  b = setLink(b, t(spec.store1.name), { href: spec.store1.href });
  b = setLink(b, t(spec.store2.name), { href: spec.store2.href });
  /* V7: the two hero buttons glide with js/stargo-anchor-glide.js, which
     re-measures the target on every frame. Webflow's own glide aimed at where
     the closing card was at click time, and below 768px the expandable cards
     collapse on the way, so #lx-evolution was reached ~888px too far down. */
  for (const { href } of [spec.store1, spec.store2]) {
    b = s(b, `<a href="${href}" class="lx-big-button`, `<a href="${href}" data-stargo-anchor="" class="lx-big-button`, { count: 1 });
  }
  b = s(b, 'The friend who never forgets.', enSentences(t(spec.heroDesc), lang));
  b = s(b, 'Natural, human-like chats that keep users engaged and understood.', t(spec.features[0].text));
  b = s(b, '<h3 class="lx-expandable-text">Interaction</h3>', `<h3 class="lx-expandable-text">${t(spec.features[0].title)}</h3>`);
  b = s(b, 'Smooth, intuitive actions that make every tap feel effortless.', t(spec.features[1].text));
  b = s(b, '<h3 class="lx-expandable-text">Conversation</h3>', `<h3 class="lx-expandable-text">${t(spec.features[1].title)}</h3>`);
  b = s(b, 'Ready made features your users already expect.', t(spec.features[2].text));
  b = s(b, '<h3 class="lx-expandable-text">Organised</h3>', `<h3 class="lx-expandable-text">${t(spec.features[2].title)}</h3>`);
  for (const [k, v] of Object.entries(spec.tags)) b = s(b, `>${k}<`, `>${t(v)}<`);
  b = lxOntologyList(b, spec, t, name, lang);
  /* V7-LX: each card's small caps label names that card (C.LX_INTELLIGENCE
     cardTags / teamTags). The template's label — the three LX_TAGS words with
     a dot between — sits above the six object cards (left column, phone
     clones of 订单 / 出货 / 任务, sticky column) and above the team card, in
     that document order; the team card's label also carries IX attributes,
     so it is matched by its class and its template words only. */
  {
    if (spec.cardTags?.length !== 6 || !spec.teamTags) throw new Error(`${name}: a small caps label for each of the six cards and the team card`);
    const [w1, w2, w3] = ['CARDS', 'transfers', 'financing'].map((k) => t(spec.tags[k]));
    const re = new RegExp(`(class="lx-home-features-small-texts">)<div class="lx-subtext">${w1}</div>(<img[^>]*>)<div class="lx-subtext">${w2}</div><img[^>]*><div class="lx-subtext">${w3}</div>`, 'g');
    const order = [0, 1, 2, 3, 4, 5, 3, 4, 5].map((i) => t(spec.cardTags[i])).concat([t(spec.teamTags)]);
    let k = 0;
    b = b.replace(re, (m, open, dot) => {
      const items = order[k++];
      if (!items) return m;
      return open + items.map((w) => `<div class="lx-subtext">${escapeHtml(w)}</div>`).join(dot);
    });
    if (k !== order.length) throw new Error(`${name}: expected ${order.length} template card labels, found ${k}`);
    if (b.includes(`<div class="lx-subtext">${w1}</div>`)) throw new Error(`${name}: a template card label survives`);
  }
  spec.gradient.forEach((g, i) => {
    const re = new RegExp(`(class="lx-heading-style-h1 lx-_${i + 1}">)[^<]*(</h3>)`);
    if (!re.test(b)) throw new Error(`${name}: gradient heading ${i + 1}`);
    b = b.replace(re, `$1${enGlue(t(g), lang)}$2`);
  });
  b = s(b, '>Is this you<', `>${enGlue(t(spec.bigText), lang)}<`);
  const bubbleOriginals = ["I'll remember that for later", "It's too boring to document.", "I can't be bothered.", "I'll remember that", "No way I'm writing all that", 'Documenting can be a drag sometimes', 'IT Support', 'Logistics Analyst', "It's just not on my priority list", 'I prefer to keep it in my head..', "Maybe I'll get to it eventually.", "I'd rather focus on the fun parts."];
  const order = [7, 0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11]; // longest-first originals mapped back to the spec order
  bubbleOriginals.forEach((orig, i) => {
    const html = orig.replace(/'/g, '&#x27;');
    const target = t(spec.bubbles[order[i]]);
    if (b.includes(html)) b = s(b, html, target); else b = s(b, orig, target);
  });
  /* V7-LX: the left-moving marquee rows loop without overlap. IX2 (lx-a-35)
     moves each of a row's two copies by -100% of ITS OWN width over 60s, so
     the two copies must be equally wide. The template's second copy swapped
     one bubble for another (here 6 for 2), and with this copy the copies were
     3684 and 3895px wide at zh 1440: the second one slid 211px into the first
     over each loop and covered 「一份报价在等负责人批准。」. Both copies are now
     the same six bubbles, 0-4 and 6. Bubble 5, the quote waiting for approval,
     is not lost: the right-moving row ends every copy with it. There are two
     such rows (the section repeats its pair of rows), handled alike. */
  {
    const OPEN = '<div class="lx-cta-list-left">';
    const found = b.split(OPEN).length - 1;
    if (found !== 4) throw new Error(`${name}: expected two left-moving marquee rows of two copies, found ${found} copies`);
    const bubble = (i) => t(spec.bubbles[i]);
    const texts = (html) => [...html.matchAll(/<p class="lx-testimonial-text">([^<]*)<\/p>/g)].map((m) => m[1]);
    const expectA = [0, 1, 2, 3, 4, 5].map(bubble).join('|');
    const expectB = [0, 1, 6, 3, 4, 5].map(bubble).join('|');
    let from = 0;
    for (let row = 0; row < 2; row++) {
      const a = extractElement(b, b.indexOf(OPEN, from), 'div');
      if (b.indexOf(OPEN, a.end) !== a.end) throw new Error(`${name}: marquee row ${row + 1}: the two copies are not adjacent`);
      const second = extractElement(b, a.end, 'div');
      if (texts(a.text).join('|') !== expectA || texts(second.text).join('|') !== expectB) {
        throw new Error(`${name}: marquee row ${row + 1} no longer holds bubbles 0-5 / 0,1,6,3,4,5`);
      }
      const unit = s(a.text, `<p class="lx-testimonial-text">${bubble(5)}</p>`, `<p class="lx-testimonial-text">${bubble(6)}</p>`, { count: 1 });
      b = b.slice(0, a.start) + unit + unit + b.slice(second.end);
      from = a.start + unit.length * 2;
    }
  }
  ['_1', '_2', '_3', '_4'].forEach((k, i) => {
    const re = new RegExp(`(class="lx-big-gradient-text lx-${k}">)[^<]*(</h3>)`, 'g');
    if (!re.test(b)) throw new Error(`${name}: gradient word ${k}`);
    b = b.replace(re, `$1${t(spec.words[i])}$2`);
  });
  b = s(b, '<h3 class="lx-heading-style-h1 lx-pink">Add your Notes in minutes</h3>', `<h3 class="lx-heading-style-h1 lx-pink">${t(spec.feat2Title)}</h3>`);
  b = s(b, '<h3 class="lx-heading-style-h1">As simple as talking</h3>', `<h3 class="lx-heading-style-h1">${enSentences(t(spec.feat2Sub), lang)}</h3>`);
  b = setLink(b, 'Get started', { href: spec.feat2Button.href, text: t(spec.feat2Button.label) });
  b = s(b, 'Your story, <br/>Your memories, <br/>Your moments', spec.feat2Lines.map(t).join(' <br/>'));
  b = s(b, '>Your AI companion<', `>${enGlue(t(spec.ctaTitle), lang)}<`);
  b = s(b, 'class="lx-cta-text lx-_2nd">As simple as talking</h4>', `class="lx-cta-text lx-_2nd">${enGlue(t(spec.ctaSub), lang)}</h4>`);
  b = s(b, 'class="lx-cta-logo-text">Lifelogx</div>', `class="lx-cta-logo-text">${t(spec.ctaLogo)}</div>`);
  b = b.replace(/alt="Lifelogx[^"]*"/g, 'alt=""');
  // V7-LX: on the Chinese page the paragraph also breaks between words only
  // (<wbr> + keep-all, css/stargo-fusion.css V7-LX): its column is narrower
  // since it stopped running under the portrait, and it read 「是」/「否」.
  // The word list cuts 「从成败中复盘出」 as 从|成败|中复|盘出; it is kept as
  // 「从成败中」「复盘出」 (「复」/「盘」 at 820 otherwise).
  b = s(b, 'The smartest friend you’ll ever have.', lang === 'zh'
    ? zhTail(t(spec.ctaDesc), lang).replace(/^[^<]+/, (head) => zhWbr(head)).replace('从<wbr>成败<wbr>中复<wbr>盘出', '从成败中<wbr>复盘出')
    : t(spec.ctaDesc));
  // The plain-explanations section (see lxContextSection) opens the 288-roles
  // section's slot in the document: after the "no writing" band, before the
  // team card. The marker is that section's own opening, which is unique.
  // The 288-roles section also gets a class of its own, `lx-team-section`:
  // workforce.html has a `.lx-flex-text-center` heading pair too (its article
  // strip), and the V6-E line-breaking rule for 「288 个岗位，」 must not reach it.
  {
    const TEAM = '<div class="lx-section"><div class="lx-padding-global"><div class="lx-container-medium"><div class="lx-padding-section-medium"><div class="w-layout-hflex lx-flex-text-center">';
    const at = b.indexOf(TEAM);
    if (at < 0 || b.split(TEAM).length !== 2) throw new Error(`${name}: expected one 288-roles section opening`);
    if (!(b.indexOf('lx-section lx-no-writing') < at && at < b.indexOf('class="lx-cta-wrapper"'))) throw new Error(`${name}: the 288-roles section is no longer between the "no writing" band and the closing card`);
    const tagged = TEAM.replace('<div class="lx-section">', '<div class="lx-section lx-team-section">');
    b = b.slice(0, at) + lxContextSection(C.LX_INTELLIGENCE_CONTEXT, t) + tagged + b.slice(at + TEAM.length);
  }
  // Imagery stays the template's own (owner decision, 2026-09-06): the phone frames, the
  // translucent overlays of the gradient and "no writing" sections, the closing card's image and
  // the avatars in the scenario bubbles are all part of the composition the pink palette was
  // designed around. Only their template alt text goes. The painted phone screens are the
  // exception (V7-LX, below): they carried readable template interfaces and brand names. Since
  // 2026-10-21 the gradient section's picture, the closing card's and the hand-held phone are the
  // owner's photographs (below); the phone frames and the avatars stay.
  if ((b.match(/lx-author-image-medium/g) ?? []).length !== 48) throw new Error(`${name}: avatar bubbles changed`);
  /* V7-LX, the one exception, on both pages: the four phone-screen pictures
     inside the three phone mockups (hero, team card, phone features) have the
     template's interface painted in — a chat that names a design tool, a
     message list with addresses and Polish lines, a card wall with a video
     app's name, a dating screen ("New faces on here"). STARGO's four
     phone-format concept pictures (887x1774, text-free) take those slots: the
     screens are object-fit: cover in the same frame, so the crop and the
     cycling animation are unchanged, and they stay decorative (alt=""). */
  {
    /* Since 2026-10-21 the first two screens are real phone captures of the
       Sales Desk with demonstration data (site-images/screens-final 52 and 51,
       with status-bar space above them): the earlier inquiry picture came from
       a capture of a live mailbox. A product screen is described, not
       decorative, so it goes in with a non-empty alt that
       tools/editorial-images.mjs replaces with its registered sentence. */
    const SCREENS = [
      ['iPhone%2013%20Pro%20Max%20-%203', 'assets/stargo-product/live52-mobile-case-screen.webp', true], // a chat → answering an inquiry on the phone
      ['iPhone%2013%20Pro%20Max%20-%204', 'assets/stargo-product/live51-mobile-board-screen.webp', true], // a message list → the deal board with the approval waiting
      ['iPhone%2016%20Pro%20-%201'],   // a card wall: the hero's capture below, the code-drawn squad in the other two
      ['iPhone%2016%20Pro%20-%202'],   // the first screen: likewise
    ];
    for (const [key, src, product] of SCREENS) {
      if ((b.match(new RegExp(`<img\\b[^>]*${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g')) ?? []).length !== 3) throw new Error(`${name}: expected the phone screen ${key} in three mockups`);
      if (src) b = swapImg(b, key, src, product ? { alt: PRODUCT_CAPTION[lang] } : {});
    }
    /* The hero's phone (.lx-integrations-image-hero) also shows real phone
       captures on its third and fourth screens (site-images/mobile m01 and
       m04, demonstration data, with the same status-bar band as 51 and 52):
       the quotes list with one quote waiting for approval, and the
       follow-ups with their due times and next steps. Only the hero's two
       slots change; the other two mockups and the hand-held phone keep
       mobile-agents and mobile-core. */
    const HERO_SCREENS = [
      ['lx-_3', 'assets/stargo-product/m01-mobile-quotes-screen.webp'],   // was mobile-agents → the quotes list
      ['lx-_4', 'assets/stargo-product/m04-mobile-followups-screen.webp'], // was mobile-core → the follow-ups
    ];
    for (const [slot, src] of HERO_SCREENS) {
      const key = `class="lx-integrations-image-hero ${slot}"`;
      if ((b.match(/<img\b[^>]*>/g) ?? []).filter((tag) => tag.includes(key)).length !== 1) throw new Error(`${name}: expected one hero phone screen ${slot}`);
      b = swapImg(b, key, src, { alt: PRODUCT_CAPTION[lang] });
    }
    /* 2026-10-23 (owner: 不要全部放那种假假的AI图片): the other two mockups —
       the 「按任务组队」 card's phone, beside 「工作暂停，背景不必从头解释」, and
       the phone-features copy the template keeps hidden (.lx-hide) — showed
       generated renders in their third and fourth screens. Only the hero
       cycles its screens (IX2 lx-a-39 / lx-a-64); in these two the fourth
       screen lies on top of the other three and is the only one ever seen.
       It becomes the code-drawn 'squad' scene (js/stargo-motion-phone.js):
       the task forms its team, is paused with its context kept, and picks
       up where it stopped. The third screen, under it, goes. The host takes
       the picture's class, so it fills the same rounded window. */
    {
      let third = 0, fourth = 0;
      b = b.replace(/<img\b[^>]*class="lx-integrations-image lx-_([34])"[^>]*>/g, (tag, k) => {
        if (k === '3') { third++; return ''; }
        fourth++;
        return motionHost('squad', lang, 'lx-integrations-image lx-_4');
      });
      if (third !== 2 || fourth !== 2) throw new Error(`${name}: expected the third and fourth screens of two non-hero mockups, found ${third} and ${fourth}`);
    }
  }
  /* The owner's photographs (group "blog", 2026-10-21; site-images/batch-8,
     tools/replaceables.mjs INTEL_PHOTOS) take three of the template's
     pictures, on both pages: I01 the full-bleed picture under the four lines
     of #lx-more, I02 the closing card's picture, I03 the hand-held phone of
     the "no writing" band. Since 2026-10-23 (the owner's request) only I02
     is placed: #lx-more and the "no writing" band show the template's own
     pictures again. Each tag keeps its class, its IX2 id and its
     initial inline state; the alt is a marker that
     tools/editorial-images.mjs replaces with the photograph's own sentence,
     and the crop points are in css/stargo-fusion.css (the "blog" block). */
  /* 2026-10-23 (owner: 图片改成代码): the closing card's picture is the
     code-drawn 'improve' scene (js/stargo-motion-improve.js) — runs are
     logged with their corrections, a new outreach email is tested beside the
     current one on a small sample, waits for approval and rolls out 10% →
     50% → 100%, and a change that does worse is reverted with its failure
     record kept, as the card's own sentence says. The host takes the
     picture's class and IX2 id, so it fills the same box (the crop rules in
     css/stargo-fusion.css key on the scene now). */
  {
    const re = /<img\b[^>]*6936e930338bd07695b687e0_image%2026\.avif[^>]*>/g;
    const hits = b.match(re) ?? [];
    if (hits.length !== 1 || !/class="lx-cta-image"/.test(hits[0])) throw new Error(`${name}: expected one closing-card picture (.lx-cta-image), found ${hits.length}`);
    const id = /data-w-id="([^"]+)"/.exec(hits[0])?.[1];
    b = b.replace(re, () => motionHost('improve', lang, 'lx-cta-image').replace('<div ', id ? `<div data-w-id="${id}" ` : '<div '));
  }
  /* V7-LX: a screen layer is laid over the hand-held phone's screen of the
     "no writing" band. It covers the template composite's English interface
     and a video app's name. The layer is a sibling of the picture with the
     picture's own class, so the band's IX2 (lx-a-68, `.lx-no-writing-image`,
     children of the trigger) moves and scales both together, and it copies
     the picture's initial transform. css/stargo-fusion.css places the screen
     on the composite's glass and cuts the fingertips out of it. Since
     2026-10-23 the screen is the code-drawn 'feed' scene in the phone app's
     own chrome (js/stargo-motion-phone.js) rather than a generated render:
     what needs the owner arrives by itself (不再等提醒), and an approved
     follow-up still waits for the owner to send it. The host carries its own
     sentence for screen readers, so the layer is no longer aria-hidden. */
  {
    const re = /(<img src="assets\/6929b6c693cb856e01ef7c05\/694d149575edcf4ee403b317_no-writing-sc\.avif"[^>]*?style="([^"]*)"[^>]*class="lx-no-writing-image"\/>)/g;
    const hits = b.match(re) ?? [];
    if (hits.length !== 1) throw new Error(`${name}: expected one hand-held phone photograph (no-writing-sc), found ${hits.length}`);
    b = b.replace(re, (m, tag, style) => `${tag}<div class="lx-no-writing-image stargo-nw-screen" style="${style}"><div class="stargo-nw-frame">${motionHost('feed', lang, 'stargo-nw-art')}</div></div>`);
  }
  b = b.replace(/<div([^>]*)class="([^"]*\blx-gradient-section\b[^"]*)"/, '<div id="lx-more"$1class="$2"');
  b = b.replace(/<div class="lx-cta-wrapper">/, '<div id="lx-evolution" class="lx-cta-wrapper">');
  b = b.replace('class="lx-sitcky-section"', `id="${name === 'intelligence' ? 'lx-ontology' : 'lx-teams'}" class="lx-sitcky-section"`);
  if (!b.includes('id="lx-more"') || !b.includes('id="lx-evolution"')) throw new Error(`${name}: anchor ids`);
  if (/Lifelogx|Tomato|lifelog/i.test(b)) throw new Error(`${name}: template brand survives`);
  // V6 §7: the page explains the layer in business terms. The architecture
  // labels it used to lead with must not come back through any slot.
  {
    const jargon = b.match(/企业本体|前置部署|调度中枢|自我进化|提示词|模型权重|Ontology|Embedded FDE|Orchestrator|Evolution|model weights|\bprompts?\b/);
    if (jargon) throw new Error(`${name}: architecture wording "${jargon[0]}" is back on the page`);
  }
  // the phone scenes: their styles after the page's own, their scripts at the end of the page
  const mo = motionAssets(['feed', 'squad', 'improve']);
  const FUSION = '<link href="css/stargo-fusion.css" rel="stylesheet" type="text/css"/>';
  const html = inMonoShell(b + bigMark() + '<script src="js/stargo-anchor-glide.js" defer></script>' + mo.js, ['lifelogx.lx.css', 'stargo-fusion.css']).replace('<body ', '<body class="lx-page" ');
  if (html.split(FUSION).length !== 2) throw new Error(`${name}: expected one stargo-fusion.css link`);
  return html.replace(FUSION, `${FUSION}\n${mo.css}`);
}
PAGES['intelligence.html'] = (lang) => lxPage(C.LX_INTELLIGENCE, lang, 'intelligence');
/* ---- workforce.html — lifelogx feature page ----------------------------
   Intelligence keeps the Lifelogx homepage. The workforce page is built from the
   Lifelogx *feature* page instead, so the two no longer share a layout: a hero of
   floating role cards, a capability section, the answers block and the article
   strip, all with the template's own imagery and interactions. */
PAGES['workforce.html'] = (lang) => {
  const t = (p) => (typeof p === 'string' ? p : p[lang]);
  const W = C.LX_FEATURE_WORKFORCE;
  const { fn: s } = makeSub('workforce');
  let b = frag('lx-feature.html');

  /* hero */
  b = s(b, '>Think it once<', `>${t(W.heroPink)}<`, { count: 1 });
  b = s(b, '>Remember it forever<', `>${t(W.heroWhite)}<`, { count: 1 });
  /* V7-LX: a figure keeps the Chinese word after it on its line (「288 个」,
     「288 指」); the lede breaks only at punctuation and spaces there
     (css/stargo-fusion.css V7-LX), so the space after a figure became a line
     end: 「…也不是 288」/「个相同的…」. The space before the figure still breaks. */
  b = s(b, 'Each feature focuses on reducing friction between thought and action.', lang === 'zh' ? t(W.heroDesc).replace(/(\d) (?=[\u3400-\u9fff])/g, '$1\u00a0') : t(W.heroDesc), { count: 1 });
  b = s(b, '>Download<', `>${t(W.heroButton)}<`);

  /* The five role cards, repeated once for the marquee loop. They are examples
     (V6 §6.1): the grey label that was the template's "Views" says so on every
     card, so all five roles must carry the same label, and the figure slot
     carries the role group. The collage card in the desktop item below is a
     sixth example with its own group, and it shares the fifth card's template
     figure (125.5M), so it is written first, inside its own element, before
     the marquee's figures are replaced two by two. It also gets a class of its
     own: its name, 「报告 AI 员工」, wraps to two lines on a phone, and
     css/stargo-fusion.css (V6-D) parks that taller panel lower there. */
  if (W.roles.length !== 5) throw new Error(`workforce: the marquee has five role cards, copy has ${W.roles.length}`);
  for (const r of W.roles) {
    if (t(r.dept) !== t(W.roles[0].dept)) throw new Error(`workforce: role "${t(r.name)}" is labelled "${t(r.dept)}", the others "${t(W.roles[0].dept)}"`);
  }
  if (lang === 'zh' && t(W.roles[0].dept) !== '岗位') throw new Error('workforce: the role cards must be labelled 岗位 (V6 §6.1)');
  {
    const card = findByClass(b, 'a', 'lx-organized-mind-card');
    if (!card) throw new Error('workforce: the collage role card (.lx-organized-mind-card) is gone');
    let inner = s(card.text, '<div class="lx-text-size-tiny">125.5M</div>', `<div class="lx-text-size-tiny">${t(W.extraRole.owns)}</div>`, { count: 1 });
    inner = s(inner, 'class="lx-organized-mind-card w-inline-block"', 'class="lx-organized-mind-card lx-v6-collage-card w-inline-block"', { count: 1 });
    b = b.slice(0, card.start) + inner + b.slice(card.end);
  }
  /* V7-LX: a Chinese role name keeps 「AI 员工」 together (a `.stargo-keep`
     span, white-space: nowrap), so a name that wraps in its card reads 「市场研究」/「AI 员工」, not
     「市场研究 AI 员」/「工」 (768 and the collage card at 390). */
  const roleName = (name) => (lang === 'zh' ? t(name).replace(/ AI 员工$/, ' <span class="stargo-keep">AI 员工</span>') : t(name));
  const NAMES = ['Philip', 'Arlene', 'Marjorie', 'Collen', 'Greg'];
  const FIGURES = ['99.6M', '88.3', '16.2M', '73.7M', '125.5M'];
  NAMES.forEach((person, i) => {
    b = s(b, `<div class="lx-name-text">${person}</div>`, `<div class="lx-name-text">${roleName(W.roles[i].name)}</div>`, { count: 2 });
  });
  FIGURES.forEach((fig, i) => {
    b = s(b, `<div class="lx-text-size-tiny">${fig}</div>`, `<div class="lx-text-size-tiny">${t(W.roles[i].owns)}</div>`, { count: 2 });
  });
  b = s(b, '<div class="lx-text-size-tiny lx-text-color-grey">Views</div>',
    `<div class="lx-text-size-tiny lx-text-color-grey">${t(W.roles[0].dept)}</div>`, { count: 11 });
  /* The role cards' pictures: the owner's photographs D01–D06 since
     2026-10-21 (tools/replaceables.mjs WORKFORCE_ROLES, by the lifelogx
     picture each card showed): the five marquee cards, their five copies in
     the loop's second holder (or the old picture comes back as the loop
     turns) and the collage card. The card, its 1 : 1.28 box and the
     picture's `object-fit: cover` are the template's; the crop point is in
     the "pages" block of css/stargo-fusion.css. The alt is a marker that
     tools/editorial-images.mjs replaces with the photograph's own sentence.
     The marquee is this page's first screen, so its pictures load with the
     page; the collage card further down keeps lazy loading. */
  /* lane people (2026-10-23, owner: 「图片改成代码」): the photographs above no
     longer ship. Each marquee card draws its role at work as a STATIC code card
     (tools/code-art-people.mjs roleCard; it keeps the picture's
     .lx-feature-hero-image box, so the card, its hover panel and the marquee
     are unchanged), and the collage card is the 'deskReport' scene: a mini web
     desktop where the 报告 AI 员工 drafts the weekly report and stops at
     待你确认. WORKFORCE_ROLES keeps the photographs' names so a line puts
     them back. */
  {
    const COLLAGE = '694277bf9dc048830e6fca2e';
    if (Object.keys(WORKFORCE_ROLES).length !== 6 || W.roles.length !== ROLE_CARDS) throw new Error('workforce: five role cards and the collage card');
    let n = 0;
    b = b.replace(/<a\b[^>]*class="lx-feature-hero-card lx-_(\d) w-inline-block"[^>]*>[\s\S]*?<\/a>/g, (card, k) => {
      const i = Number(k) - 1;
      if (!card.includes(roleName(W.roles[i].name))) throw new Error(`workforce: role card ${k} no longer names ${t(W.roles[i].name)}`);
      let m = 0;
      let out = card.replace(/<img\b[^>]*class="lx-feature-hero-image"[^>]*>/g, () => { m++; return roleCard(i, lang, t(W.roles[i].name)); });
      if (m !== 1) throw new Error(`workforce: role card ${k} should hold one picture, found ${m}`);
      // the hover chip names the app the role works in, not a social network (roleChip)
      m = 0;
      out = out.replace(/<img\b[^>]*class="lx-social-media-logo[^"]*"[^>]*>/g, () => { m++; return roleChip(i, lang); });
      if (m !== 1) throw new Error(`workforce: role card ${k} should hold one hover logo, found ${m}`);
      n++;
      return out;
    });
    if (n !== 10) throw new Error(`workforce: expected the five role cards twice (10), found ${n}`);
    let c = 0;
    b = b.replace(/<img\b[^>]*>/g, (tag) => {
      if (!tag.includes(`/${COLLAGE}_`)) return tag;
      if (!/\bclass="lx-feature-hero-image"/.test(tag)) throw new Error('workforce: the collage picture is no longer a .lx-feature-hero-image');
      c++;
      return motionHost('deskReport', lang, 'lx-feature-hero-image sg-mo-desk');
    });
    if (c !== 1) throw new Error(`workforce: expected one collage picture, found ${c}`);
    b = b.replace(/(data-sg-scene="deskReport"(?:(?!<\/a>)[\s\S])*?)<img\b[^>]*class="lx-social-media-logo[^"]*"[^>]*>/, (_, pre) => pre + roleChip('desk', lang));
    if (b.includes('lx-social-media-logo"') || /class="lx-social-media-logo /.test(b)) throw new Error('workforce: a social-network logo survives on a card');
  }
  // the template's cards link to the studio's own social accounts
  b = b.replace(/href="https:\/\/(?:www\.)?(?:linkedin|instagram|facebook|x|twitter|tiktok|youtube)\.com[^"]*"/g, 'href="contact.html"');
  // the fifth card and the panel button are placeholders in the template
  b = b.split('href="#"').join('href="contact.html"');

  /* The pink panel: what a role is, how work is handed to a team, and the
     browser desktop it happens in (M10, M14). The panel heading gets a class
     so the Chinese page can keep it from breaking inside a phrase
     (css/stargo-fusion.css, V6-D). */
  b = s(b, 'class="lx-heading-style-h3 lx-bold-black-text">Here is what you can get done with Us<',
    `class="lx-heading-style-h3 lx-bold-black-text lx-v6-panel-title">${t(W.doTitle)}<`, { count: 1 });
  [['Interaction', 'Instantly find what you need dates, notes, or activities without digging around.'],
   ['Conversation', 'Chat freely with your AI, your friends, or even your thoughts.'],
   ['Organized Mind', 'Stay on top of everything with a clear overview of your world.']]
    .forEach(([title, text], i) => {
      b = s(b, `>${title}<`, `>${t(W.abilities[i].title)}<`, { count: 1 });
      b = s(b, text, t(W.abilities[i].text), { count: 1 });
    });
  ['See priorities at a glance', 'Track projects and people', 'Stay focused on what matters', 'Keep distractions out']
    .forEach((line, i) => { b = s(b, line, t(W.bullets[i]), { count: 1 }); });

  /* the two feature cards over the pink panel */
  b = s(b, '>Your Best Friend AI<', `>${t(W.cardA.title)}<`);
  b = s(b, 'More than an assistant—it’s the friend who listens, remembers, and keeps life simple.', zhTail(t(W.cardA.text), lang));
  b = s(b, '>Memory That Sticks<', `>${t(W.cardB.title)}<`);
  b = s(b, 'From quick notes to deep thoughts, nothing slips through the cracks.', t(W.cardB.text));

  /* The three stacked cards: the team scenario in M11's order, each card
     labelled an illustration with its step number (V6 §6.3).
     V7-LX: the label's last word, the dot and the number never part (no-break
     spaces): "Illustrative scenario" / "· 01" at 320. English headings are
     written as clauses, one `.lx-v7-clause` span each (inline-block,
     css/stargo-fusion.css V7-LX), so a heading breaks at its comma first:
     "Check the results," / "then a person decides" instead of a lone
     "decides" (768-1920). */
  const clauses = (text) => (lang === 'en' && text.includes(', ')
    ? text.split(/(?<=,) /).map((c) => `<span class="lx-v7-clause">${escapeHtml(c)}</span>`).join(' ')
    : escapeHtml(text));
  if (W.answersCards.length !== 2) throw new Error('workforce: two rotating cards follow the stacked one');
  [['Ready‑made features your usersalready expect.', W.stackedCard],
   ['Chatting on the fly with your AI companion', W.answersCards[0]],
   ['Quickly capture and share ideas', W.answersCards[1]]]
    .forEach(([orig, copy], i) => {
      b = s(b, `<h4 class="lx-heading-style-h4">${orig}</h4>`,
        `<div class="lx-subtext lx-v6-scene-label">${escapeHtml(t(W.sceneLabel)).replace(/ (?=[^ ]*$)/, '\u00a0')}\u00a0·\u00a00${i + 1}</div>`
        + `<h4 class="lx-heading-style-h4">${clauses(t(copy))}</h4>`, { count: 1 });
    });
  /* The second card's picture was two chat bubbles with English words painted
     into the image ("That's correct", "Ok"), on both language pages. The
     bubbles are now page text — what the roles say to each other (P04) —
     beside the template's own text-free blob, which the icon loops on the
     other two cards already use. Same holder, same place in the card; the
     arrangement is css/stargo-fusion.css, V6-D. */
  {
    const bubbles = b.match(/<img\b[^>]*6942c7318ab7f0a234efab41_Group%2034\.png[^>]*>/g) ?? [];
    if (bubbles.length !== 1) throw new Error(`workforce: expected the one chat-bubble picture in the second card, found ${bubbles.length}`);
    if (W.chat.length !== 3) throw new Error('workforce: the second card carries P04\'s three messages');
    const BLOB = 'assets/6929b6c693cb856e01ef7c05/6942c685459bddbfc09cab06_Vector%20(7).png';
    if (!b.includes(`src="${BLOB}"`)) throw new Error('workforce: the blob artwork the chat reuses is no longer in the icon loops');
    b = s(b, bubbles[0], `<div class="lx-v6-chat"><img src="${BLOB}" loading="lazy" alt="" class="lx-v6-chat-blob"/>`
      + `<div class="lx-v6-chat-lines">${W.chat.map((m) => `<p class="lx-v6-chat-line">${escapeHtml(t(m))}</p>`).join('')}</div></div>`, { count: 1 });
  }
  /* The confirmation card and the team paragraph's heading were one template
     string in two spellings; they now say different things: the note beside
     the desktop item names the desktop, the heading closes the scenario. */
  b = s(b, '>An online account that means business<', `>${t(W.phoneTitle)}<`, { count: 1 });
  b = s(b, '<h3 class="lx-heading-style-h3">An online account thatmeans business</h3>',
    `<h3 class="lx-heading-style-h3 lx-v6-team-title">${t(W.teamTitle)}</h3>`, { count: 1 });
  b = s(b, '>Easy day-to-day banking<', `>${t(W.phoneSub)}<`, { count: 1 });
  b = s(b, 'Easy day-to-day banking: local IBAN, freeMastercards, instant &amp; international transfers,financing solutions. All included in your plan.', t(W.answersBody), { count: 1 });
  b = s(b, '<div class="lx-name-text">Dancing for you</div>', `<div class="lx-name-text">${roleName(W.extraRole.name)}</div>`, { count: 1 });

  /* The display line behind the cards. The template left it unbalanced (its
     own four words never needed it); the class lets the Chinese page balance
     its two five-character halves (css/stargo-fusion.css, V6-D). */
  b = s(b, '<div class="lx-big-text-on-gradient">All your answers here</div>',
    `<div class="lx-big-text-on-gradient lx-v6-team-display">${t(W.answersTitle)}</div>`, { count: 1 });
  ['CARDS', 'transfers', 'financing'].forEach((tab, i) => { b = s(b, `>${tab}<`, `>${t(W.answerTabs[i])}<`, { count: 1 }); });
  b = s(b, '>Get the app<', `>${t(W.answersButton)}<`);
  /* The team scenario is where capabilities #story-6 sends 「看团队协作」
     (V6 §12: a details link lands on its topic). */
  b = s(b, 'class="lx-section lx-answers-card-section-holder"', 'id="lx-team" class="lx-section lx-answers-card-section-holder"', { count: 1 });

  /* The ten role groups (V6 §6.2), the one block this page adds. It goes after
     the pink panel — after 「有岗位的 AI」, before the team scenario — and it
     is the template's own careers list from its About page (lx-about.html:
     .lx-careers_sticky-grid, a sticky heading beside .lx-careers_01-list), in
     the page's standard .lx-section shell. Rows are <div>s, not the template's
     <a>s: a role group is not a link. Every row shows the group and its count,
     which is what a phone keeps when the grid folds to one column. No IX
     attribute: the block is static, so nothing about the page's animation
     timeline changes. */
  {
    const R = C.WORKFORCE_ROLE_GROUPS;
    if (R.groups.length !== 10) throw new Error(`workforce: V6 §6.2 lists ten role groups, copy has ${R.groups.length}`);
    const sum = R.groups.reduce((n, g) => n + g.count, 0);
    if (!R.groups.every((g) => Number.isInteger(g.count) && g.count > 0)) throw new Error('workforce: every role group needs a positive whole count');
    if (sum !== R.total.count) throw new Error(`workforce: the role groups add up to ${sum}, the total row says ${R.total.count}`);
    if (R.total.count !== 288) throw new Error(`workforce: the role directory is 288 roles (V5 M10, V6 §6.2); the table totals ${R.total.count}`);
    if (R.titleChunks.zh.join('') !== '十类岗位，一个可按任务组织的数字团队。') throw new Error('workforce: the role-group heading is no longer P04\'s');
    if (!t(R.note).includes('288')) throw new Error('workforce: the note under the total must say what 288 counts');
    if (R.titleChunks.en.length !== 2) throw new Error('workforce: the English role-group heading is P04\'s two sentences, one chunk each');
    const title = lang === 'zh'
      ? R.titleChunks.zh.map(escapeHtml).join('<wbr>')
      : R.titleChunks.en.map((c) => `<span class="lx-v6-roster-chunk">${escapeHtml(c)}</span>`).join(' ');
    /* M10's five steps. The space before each arrow becomes a no-break space,
       so a line can end on "→" but never begin with one. */
    const steps = t(R.flow).split(' → ');
    if (steps.length !== 5) throw new Error(`workforce: the role-group flow is M10's five steps joined by " → ", found ${steps.length}`);
    const flow = steps.map(escapeHtml).join('&nbsp;→ ');
    const row = (name, count, extra = '') => `<div class="lx-careers_01-item lx-v6-roster-row${extra}" role="listitem">`
      + `<div class="lx-careers-item-name"><div>${escapeHtml(t(name))}</div></div>`
      + `<div class="lx-careers-item-name lx-v6-roster-count"><div>${count}</div><div class="lx-careers-text">${escapeHtml(t(R.unit))}</div></div></div>`;
    const block = '<div id="lx-role-groups" class="lx-careers_wrapper lx-v6-roster"><div class="lx-section"><div class="lx-padding-global">'
      + '<div class="lx-container-medium"><div class="lx-padding-section-medium"><div class="lx-careers_sticky-grid">'
      + '<div class="lx-grid-content"><div class="lx-sticky-content"><div class="lx-header-container-left"><div class="lx-text-align-left">'
      + `<h2 class="lx-heading-style-h2 lx-v6-roster-title">${title}</h2>`
      + `<p class="lx-careers-text lx-v6-roster-intro">${escapeHtml(t(R.intro))}</p>`
      + `<p class="lx-careers-text lx-v6-roster-flow">${flow}</p>`
      + '</div></div></div></div>'
      + '<div class="lx-grid-content"><div class="lx-careers_01-list" role="list">'
      + R.groups.map((g) => row(g.name, g.count)).join('')
      + row(R.total.name, R.total.count, ' lx-v6-roster-total')
      + `</div><p class="lx-careers-text lx-v6-roster-note">${escapeHtml(t(R.note))}</p></div>`
      + '</div></div></div></div></div></div>';
    const AT = '<div data-w-id="dc3f430b-880a-bd0a-232f-0f7008c64b95" class="lx-gradient-anim-holder-feature">';
    b = s(b, AT, block + AT, { count: 1 });
    const pos = { block: b.indexOf('id="lx-role-groups"'), panel: b.indexOf('lx-capabilites-section-bg'), cards: b.indexOf('lx-answers-card-section') };
    if (!(pos.panel < pos.block && pos.block < pos.cards)) throw new Error(`workforce: the role groups must sit between the pink panel and the team cards (${JSON.stringify(pos)})`);
  }

  /* the article strip: our own posts */
  b = s(b, '>Stories<', `>${t(W.storiesTitle)}<`);
  b = s(b, '>we write and share<', `>${t(W.storiesSub)}<`);
  /* Since 2026-10-23 the three cards draw their article's cover in code
     (tools/blog-art.mjs, the 1:1 'card' slot), like the blog index and the
     articles; the owner's photographs B01–B03 (WORKFORCE_BLOG_COVERS,
     2026-10-21) are no longer placed. */
  b = blogCards(b, 'lx-blog-list', 'lx-blog-item', POSTS.slice(0, 3), lang, { ...LX_CARD, art: 'card' });

  // The template's big square tile has "2.4M" painted into the artwork: a follower
  // count we have no basis for. Since 2026-10-23 a code-drawn scene takes the
  // picture's place in its frame (W.tile.motion, tools/motion-scenes.mjs), and
  // the page loads that scene's files below.
  {
    let n = 0;
    b = b.replace(/<img\b[^>]*6942c157beb8f897be077c01_Group[^>]*>/g, (tag) => {
      if (!/class="lx-feature-grid-image"/.test(tag)) throw new Error('workforce: the 2.4M tile picture lost its lx-feature-grid-image class');
      n++;
      return motionHost(W.tile.motion, lang, `sg-mo-${W.tile.motion}-tile`);
    });
    if (n !== 1) throw new Error(`workforce: expected one 2.4M tile picture, found ${n}`);
  }

  b = b.replace(/alt="Lifelogx[^"]*"/g, 'alt=""');
  b = b.replace(/<div([^>]*)class="([^"]*\blx-section\b[^"]*)"/, '<div id="lx-roles"$1class="$2"');
  {
    const leftovers = [/Lifelogx/i, /Philip/, /Arlene/, /Marjorie/, /Collen/, /Greg/, /99\.6M/, />Views</, /Tomato/i,
      /Ready‑made/, /AI companion/i, /online account/i, /day-to-day banking/i, /Dancing for you/, /Organized Mind/, /your world/i]
      .filter((re) => re.test(b)).map((re) => String(re));
    if (leftovers.length) throw new Error(`workforce: template copy survives: ${leftovers.join(', ')}`);
  }
  const motion = motionAssets([W.tile.motion, 'deskReport']); // deskReport: lane people
  const page = inMonoShell(b + bigMark(), ['lifelogx.lx.css', 'stargo-fusion.css']).replace('<body ', '<body class="lx-page" ');
  /* inMonoShell links css/ files by name; the scene's sheets go after the
     page's own, and its scripts (the scene, then the engine) before </body>. */
  const fusion = '<link href="css/stargo-fusion.css" rel="stylesheet" type="text/css"/>';
  if (page.split(fusion).length !== 2 || page.split('</body>').length !== 2) throw new Error('workforce: cannot place the motion scene\'s files');
  return page.replace(fusion, `${fusion}\n${motion.css}`).replace('</body>', `${motion.js}</body>`);
};

/* ---- about.html — lifelogx about page ---------------------------------- */
PAGES['about.html'] = (lang) => {
  const t = (p) => (typeof p === 'string' ? p : p[lang]);
  const A = C.ABOUT;
  const { fn: s } = makeSub('about');
  let b = frag('lx-about.html');
  b = s(b, '>Our approach<', `>${t(A.eyebrow)}<`);
  b = s(b, '>Simple tools for real thinking<', `>${t(A.title)}<`);
  b = s(b, 'We’re building tools that turn everyday conversations into clear, usable notes — so ideas don’t get lost and thinking feels effortless.', t(A.desc));
  // A bare <a>Label</a>: setLink only relabels wrapped labels, so replace the whole link.
  b = s(b, '<a href="contact.html" class="lx-button lx-is-secondary w-button">Download</a>', `<a href="${A.button.href}" class="lx-button lx-is-secondary w-button">${t(A.button.label)}</a>`, { count: 1 });
  // Four circles: the template's four named people → four AI-employee roles with the template's illustrated avatars.
  [['Lina Elsen', '6943d80451564405defffaed_Vibrant'], ['Amira Brik', '6943d80f46f426e739f71ec5_Stylish'], ['Mila Eron', '6943d84a7b3093c6e962c7dd_Futuristic'], ['Oren Solis', '6943d8308925855adc2bcb5c_Stylish']]
    .forEach(([person, key], i) => { b = s(b, `>${person}<`, `>${escapeHtml(t(A.circles[i].label))}<`, { count: 1 }); b = swapImg(b, key, A.circles[i].image); });
  b = swapImg(b, '6943f43d1ea90943e43a09be_Rectangle', A.bigImage.src, { alt: t(A.bigImage.alt) });
  b = s(b, '>Our Story<', `>${t(A.storyTitle)}<`);
  b = setInner(b, '<div class="lx-about-rich-text w-richtext">', t(A.story).trim());
  ['Prioritize customers in everything you do.', 'Own your part, get things done.', 'Always do what’s right, and respect people.'].forEach((x, i) => { b = s(b, x, t(A.values[i]), { count: 1 }); });
  b = s(b, '>We want to work with you<', `>${t(A.startTitle)}<`);
  [['Product Design', 'Remote | Full Time'], ['Web Developer', 'NYC | Full Time'], ['Data Analyst', 'Chicago | Part Time'], ['UX Researcher', 'San Francisco | Contract'], ['Marketing Specialist', 'Remote | Full Time']]
    .forEach(([job, place], i) => { b = s(b, `<div>${job}</div>`, `<div>${t(A.starts[i].name)}</div>`, { count: 1 }); b = s(b, `>${place}<`, `>${t(A.starts[i].sub)}<`, { nth: 0 }); });
  b = s(b, '<a href="#" class="lx-careers_01-item w-inline-block">', '<a href="contact.html" class="lx-careers_01-item w-inline-block">', { count: 5 });
  b = b.replace(/alt="Lifelogx[^"]*"/g, 'alt=""');
  if (/Lifelogx|Lina Elsen|Amira|Mila Eron|Oren|Full Time|Part Time|Contract<|>Download</.test(b)) throw new Error('about: template copy survives');

  /* The page the owner asked for (2026-09-10): 「about页面也拿cinery模版替换成我们
     现有的about模版，仅改变文字」, with its composition chosen on 2026-09-15:
     「介绍带 + 项目网格 + 评价」.

     cinery ships no About page — only index.html and pricing.html — so the
     three blocks below are cut from its HOME page, which is where its
     introduction band, its work grid and its testimonial band live.

     The Lifelogx page above is still built, and deliberately: every assertion
     it makes about that template keeps running, so a donor re-cut fails here
     rather than silently in some later release. What it can no longer do is
     carry copy cinery has no slot for — `ABOUT.storyTitle`/`story`,
     `ABOUT.values` and `ABOUT.startTitle`/`starts` are drawn by none of the
     three blocks. That is a real content loss, the owner has been told which
     entries it costs, and they stay in copy.mjs so the swap destroys nothing
     and putting them back is one block away. */
  void b;
  const aboutBody = [
    // The brand film opens the page (owner, 2026-10-24 13:55 UTC: 「…放到关于页面的第一个板块全屏播放」); the introduction card follows it.
    filmSection(lang, 'intro'),
    // A01 → code (2026-10-24): the plant at dawn under the introduction card (tools/code-art-atmos.mjs 'plant')
    renderBlock('cn-about', lang).replace('<div class="cn-about">', '<div class="cn-about" id="intro">').replace('<div class="cn-intro-background">', () => `<div class="cn-intro-background">${plantHost(lang)}`),
    renderBlock('cn-about-projects', lang),
    /* cn-about-reviews (stock-portrait scenario slider) withdrawn 2026-12-08:
       without its scenario labels it would read as customer reviews. */
  ].join('\n');

  const aboutSheets = [...new Set(Object.values(DONORS).map((d) => d.sheet))]
    .filter((f) => existsSync(`${SITE}/css/${f}`));
  if (!aboutBody.includes('data-sg-scene="plant"')) throw new Error('about: the introduction band lost its code-drawn plant');
  if (!aboutBody.includes('<div class="cn-about" id="intro">') || !aboutBody.startsWith('<section class="sg-film"')) throw new Error('about: the brand film must open the page and hand over to #intro');
  const aboutMotion = motionAssets(['plant']);
  let out = inMonoShell(aboutBody + bigMark(), [...aboutSheets, 'donor-fonts.css', 'lifelogx.lx.css', 'stargo-fusion.css', 'stargo-motion.css', 'stargo-motion-atmos.css', FILM_CSS])
    .replace('<body ', '<body class="stargo-dark-page" ')
    .replace('</body>', `<script src="${FILM_JS}" defer></script><script src="js/stargo-video-defer.js" defer></script><script src="js/capability-blocks.js" defer></script>${aboutMotion.js}</body>`);   // keep </body>: tools/chrome.mjs attaches the forms and tabs scripts in front of it

  /* The projects band is four of cinery's own case-study clips — the owner
     asked for them back on 2026-09-15 (「恢复原模版」) after a still-image
     version. They are `<video autoplay loop muted playsinline>` with no
     `preload`, so a browser takes the first playable source and starts it while
     the page is still parsing: measured, 4 posters + 4 mp4 = 4,193,766 bytes
     fetched before the reader has scrolled anywhere near the band, on a page
     that previously fetched almost nothing.

     This is the same mechanism the capability page already uses for cinery's
     27-card break band, applied here for the same reason. It changes no
     element, class, interaction id, poster or frame — the clips are the
     template's clips, drawn exactly as the template draws them; the url simply
     waits in `data-src` until js/stargo-video-defer.js restores it as the band
     comes near. One line to delete if the owner would rather they load at
     once.

     Since 2026-10-21 the four tiles show the owner's photographs instead
     (tools/blocks/cn-about-projects.mjs, ABOUT_CASE_STILLS), so the band
     carries no clip and both rewrites below find nothing in it; they stay so
     a clip put back is deferred again. */
  {
    const sources = (out.match(/<source /g) ?? []).length;
    out = out.replace(/<video\b[^>]*>[\s\S]*?<\/video>/g, (v) => (v.includes('<source ') ? v
      .replace('<video', '<video data-defer')
      .replace(/\spreload="[^"]*"/, ' preload="none"')
      .replace(/(<source[^>]*?)\ssrc=/g, '$1 data-src=') : v));
    if (sources && !(out.match(/<source[^>]* data-src=/g) ?? []).length) {
      throw new Error('about: the projects clips were not deferred');
    }

    /* Deferring `<source src>` alone did NOT work here, and the measurement
       said so: with only that in place the live page still fetched 5.66 MB of
       video before the reader had scrolled, and the DOM showed four sources
       deferred and four live. The four live ones were put back by Webflow's
       own `w-background-video` runtime, which reads the wrapper's
       `data-video-urls` on init and sets a source itself — so the component
       re-added exactly what the build had just taken away.

       Renaming the attribute is what actually stops it: the runtime looks for
       `data-video-urls`, finds nothing, and leaves the element alone, so the
       `<video>` plays from its own two `<source>` children — which are the ones
       js/stargo-video-defer.js restores when the band comes near. The clips,
       their posters, the box, its classes and the hover are all untouched; the
       only thing that changes is who decides when the file is fetched.

       The poster attribute is deliberately left alone: the four posters are
       138,816 bytes in total and they are what the reader sees until the clip
       arrives. */
    const wrappers = (out.match(/\sdata-video-urls=/g) ?? []).length;
    out = out.replace(/\sdata-video-urls=/g, ' data-defer-video-urls=');
    if (wrappers && (out.match(/\sdata-video-urls=/g) ?? []).length) {
      throw new Error('about: a data-video-urls survived, Webflow will fetch the clip eagerly');
    }
  }
  /* lane people (2026-10-23): the four AI-employee tiles are code-drawn scenes
     (tools/code-art-people.mjs); load the files of every scene on the page, once. */
  out = withSceneAssets(out);
  return out;
};

/* ---- blog.html — lifelogx blog index ------------------------------------ */
const LX_CARD = { image: 'lx-blog-image', title: 'lx-blog-title', description: 'lx-blog-description', sizes: '(max-width: 767px) 100vw, (max-width: 991px) 50vw, 33vw' };
/* The blog index and the articles' 「更多文章」 lists draw each article's
   cover in code since 2026-10-23 (tools/blog-art.mjs, the 1:1 'card' slot);
   the cover photographs B01–B07 (tools/replaceables.mjs BLOG_COVERS,
   2026-10-21) are no longer placed. */
const LX_ART_CARD = { ...LX_CARD, art: 'card' };
PAGES['blog.html'] = (lang) => {
  const t = (p) => (typeof p === 'string' ? p : p[lang]);
  const { fn: s } = makeSub('blog');
  let b = frag('lx-blog.html');
  /* The hero (V5 P09): the headline, then the one sentence that says what these
     articles are for.

     The headline breaks after its comma on the Chinese page, and only there.
     Chinese headings are balanced (css/stargo-fusion.css, `text-wrap: balance`
     on `.lx-scope .lx-heading-style-h1`), and balance treats every character
     as a break point: it evened this one into 「把 AI 放进真实业」/「务，看懂每一步。」
     at every width from 390 to 1920, splitting 业务 across the lines. The break
     keeps the two clauses whole. Where the first clause is wider than the
     measure (≤479, at 2.7rem) balance still evens that clause alone — 「把 AI
     放进」/「真实业务，」 over 「看懂每一步。」 — so no width splits a word. The
     English heading has spaces to break at and gets no <br>; its balance rule
     is the V6-G block in css/stargo-fusion.css.

     The paragraph is the template's own description pair — the
     `.lx-feature-description-holder` > `.lx-text-size-regular` that the
     Lifelogx about hero puts under its <h1> (tools/fragments/lx-about.html) —
     placed inside `.lx-blog-title-big`, which is already a centred column. Its
     spacing is the V6-G rule in css/stargo-fusion.css. One element, no new
     class of type, and the card grid below is untouched. */
  const heading = escapeHtml(t(BLOG_UI.heading));
  const headingHtml = lang === 'zh' ? heading.replace('，', '，<br/>') : heading;
  if (lang === 'zh' && (headingHtml.match(/<br\/>/g) ?? []).length !== 1) {
    throw new Error('blog: the Chinese heading must carry exactly one full-width comma to break after');
  }
  /* The intro may carry <wbr> (tools/blog.mjs BLOG_UI): the Chinese one is
     drawn keep-all, and those are its break points inside long phrases. */
  const intro = escapeHtml(t(BLOG_UI.intro)).replace(/&lt;wbr&gt;/g, '<wbr>');
  b = s(b, '>Discover Our Featured Stories</h1></div>', `>${headingHtml}</h1><div class="lx-feature-description-holder stargo-blog-intro"><div class="lx-text-size-regular">${intro}</div></div></div>`, { count: 1 });
  b = blogCards(b, 'lx-blog-list', 'lx-blog-item', POSTS, lang, LX_ART_CARD);
  /* Every card draws its cover in code: nothing for the first row to load
     (it loaded its three photographs eagerly until 2026-10-23). */
  if ((b.match(/class="lx-blog-image sgcv /g) ?? []).length !== POSTS.length || /<img\b[^>]*class="lx-blog-image"/.test(b)) throw new Error('blog: every card draws its cover');
  b = b.replace(/alt="Lifelogx[^"]*"/g, 'alt=""');
  if (/Lifelogx|Companion|Moments in Motion|Conversational AI/.test(b)) throw new Error('blog: template copy survives');
  return inMonoShell(b + bigMark(), ['lifelogx.lx.css', 'stargo-fusion.css']).replace('<body ', '<body class="lx-page" ');
};

/* ---- blog/<slug>.html — lifelogx article page --------------------------- */
function postPage(post, lang) {
  const t = (p) => (typeof p === 'string' ? p : p[lang]);
  const { fn: s } = makeSub(`post:${post.slug}`);
  let b = frag('lx-post.html');
  // Lists first (they repeat the template's title), then the title itself.
  b = blogCards(b, 'lx-blog-list', 'lx-blog-item', others(post, 3), lang, LX_ART_CARD);
  {
    const list = findByClass(b, 'div', 'lx-related-list');
    if (!list) throw new Error('post: related list');
    const items = others(post, 5).map((p) => `<a role="listitem" href="${postPath(p)}" class="lx-related-item w-dyn-item"><div class="lx-text-size-regular">${escapeHtml(t(p.title))}</div><div class="lx-text-size-small lx-text-size-grey">${escapeHtml(t(p.description))}</div></a>`).join('');
    b = b.slice(0, list.start) + list.text.replace(/>[\s\S]*<\/div>$/, `>${items}</div>`) + b.slice(list.end);
  }
  // The heading, in phrases on the Chinese page (tools/blog.mjs titleHtml says why).
  b = s(b, '>How AI Companions Can Transform Your Life<', `>${titleHtml(post, lang, escapeHtml)}<`, { count: 1 });
  b = s(b, '>Related Items<', `>${t(BLOG_UI.related)}<`, { count: 1 });
  b = s(b, '>More from blog<', `>${t(BLOG_UI.more)}<`, { count: 1 });
  /* The hero cover is drawn in code since 2026-10-23 (tools/blog-art.mjs,
     the 3:2 'hero' slot): a labelled image (role="img" and a sentence saying
     it is an illustration and what it shows) in the template picture's box,
     with its class, data-w-id and start state. It replaced the cover
     photograph (tools/replaceables.mjs BLOG_COVERS, 2026-10-21), so the
     first screen has no picture to wait for. The article still shares its
     assets/blog/ cover (og:image, BlogPosting image). */
  {
    let hit = 0;
    b = b.replace(/<img\b[^>]*6945522d9e13fa6b32ace3c9_Futuristic[^>]*>/g, (tag) => { hit++; return coverFor(post, lang, 'hero', tag); });
    if (hit !== 1 || !/class="lx-blog-image lx-details sgcv /.test(b)) throw new Error(`post ${post.slug}: hero cover`);
  }
  {
    // The rich-text block carries the interaction's initial state inline (opacity 0, data-w-id): keep its tag, replace its content.
    // renderBody() prints the answer paragraph, the 「要点速览」 takeaways, the
    // sections and charts, and the 「常见问题」 FAQ (the FAQPage structured data
    // in tools/chrome.mjs reads the same pairs). `stargo-post` scopes the V7-BLOG
    // rules in css/stargo-fusion.css to article bodies.
    const rich = findByClass(b, 'div', 'lx-text-rich-text');
    if (!rich) throw new Error('post: rich text block');
    const open = rich.text.slice(0, rich.text.indexOf('>') + 1).replace('class="lx-text-rich-text ', 'class="lx-text-rich-text stargo-post ');
    if (!open.includes('stargo-post')) throw new Error('post: rich text class');
    b = b.slice(0, rich.start) + open + renderBody(post, lang) + '</div>' + b.slice(rich.end);
  }
  // Date and byline under the title; the template's CMS page shows neither.
  // The separators stay with the part before them (&nbsp;), so no line starts with 「·」.
  b = b.replace('<div class="lx-blog-details-image-holder">', `<p class="lx-post-meta"><time datetime="${post.date}">${formatDate(post.date, lang)}</time>&nbsp;· <span class="lx-post-by">${t(BLOG_UI.byline)}</span>&nbsp;· <a href="blog.html">${t(BLOG_UI.all)}</a></p><div class="lx-blog-details-image-holder">`);
  if (!b.includes('lx-post-meta')) throw new Error('post: meta line');
  b = b.replace(/alt="Lifelogx[^"]*"/g, 'alt=""');
  if (/Lifelogx|Companion|Moments in Motion|Conversational AI|Small Support/.test(b)) throw new Error(`post ${post.slug}: template copy survives`);
  return inMonoShell(b + bigMark(), ['lifelogx.lx.css', 'stargo-fusion.css']).replace('<body ', '<body class="lx-page" ');
}
for (const post of POSTS) PAGES[postPath(post)] = (lang) => postPage(post, lang);

/* ---- pricing.html — Scalora pricing page ------------------------------ */
PAGES['pricing.html'] = (lang) => {
  const t = (p) => (typeof p === 'string' ? p : p[lang]);
  const P = C.PRICING;
  const { fn: s } = makeSub('pricing');
  const src = tpl('scalora-pricing.html');
  const cut = (cls) => { const i = src.indexOf(`<section class="${cls}"`); if (i === -1) throw new Error(`pricing: section ${cls}`); return extractElement(src, i, 'section').text; };
  let hero = cut('pricing-hero');
  let plans = cut('plans');
  let cta = cut('cta');
  let faq = cut('faq');

  /* hero: caption, title, period toggle */
  hero = s(hero, '>Pricing plan<', `>${t(P.caption)}<`);
  hero = hero.replace(/<h1>[\s\S]*?<\/h1>/, `<h1>${t(P.title)}</h1>`);
  hero = s(hero, '>Pay monthly<', `>${t(P.toggleA)}<`);
  hero = s(hero, '>Pay yearly (save 30%)<', `>${t(P.toggleB)}<`);
  /* tabs: keep two of four */
  for (const n of [3, 4]) {
    hero = hero.replace(new RegExp(`<a data-w-tab="Tab ${n}"[^>]*>[\\s\\S]*?<\\/a>`), '');
    const pane = hero.indexOf(`<div data-w-tab="Tab ${n}"`);
    if (pane === -1) throw new Error(`pricing: pane ${n}`);
    const el = extractElement(hero, pane, 'div');
    hero = hero.slice(0, el.start) + hero.slice(el.end);
  }
  P.tabs.forEach((label, i) => { hero = hero.replace(new RegExp(`(<a data-w-tab="Tab ${i + 1}"[^>]*>)<div>[^<]*</div>`), `$1<div>${t(label)}</div>`); });
  /* cards */
  const unitOf = (u) => u === 'year' ? t(P.unitYear) : u === 'first' ? t(P.unitFirst) : u === 'demo' ? (lang === 'zh' ? '免费' : 'free') : '';
  const fillCard = (card, spec) => {
    let c = card;
    c = c.replace(/(<div class="heading-style-h5">)[^<]*(<\/div>)/, `$1${t(spec.name)}$2`);
    // price blocks: monthly = first year, year = renewal
    let k = 0;
    c = c.replace(/(class="pricing-card-price">)[^<]*(<)/g, (_, a, b) => `${a}${k++ === 0 ? t(spec.price) : spec.renewal === 'ask' ? t(P.renewalPrice) : spec.renewal === 'custom' ? t(spec.price) : spec.renewal === 'demo' ? t(spec.price) : spec.renewal}${b}`);
    let u = 0;
    c = c.replace(/(class="heading-style-h6">)[^<]*(<)/g, (_, a, b) => `${a}${u++ === 0 ? unitOf(spec.unit) : (spec.renewal === 'ask' ? '' : unitOf(spec.unit === 'first' ? 'year' : spec.unit))}${b}`);
    const paras = [t(spec.desc), ...spec.items.map(t)];
    let pi = 0;
    c = c.replace(/(<div class="paragraph-p1">)[^<]*(<\/div>)/g, (_, a, b) => `${a}${paras[pi++] ?? ''}${b}`);
    if (pi !== 6) throw new Error(`pricing: card ${t(spec.name)} has ${pi} paragraphs`);
    c = c.replace(/(class="button-text">)[^<]*(<)/g, `$1${t(spec.cta)}$2`);
    c = c.replace(/href="contact\.html"/g, 'href="contact.html"');
    c = c.replace(/<a href="[^"]*"( class="button-)/g, '<a href="contact.html"$1');   // every plan button books a demo
    if (/href="#"/.test(c)) throw new Error('pricing: placeholder link in card ' + t(spec.name));
    return c;
  };
  P.panes.forEach((cards, pi) => {
    const paneAt = hero.indexOf(`<div data-w-tab="Tab ${pi + 1}"`);
    const pane = extractElement(hero, paneAt, 'div');
    let text = pane.text;
    for (let ci = 0; ci < 3; ci++) {
      const card = findByClass(text, 'div', 'pricing-card', ci);
      if (!card) throw new Error(`pricing: card ${ci} in pane ${pi + 1}`);
      text = text.slice(0, card.start) + fillCard(card.text, cards[ci]) + text.slice(card.end);
    }
    // Scalora hard-codes the raised card into the middle slot; STARGO promotes the
    // dearest plan in each pane, which is not always the middle one. Move the
    // treatment — the .growth-card frame, the .growth classes and the top border —
    // onto the plan that carries `featured`, and leave the ladder in price order.
    const want = cards.findIndex((c) => c.featured);
    if (want === -1) throw new Error(`pricing: pane ${pi + 1} promotes no plan`);
    const wrap = findByClass(text, 'div', 'pricing-cards-wrapper');
    if (!wrap) throw new Error(`pricing: cards wrapper in pane ${pi + 1}`);
    const slots = [];
    for (let ci = 0, from = 0; ci < 3; ci++) {
      const c = findByClass(wrap.text, 'div', 'pricing-card', ci);
      if (!c) throw new Error(`pricing: slot ${ci} in pane ${pi + 1}`);
      slots.push(c.text); from = c.end;
    }
    const rebuilt = slots.map((card, ci) => {
      let inner = card
        .replace(/class="pricing-card[^"]*"/, `class="pricing-card ${ci === want ? 'growth' : ci === 0 ? '_01' : '_03'}"`)
        .replace(/class="pricing-card-icon-block[^"]*"/, `class="pricing-card-icon-block${ci === want ? ' growth' : ''}"`)
        .replace(/<div class="top-border"><\/div>/g, '');
      if (ci !== want) return inner;
      const badge = `<div class="stargo-plan-badge">${t(P.featuredBadge)}</div>`;
      inner = inner.replace(/(<div class="pricing-card-top-block">)/, `$1${badge}`);
      return `<div class="growth-card">${inner.replace(/(<\/div>)$/, '<div class="top-border"></div>$1')}</div>`;
    }).join('');
    text = text.slice(0, wrap.start) + `<div class="pricing-cards-wrapper">${rebuilt}</div>` + text.slice(wrap.end);
    if ((text.match(/class="growth-card"/g) ?? []).length !== 1) throw new Error(`pricing: pane ${pi + 1} promotes ${(text.match(/class="growth-card"/g) ?? []).length} plans`);
    hero = hero.slice(0, pane.start) + text + hero.slice(pane.end);
  });
  /* comparison table */
  plans = plans.replace(/<h2>Compare all of our plans<\/h2>/, `<h2>${t(P.compareTitle)}</h2>`);
  plans = s(plans, '<div class="heading-style-h5">Features</div>', `<div class="heading-style-h5">${t(P.compareFeatures)}</div>`);
  {
    let i = 0;
    plans = plans.replace(/<div class="heading-style-h5">(Starter|Growth|Premium)<\/div><div class="plan-description-text">[^<]*<\/div>/g, () => { const p = P.comparePlans[i++]; return `<div class="heading-style-h5">${t(p.name)}</div><div class="plan-description-text">${t(p.desc)}</div>`; });
    if (i !== 3) throw new Error('pricing: plan headers');
    let g = 0;
    plans = plans.replace(/(<div class="company-plans-title-block"><div class="heading-style-h5">)[^<]*(<\/div>)/g, (_, a, b) => `${a}${t(P.compareGroups[g++].title)}${b}`);
    if (g !== 3) throw new Error('pricing: group titles');
    const rows = P.compareGroups.flatMap((grp) => grp.rows);
    let r = 0;
    plans = plans.replace(/<div class="company-plans-list-wrapper"><div id="[^"]*" class="company-plans-list-block title-block"><div class="paragraph-p1">[^<]*<\/div><\/div>((?:<div class="company-plans-list-block"><img[^>]*\/><\/div>){3})<\/div>/g, (whole) => {
      const [label, flags] = rows[r++];
      let cell = 0;
      return whole
        .replace(/(<div class="paragraph-p1">)[^<]*(<\/div>)/, `$1${t(label)}$2`)
        .replace(/<img[^>]*\/>/g, () => { const on = flags[cell++]; return `<img src="${on ? CHECK : CROSS}" loading="lazy" alt="${on ? 'included' : 'not included'}" class="icon-24px"/>`; });
    });
    if (r !== 12) throw new Error(`pricing: expected 12 comparison rows, matched ${r}`);
  }
  /* cta + faq */
  cta = cta.replace(/<h2>[\s\S]*?<\/h2>/, `<h2>${t(P.ctaTitle)}</h2>`);
  cta = cta.replace(/(<div class="paragraph-p1">)[^<]*(<\/div>)/, `$1${t(P.ctaDesc)}$2`);
  cta = cta.replace(/(class="button-text">)[^<]*(<)/g, `$1${t(P.ctaButton.label)}$2`).replace(/href="contact\.html"/, `href="${P.ctaButton.href}"`);
  faq = s(faq, '>Questions and Answers<', `>${t(P.faqCaption)}<`);
  faq = faq.replace(/<h2>Frequently asked questions<\/h2>/, `<h2>${t(P.faqTitle)}</h2>`);
  {
    let q = 0;
    /* V7-HOME: on the Chinese page each question marks its word boundaries
       (<wbr>) and css/stargo-fusion.css (V7-HOME H22) breaks only there: at
       320 「模型费用包/含在内吗？」 and 「多品/牌」 split words. 「¥」 stays with
       its figure. */
    const question = (text) => (lang === 'zh' ? zhWbr(text).replace(/¥<wbr>/g, '¥') : text);
    faq = faq.replace(/(<div class="heading-style-h6">)[^<]*(<\/div>)/g, (_, a, b) => `${a}${question(t(P.faq[q++][0]))}${b}`);
    if (q !== 10) throw new Error(`pricing: ${q} faq questions`);
    let an = 0;
    faq = faq.replace(/(<div class="paragraph-p2">)[^<]*(<\/div>)/g, (_, a, b) => `${a}${t(P.faq[an++][1])}${b}`);
    if (an !== 10) throw new Error(`pricing: ${an} faq answers`);
  }
  /* The page the owner asked for (2026-09-10): 「定价页面要重新做，现在这个模版和
     我们的主题不太搭，拿cinery模版和RENOK的模版来变成我们的」— cinery's styling
     as the page's voice, renok's tier grid as its structure, and cinery's
     review composition to close it.

     Scalora's own hero and plan cards are what that replaces, so they are no
     longer in the body. The code above still builds them, and deliberately:
     every assertion it makes about Scalora's markup keeps running, so the day
     that template changes shape the build says so here rather than in some
     later release where the cards are wanted again. `cta` and `faq` stay on the
     page — they are this site's own words (ten real questions and answers),
     not the template's, and the owner asked for a new pricing page, not a
     shorter one.

     Order is the owner's own reading order, image by image: the cinery header
     (图一), renok's toggle and five tier cards (图三), renok's comparison table
     (图四), cinery's all-features card (图二), then the reviews (图五). */
  const scPart = (() => {
    /* 2026-10-23: the owner asked for the 「别买 AI 工具。建 AI 产能。」 band
       to go (「不要这个板块了」). `cta` is still built above, so its
       assertions keep running, but only the FAQ is placed. */
    let sc = faq;
    sc = localise(scClasses(sc));
    sc = sc.replace(/alt="(Pricing Card Icon|Check Icon|Close Icon|Arrow Dowen)"/g, 'alt=""');
    if (/Scalora|\$\d/.test(sc)) throw new Error('pricing: template copy or dollar price survives');
    return `<div class="sc-scope sc-page">\n${sc}\n</div>`;
  })();

  const body = [
    renderBlock('cn-price-hero', lang),
    renderBlock('rk-price-tiers', lang),
    renderBlock('rk-price-compare', lang),
    renderBlock('cn-price-card', lang),
    /* cn-reviews (stock-portrait scenario slider) withdrawn 2026-12-08, as on about.html */
    scPart,
  ].join('\n');

  /* Every donor sheet, the way the capability page does it, so adding a block
     to this page never means remembering to link its styles — that is exactly
     how the first cinery blocks shipped unstyled. js/capability-blocks.js is
     the concatenation of every tools/blocks/<id>.js; cn-reviews ships one, so
     this page needs it. */
  const donorSheets = [...new Set(Object.values(DONORS).map((d) => d.sheet))]
    .filter((f) => existsSync(`${SITE}/css/${f}`));
  return inMonoShell(body, [...donorSheets, 'donor-fonts.css', 'scalora-modules.sc.css', 'stargo-fusion.css'])
    .replace('<body ', '<body class="stargo-dark-page stargo-pricing-lx" ')
    .replace('</body>', '<script src="js/stargo-pricing.js"></script><script src="js/capability-blocks.js" defer></script></body>');
};

/* ---- enterprise.html — Mono studio ------------------------------------ */
/* Pictures by what sits beside them (V6 §8.2, §10). Since 2026-10-21 they are
   the owner's photographs (site-images/batch-7, tools/replaceables.mjs
   ENTERPRISE_PHOTOS), in place of the site's concept illustrations;
   editorialImages() gives each the owner's own alt sentence. The three
   pictures in the column beside the text, next to the owner cockpit, the six
   delivery steps and the numbers, were E05–E07 (the office at dawn, the owner
   on the phone at a machine, the ledger); on 2026-10-23 the owner chose to
   replace exactly these three with code-drawn motion, so they are now the
   cockpit's overview, a blocker a person takes over, and usage against the
   budget limit (js/stargo-motion-cockpit.js, demo data, tagged as such). The
   five cards, in order: capabilities and apps (E09, tools
   hung back in their outlines), account and role permissions (E10, a badge
   at the reader), approvals (E11, the stamp), work and result records (E12,
   the clipboard on the machine) and account connection and protection (E13,
   the padlocked cabinet). No picture is used twice on the page, the four hero
   panels included (their pictures are CSS, E01–E04, in the batch 7 block of
   stargo-fusion.css). The legacy UI mock-ups with invented figures are not
   used here. */
PAGES['enterprise.html'] = (lang) => {
  const h = fromStudio({
    name: 'enterprise', ...C.ENTERPRISE, cards: C.ENTERPRISE.cards,
    /* V7-LX: card 2 (账号与岗位权限 / Account & role permissions) takes a landscape
       picture, so the first row is three landscape pictures; with the portrait
       picture it had before V7 the row read short, tall, tall.

       A product screenshot was tried in the column's third slot on 2026-09-18
       and reverted the same day: the box is 118x90 at 390, 235x208 at 768 and
       681x620 on the English page, all far from 16:9, so a fitted interface
       left most of the box empty. The code-drawn cockpit scenes that hold the
       column since 2026-10-23 lay themselves out for each box instead. */
    images: { work: ENTERPRISE_PHOTOS.cockpit, quote: ENTERPRISE_PHOTOS.principle, cards: ENTERPRISE_PHOTOS.modules },
  }, lang);
  /* The scenes' files: the sheets after Mono's (chrome.mjs then puts stargo-fusion.css after the last
     sheet), the scripts — each scene file, then the engine — before </body>. Only this page loads them. */
  const scenes = ENTERPRISE_PHOTOS.cockpit.map((x) => x.motion).filter(Boolean);
  if (!scenes.length) return h;
  const motion = motionAssets(scenes);
  const monoLink = /<link href="css\/monof-template\.app\.shared\.[a-f0-9]+\.css" rel="stylesheet" type="text\/css"\/>/;
  if (!monoLink.test(h) || h.split('</body>').length !== 2) throw new Error('enterprise: cannot place the motion scenes\' files');
  return h.replace(monoLink, (m) => `${m}\n${motion.css}`).replace('</body>', `${motion.js}</body>`);
};

/* ---- capabilities.html — Mono work-1 + table -------------------------- */
PAGES['capabilities.html'] = (lang) => {
  const t = (p) => (typeof p === 'string' ? p : p[lang]);
  const K = C.CAPABILITIES;
  const { fn: s } = makeSub('capabilities');
  let h = tpl('work_work-1.html');
  const groupByN = Object.fromEntries(C.CAPABILITY_GROUPS.map((g) => [g.n, g]));
  h = s(h, '>Selected Works', `>${t(K.h1)}`);
  h = s(h, '>(4)<', `>(${C.CAPABILITY_GROUPS.length})<`, { count: 1 });
  h = s(h, '(Portfolio 23-26©)', t(K.caption));
  h = s(h, 'Helping businesses turn vision into reality. Take a look at our latest projects.', t(K.intro));
  [['Forma Digital', 'project_forma-digital.html'], ['Nero Vision', 'project_nero-vision.html'], ['One Step', 'project_one-step.html'], ['Bold Moves', 'project_bold-moves.html']]
    .forEach(([name, href], i) => {
      h = s(h, `>${name}<`, `>${t(K.macro[i].name)}<`, { count: 1 });
      h = s(h, `href="${href}"`, `href="#g${K.macro[i].groups[0]}"`, { count: 1 });
    });
  /* The donor drops straight from the page intro into four photographs with a
     caption each, so the band did not say what it was — the owner asked for a
     heading that frames them as the four areas the groups below sit in. The
     title names both counts as Chinese numerals, so assert them here: a
     fifteenth group or a fifth area must fail the build, not ship a wrong
     number. Written with the page's own classes (.top-text, .h2, .spacer-*). */
  if (K.macro.length !== 4 || C.CAPABILITY_GROUPS.length !== 14) {
    throw new Error(`capabilities: macroTitle says four areas and fourteen groups; data has ${K.macro.length} and ${C.CAPABILITY_GROUPS.length}`);
  }
  {
    const WORK_MAIN = '<div class="work-main">';
    if (!h.includes(WORK_MAIN)) throw new Error('capabilities: .work-main not found for the macro heading');
    h = h.replace(WORK_MAIN, `<div class="macro-intro"><p class="top-text">${escapeHtml(t(K.macroCaption))}</p><h2 class="h2">${escapeHtml(t(K.macroTitle))}</h2><p class="top-text big">${escapeHtml(t(K.macroLede))}</p></div><div class="spacer-m"></div>${WORK_MAIN}`);
  }

  /* Each pair sits alone in the card panel's `.copy-flex` row. Each area's
     one-line description (V5 P02) follows that row inside the card's glass
     panel: without it the four cards named an area and a number and nothing
     about the work. `.macro-desc` exists on this page only and is styled in
     css/stargo-fusion.css (V6-A block); the homepage's cards share the panel
     rules and are untouched. */
  const years = h.match(/<div class="copy-flex"><h3 class="work-title">\d\d<\/h3><h3 class="work-title">©<\/h3><\/div>/g);
  if (!years || years.length !== 4) throw new Error('capabilities: expected 4 year pairs, each alone in its .copy-flex row');
  years.forEach((y, i) => {
    if (!K.macro[i].desc) throw new Error(`capabilities: area ${i + 1} has no description`);
    h = h.replace(y, `<div class="copy-flex"><h3 class="work-title">${K.macro[i].groups.length}</h3><h3 class="work-title">${t(K.unit)}</h3></div>` +
      `<p class="macro-desc">${escapeHtml(t(K.macro[i].desc))}</p>`);
  });

  h = s(h, 'id="Pricing"', 'id="start"');
  h = s(h, '(Pricing)', t(K.ladderCaption));
  h = s(h, '>Pick Smart.<', `>${t(K.ladder[0])}<`);
  h = s(h, '>Pay Less.<', `>${t(K.ladder[1])}<`);
  h = s(h, '>Build Better.<', `>${t(K.ladder[2])}<`);
  h = s(h, 'Choose the plan that fits you best.', t(K.ladderDesc));
  const card = (c, name, desc, price, bullets, tl, btn) => {
    h = s(h, `>${name}<`, `>${t(c.name)}<`);
    h = s(h, desc, t(c.desc));
    h = s(h, price, c.big);
    bullets.forEach((b, i) => { h = s(h, `>${b}<`, `>${t(c.items[i])}<`, { count: 1 }); });
    h = s(h, `>${tl}<`, `>${t(c.tl)}<`);
  };
  card(K.card1, 'Starter', 'Built for early-stage teams establishing their online presence.', '$2,000', ['Tailored website layouts', 'Core SEO configuration', 'Mobile-first responsive design', 'Brand-ready UI framework', 'Ideal for new launches and rebrands'], '1-2 weeks');
  card(K.card2, 'Growth', 'Designed for businesses ready to elevate their digital experience.', '$4,000', ['High-end design with smooth interactions', 'Complete on-site SEO setup', 'Adaptive layouts for every screen', 'CMS setup for content or case studies', 'Performance tuning &amp; optimization'], '2-3 weeks');
  h = s(h, '(Project)', t(K.card1.unit), { nth: 0 });
  h = s(h, '(Project)', t(K.card2.unit), { nth: 0 });
  h = s(h, 'What&#x27;s included:', lang === 'zh' ? '包含：' : 'Included:', { count: 2 });
  h = s(h, '>Timeline:<', `>${t(K.card1.tlLabel)}<`, { nth: 0 });
  h = s(h, '>Timeline:<', `>${t(K.card2.tlLabel)}<`, { nth: 0 });
  h = setLink(h, 'Book a call', { href: K.card1.button.href, text: t(K.card1.button.label) });
  h = setLink(h, 'Book a call', { href: K.card2.button.href, text: t(K.card2.button.label) });
  h = s(h, '(FAQ)', t(K.faqCaption));
  /* The questions are plain button text, so at 360–375 the browser broke them
     inside a word or before the last character: 「…有什么区 / 别？」,
     「…都要换掉 / 吗？」. On the Chinese page each word is a `.zh-keep` span,
     like the closing line below (css/stargo-fusion.css V7-CAP, #start). A
     question that ends on a word of one or two characters keeps the word
     before it too, so the last line is never just 「用吗？」 (320–360:
     「…都能直接 / 用吗？」 became 「…都能 / 直接用吗？」). */
  const zhQuestion = (text) => zhKeepWords(text).replace(
    /<span class="zh-keep">([^<]+)<\/span><span class="zh-keep">([^<]+)<\/span>$/,
    (m, a, b) => ([...b.replace(/[？?！!。]/g, '')].length <= 2 ? `<span class="zh-keep">${a}${b}</span>` : m));
  [['What services does your agency offer?', 0], ['How do you determine the right strategy?', 1], ['How long does a typical project take?', 2], ['Do you work with businesses in any industry?', 3]]
    .forEach(([q, i]) => { h = s(h, `>${q}<`, `>${lang === 'zh' ? zhQuestion(t(K.faq[i][0])) : t(K.faq[i][0])}<`, { count: 1 }); });
  h = setEachInner(h, '<p class="paragraph">', K.faq.map((f) => t(f[1])));
  h = s(h, '(Looking for more?)', t(K.moreLabel));
  /* The closing line is a large heading that GSAP splits into one box per
     character, so the browser may break it anywhere: it read 「仍/在」,
     「直/接」, 「建/设」, 「部/分」 or 「说/明」 depending on the width. On the
     Chinese page each word goes in a nowrap span (tools/lib-html.mjs, zhKeep — imported here as zhKeepWords;
     css/stargo-fusion.css, V7-CAP), so any wording of this sentence breaks
     between words only. */
  h = s(h, 'Expand your scope with marketing, SEO, or content creation.', lang === 'zh' ? zhKeepWords(t(K.more)) : t(K.more));
  h = setLink(h, 'Contact us', { href: 'contact.html', text: t(K.moreButton) });


/* capabilityShowcase() builds the page's opening hero as well as the map; the
   page builder puts it where Mono's inner hero used to be. */
/**
 * 一个外贸闭环 — the nine stages, as the review drew them.
 *
 * Three template blocks in a row, each with its own imagery and motion kept:
 * renok's "Award winning /Studio" heading carries the section title, qubix's
 * orbit hero carries the intro with the nine stage words rolling through its
 * tag list, and renok's insight list carries the nine stages themselves.
 */
function loopSection(C, lang) {
  return `<div id="loop"></div>` + renderBlock('rk-award', lang) + renderBlock('qx-orbit', lang) + renderBlock('rk-insight', lang);
}

let showcaseHero = '';

/**
 * The Capability map.
 *
 * Ten blocks carry the story, each one a lumenis service card lifted whole by
 * tools/lumenis-prepare.mjs: a numbered heading, a paragraph, sub-items that
 * expand on click while their plus rotates, a closing line with a button, and a
 * full-height image beside it. Six are business outcomes, four are the
 * foundations they share. Beneath them the fourteen capability groups sit on
 * cinery's accordion (tools/cinery-prepare.mjs) as the complete catalogue.
 *
 * Both donors keep their own motion — Webflow IX2, merged into js/app.fused.js —
 * and their own styles, scoped under `.lm-capmap` and `.cn-capmap`. Only the
 * words and the images are ours; the images are this site's own editorial
 * artwork, one chosen for what each block is about.
 *
 * Every capability a block names is resolved against CAPABILITY_GROUPS and
 * printed with the register's own gloss, so the narrative cannot drift from the
 * catalogue and a renamed capability fails the build instead of disappearing.
 */
function capabilityShowcase(C, lang) {
  const t = (v) => (typeof v === 'string' ? v : v[lang]);
  const S = C.CAPABILITY_SHOWCASE;

  const cnFrag = readFileSync(`${SITE}/tools/fragments/cn-capmap.html`, 'utf8');

  /* ---- the chapters, each on the block the review's screenshot named ----

     The review went through the page section by section and pasted a screenshot
     of the template block each one should be. That mapping is this list; the
     screenshots are in F:/stargo 网站/.docx/word/media. A block knows how to
     fill itself (tools/blocks/<id>.mjs); here we only put them in order and hang
     the anchors the nav and the floating pill jump to. */
  /* `#atlas` used to hang on the first chapter, so every "complete catalogue"
     link on the page landed on the prospecting opener instead of the
     catalogue. It now sits on the catalogue section itself (below); this
     chapter is reached as #story-1, the zero-size anchor in front of it. */
  const CHAPTERS = [
    { id: 'cn-service' },                         // 找到买家 heading + 01 (image9, image11)
    { id: 'qx-news', anchor: 'story-2' },         // 02 把对话变成理解 (image13)
    { id: 'rk-stats', anchor: 'story-3' },        // 03 报价 (image15)
    /* image17 (the break: a small circle in a white band) and image18 (the cards
       over the marquee) are two frames of ONE renok section, its circular mask
       growing with scroll. The testimonials block is that whole section, so it
       is the break as well; a separate break block played it twice. */
    { id: 'rk-testimonials', anchor: 'story-4' }, // 04 订单, opened by the break (image17 → image18)
    { id: 'cn-faq', anchor: 'story-5' },          // 05 内容 (image20)
    { id: 'cn-produce' },                         // break (image21)
    { id: 'qx-projects', anchor: 'story-6' },     // 06 AI 团队 (image23)
    { id: 'qx-whatwedo', anchor: 'foundations' }, // 四个基础板块 (image28)
  ];
  const chapters = CHAPTERS.map(({ id, anchor }) => {
    const html = renderBlock(id, lang);
    if (!anchor) return html;
    if (!html.startsWith('<div class="')) throw new Error(`capabilities: ${id} did not come back wrapped in its scope`);
    return html.replace('<div class="', `<div id="${anchor}" class="`);
  }).join('');

  /* ---- the catalogue keeps cinery's accordion ---- */
  const rowTpl = cnFrag.slice(cnFrag.indexOf('<!-- row -->') + 12).trim();
  const catRow = (id, title, body) => rowTpl
    /* The row binds to cinery's accordion interaction by the donor's own node
       id: the cn-faq block on this page carries the same interaction under that
       id (tools/donor-lib.mjs keeps donor ids), and one event drives both. */
    .replace('<div data-w-id="cn-capmap-row"', `<div id="${id}" data-w-id="e9dfc491-ce9f-1abc-547e-929be71d3026"`)
    /* A Chinese group name may wrap only between its words (<wbr> between
       them, `keep-all` in css/stargo-fusion.css V7-CAP): at 320 and 360 the
       names broke inside a word — 「沟/通」, 「履/约」, 「经/营」, 「上下/文」. */
    .replace(/<h2 class="cn-accordion-heading">[\s\S]*?<\/h2>/, `<h2 class="cn-accordion-heading">${lang === 'zh' ? zhWbr(title) : escapeHtml(title)}</h2>`)
    .replace(/<div class="cn-accordion-content-block">[\s\S]*?<\/div><\/div><\/div>$/, `<div class="cn-accordion-content-block">${body}</div></div></div>`);
  /* Each group opens onto what it does before what it lists (V6 §5.8):
     its public one-line summary, then the V5 detail — per topic a lede, the
     detail items, the value / boundary line, the business outputs and that
     topic's availability note — and only then the register entries as the
     index. Everything stays inside the donor's answer block, which IX2 opens
     to its natural height, so a longer answer is never clipped; with no
     script at all the answers simply stand open.

     The donor answer is a <p>, and a list or a table cannot sit inside one,
     so the detail is its own block of <p>, <ul>, <table> and <h3> elements.
     Each of them, sub-headings and table included, carries the class the
     donor styles and animates (`cn-accordion-answer-text`): the row's hover
     interaction slides every element with that class sideways, and a block
     without it would be left behind. A list carries it on its items and a
     table on itself, never on a child as well, or that child would slide
     twice. cn-lede / cn-out / cn-note were reserved for this in
     css/stargo-fusion.css, and the V6-C rules there space the rest. */
  const TEXT = 'cn-accordion-answer-text';
  const L = C.CATALOGUE_LABELS;
  const DETAIL = C.CATALOGUE_DETAIL;
  {
    const groups = C.CAPABILITY_GROUPS.map((g) => g.n);
    const missing = groups.filter((n) => !DETAIL[n]);
    const extra = Object.keys(DETAIL).filter((n) => !groups.includes(n));
    if (missing.length || extra.length) {
      throw new Error(`capabilities: catalogue detail must match the groups (missing ${missing.join(',') || '-'}, unknown ${extra.join(',') || '-'})`);
    }
    /* Every V5 detail item the catalogue carries, exactly once: a topic
       moved between groups must not vanish from both or print twice. */
    const seen = Object.values(DETAIL).flatMap((d) => d.parts.flatMap((p) => p.points.map((x) => x.id)));
    const count = (id) => seen.filter((x) => x === id).length;
    const wrong = C.CATALOGUE_V5_ITEMS.filter((id) => count(id) !== 1);
    if (wrong.length) throw new Error(`capabilities: V5 items not placed exactly once in the catalogue: ${wrong.map((id) => `${id}×${count(id)}`).join(', ')}`);
    /* M02–M16 each have a home in at least one group (M01 is the homepage's). */
    const topics = new Set(Object.values(DETAIL).flatMap((d) => d.sources));
    const unplaced = Array.from({ length: 15 }, (_, i) => `M${String(i + 2).padStart(2, '0')}`).filter((m) => !topics.has(m));
    if (unplaced.length) throw new Error(`capabilities: V5 topics with no catalogue group: ${unplaced.join(', ')}`);
    for (const [n, d] of Object.entries(DETAIL)) {
      if (!d.summary || !d.parts.length) throw new Error(`capabilities: g${n} detail needs a summary and at least one part`);
      d.parts.forEach((p, i) => {
        if (!p.points.length) throw new Error(`capabilities: g${n} part ${i + 1} has no detail items`);
        if (d.parts.length > 1 && !p.heading) throw new Error(`capabilities: g${n} has several parts, so part ${i + 1} needs a sub-heading`);
      });
    }
  }
  /* The ten role groups add up to the 288 the sub-heading states — V6 §6.2,
     and the figure is a directory size, which the part's own availability
     note says. A changed count fails here instead of shipping a wrong sum. */
  for (const p of Object.values(DETAIL).flatMap((d) => d.parts)) {
    if (!p.roles) continue;
    const sum = p.roles.rows.reduce((n, [, k]) => n + k, 0);
    if (p.roles.rows.length !== 10 || sum !== p.roles.total) {
      throw new Error(`capabilities: role table has ${p.roles.rows.length} groups summing to ${sum}, expected 10 summing to ${p.roles.total}`);
    }
    for (const l of ['zh', 'en']) {
      if (!p.heading[l].includes(String(p.roles.total))) throw new Error(`capabilities: the role table's heading (${l}) must state ${p.roles.total}`);
    }
  }
  const txt = (v) => escapeHtml(t(v));
  const roleTable = (r) =>
    `<table class="${TEXT} cn-cat-table"><caption>${txt(r.caption)}</caption>` +
    `<thead><tr><th scope="col">${txt(r.head[0])}</th><th scope="col">${txt(r.head[1])}</th></tr></thead><tbody>` +
    r.rows.map(([name, k]) => `<tr><th scope="row">${txt(name)}</th><td>${k}</td></tr>`).join('') +
    `</tbody><tfoot><tr><th scope="row">${txt(r.sum)}</th><td>${r.total}</td></tr></tfoot></table>`;
  const part = (p) => [
    p.heading ? `<h3 class="${TEXT} cn-cat-sub">${txt(p.heading)}</h3>` : '',
    p.lede ? `<p class="${TEXT} cn-cat-lede">${txt(p.lede)}</p>` : '',
    p.roles ? roleTable(p.roles) : '',
    `<ul class="cn-cat-points">${p.points.map((x) =>
      `<li class="${TEXT}"><strong>${txt(x.title)}</strong> ${txt(x.text)}</li>`).join('')}</ul>`,
    p.value ? `<p class="${TEXT} cn-cat-value">${txt(p.value)}</p>` : '',
    p.outputs ? `<p class="${TEXT} cn-out"><strong>${txt(L.outputs)}</strong> ${txt(p.outputs)}</p>` : '',
    p.availability ? `<p class="${TEXT} cn-note"><strong>${txt(L.availability)}</strong> ${txt(p.availability)}</p>` : '',
  ].join('');
  const detail = (n) => `<div class="cn-cat-detail">` +
    `<p class="${TEXT} cn-lede">${txt(DETAIL[n].summary)}</p>` +
    DETAIL[n].parts.map(part).join('') + `</div>`;

  const catalogue = C.CAPABILITY_GROUPS.map((g) => catRow(`g${g.n}`, `${g.n} ${t(g.name)}`,
    detail(g.n) +
    `<h3 class="${TEXT} cn-cat-sub cn-cat-index">${txt(L.register)}</h3>` +
    g.items.map(([name, gloss, zhName]) =>
      `<p class="${TEXT}"><strong>${capTitle(lang)(name, zhName)}</strong> ${escapeHtml(t(gloss))}</p>`).join('')));
  /* Nothing that carries the class may sit inside another element that
     carries it (it would slide twice), and every text block of the answer
     must carry it (or it would not slide at all). */
  for (const row of catalogue) {
    const block = row.slice(row.indexOf('<div class="cn-accordion-content-block">'));
    if (/<(?:ul|caption|div)\b[^>]*class="[^"]*cn-accordion-answer-text/.test(block)) {
      throw new Error('capabilities: a catalogue container carries cn-accordion-answer-text as well as its children');
    }
    const loose = block.match(/<(?:p|h3|table|li)\b(?![^>]*cn-accordion-answer-text)[^>]*>/g);
    if (loose) throw new Error(`capabilities: catalogue blocks without cn-accordion-answer-text: ${loose.slice(0, 3).join(' ')}`);
  }

  /* The band states the register's size and what that size means: groups and
     entries in the register, not a count of live features (V6 §5.8). */
  const total = C.CAPABILITY_GROUPS.reduce((n, g) => n + g.items.length, 0);
  const count = L.count(C.CAPABILITY_GROUPS.length, total);
  if (!t(count.size).includes(String(total))) throw new Error('capabilities: the band count must state the register total');
  const band = (label, note) =>
    `<div class="cn-band"><div class="cn-band-label">${escapeHtml(label)}</div>` +
    `<div class="cn-band-note">${escapeHtml(note)} <span class="cn-band-count">` +
    `<span>${txt(count.size)}</span>${lang === 'zh' ? '' : ' '}<span>${txt(count.meaning)}</span></span></div></div>`;

  showcaseHero = renderBlock('rk-hero', lang);

  /* #story-1 (the floating pill) is a zero-size anchor in front of the first
     chapter. #atlas — the hero button, the stage rows and every "complete
     catalogue" link — is the catalogue section.

     js/stargo-catalogue.js opens a group when the address names it
     (capabilities.html#g08, from another page or a link on this one) through
     the row's own IX2 click, and keeps a click inside an open answer from
     closing it. It is attached here, beside the markup it drives, rather
     than in the page's script list; `defer` runs it after the parse like the
     page's other deferred scripts, and chrome.mjs versions and relocates its
     src like any other. */
  /* #apps — the desktop's 22 app icons (tools/app-suite.mjs) — sits between
     the foundations and the catalogue its tiles link into. */
  return `<span id="story-1"></span>` + chapters + appSuite(C, lang) +
    `<section id="atlas" class="cn-capmap"><div class="cn-capmap-inner">` +
    band(t(S.catalogueLabel), t(S.catalogueNote)) +
    `<div class="cn-faq-container">${catalogue.join('')}</div>` +
    `</div></section><script src="js/stargo-catalogue.js" defer></script>`;
}

  const rows = C.CAPABILITY_GROUPS.flatMap((g) => g.items.map(([item, gloss], i) => [
    i === 0 ? `<span id="g${g.n}">${g.n} · ${escapeHtml(t(g.name))}</span>` : '',
    escapeHtml(item),
    escapeHtml(t(gloss)),
  ]));
  const table = capabilityShowcase(C, lang);
  const anchor = '<div data-w-id="f7fb6f0b-16b8-25a9-4160-54883563ff75" class="rounder-wrapper">';
  if (!h.includes(anchor)) throw new Error('capabilities: insertion anchor missing');
  // The nine-stage loop sits above the capability map: business mainline first, then the 14 groups.
  const loop = loopSection(C, lang);
  h = h.replace(anchor, `${loop}\n${table}\n${anchor}`);
  /* renok's hero opens the page in place of Mono's inner hero, as the review asked. */
  {
    /* Its black ground would swallow the nav, which is drawn in the page's own
       black. The nav scrolls away with the hero, so whitening it here costs
       the light sections below nothing. */
    if (!h.includes('<body>')) throw new Error('capabilities: body tag not where the dark-nav class goes');
    h = h.replace('<body>', '<body class="stargo-dark-nav">');
    const inner = findByClass(h, 'div', 'for-inner', 0);
    if (!inner) throw new Error('capabilities: Mono inner hero not found');
    if (!showcaseHero) throw new Error('capabilities: the showcase hero was not built');
    h = h.slice(0, inner.start) + showcaseHero + h.slice(inner.end);
  }
  {
    // the transplanted cinery block brings its own scoped stylesheet
    const monoLink = /<link href="css\/monof-template\.app\.shared\.[a-f0-9]+\.css" rel="stylesheet" type="text\/css"\/>/;
    if (!monoLink.test(h)) throw new Error('capabilities: Mono stylesheet link not found');
    /* One sheet per donor, taken from the donor table rather than listed here,
       so adding a block never means remembering to link its styles — that is
       exactly how the new cinery blocks first rendered unstyled. `cinery.cn.css`
       is the older sheet for the catalogue accordion, which still comes from its
       own prepare script. */
    const sheets = [...new Set([...Object.values(DONORS).map((d) => d.sheet), 'cinery.cn.css'])]
      .filter((f) => existsSync(`${SITE}/css/${f}`))
      .map((f) => `<link href="css/${f}" rel="stylesheet" type="text/css"/>`)
      .join('\n');
    /* chrome.mjs attaches css/stargo-fusion.css after the last stylesheet on the
       page, so the donor sheets added here still load before the overrides. */
    /* The teamwork card of #story-6 is a code-drawn scene (CAP_V6A.team, tools/blocks/qx-projects.mjs);
       its sheets follow the donors', its scripts the page's own below. */
    /* 2026-10-24 (the owner, 17:27 UTC: 「你现在也全是代码了，我系统的画面都没有了！我需要真实系统截图放在特定的
       地方」): the slots that show the system's own screen now (tools/replaceables.mjs CAP_REAL — the four area
       cards, the Sales Desk rows 01 and 03, the quote band, the 图片 / 视频 portrait and the first AI-team card)
       drop their scenes from this list, so the page no longer downloads their scripts and sheets; a slot set
       back to its scene brings them back (sceneLeft, tools/real-capabilities.mjs). */
    const motion = motionAssets(sceneLeft([
      ...C.CAP_V6A.team.cards.map((c) => (c.real ? null : c.motion)).filter(Boolean),
      /* capgrowth: the four backgrounds behind the Growth OS rows (tools/blocks/cn-service.mjs) */
      ...GROWTH_ROWS.map((row) => row.scene),
      /* lane capsales: the Sales Desk rows, the quote band and the 图片 / 视频 portrait (tools/motion-capsales.mjs) */
      ...CAPSALES_SCENES.filter((s) => s !== 'quote' || !C.CAP_V6A.quote.real),
      /* capareas: the four area cards and the first two AI-team cards (tools/code-art-capareas.mjs) */
      ...AREA_SCENES,
    ]));
    h = h.replace(monoLink, (m) => `${m}\n${sheets}\n<link href="css/donor-fonts.css" rel="stylesheet" type="text/css"/>\n${motion.css}`);
    // the app band (#apps, tools/app-suite.mjs) brings its own sheet
    h = h.replace('<link href="css/donor-fonts.css" rel="stylesheet" type="text/css"/>', (m) => `${m}\n<link href="css/stargo-apps.css" rel="stylesheet" type="text/css"/>`);
    /* A donor block's video is fetched only once the reader is near it. cinery's
       break band is 27 `<video autoplay preload="metadata">` cards — 32 MB on
       first paint, before anyone has scrolled to them. Holding the url in
       `data-src` until js/stargo-video-defer.js restores it changes no element,
       class, interaction id or poster: the band is the template's band, it just
       does not arrive before the page does. (Since 2026-10-21 the band's cards
       are the owner's stills, tools/replaceables.mjs RING_STILLS; the page's
       other clips, such as the navbar orb, still go through this.) */
    {
      const sources = (h.match(/<source /g) ?? []).length;
      h = h.replace(/<video\b[^>]*>[\s\S]*?<\/video>/g, (v) => (v.includes('<source ') ? v
        .replace('<video', '<video data-defer')
        .replace(/\spreload="[^"]*"/, ' preload="none"')
        .replace(/(<source[^>]*?)\ssrc=/g, '$1 data-src=') : v));
      if (sources && !(h.match(/<source[^>]* data-src=/g) ?? []).length) {
        throw new Error('capabilities: video sources were not deferred');
      }
    }

    /* Hand-written block behaviour (tools/blocks/<id>.js), after the Webflow bundle.
       At this point the page still carries Mono's own bundle name; chrome.mjs
       renames it to app.fused.js later, and the tags added here follow it. */
    const bundleTag = /(<script src="js\/app\.[0-9a-f]{8}\.[0-9a-f]{16}\.js"[^>]*><\/script>)/;
    if (!bundleTag.test(h)) throw new Error('capabilities: page bundle script tag not found');
    h = h.replace(bundleTag, (m) => `${m}<script src="js/stargo-video-defer.js" defer></script><script src="js/capability-blocks.js" defer></script>${motion.js}`);
  }
  // Assign by buyer meaning, not image sequence: growth, customer context,
  // commercial fulfillment, workforce/governance. Parallel-team art belongs
  // at the homepage Workforce door, not beneath the Commercial label.
  /* Since 2026-10-23 (capareas) each card's picture is a code-drawn scene of
     that area's apps working together (tools/code-art-capareas.mjs,
     js/stargo-motion-areas.js), where the owner's photographs C01-C04 were
     (CAP_PHOTOS.areas until then). Since 2026-10-24 they show crops of the system's own screens
     (tools/replaceables.mjs CAP_REAL.areas; the owner: 「我需要真实系统截图放在特定的地方」), and the page
     links css/stargo-real.css and its own css/stargo-real-capabilities.css for those slots and the others. */
  h = placeAreaScenes(h, lang);
  if (h.includes('data-real="')) h = withCapRealCss(h);
  return h;
};

/* ---- contact.html ----------------------------------------------------- */
PAGES['contact.html'] = (lang) => {
  const t = (p) => (typeof p === 'string' ? p : p[lang]);
  const K = C.CONTACT;
  const { fn: s } = makeSub('contact');
  let h = tpl('contact_contact-1.html');
  h = s(h, '(Contact)', t(K.eyebrow));
  /* V5 P07's question. The class is a hook for the V6-G balance rule in
     css/stargo-fusion.css: unbalanced, the English question left "first?" on a
     line of its own at 320, 390 and 1024. `h1.inner-title` is shared by other
     pages, so the rule is scoped to this one heading rather than to the class. */
  h = s(h, '<h1 class="inner-title">Let’s Connect</h1>', `<h1 class="inner-title stargo-contact-title">${t(K.h1)}</h1>`, { count: 1 });
  // The quote card keeps the template design (gradient, mark); the mark is STARGO's and the rating slot names the card.
  // Its picture is the owner's photograph K01 since 2026-10-21 (below), where the template's portrait film played.
  h = h.replace(/<img[^>]*class="logo-testi-1"[^>]*\/>/, `<img src="${WORDMARK}" alt="Stargo Work" class="logo-testi-1 stargo-card-mark"/>`);
  h = s(h, '>★★★★★<', `>${t(K.quoteLabel)}<`);
  h = s(h, '“Their ability to listen, challenge assumptions, and translate ideas into a clean digital system.”', t(K.quote));
  h = s(h, '>Joda Trump<br/>', `>${t(K.quoteWho)}<br/>`);
  h = s(h, '>Founder of Light\u00a0Studio®<br/>', `>${t(K.quoteWhere)}<br/>`);
  h = s(h, '(Fill the form)', t(K.formLabel));
  h = s(h, '>Name*<', `>${t(K.fields.name)}<`);
  h = s(h, '>Email*<', `>${t(K.fields.email)}<`);
  h = s(h, '>Subject<', `>${t(K.fields.company)}<`);
  h = s(h, '>Category<', `>${t(K.fields.category)}<`);
  h = s(h, '>Message<', `>${t(K.fields.message)}<`);
  h = s(h, '>Select one...<', `>${t(K.selectPlaceholder)}<`);
  // V5 P07's nine interest labels instead of the template's three options
  h = h.replace(/<option value="First">First choice<\/option><option value="Second">Second choice<\/option><option value="Third">Third choice<\/option>/,
    K.options.map((o, i) => `<option value="${i + 1}">${t(o)}</option>`).join(''));
  if (h.includes('First choice')) throw new Error('contact: select options');
  // five more fields, cloned from the company field
  const field = (id, label) => `<div><label for="${id}" class="field-name">${label}</label><input class="text-field-2 w-input" maxlength="256" name="${id}" data-name="${id}" placeholder="" type="text" id="${id}"/></div>`;
  const extra = ['whatsapp', 'industry', 'markets', 'team', 'systems'].map(id => field(id, t(K.fields[id]))).join('');
  const msgAt = h.indexOf('<label for="field-2"');
  if (msgAt === -1) throw new Error('contact: message field');
  const blockStart = h.lastIndexOf('<div>', msgAt);
  h = h.slice(0, blockStart) + extra + h.slice(blockStart);
  h = h.replace(/value="Contact Us"/, `value="${t(K.submit)}"`);
  /* The quote card's picture: the owner's meeting table (K01,
     tools/replaceables.mjs CONTACT_CARD) as a still where the template's
     Professional Portrait film played — same box, under the card's own dots,
     washes, mark and quote. `stargo-contact-photo` gives it its size
     (tools/editorial-images.mjs) and its crop point (the "pages" block of
     css/stargo-fusion.css). The card sits beside the form at the top of the
     page from 768 up, so the still loads with the page. The alt is a marker
     that tools/editorial-images.mjs replaces with the photograph's sentence. */
  {
    const FILM = '6b9abecd-3545-3c29-02b3-795e2774129e';
    const card = findByClass(h, 'div', 'testimonials-card');
    if (!card || !card.text.includes(`id="${FILM}-video"`)) throw new Error('contact: the quote card no longer holds the Professional Portrait film');
    // Since 2026-10-24 a code-drawn scene of what happens after the form (tools/code-art-atmos.mjs
    // 'request') in place of K01; CONTACT_CARD is no longer placed.
    h = codeStill(h, FILM, requestHost(lang));
    const mo = motionAssets(['request']);
    h = s(h, '</head>', `${mo.css}\n</head>`, { count: 1 });
    h = s(h, '</body>', `${mo.js}</body>`, { count: 1 });
  }
  // A honeypot field for the form endpoint.
  h = h.replace(/(<form id="email-form"[^>]*>)/, '$1<div class="stargo-hp" aria-hidden="true"><label for="website">Website</label><input id="website" name="website" type="text" tabindex="-1" autocomplete="off"/></div>');
  if (!h.includes('stargo-hp')) throw new Error('contact: form not found');

  /* The form column the owner asked for (2026-09-10): 「联系页面也拿cinery模版来
     改但我要保留原网站如图6的这个」, settled on 2026-09-15 as B2 — keep this
     page's own two columns and its quote card, and swap ONLY the right-hand
     form for cinery's card.

     So everything above still runs: Mono's form is built, its fields filled,
     its honeypot added and every assertion it makes kept — and then the whole
     `.w-form` element it lives in is replaced by tools/blocks/cn-contact.mjs,
     which renders exactly that shape (one `.w-form` root, the form, then
     `.w-form-done` and `.w-form-fail` as siblings after it). The block carries
     this site's own ten fields and every hook js/stargo-forms.js and
     functions/api/contact.js read; what it takes from cinery is the card.

     Scoped through `.form-amin` because `w-form` is Webflow's own class and
     the page carries more than one. */
  {
    const col = findByClass(h, 'div', 'form-amin');
    const card = findByClass(col.text, 'div', 'w-form');
    if (!card.text.includes('stargo-hp')) throw new Error('contact: the .w-form inside .form-amin is not the one holding the form');
    const rebuilt = col.text.slice(0, card.start) + renderBlock('cn-contact', lang) + col.text.slice(card.end);
    h = h.slice(0, col.start) + rebuilt + h.slice(col.end);
  }
  /* The block's styles. This page does not go through inMonoShell — it is the
     Mono contact template returned whole — so the donor sheets the other pages
     get there have to be linked here, after Mono's own. Without this the
     cinery card renders with Mono's default form styling and nothing says so:
     measured before this line existed, the card's background computed
     `rgba(0,0,0,0)` and the fields were Mono's white inputs. That is the same
     silent failure the first cinery blocks shipped with, and it is silent
     precisely because an unstyled form still submits. */
  {
    const monoLink = /<link href="css\/monof-template\.app\.shared\.[a-f0-9]+\.css" rel="stylesheet" type="text\/css"\/>/;
    if (!monoLink.test(h)) throw new Error('contact: Mono stylesheet link not found, cannot attach the donor sheets');
    const sheets = [...new Set(Object.values(DONORS).map((d) => d.sheet))]
      .filter((f) => existsSync(`${SITE}/css/${f}`))
      .concat('donor-fonts.css')
      .map((f) => `<link href="css/${f}" rel="stylesheet" type="text/css"/>`)
      .join('\n');
    h = h.replace(monoLink, (m) => `${m}\n${sheets}`);
    if (!h.includes(`css/${DONORS.cinery.sheet}`)) throw new Error('contact: the cinery sheet did not attach; the form card would be unstyled');
  }

  /* 「(直接联系)」 (2026-10-21): the owner's own details under the quote card,
     for the buyer who would rather call, add him on WeChat or write than fill
     in the form — 联系人, 电话 (tel:, rings on a phone), 微信 (no web link: the
     ID as text, and a 「复制」 button that js/stargo-forms.js reveals and arms),
     WhatsApp and 邮箱, every value from copy.mjs CONTACT_INFO. It sits in the
     card's column after the card, so nothing that was on the page moves: on a
     desktop it rides in the column's sticky stack beside the form, on a phone
     it follows the card. Mono's own type (`top-text`) and the card column's
     width; the rest is the V8-CONTACT rule in css/stargo-fusion.css. */
  {
    const I = C.CONTACT_INFO;
    const L = I.labels;
    const U = C.CONTACT_UI;
    const row = (label, value) => `<div class="stargo-direct-row"><dt class="top-text sml">${t(label)}</dt><dd class="top-text">${value}</dd></div>`;
    const list = `<div class="stargo-direct"><p class="top-text">${t(U.heading)}</p><dl class="stargo-direct-list">${[
      row(L.person, escapeHtml(I.person)),
      row(L.phone, `<a href="${I.phoneHref}">${I.phone}</a>`),
      row(L.wechat, `<span class="stargo-direct-id">${I.wechat}</span><button type="button" class="stargo-copy" data-stargo-copy="${I.wechat}" data-stargo-copied="${t(U.wechatCopied)}" data-stargo-copied-short="${t(U.copied)}" aria-label="${t(U.copyWechat)} ${I.wechat}" hidden="">${t(U.copy)}</button>`),
      row(L.whatsapp, `<a href="${I.whatsappHref}" target="_blank" rel="noopener noreferrer">${I.whatsapp}</a>`),
      row(L.email, `<a href="mailto:${I.email}">${I.email}</a>`),
    ].join('')}</dl></div>`;
    const card = findByClass(h, 'div', 'testimonials-card');
    if (!card || findByClass(h, 'div', 'testimonials-card', 1)) throw new Error('contact: expected one quote card to set the direct details under');
    if (!h.slice(card.end).startsWith('<div class="spacer-s"></div>')) throw new Error('contact: the quote card is no longer followed by its spacer');
    h = h.slice(0, card.end) + list + h.slice(card.end);
  }

  /* The quote card is the other column and is untouched — 「图6」 is why B2 was
     chosen over replacing the page. Assert it survived the splice. */
  if (!findByClass(h, 'div', 'testimonials-card')?.text.includes('data-sg-scene="request"')) throw new Error('contact: the quote card lost its picture in the swap');
  /* Not the number of forms on the page — the Mono shell carries a second one
     in its footer — but the number that reach this site's endpoint. Exactly
     one form may post to /api/contact, and it must be the one that came out of
     the block with its honeypot. */
  if ((h.match(/action="\/api\/contact"/g) ?? []).length !== 1) {
    throw new Error(`contact: expected exactly one form posting to /api/contact, found ${(h.match(/action="\/api\/contact"/g) ?? []).length}`);
  }
  if ((h.match(/name="website"/g) ?? []).length !== 1) throw new Error('contact: expected exactly one honeypot after the swap');

  return h.replace(/<body\b/, '<body class="stargo-contact-page"');
};

/* ---- privacy.html / terms.html — Mono post layout ---------------------- */
/* The banner over privacy, terms and notices: one of Mono's own model
   portraits each (the owner's request of 2026-10-23), not the brand glow. */
const MONO = (f) => `assets/699b6466d5f19893993a4bf2/699b6466d5f19893993a${f}.webp`;
const LEGAL_BANNERS = { privacy: MONO('4f05_work-1'), terms: MONO('4f71_work-11'), notices: MONO('4f1c_work-13') };
function legalPage(spec, lang, banner) {
  const t = (p) => (typeof p === 'string' ? p : p[lang]);
  const { fn: s } = makeSub('legal');
  let h = tpl('post_designing-digital-systems-that-scale-with-your-business.html');
  h = s(h, 'October 4, 2025', t(spec.date));
  h = s(h, '>Designing digital systems that scale your business<', `>${t(spec.h1)}<`);
  h = setInner(h, '<div class="w-richtext">', t(spec.body).trim());
  h = setLink(h, 'Back to blog', { href: 'index.html', text: t(C.LEGAL.back) });
  h = h.replace(/url\(&quot;assets\/[^&]*blog-1\.webp&quot;\)/, `url(&quot;${banner}&quot;)`);   // the post banner photo
  // No "related stories" on a legal page.
  const related = elementContaining(h, '>Related Stories<', 'section');
  h = h.slice(0, related.start) + h.slice(related.end);
  if (/Related Stories|blog-flex/.test(h)) throw new Error('legal: related block survives');
  return h;
}
PAGES['privacy.html'] = (lang) => legalPage(C.LEGAL.privacy, lang, LEGAL_BANNERS.privacy);
PAGES['terms.html'] = (lang) => legalPage(C.LEGAL.terms, lang, LEGAL_BANNERS.terms);

/* ---- notices.html ----------------------------------------------------- */
PAGES['notices.html'] = (lang) => {
  const t = (p) => (typeof p === 'string' ? p : p[lang]);
  const N = C.NOTICES;
  const { fn: s } = makeSub('notices');
  let h = tpl('post_designing-digital-systems-that-scale-with-your-business.html');
  h = s(h, 'October 4, 2025', t(N.date));
  h = s(h, '>Designing digital systems that scale your business<', `>${t(N.h1)}<`);
  h = setInner(h, '<div class="w-richtext">', t(N.body).trim());
  h = setLink(h, 'Back to blog', { href: 'index.html', text: t(N.back) });
  h = h.replace(/url\(&quot;assets\/[^&]*blog-1\.webp&quot;\)/, `url(&quot;${LEGAL_BANNERS.notices}&quot;)`);   // the post banner photo
  /* The three "keep reading" cards carry the surface each one is about, from
     the owner's own product screenshots (the handoff of 2026-09-18):
       能力 / Capabilities     — "from the workspace to controlled improvement":
                                 the workspace home, whose own tab row names
                                 those areas of work;
       数字员工 / AI Workforce — "(288 specialized AI roles)" and ten functions:
                                 the experts library, which counts 288 / 288 and
                                 filters the roster by function;
       企业管理 / Enterprise   — "see progress, control approvals and budgets,
                                 check the results": the document centre, with
                                 the pipeline counters above it and quote
                                 approval in its navigation.
     They are 16:9 pictures of an interface in a 1.4:1 box, so the box stops
     cropping them and holds the picture's own border colour instead
     (css/stargo-fusion.css, V7-BLOG r3). They go in with the caption as a
     marker — any non-empty alt stops tools/editorial-images.mjs treating a
     picture as decoration — and that pass then writes the registered sentence
     for each screen, in the page's language, over it. */
  /* homemore (2026-10-23): 能力 shows the real Growth OS home capture and
     数字员工 the code-drawn 'team' scene in place of the two generated
     composites (tools/replaceables.mjs NOTICES_CARDS; tools/code-art-homemore.mjs). */
  [['699b6466d5f19893993a4dca_Sleek', NOTICES_CARDS[0]], ['699b6466d5f19893993a4d64_blog-2', NOTICES_CARDS[1]], ['699b6466d5f19893993a4e03_Futuristic', NOTICES_CARDS[2]]]
    .forEach(([k, src]) => { h = typeof src === 'string' ? swapImg(h, k, src, { alt: PRODUCT_CAPTION[lang] }) : swapToMotion(h, k, src.motion, lang, 'sg-mo-notice'); });
  /* The post template tags its "Related Stories" band <h1>, a second h1 after
     the notice's own title. It becomes h2; `.inner-title._02` carries its
     size, weight and spacing, and Mono's h1/h2 element rules differ only in
     what those class rules and the page's line-height already set. */
  h = s(h, '<h1 class="inner-title _02">Related Stories</h1>', `<h2 class="inner-title _02">${t(N.relatedTitle)}</h2>`);
  h = s(h, 'From foundational design to advanced optimization — built for digital growth.', t(N.relatedIntro));
  const cards = [
    ['November 11, 2025', 'The power of simplicity in modern real brand design', 'Learn effective social media marketing tips to engage your audience and build brand loyalty.', 'post_the-power-of-simplicity-in-modern-brand-design.html'],
    ['October 1, 2025', 'From idea to execution: building products that last', 'An overview of Content Management Systems, their benefits, and popular platforms.', 'post_from-idea-to-execution-building-products-that-last.html'],
    ['October 3, 2026', 'Why great brands are built on clarity, not complexity', 'Discover the latest SEO strategies for 2023 to enhance your website&#x27;s visibility and performance.', 'post_why-great-brands-are-built-on-clarity-not-complexity.html'],
  ];
  cards.forEach(([d, ti, p, href], i) => {
    const r = N.related[i];
    h = s(h, `>${d}<`, `>${t(r.tag)}<`, { count: 1 });
    h = s(h, `>${ti}<`, `>${t(r.title)}<`, { count: 1 });
    h = s(h, `>${p}<`, `>${t(r.desc)}<`, { count: 1 });
    h = s(h, `href="${href}"`, `href="${r.href}"`, { count: 1 });
  });
  h = s(h, '>Read more<', `>${t(N.view)}<`, { count: 4 });
  return h;
};

/* ---- download.html ---------------------------------------------------- */
/* 下载 (2026-11-13): Mono's post layout, like the legal pages. The title block
   says what the page is; the photo slot between the two curves becomes the
   dark download band (tools/downloads.mjs), so the curves frame it; the
   article body carries the install notes; no related stories. */
PAGES['download.html'] = (lang) => {
  const t = (p) => (typeof p === 'string' ? p : p[lang]);
  const D = DOWNLOAD_COPY;
  const { fn: s } = makeSub('download');
  let h = tpl('post_designing-digital-systems-that-scale-with-your-business.html');
  /* the eyebrow is 「( © date )」 in four <p>s; it becomes one 「(客户端下载)」 */
  const eyebrow = h.match(/<div class="flex-kllapa mkc">(?:<p class="top-text for-inr">[^<]*<\/p>)+<\/div>/);
  if (!eyebrow) throw new Error('download: the post title eyebrow is not where it was');
  h = h.replace(eyebrow[0], `<div class="flex-kllapa mkc"><p class="top-text for-inr">${t(D.eyebrow)}</p></div>`);
  h = s(h, '>Designing digital systems that scale your business<', `>${t(D.h1)}<`);
  const photo = h.match(/<section style="background-image:url\(&quot;assets\/[^&]*blog-1\.webp&quot;\)" class="section work-photo"><\/section>/);
  if (!photo) throw new Error('download: the post photo slot is not where it was');
  h = h.replace(photo[0], downloadBand(lang));
  h = setInner(h, '<div class="w-richtext">', `<h2>${t(D.notesTitle)}</h2>${t(DOWNLOAD_NOTES).trim()}`);
  h = setLink(h, 'Back to blog', { href: 'index.html', text: t(D.back) });
  const related = elementContaining(h, '>Related Stories<', 'section');
  h = h.slice(0, related.start) + h.slice(related.end);
  if (/Related Stories|blog-flex/.test(h)) throw new Error('download: related block survives');
  h = h.replace(/(<link href="css\/[^"]*mono[^"]*\.css"[^>]*>)/i, '$1\n<link href="css/stargo-download.css" rel="stylesheet" type="text/css"/>');
  if (!h.includes('css/stargo-download.css')) throw new Error('download: stylesheet not linked');
  h = s(h, '</body>', '<script src="js/stargo-download.js" defer></script></body>', { count: 1 });
  return h.replace(/<body\b/, '<body data-sg-download=""');
};

/* ---- 404.html --------------------------------------------------------- */
PAGES['404.html'] = (lang) => {
  const t = (p) => p[lang];
  const { fn: s } = makeSub('404');
  let h = tpl('404.html');
  /* Mono's utility page has no h1; its "404 Error Page" heading is the page's
     title, so it becomes the h1. `.h2` sets its size, weight and margins. */
  h = s(h, '<h2 class="h2">404 Error Page</h2>', `<h1 class="h2">${t(C.NOT_FOUND.title)}</h1>`);
  h = s(h, 'The page you are looking for doesn&#x27;t exist or has been moved', t(C.NOT_FOUND.text));
  h = setLink(h, 'Back Home', { href: 'index.html', text: t(C.NOT_FOUND.back) });
  return h;
};

/* Enterprise lane (2026-10-23): the enterprise page's story panels, 「(原则)」 picture and five module
   cards are drawn in code (tools/code-art-enterprise.mjs), applied to the page as built above. */
{
  const build = PAGES['enterprise.html'];
  PAGES['enterprise.html'] = (lang) => enterpriseArt(build(lang), lang);
}

/* ================================================================== main */

const FORBIDDEN = [
  /Mōno™ Studio/, /monostudio/i, /Awwwards/, /Lorem/i, /cal\.com/, /Tomato Store/, /Market Play/,
  /Forma Digital/, /Nero Vision/, /One Step/, /Bold Moves/, /Auralis/, /Light[\s\u00a0]Studio/, /Joda Trump/, /Elena Rossi/, /Adrian Keller/, /Camila Verga/,
  /\$\s?\d/, /logoipsum/i, /Get Template/, /template-navigator/, /youtube\.com/, /embedly/,
  /www\.stargomoto\.com/, /STARGO 企业官网/, /corporate website/i, /新利/,
  // stock photography that shipped with the templates (`_work-1.webp` … — not a word that ends
  // in "work", like the owner's s01-inquiry-rework-1600.webp)
  /Young%20Man%20Smiling/, /Sunset-Serenity/, /Joyful-Group/, /Red-Hat-Portrait/, /(?<![a-z])work-(?!(?:1|11|13)\.webp)\d+\.webp/, /work7\.webp/, /Matcha-Latte/, /Party-Scene/, /Scene%20/, /Portrait-of-a-Man/, /Diverse-Group/, /Coding-Workspace/, /Sleek%20Container/, /Futuristic/, /blog-\d\.webp/, /about-6/,
  // lifelogx template people, its CMS article images and its brand
  /Vibrant%20Orange/, /Stylish%20Portrait/, /Metallic%20Jacket/, /Rectangle%2043/, /69417cf6925a82af26179b70/, /Lifelogx/i, /Lina Elsen/, /Amira Brik/, /Mila Eron/, /Oren Solis/,
];
const ALLOWED = { 'notices.html': [/Mōno™ Studio/] };

mkdirSync(`${SITE}/en`, { recursive: true });
const written = [];
for (const lang of C.LANGS) {
  for (const [name, build] of Object.entries(PAGES)) {
    let html = build(lang);
    html = blogArtSheet(html, `${lang}/${name}`);   // tools/blog-art.mjs: the covers' sheet, on the pages that draw one
    html = applyChrome(html, { lang, current: name });
    html = vignettePage(html, lang, name);   // tools/code-art-vignettes.mjs: the homepage mosaic and the 每项 工作 ring, after the chrome has written the mosaic
    html = a11yPage(html, { lang, name });   // Z15: landmarks, skip link, heading semantics, names
    html = remapLinks(html);
    html = webpPage(html);
    html = imageSizes(html, `${lang}/${name}`);   // tools/image-size.mjs: width and height on every <img>
    html = speedPage(html, `${lang}/${name}`);   // tools/speed.mjs: first screen before the scripts
    assertInternalLinks(html, `${lang}/${name}`);
    const body = html.slice(html.indexOf('<body'));
    {
      const hits = [];
      for (const re of FORBIDDEN) {
        if ((ALLOWED[name] ?? []).some((ok) => ok.source === re.source)) continue;
        const m = body.match(re);
        if (m) hits.push(re + ' @ ...' + body.slice(Math.max(0, m.index - 90), m.index + 60).replace(/\s+/g, ' ') + '...');
      }
      if (hits.length) throw new Error('[' + lang + '/' + name + '] forbidden content:\n  ' + hits.join('\n  '));
    }
    for (const m of html.matchAll(/(?:src|href|data-src|data-poster-url|poster)="(assets\/[^"]+)"/g)) {
      const rel = decodeURIComponent(m[1]).split('?')[0];
      if (!existsSync(`${SITE}/${rel}`) && !existsSync(`${SITE}/${m[1]}`)) throw new Error(`[${lang}/${name}] missing asset: ${m[1]}`);
    }
    for (const m of html.matchAll(/srcset="([^"]*)"/g)) {
      for (const part of m[1].split(',')) {
        const f = part.trim().split(/\s+/)[0];
        if (f.startsWith('assets/') && !existsSync(`${SITE}/${decodeURIComponent(f)}`) && !existsSync(`${SITE}/${f}`)) throw new Error(`[${lang}/${name}] missing srcset asset: ${f}`);
      }
    }
    /* perfdata 2026-10-24: page conditions the CSS used to ask with body:has(#loop) / body:has(#atlas) /
       body:not(:has(.rk-price-tiers)) are stamped on <html data-sg-page> here instead. A :has() on body puts
       the whole page under it, and Chrome then re-matched every p / li / div those rules reach each time a
       code-drawn scene inserted a node or toggled a class (about 3x the style work of production on a
       phone scroll of capabilities). The marks are static, as the elements they stand for are. */
    {
      const marks = [[/\sid="loop"/, 'loop'], [/\sid="atlas"/, 'atlas'], [/\sclass="[^"]*\brk-price-tiers\b/, 'price-tiers']].filter(([re]) => re.test(html)).map(([, m]) => m);
      if (marks.length) html = html.replace(/<html(?=[\s>])/, `<html data-sg-page="${marks.join(' ')}"`);
    }
    /* Google review 2026-11-09 #08: a form's success and failure notices sit in
       the static page (hidden until js/stargo-forms.js shows one), so Google
       read them as page text and quoted 「提交没有成功，请稍后再试」 in results.
       data-nosnippet keeps both out of search snippets; display is unchanged. */
    html = html.replace(/<div class="([^"]*\bw-form-(?:done|fail)\b[^"]*)"(?![^>]*data-nosnippet)/g, '<div class="$1" data-nosnippet');
    // Every local file the page loads carries its content hash (Z18).
    html = versionPage(html);
    // Pages in a folder (blog/) link and load one level up; English pages one more.
    const depth = name.split('/').length - 1;
    html = relocateLinks(html, '../'.repeat(depth));
    const assetUp = '../'.repeat(depth + (lang === 'en' ? 1 : 0));
    if (assetUp) html = relocateAssets(html, assetUp);
    // Internal links straight to the clean URLs the site is served at (Z17).
    html = cleanLinks(html, lang === 'zh' ? name : `en/${name}`);
    {
      const hop = html.match(/\shref="(?![a-z][a-z0-9+.-]*:|\/\/)[^"]*\.html(?:[#?][^"]*)?"/i);
      if (hop) throw new Error(`[${lang}/${name}] internal link still names a .html file: ${hop[0].trim()}`);
    }
    // The finished page: no local css/js/asset URL without its ?v= stamp (tools/asset-version.mjs assertVersioned).
    assertVersioned(html, `${lang}/${name}`);
    const out = lang === 'zh' ? `${SITE}/${name}` : `${SITE}/en/${name}`;
    mkdirSync(out.slice(0, out.lastIndexOf('/')), { recursive: true });
    writeFileSync(out, html.replace(/[\t ]+$/gm, ''), 'utf8');
    written.push(`${lang}/${name}`);
  }
}
console.log(`wrote ${written.length} pages: ${written.join(', ')}`);
