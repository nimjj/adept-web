import { chromium } from 'playwright';
const [p, base = 'http://localhost:3100'] = process.argv.slice(2);
let b; for (const channel of ['chrome', 'msedge']) { try { b = await chromium.launch({ channel }); break; } catch {} }
const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
page.on('console', m => console.log('console', m.type(), m.text().slice(0, 200)));
page.on('pageerror', e => console.log('pageerror', e.message.slice(0, 300)));
page.on('requestfailed', r => console.log('reqfail', r.url().slice(0, 100)));
await page.goto(base + p, { waitUntil: 'networkidle' });
console.log(await page.evaluate(() => { const s = document.querySelector('section'); const cs = getComputedStyle(s); return { n: document.querySelectorAll('section').length, bg: cs.backgroundColor, h: s.getBoundingClientRect().height, disp: cs.display, op: cs.opacity, bodyH: document.body.scrollHeight, cls: s.className.slice(0, 80) }; }));
await b.close();
