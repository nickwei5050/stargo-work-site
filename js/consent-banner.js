/* Visit statistics only after consent, v2 (source: website-SEO- integrations/privacy-consent/consent-banner.js; copies on brand
 * sites are byte-identical, change the source first). Load it after gos-privacy.js.
 * Use: <script defer src="/consent-banner.js" data-gtm="GTM-XXXXXXX"></script> and NO other Google snippet on the page.
 * A site without a Tag Manager container gives its Analytics id instead: data-ga4="G-XXXXXXXXXX"
 * (two properties that both count: "G-AAAA,G-BBBB"). Never data-gtm and data-ga4 together. Without Google: neither.
 * The site's own statistics script stands in the page as <script type="text/plain" data-gos-stats src="..." data-website-id="...">;
 * the browser ignores that type, and this file starts the script when it may run.
 *
 * Google: nothing is requested and no Google cookie stays until the visitor presses Accept, in every country. Chinese law asks for
 * a separate consent before data goes to Google in the US, EU and UK law ask for consent before the cookie.
 * Own statistics: after Accept for visitors in mainland China, the EEA, the UK and Switzerland (region "cn" and "eu" of
 * gos-privacy.js); at once for everybody else, who can switch them off on the privacy page: <button type="button" hidden
 * data-gos-stats-off data-gos-text-off="Do not count my visits" data-gos-text-on="Count my visits again"> and
 * <span data-gos-stats-status data-gos-text-on="Now: counting" data-gos-text-off="Now: switched off">. For visitors who are
 * asked first both stay hidden: they change their mind through "#cookie-settings".
 * Region "cn" ticks two boxes before Accept works: the statistics, and separately the transfer to the United States.
 * Regions "cn" and "eu" have one more box for what Google does with the data for its own purposes: that is a different purpose
 * and needs its own yes. Without it Google is not loaded. A site with its own statistics then counts with those alone; a site
 * without them has nothing left to start, so there the box is required as well.
 * Global Privacy Control or Do Not Track in the browser counts as "no" to both, without asking, also after an earlier Accept.
 * Only an Accept given while the signal is on overrules it.
 * The choice is kept in localStorage "gos-consent": "denied", or "granted;<date of the notice text>", followed by ";boxes"
 * when both boxes were ticked, by ";google" when the Accept covers Google, by ";purposes" when the box for Google's own purposes
 * was ticked, and by ";signal" when it was given while the browser signal was on. In region "cn" only an
 * answer with the boxes counts: an Accept on an English page does not start anything on the Chinese one. In regions "cn" and "eu"
 * Google needs ";purposes": an Accept given where nobody was asked for it does not start Google there. A refusal given to an
 * earlier notice still counts. An earlier "granted" does not: that notice did not say that data goes to the United States,
 * so the visitor is asked again. Change VERSION when the notice names a new recipient, purpose or kind of data.
 * Reject and withdrawal remove Google's _ga cookies and stop both. Withdrawing after something has started also reloads the
 * page, because a running tag cannot be unloaded, unless the visitor is writing in a form; other open tabs stop sending without a reload.
 * What Google's script had already queued is held back while no Accept stands, too: its opt-out flag does not hold that back. ad_* signals stay denied.
 * The own statistics are held back the same way: every send is checked against the answer that counts on this page at that moment.
 * That needs Umami's own address, <folder of src, or data-host-url>/api/send.
 * Any link to "#cookie-settings" (privacy page, footer) shows the notice again; the old choice stays until a new one is made.
 * Where there is nothing to ask, these links are hidden.
 * Escape closes the notice without a choice: nothing is loaded, and the next page asks again.
 * Optional: window.GOS_CONSENT_TEXT = { google, own, both, more, accept, reject, label, use, useOwn, transfer, transferOwn, transferBoth, purposes, optional, missing } for other languages (google, own, both:
 * the question for Google alone, own statistics alone, both; use, transfer, missing: the two boxes and the reminder; on a site with its own statistics useOwn and transferBoth, without Google useOwn and transferOwn; purposes: the box for Google's own purposes;
 * optional: the same box on a site with its own statistics), window.GOS_PRIVACY_URL. */
