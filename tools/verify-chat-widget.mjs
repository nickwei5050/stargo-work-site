/**
 * js/stargo-chat.js in a real browser. Chatwoot is stubbed: every request to
 * its host is answered here and never leaves the machine.
 *   npm run verify:chat   (serves the repository itself; BASE_URL to reuse a server)
 * The scenarios serve the committed file with its token swapped: empty for the
 * inert case, a fixture for the configured case. One scenario loads it unchanged.
 * The notice before the chat and its consent box (2026-12-24) are part of the flow.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { SITE } from './paths.mjs';
import { launchOptions, noticeAnswered } from './browser-options.mjs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4200';
const CHAT_ORIGIN = 'https://chat.stargogrowth.com';
const TOKEN = 'fixture-website-token';
const source = readFileSync(`${SITE}/js/stargo-chat.js`, 'utf8');
const SETTING = /var WEBSITE_TOKEN = '[^']*';/;
assert.match(source, SETTING, 'the script keeps its one setting on one line');
const inert = source.replace(SETTING, "var WEBSITE_TOKEN = '';");
const configured = source.replace(SETTING, `var WEBSITE_TOKEN = '${TOKEN}';`);

const SDK_OK = `window.chatwootSDK = { run: function (o) { window.__run = o; window.__runs = (window.__runs || 0) + 1;
  window.$chatwoot = { toggle: function (s) { window.__toggled = s; }, setCustomAttributes: function (a) { window.__attributes = a; } }; window.dispatchEvent(new Event('chatwoot:ready')); } };`;

const browser = noticeAnswered(await chromium.launch(launchOptions()));
async function scenario(path, { script, sdk, width = 1440, height = 900, timezoneId = 'America/New_York' } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, timezoneId });
  const page = await ctx.newPage();
  const chatRequests = [];
  await page.route(`${CHAT_ORIGIN}/**`, (route) => {
    chatRequests.push(route.request().url());
    return sdk ? sdk(route) : route.fulfill({ status: 200, contentType: 'text/javascript', body: SDK_OK });
  });
  if (script) await page.route('**/js/stargo-chat.js*', (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: script }));
  await page.goto(`${BASE}/${path}`, { waitUntil: 'load' });
  return { ctx, page, chatRequests };
}
const LAUNCHER = '.stargo-chat-launcher';
const NOTICE = '.gos-chat-notice';
const START = `${NOTICE} .gos-chat-notice-start`;
const BOX = `${NOTICE} input[type="checkbox"]`;
let checks = 0;
const ok = (fn, label) => { fn(); checks += 1; console.log(`  ok  ${label}`); };

