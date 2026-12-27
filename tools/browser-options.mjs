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

export const launchOptions = (options = {}) => {
  const out = sharedMemoryHasRoom() ? { ...options, ignoreDefaultArgs: ['--disable-dev-shm-usage'] } : { ...options };
  if (!out.executablePath && process.env.PLAYWRIGHT_EXECUTABLE_PATH) out.executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH;
  return out;
};
