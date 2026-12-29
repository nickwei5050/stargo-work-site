/**
 * The privacy promises of the site, checked on the BUILT pages and in a real browser (the review record in the private control repository).
 *
 *   npm run verify:privacy     (serves the repository itself; BASE_URL to reuse a server)
 *
 * On the pages: the two policies state the same facts (where the data is stored, who receives it, how long it stays, the
 * AI), no page and no knowledge-base draft repeats a statement that was wrong, every form carries its consent block, and
 * the policy, the forms and the chat notice carry one version.
 * In the browser: nothing goes to Google before Accept, Reject and Global Privacy Control are respected, a choice can be
 * changed, and a form is not sent without the consent its visitor is asked for. Google and /api/contact are answered here;
 * nothing leaves this machine. The page is opened under its real host name, mapped to the local server, because
 * js/consent-banner.js never loads Google on localhost, and with a test id in place of the real one.
 */
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { SITE, req } from './paths.mjs';
import { launchOptions, tickConsent } from './browser-options.mjs';
import { GA4_ID, GOOGLE_HOST, pages } from './google-tag.mjs';
import { CONTACT_INFO, CREDIT_CODE, LEGAL_ENTITY, LEGAL_ENTITY_EN, PRIVACY_VERSION } from './copy.mjs';

const { chromium } = req('@playwright/test');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4200';
const read = (rel) => readFileSync(`${SITE}/${rel}`, 'utf8');
const words = (html) => html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, '’').replace(/\s+/g, ' ');
let checks = 0;
const failed = [];
async function check(label, run) {
  try { await run(); checks++; console.log(`  ok  ${label}`); } catch (e) { failed.push(label); console.error(`  FAIL  ${label}\n        ${String(e?.message || e).split('\n').slice(0, 6).join('\n        ')}`); }
}
const has = (text, list) => { for (const w of list) assert(w instanceof RegExp ? w.test(text) : text.includes(w), `missing: ${w}`); };
const hasNot = (text, list) => { for (const w of list) assert(!(w instanceof RegExp ? w.test(text) : text.includes(w)), `must not appear: ${w}`); };

/* ------------------------------------------------------------------ the pages */
const POLICY = { zh: read('privacy.html'), en: read('en/privacy.html') };
/* From the date line above the heading to the footer. */
const article = (html) => { const a = html.search(/更新日期：|Last updated: /), b = html.indexOf('<footer', a); assert(a > 0, 'no date line'); return html.slice(a, b > a ? b : undefined); };
const [y, m, d] = PRIVACY_VERSION.split('-').map(Number);