try {
  for (const path of ['index.html', 'en/index.html', 'contact.html', 'en/contact.html', 'en/404.html']) {
    const { ctx, page, chatRequests } = await scenario(path, { script: inert });
    await page.waitForTimeout(300);
    const loaded = await page.evaluate(() => [...document.scripts].some((s) => /js\/stargo-chat\.js\?v=[0-9a-f]{16}$/.test(s.src)));
    const state = await page.evaluate(() => ({ launcher: !!document.querySelector('.stargo-chat-launcher'), settings: window.chatwootSettings, guard: window.__stargoChat }));
    const cookies = await ctx.cookies();
    ok(() => {
      assert.equal(loaded, true, 'the page loads the versioned script');
      assert.deepEqual(state, { launcher: false, settings: undefined, guard: undefined });
      assert.deepEqual(chatRequests, []); assert.deepEqual(cookies, []);
    }, `${path}: inert with the empty token`);
    await ctx.close();
  }

  {
    // The file as committed: with its real token, still nothing reaches Chatwoot until the visitor presses the button.
    const { ctx, page, chatRequests } = await scenario('contact.html');
    await page.waitForSelector(LAUNCHER);
    await page.waitForTimeout(300);
    const cookies = await ctx.cookies();
    ok(() => { assert.deepEqual(chatRequests, []); assert.deepEqual(cookies, []); }, 'contact.html: the committed file requests nothing and sets no cookie on load');
    await ctx.close();
  }

  /* The way to the chat: button, notice (js/gos-privacy.js), a tick where the region needs one, start. */
  for (const [path, timezoneId, label, locale, record, asks] of [
    ['contact.html', 'America/New_York', 'AI 客服', 'zh_CN', '2026-12-29;region=cn;chat=yes', '我单独同意'],
    ['en/contact.html', 'Asia/Shanghai', 'AI chat', 'en', '2026-12-29;region=cn;chat=yes', 'I separately agree'],
    ['en/contact.html', 'Europe/Berlin', 'AI chat', 'en', '2026-12-29;region=eu;chat=yes', 'I explicitly consent'],
    ['en/contact.html', 'America/New_York', 'AI chat', 'en', '2026-12-29;region=other;chat=yes', ''],
  ]) {
    const { ctx, page, chatRequests } = await scenario(path, { script: configured, timezoneId });
    const where = `${path} in ${timezoneId}`;
    const untouched = async (when) => { assert.deepEqual(chatRequests, [], when); assert.deepEqual(await ctx.cookies(), [], when); assert.equal(await page.evaluate(() => window.chatwootSettings), undefined, when); };
    await page.waitForSelector(LAUNCHER);
    assert.equal((await page.textContent(LAUNCHER)).trim(), label);
    await page.mouse.move(300, 300); await page.mouse.wheel(0, 900); await page.waitForTimeout(400);
    await untouched('after moving and scrolling');
    await page.click(LAUNCHER);
    await page.waitForSelector(NOTICE);
    const words = await page.textContent(NOTICE);
    await page.waitForTimeout(300);
    await untouched('while the notice is open');
    ok(() => { for (const w of ['DeepSeek', 'OpenAI', '+86 187 7512 7878', 'AI', path.startsWith('en') ? 'United States' : '美国']) assert.ok(words.includes(w), w); }, `${where}: the notice comes first and names the AI, the companies and the telephone; nothing is requested`);
    assert.equal(await page.locator(BOX).count(), asks ? 1 : 0);
    if (asks) {
      assert.equal(await page.isChecked(BOX), false, 'never ticked in advance');
      assert.ok((await page.textContent(`${NOTICE} label`)).includes(asks));
      await page.click(START);
      await page.waitForSelector(`${NOTICE} .gos-chat-notice-error:not([hidden])`);
      const focused = await page.evaluate(() => document.activeElement?.matches('.gos-chat-notice input'));
      await untouched('after a start without the tick');
      ok(() => assert.equal(focused, true), `${where}: without the tick the chat does not start, and the focus goes to the box`);
    }
    await page.keyboard.press('Escape');
    assert.equal(await page.locator(NOTICE).count(), 0, 'Escape closes the notice');
    assert.equal(await page.evaluate(() => document.activeElement?.matches('.stargo-chat-launcher')), true, 'and gives the focus back to the button');
    /* By keyboard: open, tick, start. */
    await page.keyboard.press('Enter');
    await page.waitForSelector(NOTICE);
    if (asks) { await page.focus(BOX); await page.keyboard.press('Space'); }
    await page.focus(START); await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__toggled === 'open');
    const run = await page.evaluate(() => ({ run: window.__run, runs: window.__runs, settings: window.chatwootSettings, attributes: window.__attributes }));
    ok(() => {
      assert.deepEqual(run.run, { websiteToken: TOKEN, baseUrl: CHAT_ORIGIN }); assert.equal(run.runs, 1);
      assert.equal(run.settings.locale, locale);
      assert.deepEqual(run.attributes, { privacy_consent: record });
      assert.deepEqual(chatRequests, [`${CHAT_ORIGIN}/packs/js/sdk.js`]);
    }, `${where}: "start" loads the SDK once, hands over the record of consent and opens the window`);
    assert.equal(await page.locator(LAUNCHER).count(), 0, 'our button gives way to the real widget');
    /* The same notice is not shown twice, and the next page still requests nothing until the button is pressed. */
    await page.goto(`${BASE}/${path}`, { waitUntil: 'load' });
    await page.waitForSelector(LAUNCHER); await page.waitForTimeout(300);
    assert.equal(chatRequests.length, 1);
    await page.click(LAUNCHER);
    await page.waitForFunction(() => window.__toggled === 'open');
    ok(() => assert.equal(chatRequests.length, 2), `${where}: on the next visit the button opens the chat at once`);
    await ctx.close();
  }

  {
    /* Without js/gos-privacy.js there is no notice, so there must be no chat either. */
    const { ctx, page, chatRequests } = await scenario('en/index.html', { script: configured });
    await page.route('**/js/gos-privacy.js*', (route) => route.abort());
    await page.goto(`${BASE}/en/index.html`, { waitUntil: 'load' });
    await page.waitForSelector(LAUNCHER);
    await page.click(LAUNCHER);
    const says = await page.textContent(LAUNCHER), at = page.url();
    ok(() => { assert.deepEqual(chatRequests, []); assert.match(says, /please call us/); assert.match(at, /\/en\/index\.html$/); }, 'without the notice script the button says so; no chat, and the page stays');
    await ctx.close();
  }

  {
    let fail = true;
    const { ctx, page, chatRequests } = await scenario('en/contact.html', {
      script: configured,
      sdk: (route) => (fail ? route.abort() : route.fulfill({ status: 200, contentType: 'text/javascript', body: SDK_OK })),
    });
    await page.waitForSelector(LAUNCHER);
    await page.click(LAUNCHER); await page.click(START);
    await page.waitForFunction(() => document.querySelector('.stargo-chat-launcher span').textContent.includes('Try again'));
    ok(() => assert.equal(chatRequests.length, 1), 'a blocked SDK leaves a retry button');
    fail = false;
    await page.click(LAUNCHER);
    await page.waitForFunction(() => window.__toggled === 'open');
    ok(() => assert.equal(chatRequests.length, 2), 'the retry fetches the SDK again and opens the window');
    await ctx.close();
  }

  for (const [path, width, height] of [['contact.html', 390, 844], ['en/index.html', 1440, 900]]) {
    const { ctx, page } = await scenario(path, { script: configured, width, height });
    await page.waitForSelector(LAUNCHER);
    const box = await page.locator(LAUNCHER).boundingBox();
    const hit = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.stargo-chat-launcher'), [box.x + box.width / 2, box.y + box.height / 2]);
    ok(() => {
      assert.ok(box.height >= 44, 'a 44px target');
      assert.ok(box.x >= 0 && box.x + box.width <= width && box.y + box.height <= height, 'inside the viewport');
      assert.equal(hit, true, 'nothing covers it');
    }, `${path} at ${width}px: launcher is on screen and reachable`);
    if (process.env.CHAT_SHOTS) await page.screenshot({ path: `${process.env.CHAT_SHOTS}/chat-${width}.png` });
    await ctx.close();
  }
} finally {
  await browser.close();
}
console.log(`PASS: ${checks} chat widget checks`);
