import { chromium } from 'playwright';
let b; for (const channel of ['chrome', 'msedge']) { try { b = await chromium.launch({ channel }); break; } catch {} }
const out = '.gen/ref/';
async function open(w) { const page = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage(); await page.goto('https://adept-tech.us/index.php/about-us/', { waitUntil: 'networkidle' }); await page.waitForTimeout(1500); return page; }
let p = await open(1440);
await p.screenshot({ path: out + 'header-top.png', clip: { x: 0, y: 0, width: 1440, height: 130 } });
await p.hover('header a:has-text("Services")'); await p.waitForTimeout(800);
await p.screenshot({ path: out + 'header-mega.png', clip: { x: 0, y: 0, width: 1440, height: 560 } });
await p.mouse.move(700, 800); await p.mouse.wheel(0, 600); await p.waitForTimeout(1200);
await p.screenshot({ path: out + 'header-scrolled.png', clip: { x: 0, y: 0, width: 1440, height: 130 } });
await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(1500);
await p.screenshot({ path: out + 'footer.png', clip: { x: 0, y: 900 - 640, width: 1440, height: 640 } });
await p.screenshot({ path: out + 'footer-full.png' });
console.log(await p.evaluate(() => { const h = document.querySelector('header.header'); const cs = getComputedStyle(h); return { pos: cs.position, h: h.getBoundingClientRect().height, bg: cs.backgroundColor, cls: h.className }; }));
p = await open(390);
await p.screenshot({ path: out + 'm-header.png', clip: { x: 0, y: 0, width: 390, height: 120 } });
const burger = await p.$('header .mobile-toggle-holder, header .mobile-toggle, header [class*=mobile-toggle]');
console.log('burger', !!burger);
if (burger) { await burger.click(); await p.waitForTimeout(1000); await p.screenshot({ path: out + 'm-menu.png' }); }
await b.close();
