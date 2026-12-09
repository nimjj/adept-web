// Usage: node scripts/shot.mjs <urlPath> <outPng> [width] [baseUrl]
import { chromium } from 'playwright';
const [p, out, w = '1440', base = 'http://localhost:3100'] = process.argv.slice(2);
let b; for (const channel of ['chrome', 'msedge']) { try { b = await chromium.launch({ channel }); break; } catch {} }
const page = await (await b.newContext({ viewport: { width: +w, height: 900 } })).newPage();
await page.goto(base + p, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 700); await page.waitForTimeout(100); }
await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(800);
await page.screenshot({ path: out, fullPage: true });
console.log(out, await page.evaluate(() => document.documentElement.scrollHeight));
await b.close();
