import { chromium } from 'playwright';
let b; for (const channel of ['chrome', 'msedge']) { try { b = await chromium.launch({ channel }); break; } catch {} }
const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto('https://adept-tech.us/', { waitUntil: 'networkidle' });
const r = await page.evaluate(() => {
  const d = el => el ? el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + '.' + String(el.className).split(' ').slice(0, 4).join('.') + ' ' + Math.round(el.getBoundingClientRect().height) : null;
  return {
    header: [...document.querySelectorAll('header')].map(d),
    footer: [...document.querySelectorAll('footer, #footer-outer, #footer-widgets, .fixed-footer-container')].map(d),
    navTop: [...document.querySelectorAll('header a')].map(a => a.textContent.trim().replace(/\s+/g, ' ').slice(0, 40) + ' -> ' + a.getAttribute('href')).slice(0, 60),
    footLinks: [...document.querySelectorAll('footer a, #footer-outer a')].map(a => a.textContent.trim().replace(/\s+/g, ' ').slice(0, 40) + ' -> ' + a.getAttribute('href')),
    bodyKids: [...document.body.children].map(d),
    wrapperKids: [...(document.querySelector('#wrapper')||document.body).children].map(d),
  };
});
console.log(JSON.stringify(r, null, 1));
await b.close();
