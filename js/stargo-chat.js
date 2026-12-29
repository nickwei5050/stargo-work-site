/* Website chat (Chatwoot). WEBSITE_TOKEN below is the one setting.
   Left empty, this script stops at once: no button, no request, no cookie.
   With a token the page shows only our own small button. Pressing it opens a
   short notice (js/gos-privacy.js, gosPrivacy.chat): an AI answers first, where
   the chat is stored, who receives the text. Visitors in mainland China, on
   Chinese pages, in the EEA, the UK and Switzerland tick one box. The Chatwoot
   SDK, which sets a cookie and talks to chat.stargogrowth.com, is fetched only
   after "Start chat", so a visitor who never starts a chat never contacts that
   host. The privacy pages say the same (tools/copy.mjs LEGAL.privacy). Change
   VERSION together with PRIVACY_VERSION there when the notice says something
   new: visitors are then asked again.
   To change it or turn it off: edit the token below, run `npm run build`
   (the pages carry this file's content hash as ?v=) and commit the result.
   The website token is public by design: it only lets a visitor open a chat. */
(function () {
  'use strict';

  var WEBSITE_TOKEN = 'rrhJo1Fr2h7XXBYuMkzs2raY';

  var BASE_URL = 'https://chat.stargogrowth.com';
  if (!WEBSITE_TOKEN || window.__stargoChat) return;
  window.__stargoChat = true;

  var zh = (document.documentElement.getAttribute('lang') || '').toLowerCase().indexOf('zh') === 0;
  var VERSION = '2026-12-29';
  /* The button says that an AI answers. Its spoken name contains its printed
     words (WCAG 2.5.3), so a visitor who says "AI chat" to voice control finds
     it (axe label-content-name-mismatch, 2026-12-08 AI audit). */
  var T = zh
    ? { open: 'AI 客服', aria: '打开 AI 客服', busy: '正在连接…', retry: '暂时连不上，点击重试', none: '聊天暂时打不开，请打电话', locale: 'zh_CN' }
    : { open: 'AI chat', aria: 'Open AI chat', busy: 'Connecting…', retry: 'Could not connect. Try again', none: 'Chat is not available now, please call us', locale: 'en' };
  var SECTION = zh ? '<a href="/privacy#transfer">隐私政策第 6 节</a>' : '<a href="/en/privacy#transfer">section 6 of the privacy policy</a>';
  /* `use` is shown only where a mainland China visitor is asked (region "cn"): the button is the agreement to the use,
     the box the separate one to sending the chat abroad. */
  var NOTICE = zh ? {
    version: VERSION,
    title: '先由 AI 客服回答',
    lines: [
      '回答由人工智能生成，可能有错。价格、交付时间和功能以工作人员书面确认为准。',
      '聊天记录存放在美国的服务器上，加密备份由美国公司 Cloudflare 保存。您输入的原文会发给 DeepSeek（中国）生成回答，发给 OpenAI（美国）查找资料。您在表单里填写的内容不会发给 AI。咨询通知会经企业微信（腾讯）和新加坡公司 GNAME 的邮箱发给我们的员工。请不要输入密码、身份证号、银行账户等敏感信息。',
      { html: '想找工作人员，请输入“转人工”，或打电话 <a href="tel:+8618775127878">+86 187 7512 7878</a>。' }
    ],
    use: '点“开始咨询”，表示您同意广西博韦尔传媒科技有限公司用聊天内容和随聊天发出的信息（见政策第 2 节）答复您。',
    box: { cn: '我单独同意把聊天记录传输到境外：存放在广西博韦尔传媒科技有限公司自己管理的美国服务器上，由美国公司 Cloudflare, Inc. 保存加密备份；我输入的原文发给美国公司 OpenAI 查找资料；咨询通知和给我的回信经过新加坡公司 GNAME.COM PTE. LTD. 的邮箱。详见' + SECTION + '。' },
    start: '开始咨询', cancel: '先不聊', error: '请先勾选同意，再开始咨询。'
  } : {
    version: VERSION,
    title: 'Our AI assistant answers first',
    lines: [
      'You are chatting with an AI assistant, not a person. Its answers are AI-generated and can be wrong. Please get written confirmation from our staff before you rely on prices, delivery times or features.',
      'The chat is saved on a server in the United States; Cloudflare, a US company, keeps the encrypted backups. What you type is sent to DeepSeek in China and OpenAI in the United States to find information and write the answer. Our staff are notified through Tencent (WeCom) in China and a mailbox that GNAME, a company in Singapore, runs for us. Please do not enter passwords, ID numbers or bank details.',
      { html: 'To reach a person, type “talk to a human” or call <a href="tel:+8618775127878">+86 187 7512 7878</a>. <a href="/en/privacy">Privacy policy</a>' }
    ],
    use: 'By pressing “Start chat” you agree that Guangxi Bowell Media Technology Co., Ltd. uses the chat and the details sent with it (section 2 of the privacy policy) to answer you.',
    box: {
      cn: 'I separately agree that the chat is sent abroad: it is stored on a server in the United States that Guangxi Bowell Media Technology Co., Ltd. manages itself, Cloudflare, Inc. (United States) keeps the encrypted backups, what I type is sent to OpenAI (United States) to search for information, and notifications and e-mail replies pass through a mailbox of GNAME.COM PTE. LTD. (Singapore). See ' + SECTION + '.',
      eu: 'I explicitly consent to the transfer of my chat messages to DeepSeek in China to write the answers, to OpenAI in the United States to search our documents, to Tencent (WeCom) in China to notify our staff and to GNAME, a company in Singapore, for e-mail. No EU or UK adequacy decision and no other safeguard under data protection law covers these transfers. Public authorities may access my messages, and I may have limited legal remedies. I can withdraw my consent at any time by writing to <a href="mailto:sales@stargogrowth.com">sales@stargogrowth.com</a>; this does not affect transfers already made. If I do not agree, I can call instead. See ' + SECTION + '.'
    },
    start: 'Start chat', cancel: 'Not now', error: 'Please tick the box first.'
  };
  var TIMEOUT_MS = 15000;
  var btn = null, text = null, script = null, ran = false, waiting = false, timer = 0, record = '';

  function setLabel(s, busy) {
    if (!btn) return;
    text.textContent = s;
    btn.setAttribute('aria-label', s === T.open ? T.aria : s);
    if (busy) btn.setAttribute('aria-busy', 'true'); else btn.removeAttribute('aria-busy');
  }
  function fail() {
    clearTimeout(timer);
    waiting = false;
    /* A script that never ran is dropped so the next press fetches it again. A
       widget that did start is left alone: starting it twice would draw it twice. */
    if (script && !ran) { script.remove(); script = null; }
    setLabel(T.retry, false);
  }
  function arm() {
    clearTimeout(timer);
    timer = setTimeout(fail, TIMEOUT_MS);
  }
  function load() {
    if (script) return;
    window.chatwootSettings = { position: 'right', type: 'standard', launcherTitle: T.open, locale: T.locale };
    script = document.createElement('script');
    script.src = BASE_URL + '/packs/js/sdk.js';
    script.async = true;
    script.onload = function () {
      if (ran) return;
      try {
        window.chatwootSDK.run({ websiteToken: WEBSITE_TOKEN, baseUrl: BASE_URL });
        ran = true;
      } catch (e) { fail(); }
    };
    script.onerror = fail;
    document.body.appendChild(script);
  }
  /* Runs only after the notice was accepted (now, or on an earlier visit with the same VERSION). */
  function start(consent) {
    record = consent;
    waiting = true;
    setLabel(T.busy, true);
    arm();
    load();
  }
  function open() {
    /* Without the notice there is no chat. The page stays: the visitor may be writing in a form. */
    if (!window.gosPrivacy) { setLabel(T.none, false); return; }
    var cn = window.gosPrivacy.region() === 'cn';
    window.gosPrivacy.chat({
      version: VERSION, title: NOTICE.title, lines: cn ? NOTICE.lines.concat(NOTICE.use) : NOTICE.lines,
      box: NOTICE.box, start: NOTICE.start, cancel: NOTICE.cancel, error: NOTICE.error
    }, start);
  }
  window.addEventListener('chatwoot:ready', function () {
    clearTimeout(timer);
    if (btn) { btn.remove(); btn = null; }
    if (!window.$chatwoot) return;
    /* What was shown and accepted, kept with the chat contact. */
    if (record && typeof window.$chatwoot.setCustomAttributes === 'function') window.$chatwoot.setCustomAttributes({ privacy_consent: record });
    /* Not when it comes after "could not connect": the visitor is doing something else by now. */
    if (waiting) window.$chatwoot.toggle('open');
  });

  function init() {
    var style = document.createElement('style');
    style.textContent =
      '.stargo-chat-launcher{position:fixed;right:20px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:900;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border:1px solid rgba(255,255,255,.28);border-radius:999px;background:#0d0906;color:#fff;font:500 15px/1.2 inherit;font-family:inherit;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.28)}' +
      '.stargo-chat-launcher:hover{background:#2a2420}' +
      '.stargo-chat-launcher:focus-visible{outline:2px solid #fff;outline-offset:2px;box-shadow:0 0 0 4px #0d0906}' +
      '.stargo-chat-launcher svg{width:18px;height:18px;flex:none}' +
      '@media print{.stargo-chat-launcher{display:none}}';
    document.head.appendChild(style);
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stargo-chat-launcher';
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-5.1A8 8 0 1 1 21 12Z"/></svg><span></span>';
    text = btn.querySelector('span');
    setLabel(T.open, false);
    btn.addEventListener('click', open);
    /* "Cookie settings" while the chat's notice is open: that one closes, or it would keep the settings out of sight. */
    document.addEventListener('click', function (e) {
      var link = e.target && e.target.closest && e.target.closest('a[href$="#cookie-settings"]');
      var cancel = link && document.querySelector('.gos-chat-notice-cancel');
      if (cancel) cancel.click();
    }, true);
    document.body.appendChild(btn);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
