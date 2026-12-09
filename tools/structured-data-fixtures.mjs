/* Hand-made pages for the structured-data check in tools/verify-integrity.mjs (2026-12-08, AI audit).
   Each case is [file name, what it shows, page HTML, number of errors the check must report].
   verify-integrity runs the same check on these pages after the real ones, so a change that stops the
   check from catching one of them fails the run. */
const page = (canonical, ld, body) =>
  `<!DOCTYPE html><html><head><link rel="canonical" href="${canonical}"/>${[].concat(ld).map((j) => `<script type="application/ld+json">${typeof j === 'string' ? j : JSON.stringify(j)}</script>`).join('')}</head><body>${body}</body></html>`;
const faq = (qs) => ({ '@type': 'FAQPage', mainEntity: qs.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) });
const crumbs = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([position, item]) => ({ '@type': 'ListItem', position, name: 'x', item })) });
const H = 'https://example.test/';
const C = 'https://example.test/about';
const E = 'https://example.test/en/about';
const ok = crumbs([[1, H], [2, C]]);
const two = '<div><h3>First question?</h3><p>First answer.</p></div><div><h3>Second question?</h3><p>Second answer.</p></div>';

export const LD_FIXTURES = [
  ['about.html', 'good page', page(C, { '@context': 'https://schema.org', '@graph': [faq([['Why?', 'Because — it is.']]), ok] }, '<h2>Why?</h2><p>Because — it&nbsp;is.</p>'), 0],
  ['about.html', 'em dash on the page, hyphen in the data', page(C, { '@graph': [faq([['Why?', 'Because - it is.']]), ok] }, '<h2>Why?</h2><p>Because — it is.</p>'), 1],
  ['about.html', 'curly quote on the page, straight quote in the data', page(C, { '@graph': [faq([['Why?', "It's so."]]), ok] }, '<h2>Why?</h2><p>It’s so.</p>'), 1],
  ['about.html', 'blank question and zero-width answer', page(C, { '@graph': [faq([['  ', '​']]), ok] }, '<p>anything</p>'), 2],
  ['about.html', 'nested AggregateOffer and priceSpecification', page(C, { '@graph': [{ '@type': 'SoftwareApplication', offers: { '@type': 'AggregateOffer', lowPrice: 1 } }, { '@type': 'Service', priceSpecification: { '@type': 'PriceSpecification' } }, ok] }, ''), 1],
  ['about.html', 'invalid JSON', page(C, ['{not json'], ''), 1],
  ['about.html', 'positions out of array order', page(C, { '@graph': [crumbs([[2, C], [1, H]])] }, ''), 0],
  ['about.html', 'second list ends elsewhere', page(C, { '@graph': [ok, crumbs([[1, H], [2, 'https://example.test/other']])] }, ''), 1],
  ['about.html', 'inner page without a breadcrumb', page(C, { '@graph': [] }, ''), 1],
  ['index.html', 'homepage without a breadcrumb', page(H, { '@graph': [] }, ''), 0],
  ['index.html', 'homepage breadcrumb ending elsewhere', page(H, { '@graph': [crumbs([[1, H], [2, 'https://example.test/x']])] }, ''), 1],
  ['about.html', 'top-level JSON-LD array', page(C, [JSON.stringify([ok])], ''), 0],
  ['about.html', 'price written in a description', page(C, { '@graph': [{ '@type': 'SoftwareApplication', description: 'From CNY 10,000 a year' }, ok] }, ''), 1],
  ['about.html', 'price with ¥ in an FAQ answer that the page prints', page(C, { '@graph': [faq([['Cost?', '每年 ¥10000 起']]), ok] }, '<p>Cost?</p><p>每年 ¥10000 起</p>'), 1],
  ['about.html', 'currency named without an amount', page(C, { '@graph': [{ '@type': 'WebPage', description: 'No prices in CNY or USD are published here.' }, ok] }, ''), 0],
  ['about.html', '元旦 is a holiday, not a price', page(C, { '@graph': [{ '@type': 'WebPage', description: '2026元旦放假安排' }, ok] }, ''), 0],
  ['about.html', 'amount in yuan', page(C, { '@graph': [{ '@type': 'WebPage', description: 'about 10,000 yuan a year' }, ok] }, ''), 1],
  ['about.html', 'currency code glued to the amount', page(C, { '@graph': [{ '@type': 'WebPage', description: 'CNY10000 per seat' }, ok] }, ''), 1],
  ['about.html', 'offers on the wrapper beside @graph', page(C, { '@context': 'https://schema.org', offers: { price: 1 }, '@graph': [ok] }, ''), 1],
  ['about.html', 'breadcrumb inside a nested @graph', page(C, { '@graph': [{ '@graph': [ok] }] }, ''), 0],
  ['about.html', 'one-item breadcrumb at the canonical', page(C, { '@graph': [crumbs([[1, C]])] }, ''), 1],
  ['about.html', 'breadcrumb without the home crumb', page(C, { '@graph': [crumbs([[1, 'https://example.test/other'], [2, C]])] }, ''), 1],
  ['about.html', 'breadcrumb positions missing', page(C, { '@graph': [{ '@type': 'BreadcrumbList', itemListElement: [{ item: H }, { item: C }] }] }, ''), 1],
  ['about.html', 'breadcrumb positions 1 and 3', page(C, { '@graph': [crumbs([[1, H], [3, C]])] }, ''), 1],
  ['about.html', 'middle crumb on another site', page(C, { '@graph': [crumbs([[1, H], [2, 'https://other.test/x'], [3, C]])] }, ''), 1],
  ['about.html', 'breadcrumb items as @id objects', page(C, { '@graph': [{ '@type': 'BreadcrumbList', itemListElement: [{ position: 1, item: { '@id': H } }, { position: 2, item: { '@id': C } }] }] }, ''), 0],
  ['about.html', 'single-object mainEntity', page(C, { '@graph': [{ '@type': 'FAQPage', mainEntity: { '@type': 'Question', name: 'Why?', acceptedAnswer: { text: 'So.' } } }, ok] }, '<p>Why?</p><p>So.</p>'), 0],
  ['about.html', 'two accepted answers', page(C, { '@graph': [{ '@type': 'FAQPage', mainEntity: [{ name: 'Why?', acceptedAnswer: [{ text: 'So.' }, { text: 'So.' }] }] }, ok] }, '<p>Why?</p><p>So.</p>'), 1],
  ['about.html', 'answers in their own items', page(C, { '@graph': [faq([['First question?', 'First answer.'], ['Second question?', 'Second answer.']]), ok] }, two), 0],
  ['about.html', 'answers swapped between items', page(C, { '@graph': [faq([['First question?', 'Second answer.'], ['Second question?', 'First answer.']]), ok] }, two), 2],
  ['en/about.html', 'English page starting at /en/', page(E, { '@graph': [crumbs([[1, 'https://example.test/en/'], [2, E]])] }, ''), 0],
  ['en/about.html', 'English page starting at the Chinese home', page(E, { '@graph': [crumbs([[1, H], [2, E]])] }, ''), 1],
];
