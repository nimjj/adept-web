// Usage: node scripts/text-audit.mjs [slug|all]
// For each page, compares the visible text of <main>-equivalent content (everything except header, footer,
// nav, WordPress admin leftovers) between live and local as multisets of words. Reports missing/extra words.
import { chromium } from 'playwright';
import { PAGES } from './pages.mjs';
const which = process.argv[2] || 'all';
let b; for (const channel of ['chrome', 'msedge']) { try { b = await chromium.launch({ channel }); break; } catch {} }
const collect = async (url, live) => {
  const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
  for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 700); await page.waitForTimeout(60); }
  const text = await page.evaluate((live) => {
    const root = live ? document.querySelector('#wrapper > div:nth-child(2)') || document.body : document.querySelector('main') || document.body;
    // textContent (not innerText) so hidden-but-present copy (carousel slides, select options) counts on both sides
    const clone = root.cloneNode(true);
    clone.querySelectorAll('[aria-hidden="true"] input, label:has(input[name="_hp"]), script,style,noscript,template,.screen-reader-response,.hide,[hidden]:not(select *)').forEach(e => e.remove());
    const out = []; const tw = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) out.push(n.nodeValue);
    return out.join(' ');
  }, live);
  await page.context().close();
  return text.replace(/\s+/g, ' ').trim().split(' ').map(w => w.replace(/[^\p{L}\p{N}%$&@+#/.-]/gu, '').toLowerCase()).filter(Boolean);
};
const count = ws => ws.reduce((m, w) => (m.set(w, (m.get(w) || 0) + 1), m), new Map());
let bad = 0;
for (const p of PAGES) {
  if (which !== 'all' && which !== p.slug) continue;
  const A = await collect('https://adept-tech.us' + p.path, true), B = await collect('http://localhost:3100' + p.path, false);
  const ca = count(A), cb = count(B); const missing = [], extra = [];
  for (const [w, n] of ca) if ((cb.get(w) || 0) < n) missing.push(`${w}×${n - (cb.get(w) || 0)}`);
  for (const [w, n] of cb) if ((ca.get(w) || 0) < n) extra.push(`${w}×${n - (ca.get(w) || 0)}`);
  console.log(`${p.slug.padEnd(22)} live=${A.length} next=${B.length}  missing=${missing.length} extra=${extra.length}`);
  if (missing.length) console.log('   missing:', missing.slice(0, 25).join(' '));
  if (extra.length) console.log('   extra:  ', extra.slice(0, 25).join(' '));
  bad += missing.length;
}
console.log(bad ? `\n${bad} distinct words missing from the rebuild` : '\nNo words missing');
await b.close();
