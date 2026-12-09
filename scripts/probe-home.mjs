import { chromium } from 'playwright';
let b; for (const channel of ['chrome', 'msedge']) { try { b = await chromium.launch({ channel }); break; } catch {} }
const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto('https://adept-tech.us/', { waitUntil: 'networkidle' });
const r = await page.evaluate(() => [...document.querySelectorAll('#wrapper .wpb_raw_html')].filter(k => !k.closest('header,footer,nav,.fixed-footer-container,#mobile-menu,#side-cart')).map((b, i) => {
  const w = b.querySelector('.wpb_wrapper') || b;
  return { i, kids: [...w.children].map(c => c.tagName + '.' + (c.className || '').toString().slice(0, 40) + ' h=' + Math.round(c.getBoundingClientRect().height) + ' ' + (c.textContent || '').trim().slice(0, 40).replace(/\s+/g, ' ')), top: Math.round(b.getBoundingClientRect().top + scrollY), h: Math.round(b.getBoundingClientRect().height) };
}));
console.log(JSON.stringify(r, null, 1));
await b.close();
