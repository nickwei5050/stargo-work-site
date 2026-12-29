// Launch options for the browser every check here opens: chromium.launch(launchOptions({ ... })).
//
// Playwright starts Chromium with --disable-dev-shm-usage, which keeps the memory its processes share in files under
// /tmp. On the owner's PC, where these checks run, /tmp is a disk: a browser test of another site wrote 1.7 GB every
// 30 s there (2026-12-24). The flag is meant for containers with a 64 MB /dev/shm, so it is dropped only where /dev/shm
// has at least 1 GB free.
import { statfsSync } from 'node:fs';

function sharedMemoryHasRoom() {
  try { const fs = statfsSync('/dev/shm'); return fs.bavail * fs.bsize >= 1024 ** 3; } catch { return false; }
}

export const launchOptions = (options = {}) =>
  sharedMemoryHasRoom() ? { ...options, ignoreDefaultArgs: ['--disable-dev-shm-usage'] } : options;

/**
 * The browser as somebody who has already answered the statistics notice with "Reject" sees the site. js/consent-banner.js
 * shows that notice at the foot of every first visit, over the page: without this it would take the clicks and stand in
 * the screenshots of checks that are about something else. tools/verify-privacy.mjs is the one that tests the notice.
 */
export function noticeAnswered(browser) {
  const reject = () => { try { localStorage.setItem('gos-consent', 'denied'); } catch { /* no storage: the notice shows */ } };
  for (const open of ['newContext', 'newPage']) {
    const original = browser[open].bind(browser);
    browser[open] = async (options) => { const target = await original(options); await target.addInitScript(reject); return target; };
  }
  return browser;
}

/** Tick the consent boxes a form shows here (which ones depends on the page language and the time zone of the machine). */
export const tickConsent = (form) => form.evaluate((f) => { for (const box of f.querySelectorAll('[data-gos-consent] input[type="checkbox"]')) if (!box.disabled && !box.checked) box.click(); });
