/** Run in the browser after loading a page or opening a mobile menu.
 * Test the element's box for every object-fit, including contain and cover.
 * Intrinsic width/height must reserve space, without changing the final box.
 */
export async function changedImageBoxes() {
  const visible = [...document.images].filter(i => i.offsetWidth && (i.currentSrc || i.getAttribute('src')));
  const deferred = visible.filter(i => i.loading === "lazy" && !i.complete);
  for (const i of deferred) i.loading = "eager";
  await Promise.race([Promise.all(visible.map(i => i.decode().catch(() => {}))), new Promise(resolve => setTimeout(resolve, 5000))]);
  for (const i of deferred) i.loading = "lazy";
  const images = visible.filter(i => i.naturalWidth && i.offsetWidth);
  const box = i => [i.offsetWidth, i.offsetHeight];
  const records = images.map(i => ({
    i, before: box(i),
    attrs: ['width', 'height'].map(k => [k, i.getAttribute(k)]).filter(([, v]) => v !== null)
  }));
  try {
    for (const {i, attrs} of records) for (const [key] of attrs) i.removeAttribute(key);
    return [...new Set(records.flatMap(({i, before}) => {
      const after = box(i);
      return before.some((v, n) => Math.abs(v - after[n]) > 1)
        ? ['image size changed: .' + i.className + ' ' + i.currentSrc.split('/').pop().slice(0, 85) +
            ' ' + after.join('x') + ' → ' + before.join('x')] : [];
    }))];
  } finally {
    for (const {i, attrs} of records) for (const [key, value] of attrs) i.setAttribute(key, value);
  }
}