(function (win, doc) {
  'use strict';
  var me = doc.currentScript, GTM = me && me.getAttribute('data-gtm') || '', GA4 = me && me.getAttribute('data-ga4') || '';
  if (win.__gosConsent) return;
  win.__gosConsent = true;
  // A container or Analytics ids, not both: every page view would be counted twice.
  var GOOGLE = GTM ? /^GTM-[A-Z0-9]+$/.test(GTM) && !GA4 : /^G-[A-Z0-9]+(,G-[A-Z0-9]+)*$/.test(GA4), IDS = GA4 ? GA4.split(',') : [];
  // Our own tests and previews: the notice works as usual, Google is never loaded, so they are not counted as visits.
  var TEST = /^(localhost|127\.0\.0\.1|\[::1\])$|\.(pages|workers)\.dev$/.test(location.hostname);
  var KEY = 'gos-consent', VERSION = '2026-12-29', GRANTED = 'granted;' + VERSION, OFF = 'umami.disabled'; // Umami's own off switch
  // Without gos-privacy.js nobody knows the region: ask everybody the strictest way, with the two boxes.
  var REGION = win.gosPrivacy ? win.gosPrivacy.region() : 'cn', FREE = REGION === 'other';
  /** Read each time: the visitor may switch it on while the page waits behind the Back button. */
  function signal() { return navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || win.doNotTrack === '1'; }
  var EN = {
    google: 'May we use Google Analytics to see which pages are useful? If you accept, it sets cookies with a visitor number and sends that number, your IP address, from which Google works out your approximate location, the pages you view, the site you came from, what you do on the pages, including words you search for and whether you send an inquiry, and your device and browser details to Google LLC in the United States. Google may also use this data for its own purposes, such as improving its products, including its advertising tools. The site works the same if you reject.',
    own: 'May we count your visit to see which pages are useful? If you accept, our own tool records the pages you view, where you came from, your browser, device, screen size, language and country. It works out a visitor number from your IP address and browser that changes every month, and does not store the address. The records are kept on a server in the United States. The site works the same if you reject.',
    both: 'May we count your visit to see which pages are useful? If you accept, our own tool records the pages you view, where you came from, your browser, device, screen size, language and country on a server in the United States. It works out a visitor number from your IP address and browser that changes every month, and does not store the address. If you also tick the box about Google, Google Analytics sets cookies with a visitor number and sends that number, your IP address, from which Google works out your approximate location, the pages you view, the site you came from, your device and browser details and what you do on the pages, including words you search for and whether you send an inquiry, to Google LLC in the United States. Google may also use this data for its own purposes, such as improving its products, including its advertising tools. The site works the same if you reject.',
    more: 'Privacy policy', accept: 'Accept', reject: 'Reject', label: 'Statistics and cookies',
    use: 'I agree that my visit is counted, including by Google Analytics with its cookies.', useOwn: 'I agree that my visit is counted.', transfer: 'I separately agree that these records, including my IP address, are transferred to the United States, to Google LLC.', transferOwn: 'I separately agree that these records are transferred to the United States.',
    transferBoth: 'I separately agree that these records are transferred to the United States and, if I tick the next box, also to Google LLC there, together with my IP address.',
    purposes: 'I separately agree that Google may also use this data for its own purposes, as described above.',
    optional: 'Optional: I separately agree to Google Analytics with its cookies, and that Google may also use this data for its own purposes, as described above. Without this tick only our own tool counts the visit.', missing: 'To accept, please tick the required boxes first.'
  };
  var ZH = {
    google: '我们想用 Google Analytics 了解哪些页面有用。您同意后，它会写入带访客编号的 Cookie，并把这个编号、您的 IP 地址（Google 用它推算您的大致位置）、浏览的页面、来源网站、在页面上的操作（包括搜索的词、是否提交了询价）、设备和浏览器信息传输给美国的 Google LLC。Google 也可能把这些数据用于它自己的目的，例如改进它的产品（包括广告工具）。拒绝不影响浏览和询价。',
    own: '我们想统计访问，了解哪些页面有用。您同意后，我们自己的统计工具会记录您看过的页面、来源网站、浏览器、设备、屏幕大小、语言和国家，并用您的 IP 地址和浏览器信息算出每月更换的访客编号，不保存 IP 地址。记录存放在美国的服务器上。拒绝不影响浏览和询价。',
    both: '我们想统计访问，了解哪些页面有用。您同意后，我们自己的统计工具会记录您看过的页面、来源网站、浏览器、设备、屏幕大小、语言和国家，并用您的 IP 地址和浏览器信息算出每月更换的访客编号，不保存 IP 地址。记录存放在美国的服务器上。您另外勾选了 Google 那一项的，Google Analytics 还会写入带访客编号的 Cookie，并把这个编号、您的 IP 地址（Google 用它推算您的大致位置）、浏览的页面、来源网站、设备和浏览器信息、在页面上的操作（包括搜索的词、是否提交了询价）传输给美国的 Google LLC。Google 也可能把这些数据用于它自己的目的，例如改进它的产品（包括广告工具）。拒绝不影响浏览和询价。',
    more: '隐私政策', accept: '同意', reject: '拒绝', label: '统计和 Cookie',
    use: '我同意统计我的访问，包括使用 Google Analytics 和它的 Cookie。', useOwn: '我同意统计我的访问。', transfer: '我单独同意把上述记录（包括我的 IP 地址）传输到美国，提供给 Google LLC。', transferOwn: '我单独同意把上述访问记录传输到美国。',
    transferBoth: '我单独同意把上述记录传输到美国；勾选了下一项的，还包括连同我的 IP 地址提供给美国的 Google LLC。',
    purposes: '我单独同意 Google 按上面的说明，把这些数据也用于它自己的目的。',
    optional: '（可选）我单独同意使用 Google Analytics 和它的 Cookie，并同意 Google 按上面的说明，把这些数据也用于它自己的目的。不勾就只用我们自己的统计工具。', missing: '要同意，请先勾选必选的项。'
  };
  var t = /^zh/i.test(doc.documentElement.lang || '') ? ZH : EN, words = win.GOS_CONSENT_TEXT || {};
  for (var k in t) if (words[k]) t[k] = words[k];
  var box = null, back = null, started = false, granted = false, google = false, script = null, tags = [], counting = false, asks = false, kept = false, answer = '', muted = false, blocked = false, writing = false, guarded = false, sends = [];

  /** true: the browser keeps it. */
  function store(key, value) {
    try { if (value === null) win.localStorage.removeItem(key); else win.localStorage.setItem(key, value); return true; } catch (e) {}
    // The browser refuses to save it (storage full): an older answer must not stand in its place.
    try { win.localStorage.removeItem(key); } catch (e) {}
    return false;
  }
  function read() { try { return win.localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  /** An Accept of today's notice, also one that is not enough on this page. */
  function current(v) { return (v + ';').indexOf(GRANTED + ';') === 0; }
  function has(v, part) { return v.split(';').indexOf(part) > 1; }
  /** What an answer is worth on this page and right now: "granted", "denied" or null (ask). An Accept that names Google but lacks
   * the box for its own purposes was given where the notice asked about Google alone: here it is no Accept of the site's own statistics. */
  function worth(v) {
    if (!current(v)) return v === 'denied' ? v : null;
    return (REGION !== 'cn' || has(v, 'boxes')) && (!signal() || has(v, 'signal')) && (own() && !has(v, 'google') || covers(v)) ? 'granted' : null;
  }
  function saved() { return worth(read()); }
  function own() { return !GOOGLE || !FREE && tags.length > 0; }
  /** Does this Accept cover Google here? */
  function covers(v) { return has(v, 'google') && (FREE || has(v, 'purposes')); }
  /** An Accept of Google that still counts somewhere on this site: on a Chinese page it may lack only the boxes. */
  function lives() { var v = read(); return current(v) && has(v, 'google') && (REGION !== 'eu' || has(v, 'purposes')) && (!signal() || has(v, 'signal')); }
  /** May Google get something right now? The saved answer is read again each time: another tab may have changed it a moment ago,
   * before its message arrives here. Where nothing could be saved, the answer given on this page counts, by the same rules. */
  function allowed() { var now = read(), v = kept || now ? now : answer; return google && worth(v) === 'granted' && covers(v); }
  /** May the site's own statistics send something right now? The same rules; where nobody is asked first, all but the visitor's
   * own switch and the browser's privacy signal let them. */
  function counts() { return !off() && !held(); }
  /** Nobody has allowed them here, or the privacy signal holds them back: the off switch then changes nothing. */
  function held() { var now = read(); return !(FREE && !signal()) && worth(kept || now ? now : answer) !== 'granted'; }
  /** The site's own statistics: the inert tag is replaced by a copy that the browser runs, with all its other attributes. */
  function count() {
    if (counting) return;
    counting = true;
    guard();
    tags.forEach(function (tag) {
      var host = tag.getAttribute('data-host-url'); // else the folder of the script; made complete first: "stats.js" alone has no folder in it
      sends.push(address((host ? address(host).href.replace(/\/$/, '') : address(tag.getAttribute('src') || '').href.replace(/[?#].*$/, '').replace(/\/[^/]*$/, '')) + '/api/send').href);
      var copy = doc.createElement('script');
      for (var i = 0; i < tag.attributes.length; i++) {
        var a = tag.attributes[i];
        if (a.name !== 'type' && a.name !== 'data-gos-stats') copy.setAttribute(a.name, a.value);
      }
      copy.addEventListener('error', function () { blocked = true; draw(); }); // by a content blocker, for example: nothing is counted
      tag.parentNode.replaceChild(copy, tag);
    });
  }

  /** For a tag that already runs: consent signal, and Google's own opt-out flag for every measurement id it has loaded. */
  function allow(on) {
    win.gtag('consent', 'update', { analytics_storage: on ? 'granted' : 'denied' });
    var ids = IDS.concat(Object.keys(win.google_tag_manager || {}));
    for (var i = 0; i < ids.length; i++) if (/^G-/.test(ids[i])) win['ga-disable-' + ids[i]] = !on;
  }
  function address(url) { var a = doc.createElement('a'); a.href = url && url.url || url; return a; }
  /** May the page ask for this address? Counting addresses need their consent, all others pass. */
  function may(url) {
    var a = address(url);
    if (sends.indexOf(a.href) >= 0) return counts();
    return !/(^|\.)(google-analytics\.com|analytics\.google\.com|doubleclick\.net)$/.test(a.hostname) || allowed();
  }
  /** Google's script sends a few seconds late, and its opt-out flag does not stop what is already queued: without a valid
   * Accept nothing goes to its counting addresses, on any of the four ways it knows. The same goes for the site's own statistics, whose
   * off switch is shared by all open pages. Everything else passes through unchanged. */
  function guard() {
    if (guarded) return;
    guarded = true;
    var get = win.fetch, beacon = navigator.sendBeacon, xhr = win.XMLHttpRequest && win.XMLHttpRequest.prototype;
    var image = win.HTMLImageElement && win.HTMLImageElement.prototype, src = image && Object.getOwnPropertyDescriptor(image, 'src');
    if (get) win.fetch = function (url) { return may(url) ? get.apply(win, arguments) : Promise.resolve(new Response(null, { status: 204 })); };
    if (beacon) navigator.sendBeacon = function (url) { return may(url) ? beacon.apply(navigator, arguments) : true; };
    if (xhr) {
      var openXhr = xhr.open, sendXhr = xhr.send;
      xhr.open = function (method, url) { this.gosUrl = String(url); return openXhr.apply(this, arguments); };
      xhr.send = function () { if (may(this.gosUrl)) return sendXhr.apply(this, arguments); };
    }
    if (src && src.set) Object.defineProperty(image, 'src', {
      configurable: true, enumerable: src.enumerable, get: src.get,
      set: function (url) { if (may(String(url))) src.set.call(this, url); }
    });
  }
  function start() {
    if (!GOOGLE || TEST) return;
    if (started) { allow(true); if (doc.readyState === 'complete') load(); return; }
    started = true;
    win.dataLayer = win.dataLayer || [];
    win.gtag = win.gtag || function () { win.dataLayer.push(arguments); };
    win.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    if (GTM) win.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    else { win.gtag('js', new Date()); IDS.forEach(function (id) { win.gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false }); }); }
    script = doc.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/' + (GTM ? 'gtm.js?id=' + GTM : 'gtag/js?id=' + IDS[0]);
    // Only after the page has loaded: where a network lets Google's address hang, the load event would wait for it.
    if (doc.readyState === 'complete') load(); else win.addEventListener('load', load);
  }
  /** Asks Google for the tag, once, and only if the Accept still stands: it may have been withdrawn while the page loaded. */
  function load() {
    if (!script || !allowed()) return;
    guard();
    doc.head.appendChild(script);
    script = null;
  }
  /** Google writes _ga on the highest domain it can (work.example.com -> example.com), so every parent domain is tried. */
  function clearGaCookies() { // not while an Accept stands that only lacks the boxes of a Chinese page: it holds on the other pages
    var parts = location.hostname.split('.'), domains = [''];
    for (var i = 0; i < parts.length - 1; i++) domains.push('; domain=' + parts.slice(i).join('.'));
    doc.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga($|_)|^_gid$|^_gat/.test(name)) return;
      domains.forEach(function (d) { doc.cookie = name + '=; Max-Age=0; path=/' + d; });
    });
  }
  /** withGoogle: the Accept covers Google. Without it only the site's own statistics run. */
  function accepted(withGoogle) {
    granted = true;
    google = withGoogle;
    if (tags.length) { count(); draw(); } // also where the browser's privacy signal had held them back
    if (google) start(); else quiet();
  }
  function stop() {
    granted = google = false;
    draw();
    quiet();
  }
  function quiet() {
    if (started) allow(false);
    if (!lives()) clearGaCookies();
  }

  function close() {
    if (!box) return;
    var to = back && box.contains(doc.activeElement) ? back : null;
    box.remove();
    box = back = null;
    if (to) to.focus();
  }
  function choose(v, withGoogle) {
    // The boxes ticked on a Chinese page stay on record when the same Accept is repeated on an English one, unless the browser's
    // privacy signal was switched on in between: then they no longer count. Boxes ticked without Google do not cover it later.
    var old = saved() === 'granted' ? read() : '', boxes = REGION === 'cn' || has(old, 'boxes') && (!withGoogle || has(old, 'google')), purposes = !FREE || has(old, 'purposes');
    answer = v === 'granted' ? GRANTED + (boxes ? ';boxes' : '') + (withGoogle ? ';google' + (purposes ? ';purposes' : '') : '') + (signal() ? ';signal' : '') : v;
    kept = store(KEY, answer);
    // Answered: without this the reload below, or any later one, would ask again although the choice is saved.
    if (location.hash === '#cookie-settings') try { win.history.replaceState(win.history.state, '', location.pathname + location.search); } catch (e) {}
    close();
    // The off switch of the site's own statistics moves only with an answer given here and now: a page that merely finds an older
    // Accept must not undo a later "do not count my visits".
    if (!FREE && tags.length) muted = v !== 'granted';
    if (!FREE && tags.length || muted) store(OFF, muted ? '1' : null); // again where it did not fit earlier: a Reject makes room
    if (v === 'granted') accepted(withGoogle); else stop();
    if ((started && !google || counting && !granted && !FREE) && !typed()) location.reload();
  }
  /** An inquiry the visitor is writing must not be lost to the reload. The tags are switched off without it, too. Anything entered
   * outside the notice counts: a page built with React keeps defaultValue equal to value, and an editor has neither. */
  function entered(e) { if (!box || !box.contains(e.target)) writing = true; }
  doc.addEventListener('input', entered, true);
  doc.addEventListener('change', entered, true);
  function typed() {
    if (writing) return true;
    var picked = Array.prototype.some.call(doc.querySelectorAll('select'), function (list) {
      return Array.prototype.some.call(list.options, function (o) { return o.defaultSelected; }) ?
        Array.prototype.some.call(list.options, function (o) { return o.selected !== o.defaultSelected; }) : list.selectedIndex > 0;
    });
    // Also what was entered before this file had loaded. A text that came with the page counts too: it cannot be told from one typed into a React field.
    return picked || Array.prototype.some.call(doc.querySelectorAll('input, textarea, [contenteditable]'), function (field) {
      if (field.isContentEditable) return Boolean(field.textContent.trim());
      return /^(checkbox|radio)$/.test(field.type) ? field.checked !== field.defaultChecked : !/^(hidden|submit|button)$/.test(field.type) && Boolean(field.value);
    });
  }
  function privacyLink() {
    if (win.GOS_PRIVACY_URL) return win.GOS_PRIVACY_URL;
    // This site's privacy page: not a language switcher (hreflang) and not another site's privacy link (Google's).
    var page = Array.prototype.filter.call(doc.querySelectorAll('a[href*="privacy"]:not([hreflang])'), function (l) { return l.host === location.host; })[0];
    return page ? page.getAttribute('href').split('#')[0] : '';
  }
  /** from: the link that asked for the notice. It gets the focus back. Without it the notice does not take the focus. */
  function show(from) {
    if (!box) build();
    if (!from) return;
    back = from;
    box.focus();
  }
  function build() {
    box = doc.createElement('div');
    box.className = 'gos-cookie-notice';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', t.label);
    box.tabIndex = -1;
    box.setAttribute('data-lenis-prevent', ''); // smooth scrolling (Lenis) leaves the wheel to a notice taller than the window
    box.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;max-width:640px;margin:0 auto;padding:14px 16px;box-sizing:border-box;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;border-radius:12px;background:#111;color:#f5f5f5;font:14px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35);display:flex;flex-direction:column;gap:10px';
    // The words scroll in at most half of the window; the two buttons below them always stay in sight.
    var text = doc.createElement('div'), row = doc.createElement('div');
    text.style.cssText = 'flex:0 1 auto;min-height:24px;max-height:50vh;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:10px;' +
      'background:linear-gradient(#111,#111) bottom/100% 3px no-repeat local,linear-gradient(#bbb,#bbb) bottom/100% 2px no-repeat scroll'; // a light line while there is more below
    row.style.cssText = 'flex:none;display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center';
    box.appendChild(text);
    var p = doc.createElement('p');
    p.style.cssText = 'margin:0;color:#f5f5f5;font:inherit;letter-spacing:normal;text-align:start';
    p.id = 'gos-cookie-text';
    box.setAttribute('aria-describedby', p.id);
    p.textContent = t[!GOOGLE ? 'own' : FREE || !tags.length ? 'google' : 'both'] + ' ';
    var href = privacyLink();
    if (href) { var a = doc.createElement('a'); a.href = href; a.textContent = t.more; a.style.cssText = 'color:inherit;text-decoration:underline'; p.appendChild(a); }
    text.appendChild(p);
    var ticks = [], needed = 0, last = null, hint = doc.createElement('p'), texts = [];
    if (REGION === 'cn') texts = GOOGLE && !own() ? [t.use, t.transfer] : [t.useOwn, GOOGLE ? t.transferBoth : t.transferOwn];
    needed = texts.length;
    if (GOOGLE && !FREE) { texts.push(own() ? t.optional : t.purposes); if (!own()) needed++; }
    if (texts.length) {
      texts.forEach(function (sentence, i) {
        var label = doc.createElement('label'), tick = doc.createElement('input');
        tick.type = 'checkbox';
        tick.required = i < needed;
        tick.style.cssText = 'flex:none;width:18px;height:18px;margin:2px 0 0;accent-color:#f5f5f5';
        label.style.cssText = 'display:flex;gap:8px;margin:0;color:#f5f5f5;font:inherit;letter-spacing:normal;text-align:start;cursor:pointer';
        label.appendChild(tick);
        label.appendChild(doc.createTextNode(sentence));
        text.appendChild(label);
        ticks.push(tick);
      });
      if (GOOGLE) last = ticks[ticks.length - 1];
      text.addEventListener('change', function () { hint.textContent = ''; });
      hint.setAttribute('role', 'alert');
      hint.style.cssText = 'margin:0;flex:1 1 100%;color:#ffd27a;font:inherit;text-align:start';
      row.appendChild(hint);
    }
    // Same size and weight for both answers: refusing must be as easy as accepting.
    [[t.reject, 'denied'], [t.accept, 'granted']].forEach(function (b) {
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.textContent = b[0];
      btn.setAttribute('data-gos-choice', b[1]);
      btn.style.cssText = 'min-height:44px;min-width:88px;padding:8px 16px;border-radius:999px;border:1px solid #f5f5f5;background:#f5f5f5;color:#111;font:inherit;cursor:pointer';
      btn.addEventListener('click', function () {
        var open = b[1] === 'granted' && ticks.slice(0, needed).filter(function (tick) { return !tick.checked; })[0];
        if (!open) { choose(b[1], GOOGLE && (!last || last.checked)); return; }
        hint.textContent = t.missing;
        open.focus();
      });
      row.appendChild(btn);
    });
    box.appendChild(row);
    box.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' && e.key !== 'Esc') return;
      e.stopPropagation();
      close();
    });
    // First in the page, so that the keyboard reaches it before the content it covers.
    doc.body.insertBefore(box, doc.body.firstChild);
  }

  doc.addEventListener('click', function (e) {
    var link = e.target && e.target.closest && e.target.closest('a[href$="#cookie-settings"]');
    if (!link || !asks) return;
    e.preventDefault();
    show(link);
  });
  // A choice made in another tab counts here too. No reload here: the visitor may be typing in a form.
  win.addEventListener('storage', function (e) {
    // Cleared site data (key null) is no wish to be counted: a page that was switched off stays so.
    if (e.key === OFF) muted = Boolean(e.newValue);
    if (e.key === OFF || e.key === null) draw();
    if (e.key === KEY && e.newValue) kept = true; // another answer was saved, even if it is gone again by now
    if (e.key === KEY || e.key === null) follow();
  });
  // Back button: the browser shows the page as it was left, without telling it what was chosen meanwhile.
  win.addEventListener('pageshow', function (e) { if (e.persisted) { follow(back); draw(); } });
  // The privacy signal can be switched on in the settings meanwhile: the status shown must be right when the visitor comes back.
  doc.addEventListener('visibilitychange', function () {
    draw();
    if (box && !back && signal() && location.hash !== '#cookie-settings') close(); // nobody opened it, and the signal has answered it
  });
  /** open: the visitor asked for the notice on this page, so it stays. */
  function follow(open) {
    var raw = read(), v = worth(raw);
    if (v && !open) close();
    // No valid answer any more (site data cleared, or an Accept that does not count here): what runs on consent stops. An Accept that
    // the browser could not save was never there to be cleared: it goes on for this page, until another answer has been saved or the
    // privacy signal was switched on.
    if (v === 'granted') { kept = true; accepted(GOOGLE && covers(raw)); } else if (v || granted && (raw || kept || worth(answer) !== 'granted')) stop();
  }

  /** The hidden attribute alone loses against site CSS such as `a { display: flex }`. */
  function hide(element, yes) {
    element.hidden = yes;
    if (yes) element.style.setProperty('display', 'none', 'important'); else element.style.removeProperty('display');
  }
  /** muted: switched off, remembered by this page: the browser may be unable to save it, or lose it. */
  function off() { try { return muted || Boolean(win.localStorage.getItem(OFF)); } catch (e) { return muted; } }
  /** The switch for visitors whose visit is counted without asking. Never a button without effect, never a wrong status. */
  function draw() {
    var works = false, now = counting && !blocked && counts(); // now: is this visit counted at this moment
    try { works = !!win.localStorage && FREE && tags.length > 0; } catch (e) {}
    Array.prototype.forEach.call(doc.querySelectorAll('[data-gos-stats-off]'), function (button) {
      hide(button, !works || !counting || blocked || held());
      button.textContent = button.getAttribute(now ? 'data-gos-text-off' : 'data-gos-text-on');
      if (button.gosReady) return;
      button.gosReady = true;
      button.addEventListener('click', function () { muted = !off(); store(OFF, muted ? '1' : null); draw(); });
    });
    Array.prototype.forEach.call(doc.querySelectorAll('[data-gos-stats-status]'), function (status) {
      hide(status, !works);
      status.setAttribute('role', 'status');
      status.textContent = status.getAttribute(now ? 'data-gos-text-on' : 'data-gos-text-off');
    });
  }

  function init() {
    tags = Array.prototype.slice.call(doc.querySelectorAll('script[type="text/plain"][data-gos-stats]')); // first: saved() asks for them
    muted = off();
    var v = saved();
    if (FREE && (v === 'granted' || !signal())) count();
    kept = v === 'granted';
    if (kept) accepted(GOOGLE && covers(read())); else if (!lives()) clearGaCookies(); // left over from before the notice, or from an older one
    asks = GOOGLE || !FREE && tags.length > 0;
    apply();
    if (asks && (v === null && !signal() || location.hash === '#cookie-settings')) show();
  }
  /** Sites that change pages without a reload call gosStats.apply() when the privacy page or a footer has been added. */
  function apply() {
    draw();
    if (!asks) Array.prototype.forEach.call(doc.querySelectorAll('a[href$="#cookie-settings"]'), function (link) { hide(link, true); });
  }
  win.gosStats = { apply: apply };
  if (doc.body) init(); else doc.addEventListener('DOMContentLoaded', init);
})(window, document);
