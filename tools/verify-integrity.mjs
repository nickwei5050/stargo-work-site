import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { SITE, req } from './paths.mjs';
import { HERO, CAP_REAL } from './replaceables.mjs';
import { LD_FIXTURES } from './structured-data-fixtures.mjs';
import { OWNER_LABELS } from './owner-labels.mjs';
import { HEADERS, headerRules } from './headers.mjs';
import { launchOptions } from './browser-options.mjs';
const { chromium } = req('@playwright/test');
/* Repo-relative paths below; run from anywhere. */
process.chdir(SITE);
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4200';
const files = [...readdirSync('.').filter(f=>f.endsWith('.html')), ...readdirSync('en').filter(f=>f.endsWith('.html')).map(f=>'en/'+f), ...readdirSync('blog').map(f=>'blog/'+f), ...readdirSync('en/blog').map(f=>'en/blog/'+f)];
const browser = await chromium.launch(launchOptions()); const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const results = []; const OUT = '.wrangler/fix-qa-20260905'; mkdirSync(OUT, { recursive: true });
try {
  const checks = await p.evaluate(sources => {
    const docs = Object.fromEntries(sources.map(([f,h])=>[f,new DOMParser().parseFromString(h,'text/html')]));
    return Object.entries(docs).map(([file,doc])=> {
      const errors = [], ids = new Set();
      doc.querySelectorAll('[id]').forEach(e=>{ if(ids.has(e.id)) errors.push('duplicate id: '+e.id); ids.add(e.id); });
      for(const a of doc.querySelectorAll('a[href]')) {
        const raw = a.getAttribute('href'); const url = new URL(raw,'http://site.test/'+file);
        if(url.origin !== 'http://site.test') continue;
        const path = url.pathname.slice(1); /* clean URLs (/pricing, /en/) map to their files, as the server does */
        const targetFile = path === '' || path.endsWith('/') ? path+'index.html' : /\.html$/.test(path) ? path : path+'.html'; const target = docs[targetFile];
        /* a file offered for download (download.html: the Android APK) is not a page; its
           existence is checked below, outside the browser */
        if(/^assets\/[^?#]+\.(apk|zip|dmg|exe)$/.test(path)) continue;
        if(!target) { errors.push('missing page: '+raw); continue; }
        if(raw.endsWith('#')) errors.push('placeholder: '+raw);
        if(url.hash && !target.getElementById(decodeURIComponent(url.hash.slice(1)))) errors.push('missing anchor: '+raw);
        if(a.target==='_blank') errors.push('internal new tab: '+raw);
      }
      return {file,errors};
    });
  }, files.map(f=>[f,readFileSync(f,'utf8')]));
  for(const c of checks) { results.push({ name:c.file,pass:c.errors.length===0,errors:c.errors }); console.log(c.errors.length?'FAIL':'PASS',c.file,[...new Set(c.errors)].join('; ')); }
  /* 下载 (2026-11-13): every installer the site serves itself must be in the tree. */
  for(const file of files) {
    const missing = [...readFileSync(file,'utf8').matchAll(/href="((?:\.\.\/)*assets\/[^"?#]+\.(?:apk|zip|dmg|exe))"/g)].map(m => m[1].replace(/^(\.\.\/)+/, '')).filter(f => !existsSync(decodeURIComponent(f)));
    if(missing.length) { results.push({ name:file+' downloads',pass:false,errors:missing }); console.log('FAIL',file,'download files missing:',missing.join('; ')); }
  }
  /* Every picture says its size (tools/image-size.mjs, 2026-12-20), so the room it needs is kept before its
     file arrives and nothing below it moves. Each <img> of every built page carries whole numbers in width and
     height (a <source> that swaps in another crop too), and the pair has the shape of the picture itself as
     this browser decodes it, one pixel of rounding allowed, for every file of its srcset. */
  {
    const r = await p.evaluate(async ({ sources, base }) => {
      const tags = [], none = [];
      for (const [file, h] of sources) {
        const d = new DOMParser().parseFromString(h, 'text/html');
        const at = u => new URL(u, base+'/'+file).href;
        const list = v => (v || '').split(/(?:\s+(?:\d+w|[\d.]+x))?\s*,\s*(?=(?:https?:|data:image|\.{0,2}\/|assets\/))/i).map(s => s.trim().split(/\s+/)[0]).filter(Boolean).map(at);
        for (const root of [d, ...[...d.querySelectorAll('template')].map(t => t.content)]) for (const e of root.querySelectorAll('img, picture > source')) {
          const [w, h2] = ['width', 'height'].map(k => e.getAttribute(k) || '');
          // data-sg-src / data-sg-srcset: the side menu's slides, loaded when it opens (tools/speed.mjs)
          const src = e.getAttribute('src') || e.getAttribute('data-sg-src');
          const urls = [...(src ? [at(src)] : []), ...list(e.getAttribute('srcset') || e.getAttribute('data-sg-srcset'))];
          const name = (urls[0] || e.outerHTML).replace(base+'/', '').split('?')[0].slice(0, 120);
          if (!urls.length || !/^[1-9]\d*$/.test(w) || !/^[1-9]\d*$/.test(h2)) none.push(file+': '+name+' (width="'+w+'" height="'+h2+'")');
          else tags.push({ file, name, w: +w, h: +h2, urls });
        }
      }
      const urls = [...new Set(tags.flatMap(t => t.urls))], size = new Map();
      await Promise.all(Array.from({ length: 8 }, async () => {
        for (let u; (u = urls.pop());) { const i = new Image(); i.src = u; await i.decode().catch(() => {}); size.set(u, [i.naturalWidth, i.naturalHeight]); }
      }));
      const wrong = [];
      for (const t of tags) for (const u of t.urls) {
        const [nw, nh] = size.get(u), small = Math.min(1, nw / t.w);   // a srcset file is the same picture, smaller: compare at its own scale
        const off = nw && nh ? Math.min(Math.abs(t.h * small - t.w * small * nh / nw), Math.abs(t.w * small - t.h * small * nw / nh)) : Infinity;
        if (off > 1) wrong.push(t.file+': '+u.replace(base+'/', '').split('?')[0].slice(0, 120)+' is '+nw+'x'+nh+', the tag says '+t.w+'x'+t.h);
      }
      return { none, wrong, tags: tags.length, files: size.size };
    }, { sources: files.map(f => [f, readFileSync(f,'utf8')]), base: BASE });
    const errors = [...new Set([...r.none.map(e => 'no size: '+e), ...r.wrong.map(e => 'wrong shape: '+e)])];
    results.push({ name:'every picture has its size',pass:errors.length===0,errors });
    console.log(errors.length?'FAIL':'PASS','every picture has its size',errors.length ? `${r.none.length} tag(s) without a size, ${r.wrong.length} with a wrong shape: ${errors.slice(0,12).join('; ')}` : `(${r.tags} tags, ${r.files} files)`);
  }
  { /* Strict-Transport-Security (2026-12-20): every page is sent with it, a year, this host only. The text is
       the `_headers` file tools/make-dist.mjs writes; tools/verify-worker.mjs checks the answer itself. */
    const rules = headerRules(HEADERS), name = 'strict-transport-security';
    const set = rules.filter(r => name in r.set).map(r => r.path+' '+r.set[name]);
    const errors = [];
    if (set.join('; ') !== '/* max-age=31536000') errors.push('Strict-Transport-Security is '+(set.join('; ')||'not sent')+', expected one rule: /* max-age=31536000');
    if (rules.some(r => r.clear.includes(name))) errors.push('a later rule clears Strict-Transport-Security');
    results.push({ name:'Strict-Transport-Security on every page',pass:errors.length===0,errors }); console.log(errors.length?'FAIL':'PASS','Strict-Transport-Security on every page',errors.join('; '));
  }
  { /* Content-Security-Policy (2026-12-27): present on /* and never cleared. */
    const rules = headerRules(HEADERS), name = 'content-security-policy';
    const set = rules.filter(r => name in r.set);
    const errors = [];
    if (set.length !== 1 || set[0].path !== '/*' || !/default-src\s+'self'/.test(set[0].set[name]) || !/object-src\s+'none'/.test(set[0].set[name])) errors.push('Content-Security-Policy missing or malformed on /*');
    if (rules.some(r => r.clear.includes(name))) errors.push('a later rule clears Content-Security-Policy');
    results.push({ name:'Content-Security-Policy on every page',pass:errors.length===0,errors }); console.log(errors.length?'FAIL':'PASS','Content-Security-Policy on every page',errors.join('; '));
  }
  { /* Zero-width characters (2026-12-27): published HTML must contain none (U+200B..200D, U+2060, U+FEFF). */
    const zw = [];
    for (const f of files) {
      const m = readFileSync(f, 'utf8').match(/[\u200B-\u200D\u2060\uFEFF]/g);
      if (m) zw.push(`${f}: ${m.length}`);
    }
    results.push({ name:'no zero-width characters in published HTML',pass:zw.length===0,errors:zw }); console.log(zw.length?'FAIL':'PASS','no zero-width characters in published HTML',zw.join('; '));
  }
  /* The homepage theatre: the brand film in the centre and, round it, six slots with the system's own
     screens (tools/real-theatre.mjs; tools/replaceables.mjs HERO.real records which crop each cell
     shows, in the ring's DOM order). Not the photographs W01–W06 of 2026-10-23 and earlier, and not
     the code-drawn desk windows (js/stargo-motion-desk.js) that stood in for the screens until the
     owner asked for real captures on 2026-10-24 — a merge that brings either back fails here. Each
     slot's <img> carries the alt (the slot itself is not role="img"), and the grid holds no other image. */
  const theatreIds = HERO.real.filter(Boolean).map(c => c.id);
  for(const file of ['index.html','en/index.html']) {
    const html = readFileSync(file,'utf8');
    const doc = await p.evaluate(h => { const d = new DOMParser().parseFromString(h,'text/html'); const g = d.querySelector('.video-grid'); if (!g) return null;
      const slots = [...g.querySelectorAll('.sg-real')];
      return { slots: slots.map(s => s.dataset.real || ''), roleImg: slots.filter(s => s.hasAttribute('role') || s.hasAttribute('aria-label')).length,
        alts: slots.map(s => { const i = s.querySelectorAll('img'); return i.length === 1 && i[0].classList.contains('sg-real-img') ? (i[0].getAttribute('alt') || '').trim() : ''; }),
        tags: slots.filter(s => s.querySelector('.sg-real-tag')).length,
        hosts: g.querySelectorAll('[data-sg-scene]').length, film: !!g.querySelector('video[data-stargo-video]'),
        stills: g.querySelectorAll('img:not(.sg-real-img), img.stargo-still').length }; }, html);
    const errors = [];
    if (!doc) errors.push('theatre grid missing');
    else {
      if (doc.slots.join() !== theatreIds.join()) errors.push('theatre slots: '+doc.slots.join(',')+' (HERO.real: '+theatreIds.join(',')+')');
      if (doc.roleImg) errors.push(doc.roleImg+' theatre slot(s) carry role/aria-label; the <img> carries the alt');
      if (doc.alts.some(a => !a)) errors.push('theatre slot without exactly one alt-bearing .sg-real-img');
      if (doc.tags !== 6) errors.push('theatre slots with a 真实界面 tag: '+doc.tags);
      if (doc.hosts !== 0) errors.push('theatre motion hosts: '+doc.hosts);
      if (!doc.film) errors.push('theatre film missing');
      if (doc.stills !== 0) errors.push('theatre stills: '+doc.stills);
    }
    if (/stargo-photo\/w0[1-6]-/.test(html)) errors.push('a W01–W06 photograph is referenced');
    if (/stargo-motion-desk\.(js|css)/.test(html)) errors.push('the desk scenes (stargo-motion-desk) are loaded');
    results.push({ name:file+' theatre',pass:errors.length===0,errors }); console.log(errors.length?'FAIL':'PASS',file+' theatre',errors.join('; '));
  }
  { // nor does any other page load the desk scenes: they were the theatre's alone
    const desk = files.filter(f => /stargo-motion-desk\.(js|css)/.test(readFileSync(f,'utf8')));
    results.push({ name:'desk scenes unplaced',pass:desk.length===0,errors:desk }); console.log(desk.length?'FAIL':'PASS','desk scenes unplaced',desk.join(', '));
  }
  /* The capability page's real screens (2026-10-24). The owner, 17:27 UTC: 「你现在也全是代码了，我系统的画面都没有了！
     我需要真实系统截图放在特定的地方」. Since then the four area cards, the Sales Desk rows 1 and 3, the quote band, the
     图片 / 视频 portrait and the first AI-team card show crops of the system's own screens (tools/replaceables.mjs
     CAP_REAL, tools/real-capabilities.mjs), each where its scene was, in that order, with the 真实界面 tag
     and an alt that says what the screen shows, with no label or note after it. The scenes they replaced
     (areaGrowth … areaTeam, inbox, account, quote, creative, crewRoles) must not come back beside them, nor
     their scripts; the Growth OS rows, the 每项工作 ring, crewBoard and the team card stay drawn in code. A merge
     that drops a slot or brings a scene back fails here. */
  const capIds = [...CAP_REAL.areas.map(a=>a.id), CAP_REAL.inbox.id, CAP_REAL.account.id, CAP_REAL.quote.id, CAP_REAL.creative.id, CAP_REAL.crew.id];
  for(const file of ['capabilities.html','en/capabilities.html']) {
    const html = readFileSync(file,'utf8');
    const doc = await p.evaluate(h => { const d = new DOMParser().parseFromString(h,'text/html'); return {
      slots: [...d.querySelectorAll('[data-real]')].map(s => { const img = s.querySelector('picture > img.sg-real-img'); return { id: s.dataset.real, tag: (s.querySelector('.sg-real-tag')?.textContent||'').trim(), alt: img?.getAttribute('alt')||'', src: img?.getAttribute('src')||'', w: +(img?.getAttribute('width')||0), h: +(img?.getAttribute('height')||0), srcset: !!img?.getAttribute('srcset'), sources: [...s.querySelectorAll('picture > source')].map(x => (x.getAttribute('srcset')||'').split(/[\s,]+/)[0]), inScene: !!s.closest('[data-sg-scene]') }; }),
      scenes: [...d.querySelectorAll('[data-sg-scene]')].map(e => e.dataset.sgScene) }; }, html);
    const errors = [];
    if (doc.slots.map(s=>s.id).join() !== capIds.join()) errors.push('real slots: '+doc.slots.map(s=>s.id).join(','));
    for (const s of doc.slots) {
      if (s.tag !== (file.startsWith('en/') ? 'Real screen' : '真实界面')) errors.push(s.id+' tag: '+s.tag);
      // 2026-12-08 (owner): no 示意 / 演示数据 label and no note about the names and figures; the alt describes the screen
      if (s.alt.length < 8 || OWNER_LABELS.test(s.alt)) errors.push(s.id+' alt: '+s.alt);
      if (!s.w || !s.h || !s.srcset) errors.push(s.id+' img lacks width/height/srcset');
      for (const u of [s.src, ...s.sources]) if (!u || !existsSync(u.replace(/^(\.\.\/)+/,'').split('?')[0])) errors.push(s.id+' missing file: '+u);
      if (s.inScene) errors.push(s.id+' sits inside a scene host');
    }
    const back = doc.scenes.filter(n => /^(area(Growth|Context|Deal|Team)|inbox|account|quote|creative|crewRoles)$/.test(n));
    if (back.length) errors.push('replaced scenes back: '+back.join(','));
    for (const keep of ['lanes','crewBoard','team']) if (!doc.scenes.includes(keep)) errors.push('kept scene missing: '+keep);
    for (const gone of ['stargo-motion-areas','stargo-motion-sales','stargo-motion-quote','stargo-motion-creative']) if (html.includes(gone+'.js') || html.includes(gone+'.css')) errors.push('replaced scenes still load '+gone);
    if (!html.includes('css/stargo-real-capabilities.css')) errors.push('css/stargo-real-capabilities.css not linked');
    results.push({ name:file+' real screens',pass:errors.length===0,errors }); console.log(errors.length?'FAIL':'PASS',file+' real screens',errors.join('; '));
  }
  for(const lang of ['', 'en/']) {
    await p.goto(BASE+'/'+lang+'pricing.html',{waitUntil:'load'}); await p.waitForTimeout(1800);
    await p.addScriptTag({path:req.resolve('axe-core/axe.min.js')});
    const audit = await p.evaluate(async()=>{ const a=await axe.run(document,{runOnly:{type:'rule',values:['aria-prohibited-attr','aria-required-parent','aria-valid-attr-value','link-name','color-contrast']}}); return { violations:a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,html:n.html,summary:n.failureSummary}))})), incomplete:a.incomplete.map(v=>({id:v.id,count:v.nodes.length})) }; });
    writeFileSync(`${OUT}/${lang?'en':'zh'}-pricing-axe.json`,JSON.stringify(audit,null,2));
    results.push({name:lang+'pricing accessibility',pass:audit.violations.length===0,errors:audit.violations}); console.log(audit.violations.length?'FAIL':'PASS',lang+'pricing accessibility',audit.violations.map(v=>v.id));
  }
  /* Structured data says what the page says (2026-12-08, AI audit). Every FAQPage question and answer is
     printed on its page, word for word, and each answer sits in the same FAQ item as its own question
     (the text is read from the HTML, so an answer in a collapsed accordion counts); no page offers a price,
     as a field or as an amount written in words (the site publishes none since 2026-11-05); every page but
     the homepage and 404 names its place with a BreadcrumbList numbered 1 to n that starts at the home page
     of its language and ends at its canonical URL. A page whose structured data cannot be read is a failure
     of that page, and the other pages are still checked. The same check then runs on the hand-made pages in
     tools/structured-data-fixtures.mjs, so a change that stops it catching one of them fails here too. */
  {
    const checkLd = sources => {
      // Zero-width space, non-joiner, joiner, word joiner, BOM: invisible marks the Chinese pages may carry.
      const ZW = new RegExp('[' + [0x200B, 0x200C, 0x200D, 0x2060, 0xFEFF].map(c => String.fromCharCode(c)).join('') + ']', 'g');
      const norm = s => (typeof s === 'string' ? s : '').replace(ZW, '').replace(/\s+/g, ' ').trim();
      const types = n => [].concat(n?.['@type'] ?? []);
      const PRICE_TYPES = ['Offer', 'AggregateOffer', 'PriceSpecification', 'UnitPriceSpecification', 'CompoundPriceSpecification'];
      const PRICE_KEYS = new Set(['offers', 'price', 'lowPrice', 'highPrice', 'priceCurrency', 'priceSpecification', 'priceRange', 'minPrice', 'maxPrice']);
      // An amount with its currency, either side of the number: CNY 10,000, ¥10000, CNY10000, 10000 RMB,
      // 10,000 yuan, 3万元. A currency named without an amount is not a price, and 元旦 is a holiday.
      const PRICE_TEXT = /(?:CNY|RMB|USD|EUR|US\$|人民币|美元|[¥￥€£$])\s?\d|\d[\d,.]*\s?(?:万|千)?\s?(?:CNY|RMB|USD|EUR|人民币|美元|元(?![旦宵])|块钱|yuan\b|dollars?\b)/i;
      const priceHits = (v, out = []) => {
        if (Array.isArray(v)) v.forEach(x => priceHits(x, out));
        else if (v && typeof v === 'object') {
          for (const t of types(v)) if (PRICE_TYPES.includes(t)) out.push('@type ' + t);
          for (const [k, x] of Object.entries(v)) { if (PRICE_KEYS.has(k)) out.push(k); priceHits(x, out); }
        } else if (typeof v === 'string') { const m = v.match(PRICE_TEXT); if (m) out.push('text "' + m[0] + '"'); }
        return out;
      };
      const list = v => (v == null ? [] : [].concat(v));
      // Every node, however deep the @graph nesting; a wrapper counts as a node only if it has its own @type.
      const flat = v => Array.isArray(v) ? v.flatMap(flat)
        : v && typeof v === 'object' && '@graph' in v ? [...(v['@type'] ? [v] : []), ...flat(v['@graph'])]
        : v == null ? [] : [v];
      const url = it => [it?.item, it?.item?.['@id'], it?.item?.url, it?.url].find(x => typeof x === 'string' && x);
      return sources.map(([file, h]) => {
        const errors = []; let faq = 0;
        try {
          const d = new DOMParser().parseFromString(h, 'text/html');
          // The price walk sees every parsed value, wrappers included; the other checks use the nodes.
          const raw = [...d.querySelectorAll('script[type="application/ld+json"]')].map(s => JSON.parse(s.textContent));
          const nodes = flat(raw);
          d.querySelectorAll('script,style,template,noscript').forEach(e => e.remove());
          const text = norm(d.body ? d.body.textContent : '');
          const seen = new Map();
          const textOf = e => { if (!seen.has(e)) seen.set(e, norm(e.textContent)); return seen.get(e); };
          // From each smallest element that holds the question, the nearest ancestor that also holds the
          // answer must hold no other question of the same FAQPage.
          const sameItem = (name, answer, others) => {
            const holders = [...(d.body ? d.body.querySelectorAll('*') : [])].filter(e => textOf(e).includes(name));
            return holders.filter(e => ![...e.children].some(c => textOf(c).includes(name))).some(e => {
              let a = e; while (a && !textOf(a).includes(answer)) a = a.parentElement;
              return a && !others.some(o => textOf(a).includes(o));
            });
          };
          const canonical = d.querySelector('link[rel="canonical"]')?.getAttribute('href');
          for (const n of nodes.filter(n => types(n).includes('FAQPage'))) {
            const qs = list(n.mainEntity);
            if (!qs.length) errors.push('FAQPage without questions');
            const names = qs.map(q => norm(q?.name));
            qs.forEach((q, i) => {
              faq++;
              const answers = list(q?.acceptedAnswer);
              if (answers.length !== 1) errors.push('FAQPage question without exactly one accepted answer: ' + (names[i] || '(empty)'));
              const name = names[i], answer = norm(answers[0]?.text);
              const onQ = !!name && text.includes(name), onA = !!answer && text.includes(answer);
              if (!onQ) errors.push('FAQPage question empty or not on the page: ' + (name || '(empty)'));
              if (!onA) errors.push('FAQPage answer empty or not on the page: ' + (answer.slice(0, 40) || '(empty)'));
              if (onQ && onA && !sameItem(name, answer, names.filter((o, j) => j !== i && o))) errors.push('FAQPage answer is not in the same item as its question: ' + name);
            });
          }
          const prices = [...new Set(priceHits(raw))];
          if (prices.length) errors.push('structured data names a price: ' + prices.join(', '));
          const lists = nodes.filter(n => types(n).includes('BreadcrumbList'));
          if (!/^(en\/)?(index|404)\.html$/.test(file) && !lists.length) errors.push('no BreadcrumbList');
          // Home of this page's language: https://stargowork.com/ or https://stargowork.com/en/.
          const home = canonical ? new URL(file.startsWith('en/') ? '/en/' : '/', canonical).href : null;
          const onSite = it => { try { return new URL(url(it)).origin === new URL(canonical).origin; } catch { return false; } };
          for (const l of lists) {
            const items = list(l.itemListElement);
            if (items.length < 2) { errors.push('BreadcrumbList has fewer than two items'); continue; }
            const numbered = items.map(it => it?.position).sort((a, b) => a - b).every((x, i) => x === i + 1);
            if (!numbered) errors.push('BreadcrumbList positions are not 1 to ' + items.length);
            const inOrder = numbered ? [...items].sort((a, b) => a.position - b.position) : items;
            if (url(inOrder[0]) !== home) errors.push('BreadcrumbList does not start at ' + home);
            if (url(inOrder[inOrder.length - 1]) !== canonical) errors.push('BreadcrumbList does not end at ' + canonical);
            if (!items.every(onSite)) errors.push('BreadcrumbList has an item without an address on this site');
          }
        } catch (e) { errors.push('structured data unreadable: ' + e.message); }
        return { file, errors, faq };
      });
    };
    const ld = await p.evaluate(checkLd, files.map(f => [f, readFileSync(f, 'utf8')]));
    const errors = ld.flatMap(r => r.errors.map(e => r.file + ': ' + e));
    for (const f of ['index.html', 'en/index.html', 'pricing.html', 'en/pricing.html', 'capabilities.html', 'en/capabilities.html']) if (!ld.find(r => r.file === f)?.faq) errors.push(f + ': no FAQPage');
    results.push({ name: 'structured data matches the pages', pass: errors.length === 0, errors }); console.log(errors.length ? 'FAIL' : 'PASS', 'structured data matches the pages', errors.join('; '));
    const fx = await p.evaluate(checkLd, LD_FIXTURES.map(([f, , h]) => [f, h]));
    const missed = fx.flatMap((r, i) => { const [, label, , want] = LD_FIXTURES[i]; return r.errors.length === want ? [] : [`"${label}": ${r.errors.length} error(s), expected ${want} (${r.errors.join(' | ')})`]; });
    results.push({ name: `structured data check catches the ${LD_FIXTURES.length} hand-made cases`, pass: missed.length === 0, errors: missed }); console.log(missed.length ? 'FAIL' : 'PASS', `structured data check catches the ${LD_FIXTURES.length} hand-made cases`, missed.join('; '));
  }
} finally { await browser.close(); }
writeFileSync(`${OUT}/integrity-results.json`,JSON.stringify(results,null,2));
process.exitCode=results.some(r=>!r.pass)?1:0;
