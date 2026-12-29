/* Growth OS privacy helper v1 (source: website-SEO- integrations/privacy-consent/gos-privacy.js; copies on brand sites are
 * byte-identical, change the source first).
 *
 * What it does, all in the visitor's browser and without any request:
 * 1. region(): "cn" on Chinese pages and for browsers set to a mainland China time zone, "eu" for the EEA, the UK and
 *    Switzerland, "other" for everybody else. Only the time zone setting is read, never the IP address. A browser that does
 *    not tell its time zone counts as "eu", the stricter side.
 * 2. Forms: inside [data-gos-consent] every [data-gos-region="cn eu"] element is shown only when its list names the
 *    visitor's region. Checkboxes in a shown element are required, those in a hidden one are disabled, so they are neither
 *    asked for nor sent. Nothing is ever ticked in advance. A checkbox outside every [data-gos-region] is left alone.
 *    consent_region and consent_version (from data-gos-version) go with the form.
 * 3. chat(options, onStart): a small notice before the chat software is loaded. onStart runs only after the visitor has
 *    pressed the start button (and ticked the box where one is shown). The answer is remembered per notice version and
 *    region: a new version asks again.
 * Visit statistics (the notice, the switch, Google) are in consent-banner.js, which asks region() here.
 * If this file does not load, the two boxes of region "cn" stay as they are in the HTML of every page, visible and required;
 * the server asks for both when a form comes without a region. */
