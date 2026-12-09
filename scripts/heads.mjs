// Usage: node scripts/heads.mjs <slug> [width]  -> heading tops, live vs local, with delta
import { chromium } from 'playwright';
import { PAGES } from './pages.mjs';
const [slug, w = '1440'] = process.argv.slice(2);
const p = PAGES.find(x => x.slug === slug);
let b; for (const channel of ['chrome', 'msedge']) { try { b = await chromium.launch({ channel }); break; } catch {} }
async function heads(url) {
  const page = await (await b.newContext({ viewport: { width: +w, height: 900 } })).newPage();
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
  await page.addStyleTag({ content: '*,*::before,*::after{animation:none !important;transition:none !important}' });
  for (let i = 0; i < 30; i++) { await page.mouse.wheel(0, 600); await page.waitForTimeout(80); }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(500);
  const r = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,a,button,span')].filter(e => !e.closest('header,footer,nav,#footer,.chrome') && e.children.length === 0 && e.textContent.trim().length > 3).map(e => { const r = e.getBoundingClientRect(); return [e.textContent.trim().replace(/\s+/g, ' ').slice(0, 36), Math.round(r.top + scrollY), Math.round(r.left), Math.round(r.width), Math.round(r.height)]; }));
  await page.context().close(); return r;
}
const A = await heads('https://adept-tech.us' + p.path), B = await heads('http://localhost:3100' + p.path);
const used = new Set(); let prevD = 0;
for (const a of A) {
  const j = B.findIndex((x, i) => !used.has(i) && x[0] === a[0]); if (j < 0) { console.log('MISSING next:', a[0]); continue; } used.add(j);
  const d = B[j][1] - a[1]; const dx = B[j][2] - a[2]; const dw = B[j][3] - a[3]; const dh = B[j][4] - a[4];
  if (Math.abs(d - prevD) >= 3 || Math.abs(dx) >= 3 || Math.abs(dh) >= 3 || Math.abs(dw) >= 6) console.log(`y=${a[1]} Δy=${d} (step ${d - prevD}) Δx=${dx} Δw=${dw} Δh=${dh}  "${a[0]}"`);
  prevD = d;
}
console.log('extra in next:', B.filter((_, i) => !used.has(i)).slice(0, 8).map(x => x[0]));
await b.close();
