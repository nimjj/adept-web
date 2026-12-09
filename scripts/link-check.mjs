// Crawls every route on the local build, collects internal links, checks each returns 200,
// and compares the internal link set per page against live.
import { chromium } from 'playwright';
import { PAGES } from './pages.mjs';
let b; for (const channel of ['chrome', 'msedge']) { try { b = await chromium.launch({ channel }); break; } catch {} }
const links = async (base, path) => {
  const page = await (await b.newContext()).newPage();
  await page.goto(base + path, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => [...document.querySelectorAll('a[href]')].filter(a => !a.closest('#mobile-menu,#side-cart,aside#right_click_content')).map(a => a.getAttribute('href')));
  await page.context().close();
  return r;
};
const norm = h => { try { const u = new URL(h, 'https://adept-tech.us'); if (u.host !== 'adept-tech.us' && u.host !== 'localhost:3100') return null; return u.pathname.replace(/\/?$/, '/') + u.hash.replace(/^#$/, ''); } catch { return null; } };
const seen = new Set(); const problems = [];
for (const p of PAGES) {
  const L = (await links('http://localhost:3100', p.path)).map(norm).filter(Boolean);
  const V = (await links('https://adept-tech.us', p.path)).map(norm).filter(Boolean);
  const l = new Set(L.filter(x => !x.includes('#'))), v = new Set(V.filter(x => !x.includes('#') && !/\/(cart|checkout|my-account|shop|wp-|feed|comments)/.test(x)));
  const missing = [...v].filter(x => !l.has(x)), extra = [...l].filter(x => !v.has(x));
  for (const x of l) seen.add(x);
  console.log(`${p.slug.padEnd(22)} local=${l.size} live=${v.size}${missing.length ? ' missing-from-local: ' + missing.join(' ') : ''}${extra.length ? ' extra: ' + extra.join(' ') : ''}`);
}
for (const x of seen) { const r = await fetch('http://localhost:3100' + x); if (r.status !== 200) problems.push(`${x} -> ${r.status}`); }
console.log(problems.length ? 'BROKEN:\n' + problems.join('\n') : `All ${seen.size} distinct internal links return 200`);
await b.close();
