// Usage: node scripts/compare.mjs <slug|all> [width=1440] [--live-cache]
// Screenshots live + local (animations frozen), reports height delta and per-band pixel mismatch.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { PAGES } from './pages.mjs';

const arg = process.argv.slice(2);
const which = arg[0] || 'all';
const W = +(arg.find(a => /^\d+$/.test(a) && a !== which) || 1440);
const cache = arg.includes('--live-cache');
const LOCAL = 'http://localhost:3100';
fs.mkdirSync('.gen/cmp', { recursive: true });
let b; for (const channel of ['chrome', 'msedge']) { try { b = await chromium.launch({ channel }); break; } catch {} }

async function shot(url, file) {
  const page = await (await b.newContext({ viewport: { width: W, height: 900 } })).newPage();
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
  await page.addStyleTag({ content: '*,*::before,*::after{animation:none !important;transition:none !important;scroll-behavior:auto !important} .thb-page-preloader{display:none!important}' });
  let last = 0;
  for (let i = 0; i < 80; i++) { await page.mouse.wheel(0, 600); await page.waitForTimeout(120); const h = await page.evaluate(() => document.documentElement.scrollHeight); if (i > 6 && h === last && await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 4)) break; last = h; }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(1200);
  await page.screenshot({ path: file, fullPage: true });
  await page.context().close();
}
const read = f => PNG.sync.read(fs.readFileSync(f));
for (const p of PAGES) {
  if (which !== 'all' && which !== p.slug) continue;
  const lf = `.gen/cmp/${p.slug}-${W}-live.png`, nf = `.gen/cmp/${p.slug}-${W}-next.png`;
  if (!(cache && fs.existsSync(lf))) await shot('https://adept-tech.us' + p.path, lf);
  await shot(LOCAL + p.path, nf);
  const A = read(lf), B = read(nf);
  const h = Math.min(A.height, B.height); const bands = []; const diff = new PNG({ width: W, height: h });
  for (let y = 0; y < h; y += 300) {
    const bh = Math.min(300, h - y);
    const a = new PNG({ width: W, height: bh }), c = new PNG({ width: W, height: bh });
    A.data.copy(a.data, 0, y * W * 4, (y + bh) * W * 4); B.data.copy(c.data, 0, y * W * 4, (y + bh) * W * 4);
    const d = new PNG({ width: W, height: bh });
    const n = pixelmatch(a.data, c.data, d.data, W, bh, { threshold: 0.2 });
    d.data.copy(diff.data, y * W * 4);
    bands.push(Math.round((n / (W * bh)) * 100));
  }
  fs.writeFileSync(`.gen/cmp/${p.slug}-${W}-diff.png`, PNG.sync.write(diff));
  console.log(`${p.slug.padEnd(22)} live=${A.height} next=${B.height} Δ=${B.height - A.height}  bands%: ${bands.join(' ')}`);
}
await b.close();