(function (win, doc) {
  'use strict';
  if (win.gosPrivacy) return;
  var CHAT_KEY = 'gos-chat-notice';
  var CN_TZ = /^(Asia\/(Shanghai|Urumqi|Chongqing|Chungking|Harbin|Kashgar)|PRC)$/;
  // Europe/* minus the zones outside the EEA, the UK and Switzerland, plus the zones of those countries elsewhere. A Europe/*
  // zone nobody has thought of yet counts as "eu". The same list is in integrations/lead-tracking/lead-source.mjs (a test compares them).
  var EU_TZ = /^(Europe\/(?!(Istanbul|Kyiv|Kiev|Uzhgorod|Zaporozhye|Simferopol|Moscow|Kirov|Volgograd|Astrakhan|Saratov|Ulyanovsk|Samara|Kaliningrad|Minsk|Chisinau|Tiraspol|Belgrade|Sarajevo|Skopje|Podgorica|Tirane|Andorra|Monaco|San_Marino|Vatican)$)[A-Za-z_]+|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe|Faeroe|Jan_Mayen)|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta|America\/(Cayenne|Guadeloupe|Marigot|Martinique)|Indian\/(Mayotte|Reunion)|Arctic\/Longyearbyen|GB|GB-Eire|Eire|WET|CET|MET|EET|Portugal|Poland|Iceland)$/;

  function region() {
    if (/^zh/i.test(doc.documentElement.getAttribute('lang') || '')) return 'cn';
    var tz = '';
    try { tz = win.Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (CN_TZ.test(tz)) return 'cn';
    return !tz || tz === 'Etc/Unknown' || EU_TZ.test(tz) ? 'eu' : 'other';
  }
  function read(key) { try { return win.localStorage.getItem(key); } catch (e) { return null; } }
  function write(key, value) { try { win.localStorage.setItem(key, value); } catch (e) {} }
  function each(list, run) { Array.prototype.forEach.call(list, run); }
  /** Matches below root, root itself included. */
  function within(root, selector) {
    var found = Array.prototype.slice.call(root.querySelectorAll(selector));
    if (root.matches && root.matches(selector)) found.unshift(root);
    return found;
  }
  /** The hidden attribute alone loses against site CSS such as `label { display: flex }`. */
  function show(element, on) {
    element.hidden = !on;
    if (!on) element.style.setProperty('display', 'none', 'important');
    else if (element.style.display === 'none') element.style.removeProperty('display');
  }

  /** True when every [data-gos-region] from the element up to the block names the region. */
  function applies(element, block, now) {
    for (var e = element; e; e = e === block ? null : e.parentElement) {
      var list = e.getAttribute('data-gos-region');
      if (list !== null && list.split(/\s+/).indexOf(now) === -1) return false;
    }
    return true;
  }
  function hidden(form, name, value) {
    var input = form.querySelector('input[type="hidden"][name="' + name + '"]');
    if (!input) {
      input = doc.createElement('input');
      input.type = 'hidden';
      input.name = name;
      form.appendChild(input);
    }
    input.value = value;
  }
  function applyBlock(block, now) {
    each(within(block, '[data-gos-region]'), function (part) {
      show(part, applies(part, block, now));
      each(within(part, 'input[type="checkbox"]'), function (box) {
        var on = applies(box, block, now);
        box.disabled = !on;
        box.required = on;
        if (!on) box.checked = false;
      });
    });
    var form = block.closest('form'), version = block.getAttribute('data-gos-version');
    if (!form) return;
    hidden(form, 'consent_region', now);
    if (version) hidden(form, 'consent_version', version);
  }
  /** Shows the consent texts for this visitor in every block in `root` (default: the whole page). Safe to call again; call it
   *  with the new element when a form is added to the page later. A tick the visitor has set stays. */
  function apply(root) {
    var now = region();
    each(within(root || doc, '[data-gos-consent]'), function (block) { applyBlock(block, now); });
  }

  var open = null, agreed = null;
  function close(panel, back) {
    if (open !== panel) return false; // second click of a double click
    open = null;
    panel.remove();
    if (back && typeof back.focus === 'function') back.focus();
    return true;
  }
  /** The control that opened the notice. Safari does not focus a button on click, so the click itself is asked too. */
  function opener() {
    var active = doc.activeElement, event = win.event;
    if (active && active !== doc.body) return active;
    return event && event.target && event.target.closest ? event.target.closest('button,a[href],[tabindex]') : null;
  }
  /**
   * options: { version, title, lines: [text or { html }], box: { cn, eu } (html), start, cancel, error, className }
   * html comes from the site's own code only, never from a visitor. onStart(record) runs after the start button, and at once on
   * a later call when this version was already accepted: it must be able to run again (load the chat script once, then open it).
   * record = "2026-12-24;region=cn;chat=yes": the site hands it to the chat contact as proof of what was shown and chosen.
   */
  function chat(options, onStart) {
    var now = region(), record = options.version + ';region=' + now + ';chat=yes';
    if (agreed === record || read(CHAT_KEY) === record) { onStart(record); return; }
    if (open && doc.body.contains(open)) { open.focus(); return; }
    var back = opener(), described = [];
    var panel = doc.createElement('div');
    panel.className = 'gos-chat-notice' + (options.className ? ' ' + options.className : '');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-labelledby', 'gos-chat-notice-title');
    panel.tabIndex = -1;
    var title = doc.createElement('p');
    title.id = 'gos-chat-notice-title';
    title.className = 'gos-chat-notice-title';
    title.textContent = options.title;
    panel.appendChild(title);
    each(options.lines || [], function (line) {
      if (!line) return;
      var p = doc.createElement('p');
      p.id = 'gos-chat-notice-line-' + (described.length + 1);
      described.push(p.id);
      if (typeof line === 'object') p.innerHTML = line.html; else p.textContent = line;
      panel.appendChild(p);
    });
    if (described.length) panel.setAttribute('aria-describedby', described.join(' '));
    var box = null, error = null;
    if (options.box && options.box[now]) {
      var label = doc.createElement('label');
      box = doc.createElement('input');
      box.type = 'checkbox';
      box.required = true;
      box.setAttribute('aria-describedby', 'gos-chat-notice-error');
      var words = doc.createElement('span');
      words.innerHTML = options.box[now];
      label.appendChild(box);
      label.appendChild(words);
      panel.appendChild(label);
      error = doc.createElement('p');
      error.id = 'gos-chat-notice-error';
      error.className = 'gos-chat-notice-error';
      error.setAttribute('role', 'alert');
      show(error, false);
      panel.appendChild(error);
      box.addEventListener('change', function () {
        if (!box.checked) return;
        box.removeAttribute('aria-invalid');
        error.textContent = '';
        show(error, false);
      });
    }
    var row = doc.createElement('div');
    row.className = 'gos-chat-notice-actions';
    var start = doc.createElement('button');
    start.type = 'button';
    start.className = 'gos-chat-notice-start';
    start.textContent = options.start;
    start.addEventListener('click', function () {
      if (box && !box.checked) {
        show(error, true);
        error.textContent = options.error;
        box.setAttribute('aria-invalid', 'true');
        box.focus();
        return;
      }
      if (!close(panel, back)) return;
      agreed = record; // also remembered on this page when localStorage is blocked
      write(CHAT_KEY, record);
      onStart(record);
    });
    var cancel = doc.createElement('button');
    cancel.type = 'button';
    cancel.className = 'gos-chat-notice-cancel';
    cancel.textContent = options.cancel;
    cancel.addEventListener('click', function () { close(panel, back); });
    row.appendChild(cancel);
    row.appendChild(start);
    panel.appendChild(row);
    panel.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' && event.key !== 'Esc') return;
      event.stopPropagation();
      close(panel, back);
    });
    doc.body.appendChild(panel);
    open = panel;
    panel.focus();
  }

  win.gosPrivacy = { region: region, apply: apply, chat: chat };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { apply(); }); else apply();
})(window, document);