await check('the Chinese policy states the measured facts', () => has(words(article(POLICY.zh)), [
  `更新日期：${y} 年 ${m} 月 ${d} 日`, LEGAL_ENTITY, CREDIT_CODE, CONTACT_INFO.person, CONTACT_INFO.phone, CONTACT_INFO.email,
  '存放在美国的一台服务器上', '员工在中国查看和处理', 'DeepSeek', 'OpenAI', 'Cloudflare, Inc.', 'Plus Five Five, Inc.', 'GNAME.COM PTE. LTD.', '深圳市腾讯计算机系统有限公司', 'Google LLC', 'GitHub, Inc.',
  '先回答您的是 AI 客服，不是真人', '您在表单里填写的内容不会发给 AI', '最后一次联系后 24 个月', '180 天', '14 个月后删除', '约 6 个月', '单独同意', '网信部门', '最迟 30 日内答复', '不满十四周岁', '_ga', 'cw_conversation', 'cf_clearance', 'gos-consent', 'gos-chat-notice', 'stargo-intro',
]));
await check('the English policy states the same facts', () => has(words(article(POLICY.en)), [
  `Last updated: ${PRIVACY_VERSION}`, LEGAL_ENTITY_EN, LEGAL_ENTITY, CREDIT_CODE, CONTACT_INFO.person, CONTACT_INFO.phone, CONTACT_INFO.email,
  'a server in the United States', /staff in China/, 'DeepSeek', 'OpenAI', 'Cloudflare, Inc.', 'Plus Five Five, Inc.', 'GNAME.COM PTE. LTD.', 'Tencent', 'Google LLC', 'GitHub, Inc.',
  'An AI assistant answers first, not a person', 'What you enter in a form is not sent to the AI', '24 months after our last contact', '180 days', 'after 14 months', 'explicit consent', 'Art. 6(1)(f)', '_ga', 'cw_conversation', 'cf_clearance', 'gos-consent', 'gos-chat-notice', 'stargo-intro',
]));
await check('both policies: same sections, same rows, no empty cell, no leftover of the generator', () => {
  const shape = (html) => (article(html).match(/<table[\s\S]*?<\/table>/g) || []).map((t) => t.split('<tr').length - 2);
  assert.deepEqual(shape(POLICY.zh), shape(POLICY.en)); assert.equal(shape(POLICY.zh).length, 3);
  for (const html of Object.values(POLICY)) {
    const body = article(html);
    assert(!/<td[^>]*>\s*<\/td>/.test(body), 'an empty cell'); assert(!/\{\{|\$\{|undefined|\[object/.test(body), 'a leftover');
    assert.equal(body.split('id="transfer"').length, 2, 'one #transfer'); assert(/id="transfer"[^>]*>6\. /.test(body), '#transfer is section 6, which the forms name');
    assert(body.includes('href="#cookie-settings"'), 'the way to change the choice');
  }
});
/* Wrong, unprovable, or the name of an internal tool. A policy never says these. */
await check('neither policy says what is not true or cannot be shown', () => {
  hasNot(words(article(POLICY.zh)), [/服务器(?:在|位于|存放在)中国/, '核心服务器', /ICP/i, '不向第三方共享', /绝不(?!影响)/, '匿名统计', '不投放广告', '符合 GDPR', '合规', '备案网站', '模板', 'PushPlus', '表单内容写入数据库', /Chatwoot|MaxKB|Twenty|Umami/i, /\bG-[A-Z0-9]{6,}|GTM-/, /AI ?生成(?:的)?图/]);
  hasNot(words(article(POLICY.en)), [/servers? (?:is |are )?(?:located )?in (?:mainland )?China/i, /\bICP\b/, /never share/i, /anonymous (?:statistics|data)/i, /runs? no ads/i, /(?:GDPR|PIPL)[- ]compliant/i, /template/i, 'PushPlus', /Chatwoot|MaxKB|Twenty|Umami/i, /\bG-[A-Z0-9]{6,}|GTM-/, /AI-generated images/i]);
});
await check('no page and no knowledge-base draft repeats an old statement', () => {
  const old = ['提交即表示你同意', 'you agree to our Terms', 'By contacting us, you', 'By contacting us, I', '不使用分析或广告 Cookie', 'no analytics or advertising cookies', '在线客服接入后', '广告信号保持关闭', 'advertising signals stay off', '数据留在企业的服务器上', '不会写入数据库', 'does not write form contents'];
  for (const rel of [...pages(), 'growthos/kb-draft/zh.md', 'growthos/kb-draft/en.md', 'growthos/kb-draft/missing.md']) { const text = words(read(rel)); for (const w of old) assert(!text.includes(w), `${rel}: ${w}`); }
  has(read('growthos/kb-draft/zh.md'), ['存放在美国的一台服务器上', '点“同意”以后才加载', '180 天后自动清除']);
  has(read('growthos/kb-draft/en.md'), ['a server in the United States', 'off until you press "Accept"', '180 days']);
  const greeting = JSON.parse(read('growthos/bridge-tenant.draft.json')).tenants[0].greetingReply;
  assert(greeting.zh.includes('AI 客服') && greeting.en.includes('AI assistant'), 'the greeting says that an AI answers');
});
await check('every page: links to the policy and the cookie settings, and the consent block in every form', () => {
  let forms = 0;
  for (const rel of pages()) {
    const html = read(rel), en = rel.startsWith('en/'), base = en ? '/en/privacy' : '/privacy';
    assert(html.includes(`href="${base}"`), `${rel}: no link to the policy`);
    assert(html.includes(`href="${base}#cookie-settings"`), `${rel}: no cookie settings`);
    for (const form of html.match(/<form\b[\s\S]*?<\/form>/g) || []) {
      if (!form.includes('action="/api/contact"')) continue;
      forms++;
      assert.equal(form.split('data-gos-consent=').length, 2, `${rel}: a form without its consent block`);
      assert(form.includes(`data-gos-version="${PRIVACY_VERSION}"`), `${rel}: another version`);
      const boxes = form.match(/<input type="checkbox"[^>]*>/g) || [], news = form.includes('data-stargo-form="newsletter"');
      assert.deepEqual(boxes.map((b) => /name="([^"]+)"/.exec(b)[1]), en ? ['privacy_consent', 'transfer_consent', ...(news ? ['privacy_consent'] : []), 'transfer_consent'] : ['privacy_consent', 'transfer_consent'], rel);
      /* The first two are for a page without its scripts, in every language. */
      boxes.forEach((b, i) => { assert(!/\schecked/.test(b), `${rel}: ticked in advance`); assert(i > 1 ? /\sdisabled/.test(b) : /\srequired/.test(b), `${rel}: ${b}`); });
    }
  }
  assert(forms >= 42, `only ${forms} forms seen`);
});
await check('one version in the policy, the forms and the chat notice', () => assert(read('js/stargo-chat.js').includes(`var VERSION = '${PRIVACY_VERSION}';`)));

/* ---------------------------------------------------------------- the browser */
const HOST = 'stargowork.com';
const TEST_ID = 'G-TEST000001';
const at = new URL(BASE);
const local = ['127.0.0.1', 'localhost'].includes(at.hostname);
const ORIGIN = `http://${HOST}:${at.port || 80}`;
const SHOTS = process.env.PRIVACY_SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

if (!local) console.log(`  --  browser part not run: it needs a local server, not ${BASE}`);
else {
  /* --no-proxy-server: with a proxy the mapped name would be asked for outside. */
  const options = launchOptions();
  const browser = await chromium.launch({ ...options, args: ['--no-proxy-server', `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  const NOTICE = '.gos-cookie-notice';
  async function visit(path, { timezoneId = 'America/New_York', gpc = false, id = TEST_ID, width = 1440, javaScriptEnabled = true, answered = false, opening = false } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, timezoneId, javaScriptEnabled });
    if (gpc) await ctx.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true, configurable: true }));
    /* The live site is https; on this http address the browser leaves out randomUUID, which the pages use. */
    await ctx.addInitScript(() => { if (!crypto.randomUUID) crypto.randomUUID = () => '00000000-0000-4000-8000-000000000000'; });
    if (!opening) await ctx.addInitScript(() => sessionStorage.setItem('stargo-intro', '1'));
    /* The test id goes into the page before its deferred scripts run. */
    if (javaScriptEnabled) await ctx.addInitScript((value) => {
      const put = new MutationObserver(() => { const tag = document.querySelector('script[data-ga4]'); if (tag) { put.disconnect(); tag.setAttribute('data-ga4', value); } });
      put.observe(document, { childList: true, subtree: true });
    }, id);
    if (answered) await ctx.addInitScript(() => localStorage.setItem('gos-consent', 'denied'));
    const page = await ctx.newPage(), google = [], elsewhere = [], posts = [], crashed = [];
    page.on('pageerror', (e) => crashed.push(String(e)));
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.host === GOOGLE_HOST) {
        google.push(url.href);   // stands in for gtag.js: writes the two cookies the real one writes
        return route.fulfill({ status: 200, contentType: 'application/javascript', body: "document.cookie='_ga=GA1.1.1.1;path=/;max-age=9999';document.cookie='_ga_TEST000001=GS2.1.s1;path=/;max-age=9999';" });
      }
      if (url.hostname !== HOST) { if (url.protocol.startsWith('http')) { elsewhere.push(url.href); return route.abort(); } return route.continue(); }
      if (url.pathname === '/api/contact') { posts.push(route.request().postDataJSON()); return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); }
      return route.continue();
    });
    await page.goto(`${ORIGIN}/${path}`, { waitUntil: 'load' });
    const gaCookies = async () => (await ctx.cookies()).map((c) => c.name).filter((n) => n.startsWith('_ga')).sort();
    return { ctx, page, google, elsewhere, posts, crashed, gaCookies };
  }
  const shot = (page, name) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png` }) : null);
  try {
    for (const [path, timezoneId] of [['index.html', 'America/New_York'], ['en/index.html', 'Asia/Shanghai'], ['en/index.html', 'Europe/Berlin'], ['en/index.html', 'America/New_York']]) {
      await check(`${path} in ${timezoneId}: no Google before Accept, none after Reject, one after a change of mind, none after withdrawal`, async () => {
        const v = await visit(path, { timezoneId });
        try {
          const { page, google, gaCookies } = v;
          await page.waitForSelector(NOTICE);
          has(await page.textContent(NOTICE), ['Google LLC', path.startsWith('en') ? 'United States' : '美国']);
          await page.mouse.move(400, 300); for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 700); await page.waitForTimeout(120); }
          assert.deepEqual(google, []); assert.deepEqual(await v.ctx.cookies(), []);
          await page.click(`${NOTICE} [data-gos-choice="denied"]`);
          await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(400);
          assert.equal(await page.locator(NOTICE).count(), 0, 'a refusal is remembered'); assert.deepEqual(google, []);
          await page.locator('footer a[href$="#cookie-settings"], a[href$="#cookie-settings"]').last().click();
          await page.waitForSelector(NOTICE); assert.deepEqual(google, []);
          /* Visitors in China (Chinese pages, or the time zone) tick three boxes first, visitors in Europe the one about Google's own purposes; nobody else sees any. */
          const ticks = page.locator(`${NOTICE} input[type="checkbox"]`);
          assert.equal(await ticks.count(), !path.startsWith('en') || timezoneId === 'Asia/Shanghai' ? 3 : timezoneId === 'Europe/Berlin' ? 1 : 0);
          for (const tick of await ticks.all()) {
            assert.equal(await tick.isChecked(), false);
            await page.click(`${NOTICE} [data-gos-choice="granted"]`); await page.waitForTimeout(150); assert.deepEqual(google, []);
            await tick.check();
          }
          await page.click(`${NOTICE} [data-gos-choice="granted"]`);
          await page.waitForFunction(() => document.cookie.includes('_ga='));
          assert.deepEqual(google, [`https://${GOOGLE_HOST}/gtag/js?id=${TEST_ID}`]);
          const consent = await page.evaluate(() => { const c = window.dataLayer.map((x) => [...x]).find((x) => x[0] === 'consent' && x[1] === 'default'); return c && c[2]; });
          assert.deepEqual(consent, { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
          await page.locator('a[href$="#cookie-settings"]').last().click();
          await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.click(`${NOTICE} [data-gos-choice="denied"]`)]);
          await page.waitForTimeout(400);
          assert.deepEqual(await gaCookies(), [], 'withdrawal removes the cookies'); assert.equal(google.length, 1, 'and nothing is asked for again');
          assert.deepEqual(v.elsewhere, [], 'nothing else leaves the site'); assert.deepEqual(v.crashed, []);
        } finally { await v.ctx.close(); }
      });
    }
    await check('the homepage opening: the notice comes after it, and its first press counts', async () => {
      const v = await visit('index.html', { opening: true });
      try {
        assert.equal(await v.page.evaluate(() => document.documentElement.classList.contains('og-intro-play') === (getComputedStyle(document.querySelector('.gos-cookie-notice')).visibility === 'hidden')), true, 'hidden exactly while the opening plays');
        await v.page.locator(NOTICE).waitFor({ state: 'visible', timeout: 15000 });
        assert.equal(await v.page.evaluate(() => document.documentElement.classList.contains('og-intro-play')), false);
        await v.page.click(`${NOTICE} [data-gos-choice="denied"]`);
        assert.equal(await v.page.locator(NOTICE).count(), 0); assert.equal(await v.page.evaluate(() => localStorage.getItem('gos-consent')), 'denied'); assert.deepEqual(v.google, []);
      } finally { await v.ctx.close(); }
    });
    await check('Global Privacy Control: no notice, no Google; the settings link still opens the choice', async () => {
      const v = await visit('en/privacy.html', { gpc: true });
      try {
        await v.page.waitForTimeout(500);
        assert.equal(await v.page.locator(NOTICE).count(), 0); assert.deepEqual(v.google, []);
        await v.page.locator('a[href="#cookie-settings"]').first().click();
        await v.page.waitForSelector(NOTICE); assert.deepEqual(v.google, []);
      } finally { await v.ctx.close(); }
    });
    await check('the settings link closes the notice of the chat, and the choice is seen', async () => {
      const v = await visit('en/contact.html', { answered: true, timezoneId: 'America/New_York' });
      try {
        const field = v.page.locator('form input[type="email"]').first(), path = new URL(v.page.url()).pathname;
        await field.fill('someone@example.com');
        await v.page.locator('.stargo-chat-launcher').click();
        await v.page.waitForSelector('.gos-chat-notice');
        await v.page.locator('a[href$="#cookie-settings"]').last().click();
        await v.page.locator(NOTICE).waitFor({ state: 'visible', timeout: 5000 });
        assert.equal(await v.page.locator('.gos-chat-notice').count(), 0);
        assert.equal(new URL(v.page.url()).pathname, path, 'the page stays');
        assert.equal(await field.inputValue(), 'someone@example.com', 'what was typed stays');
      } finally { await v.ctx.close(); }
    });
    await check('without a real measurement id nothing is asked and the settings links are hidden', async () => {
      const v = await visit('en/privacy.html', { id: 'G-TODO-EXAMPLE' });
      try {
        await v.page.waitForTimeout(500);
        assert.equal(await v.page.locator(NOTICE).count(), 0); assert.deepEqual(v.google, []);
        assert.equal(await v.page.locator('a[href$="#cookie-settings"]:visible').count(), 0);
      } finally { await v.ctx.close(); }
    });
    for (const path of ['privacy.html', 'en/privacy.html']) for (const width of [390, 1440]) {
      await check(`${path} at ${width}px: #transfer lands on section 6, the tables fit, no sideways scrolling`, async () => {
        const v = await visit(`${path}#transfer`, { width, answered: true });
        try {
          await v.page.waitForTimeout(1200);
          const seen = await v.page.evaluate(() => {
            const top = document.getElementById('transfer').getBoundingClientRect().top;
            const wide = [...document.querySelectorAll('.stargo-policy-table')].filter((t) => { const r = t.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1 || t.scrollWidth > t.clientWidth + 1; }).length;
            const small = [...document.querySelectorAll('.stargo-policy-table td')].filter((c) => parseFloat(getComputedStyle(c).fontSize) < 13).length;
            return { top, height: innerHeight, wide, small, page: document.documentElement.scrollWidth - innerWidth };
          });
          assert(seen.top >= 0 && seen.top < seen.height * 0.6, `section 6 is at ${seen.top}`); assert.equal(seen.wide, 0); assert.equal(seen.small, 0); assert(seen.page <= 1, `page is ${seen.page}px too wide`);
          await shot(v.page, `${path.replace(/\W+/g, '-')}-${width}-transfer`);
        } finally { await v.ctx.close(); }
      });
    }
    /* The two kinds of form, in every variant a visitor can meet. */
    for (const [path, form, fill, timezoneId, boxes, sends] of [
      ['contact.html', 'contact', { name: '测试', email: 'qa@example.invalid' }, 'America/New_York', 2, { privacy_consent: 'yes', transfer_consent: 'yes', consent_region: 'cn' }],
      ['en/contact.html', 'contact', { name: 'QA', email: 'qa@example.invalid' }, 'Asia/Shanghai', 2, { privacy_consent: 'yes', transfer_consent: 'yes', consent_region: 'cn' }],
      ['en/contact.html', 'contact', { name: 'QA', email: 'qa@example.invalid' }, 'Europe/Berlin', 1, { transfer_consent: 'yes', consent_region: 'eu' }],
      ['en/contact.html', 'contact', { name: 'QA', email: 'qa@example.invalid' }, 'America/New_York', 0, { consent_region: 'other' }],
      ['index.html', 'newsletter', { email: 'qa@example.invalid' }, 'Asia/Shanghai', 2, { privacy_consent: 'yes', transfer_consent: 'yes', consent_region: 'cn' }],
      ['en/index.html', 'newsletter', { email: 'qa@example.invalid' }, 'Europe/London', 2, { privacy_consent: 'yes', transfer_consent: 'yes', consent_region: 'eu' }],
      ['en/index.html', 'newsletter', { email: 'qa@example.invalid' }, 'America/New_York', 0, { consent_region: 'other' }],
    ]) for (const width of [390, 1440]) {
      await check(`${path} ${form} in ${timezoneId} at ${width}px: ${boxes} box(es), refused without them, sent with them`, async () => {
        const v = await visit(path, { timezoneId, width, answered: true });
        try {
          const f = v.page.locator(`form[data-stargo-form="${form}"]`).last();
          await f.scrollIntoViewIfNeeded(); await v.page.waitForTimeout(500);
          const shown = f.locator('[data-gos-consent] input[type="checkbox"]:visible');
          assert.equal(await shown.count(), boxes);
          for (let i = 0; i < boxes; i++) {
            assert.equal(await shown.nth(i).isChecked(), false);
            const target = await shown.nth(i).locator('xpath=ancestor::label').boundingBox();
            assert(target.height >= 44, `the label is ${target.height}px high`);
          }
          if (!boxes) assert(await f.locator('[data-gos-region="other"]').isVisible(), 'the notice line is shown');
          for (const [type, value] of Object.entries(fill)) await f.locator(type === 'email' ? '[type="email"]' : '[name="name" i]').fill(value);
          if (boxes) {
            await f.evaluate((e) => e.requestSubmit()); await v.page.waitForTimeout(250);
            assert.equal(v.posts.length, 0, 'sent without consent');
            const note = f.locator('.stargo-form-note');
            has(await note.innerText(), [path.startsWith('en') ? /tick/ : '请先勾选']);
            assert.equal(await shown.first().evaluate((b) => b === document.activeElement), true, 'the first open box has the focus');
            assert.equal(await f.locator('[type="email"]').inputValue(), fill.email, 'nothing typed is lost');
            if (boxes === 2) { await shown.first().check(); await f.evaluate((e) => e.requestSubmit()); await v.page.waitForTimeout(250); assert.equal(v.posts.length, 0, 'one of two boxes is not enough'); }
            await shot(v.page, `form-${form}-${path.startsWith('en') ? 'en' : 'zh'}-${timezoneId.split('/')[1]}-${width}-refused`);
          }
          await tickConsent(f);
          await f.evaluate((e) => e.requestSubmit()); await v.page.waitForTimeout(500);
          assert.equal(v.posts.length, 1);
          const { privacy_consent, transfer_consent, consent_region, consent_version, fields } = v.posts[0];
          assert.deepEqual(JSON.parse(JSON.stringify({ privacy_consent, transfer_consent, consent_region })), sends); assert.equal(consent_version, PRIVACY_VERSION);
          assert(fields.every((x) => !/consent/.test(x.key)), 'the consent is not a line of the message');
          assert.deepEqual(v.crashed, []);
        } finally { await v.ctx.close(); }
      });
    }
    await check('without JavaScript the Chinese boxes are there, not ticked and required', async () => {
      const v = await visit('contact.html', { javaScriptEnabled: false });
      try {
        const box = v.page.locator('form[data-stargo-form="contact"] [data-gos-consent] input[type="checkbox"]');
        assert.equal(await box.count(), 2);
        for (const i of [0, 1]) { assert(await box.nth(i).isVisible()); assert.equal(await box.nth(i).isChecked(), false); assert.notEqual(await box.nth(i).getAttribute('required'), null); assert.equal(await box.nth(i).isDisabled(), false); }
      } finally { await v.ctx.close(); }
    });
  } finally { await browser.close(); }
}
if (!/^G-[A-Z0-9]+$/.test(GA4_ID)) console.log(`  --  GA4_ID is still the placeholder ${GA4_ID}: the live site counts nothing and shows no statistics notice until tools/google-tag.mjs has the real id`);
console.log(failed.length ? `FAIL: ${failed.length} of ${checks + failed.length} privacy checks` : `PASS: ${checks} privacy checks`);
process.exit(failed.length ? 1 : 0);
