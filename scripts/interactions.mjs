// Interaction smoke tests against http://localhost:3100
import { chromium } from 'playwright';
import fs from 'node:fs';
let b; for (const channel of ['chrome', 'msedge']) { try { b = await chromium.launch({ channel }); break; } catch {} }
const B = 'http://localhost:3100'; const res = [];
const ok = (name, pass, extra = '') => { res.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`); };
const mk = async (w = 1440) => { const c = await b.newContext({ viewport: { width: w, height: 900 } }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); return [p, errs]; };

{ // desktop: mega menu + hero slider + scroll to top
  const [p, errs] = await mk(); await p.goto(B + '/', { waitUntil: 'networkidle' });
  await p.getByRole('link', { name: /^Services/ }).first().click(); await p.waitForTimeout(400);
  ok('mega menu opens', await p.locator('text=Other Dedicated Services >> visible=true').first().isVisible());
  await p.keyboard.press('Escape'); await p.mouse.click(10, 500); await p.waitForTimeout(300);
  const active = () => p.evaluate(() => [...document.querySelectorAll('.txh-slide')].findIndex(s => s.classList.contains('txh-active')));
  const a0 = await active(); await p.waitForTimeout(9000); const a1 = await active();
  ok('hero slider auto-advances', a0 !== a1, `slide ${a0}->${a1}`);
  const dots = p.locator('.txh-dot'); const n = await dots.count(); await dots.nth(Math.min(3, n - 1)).click(); await p.waitForTimeout(900);
  ok('hero dot navigates', (await active()) === Math.min(3, n - 1), `${n} dots`);
  await p.evaluate(() => scrollTo(0, 3000)); await p.waitForTimeout(600);
  const stt = p.locator('a[href="#top"], button[aria-label*="top" i]').first();
  ok('scroll-to-top visible after scroll', await stt.isVisible().catch(() => false));
  await stt.click().catch(() => {}); await p.waitForTimeout(1500);
  ok('scroll-to-top returns to top', (await p.evaluate(() => scrollY)) < 50);
  ok('no console/page errors (home)', errs.length === 0, errs.slice(0, 2).join(' | '));
}
{ // mobile menu
  const [p, errs] = await mk(390); await p.goto(B + '/', { waitUntil: 'networkidle' });
  await p.getByRole('button', { name: 'Open menu' }).click(); await p.waitForTimeout(500);
  const dx = async () => (await p.locator('nav[aria-label="Mobile"]').boundingBox()).x;
  ok('mobile drawer opens', (await dx()) < 390 - 100, 'x=' + Math.round(await dx()));
  await p.getByRole('button', { name: /^Services/ }).click(); await p.waitForTimeout(300);
  ok('mobile Services accordion expands', await p.getByRole('link', { name: /Enterprise Automation/ }).first().isVisible());
  await p.getByRole('button', { name: 'Close menu' }).click(); await p.waitForTimeout(500);
  ok('mobile drawer closes', (await dx()) >= 389, 'x=' + Math.round(await dx()));
  ok('no horizontal overflow at 390', (await p.evaluate(() => document.documentElement.scrollWidth)) <= 391);
}
{ // contact form: validation, success, failure
  const [p] = await mk(); await p.goto(B + '/index.php/contact-us/', { waitUntil: 'networkidle' });
  const form = p.locator('form').first(); await form.getByRole('button', { name: /send|submit/i }).click(); await p.waitForTimeout(400);
  ok('empty submit is blocked by validation', (await p.locator('form:invalid').count()) > 0);
  const f = form; await f.locator('input[name="your-name"]').fill('Test User'); await f.locator('input[name="your-email"]').fill('test@example.com');
  const tel = f.locator('input[type=tel]'); if (await tel.count()) await tel.fill('5551234567');
  const sel = f.locator('select'); if (await sel.count()) await sel.selectOption({ index: 1 });
  await f.locator('textarea').fill('Smoke test message');
  await f.getByRole('button', { name: /send|submit/i }).click(); await p.waitForTimeout(1500);
  ok('valid submit shows success', /thank|sent|success/i.test(await p.locator('[role=status]').first().innerText().catch(() => '')), (await p.locator('[role=status]').first().innerText().catch(() => '')).slice(0, 80));
  await f.locator('input[name="your-name"]').fill('Test User'); await f.locator('input[name="your-email"]').fill('test@example.com'); if (await tel.count()) await tel.fill('5551234567'); if (await sel.count()) await sel.selectOption({ index: 1 }); await f.locator('textarea').fill('again');
  await p.route('**/api/contact', r => r.abort()); await f.getByRole('button', { name: /send|submit/i }).click(); await p.waitForTimeout(1200);
  ok('network failure shows error', /sorry|error|wrong|try again|couldn/i.test(await p.locator('[role=status]').first().innerText().catch(() => '')));
}
{ // job application with résumé
  const [p] = await mk(); await p.goto(B + '/index.php/2026/07/27/java-dev/', { waitUntil: 'networkidle' });
  fs.writeFileSync('.gen/resume.pdf', '%PDF-1.4 test');
  const form = p.locator('form').first(); const inputs = form.locator('input[name]:not([type=file]):not([name=_hp])'); const n = await inputs.count();
  for (let i = 0; i < n; i++) { const el = inputs.nth(i); const t = await el.getAttribute('type'); await el.fill(t === 'email' ? 'a@example.com' : t === 'tel' ? '5551234567' : t === 'url' ? 'https://example.com' : 'Test').catch(() => {}); }
  await form.locator('textarea').fill('Cover letter'); await form.locator('input[type=file]').setInputFiles('.gen/resume.pdf');
  await form.getByRole('button', { name: /apply/i }).click(); await p.waitForTimeout(1500);
  const msg = await p.locator('[role=status]').first().innerText().catch(() => '');
  ok('job application with résumé submits', /thank|sent|success|received/i.test(msg), msg.slice(0, 80));
}
{ // 404 + metadata
  const r = await fetch(B + '/nope/'); ok('unknown route returns 404', r.status === 404);
  const s = await (await fetch(B + '/sitemap.xml')).text(); ok('sitemap lists 16 urls', (s.match(/<loc>/g) || []).length === 16, String((s.match(/<loc>/g) || []).length));
  const rb = await (await fetch(B + '/robots.txt')).text(); ok('robots.txt references sitemap', /sitemap/i.test(rb));
}
await b.close(); console.log(`\n${res.filter(Boolean).length}/${res.length} passed`);
