// Converts rendered sections of a live adept-tech.us page into Tailwind-class React components.
// Usage: node scripts/convert.mjs <slug> <path> [--target=sections|header|footer]
// Reads the rendered DOM at 3 viewport widths (390 / 820 / 1440) and emits base / md: / lg: classes.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { PAGES } from './pages.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const ORIGIN = 'https://adept-tech.us';
const [slug, urlPath, ...flags] = process.argv.slice(2);
const target = (flags.find(f => f.startsWith('--target=')) || '--target=sections').split('=')[1];
const nameFlag = (flags.find(f => f.startsWith('--name=')) || '').split('=')[1];
const WIDTHS = [390, 820, 1440];
const PREFIX = ['', 'md:', 'lg:'];

const INHERITED = new Set(['color', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'text-align', 'text-transform', 'white-space', 'word-break', 'overflow-wrap', 'cursor', 'visibility', 'list-style-type', '-webkit-text-fill-color', 'text-shadow', 'font-variant-numeric', 'text-decoration-line']);
const PROPS = ['display', 'position', 'top', 'right', 'bottom', 'left', 'z-index', 'overflow-x', 'overflow-y', 'visibility', 'opacity', 'box-sizing',
  'flex-direction', 'flex-wrap', 'justify-content', 'align-items', 'align-content', 'align-self', 'justify-self', 'justify-items', 'flex-grow', 'flex-shrink', 'flex-basis', 'order', 'row-gap', 'column-gap',
  'grid-template-columns', 'grid-template-rows', 'grid-column-start', 'grid-column-end', 'grid-row-start', 'grid-row-end', 'grid-auto-flow', 'grid-auto-columns', 'grid-auto-rows',
  'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height', 'aspect-ratio', 'object-fit', 'object-position',
  'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width', 'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
  'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
  'border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius',
  'background-color', 'background-image', 'background-position', 'background-size', 'background-repeat', 'background-clip',
  'box-shadow', 'text-shadow', 'filter', 'backdrop-filter', 'mix-blend-mode', 'transform', 'transform-origin', 'cursor', 'pointer-events', 'clip-path',
  'color', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'text-align', 'text-transform', 'text-decoration-line', 'white-space', 'word-break', 'overflow-wrap', 'text-overflow', 'vertical-align', 'list-style-type',
  '-webkit-text-fill-color', '-webkit-line-clamp', '-webkit-box-orient', 'font-variant-numeric', 'resize', 'appearance'];
const DECL_OK = new Set(['width', 'height', 'min-width', 'min-height', 'max-width', 'max-height', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'top', 'right', 'bottom', 'left', 'row-gap', 'column-gap', 'font-size', 'line-height', 'letter-spacing', 'flex-basis', 'grid-template-columns', 'grid-template-rows', 'background-size', 'background-position', 'transform', 'filter', 'backdrop-filter', 'grid-auto-columns', 'grid-auto-rows', 'border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius', 'aspect-ratio', 'object-position', 'clip-path']);
const SIZE_ONLY_DECLARED = new Set(['width', 'height', 'min-width', 'min-height', 'max-width', 'max-height']);
const HOVER_PROPS = ['color', 'background-color', 'background-image', 'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color', 'box-shadow', 'transform', 'opacity', 'filter', 'text-decoration-line', '-webkit-text-fill-color'];
const SVG_PROPS = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'fill-opacity', 'stroke-opacity', 'stop-color', 'stop-opacity', 'font-size', 'font-family', 'font-weight', 'letter-spacing', 'text-anchor', 'transform', 'transform-origin', 'animation'];

// ---------- in-page extraction (serialised into the browser) ----------
function extractInPage(cfg) {
  const { props, declOk, sizeOnly, hoverProps, svgProps, selector, kind } = cfg;
  const FLUID = /(%|vw|vh|vmin|vmax|clamp\(|min\(|max\(|calc\(|\bfr\b|repeat\(|minmax|fit-content|\bauto\b|max-content|min-content|^[\d.]+$)/;
  // --- rules index ---
  const rules = []; let order = 0;
  const walk = list => {
    for (const r of list) {
      if (r.type === 1) rules.push({ r, order: order++ });
      else if (r.type === 4) { try { if (matchMedia(r.conditionText || r.media.mediaText).matches) walk(r.cssRules); } catch { /* ignore */ } }
      else if (r.type === 12) { try { if (CSS.supports(r.conditionText)) walk(r.cssRules); } catch { /* ignore */ } }
      else if (r.cssRules && r.type !== 7 && r.type !== 5) walk(r.cssRules);
    }
  };
  for (const ss of document.styleSheets) { try { walk(ss.cssRules); } catch { /* cross-origin */ } }
  const splitSel = s => { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
  const spec = sel => {
    const s = sel.replace(/:(where)\([^)]*\)/g, '');
    const ids = (s.match(/#[\w-]+/g) || []).length;
    const cls = (s.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) || []).length;
    const els = (s.match(/(^|[\s>+~(])[a-zA-Z][\w-]*|::[\w-]+/g) || []).length;
    return ids * 10000 + cls * 100 + els;
  };
  const scope = [...document.querySelectorAll(selector)];
  const useful = rules.filter(({ r }) => { try { return scope.some(s => s.matches(r.selectorText.replace(/::?(before|after|hover|focus|active)/g, '')) || s.querySelector(r.selectorText.replace(/::?(before|after|hover|focus|active)/g, '') || '*')); } catch { return false; } });
  const declaredFor = (el, pseudo) => {
    const best = {};
    for (const { r, order: o } of useful) {
      let hit = null;
      for (const sub of splitSel(r.selectorText)) {
        let base = sub;
        if (pseudo) { const m = sub.match(new RegExp('::?' + pseudo + '$')); if (!m) continue; base = sub.slice(0, -m[0].length) || '*'; }
        else if (/::?(before|after)\b/.test(sub) || /:hover|:focus|:active|:visited/.test(sub)) continue;
        try { if (el.matches(base)) { hit = Math.max(hit ?? 0, spec(sub)); } } catch { /* ignore */ }
      }
      if (hit === null) continue;
      for (const p of props) {
        const v = r.style.getPropertyValue(p);
        if (!v) continue;
        const imp = r.style.getPropertyPriority(p) === 'important' ? 1 : 0;
        const key = [imp, hit, o];
        const cur = best[p];
        if (!cur || key[0] > cur.k[0] || (key[0] === cur.k[0] && (key[1] > cur.k[1] || (key[1] === cur.k[1] && key[2] > cur.k[2])))) best[p] = { v, k: key };
      }
    }
    if (!pseudo) for (const p of props) { const v = el.style && el.style.getPropertyValue(p); if (v) best[p] = { v, k: [2, 0, 0] }; }
    return best;
  };
  const hoverFor = el => {
    const out = {};
    for (const { r } of useful) {
      if (!/:hover/.test(r.selectorText)) continue;
      for (const sub of splitSel(r.selectorText)) {
        const last = sub.split(/[\s>+~]+/).pop();
        if (!/:hover/.test(last) || /:not\(/.test(sub)) continue;
        const base = sub.replace(/:hover/g, '');
        try { if (!el.matches(base)) continue; } catch { continue; }
        for (const p of hoverProps) { const v = r.style.getPropertyValue(p); if (v && !/var\(/.test(v)) out[p] = v; }
      }
    }
    return out;
  };
  // --- baselines ---
  const fr = document.createElement('iframe'); fr.style.cssText = 'position:absolute;left:-9999px;width:800px;height:600px;border:0'; document.body.appendChild(fr);
  const fd = fr.contentDocument; const bcache = {};
  const baseline = tag => {
    if (bcache[tag]) return bcache[tag];
    const e = fd.createElement(tag); fd.body.appendChild(e); const cs = fr.contentWindow.getComputedStyle(e); const o = {};
    for (const p of props) o[p] = cs.getPropertyValue(p);
    o['box-sizing'] = 'border-box';
    // Computed baseline sizes depend on the measuring iframe; what "unset" means for CSS is auto/none.
    for (const p of ['width', 'height', 'top', 'right', 'bottom', 'left', 'min-width', 'min-height', 'flex-basis', 'aspect-ratio', 'background-size', 'grid-auto-columns', 'grid-auto-rows']) o[p] = 'auto';
    for (const p of ['max-width', 'max-height', 'grid-template-columns', 'grid-template-rows', 'transform', 'filter', 'backdrop-filter', 'clip-path']) o[p] = 'none';
    return (bcache[tag] = o);
  };
  const bodyBase = (() => { const cs = fr.contentWindow.getComputedStyle(fd.body); const o = {}; for (const p of props) o[p] = cs.getPropertyValue(p); return o; })();

  // --- animations (read before disabling) ---
  const anim = new WeakMap(); const keyframesUsed = new Set();
  const all = scope.flatMap(s => [s, ...s.querySelectorAll('*')]);
  for (const el of all) {
    const cs = getComputedStyle(el);
    if (cs.animationName && cs.animationName !== 'none') {
      anim.set(el, `${cs.animationName} ${cs.animationDuration} ${cs.animationTimingFunction} ${cs.animationDelay} ${cs.animationIterationCount} ${cs.animationDirection} ${cs.animationFillMode}`);
      cs.animationName.split(',').forEach(n => keyframesUsed.add(n.trim()));
    }
    const tr = cs.transitionDuration;
    if (tr && tr !== '0s' && !/^0s(, 0s)*$/.test(tr)) anim.set(el, (anim.get(el) || '') + '|T|' + cs.transition);
  }
  const keyframes = [];
  const kfWalk = list => { for (const r of list) { if (r.type === 7 && keyframesUsed.has(r.name)) keyframes.push(r.cssText); else if (r.cssRules && r.type !== 1) kfWalk(r.cssRules); } };
  for (const ss of document.styleSheets) { try { kfWalk(ss.cssRules); } catch { /* ignore */ } }
  const st = document.createElement('style'); st.textContent = '*,*::before,*::after{animation:none !important;transition:none !important}'; document.head.appendChild(st);

  const keepAttrs = ['id', 'href', 'target', 'rel', 'src', 'alt', 'title', 'type', 'name', 'placeholder', 'value', 'for', 'role', 'width', 'height', 'viewBox', 'required', 'checked', 'selected', 'disabled', 'autocomplete', 'maxlength', 'rows', 'cols', 'size', 'size', 'aria-label', 'aria-hidden', 'aria-expanded', 'aria-describedby', 'colspan', 'rowspan', 'loading', 'tabindex'];
  const fin = (el, p, cs, decl) => {
    const comp = cs.getPropertyValue(p);
    const d = decl[p] && decl[p].v;
    if (sizeOnly.includes(p)) {
      if (!d || d === 'auto' || d === 'none' || d === 'initial' || d === 'inherit' || /var\(/.test(d)) {
        if (d && /var\(/.test(d) && !/^(IMG|SVG|VIDEO|CANVAS)$/i.test(el.tagName)) return comp;
        return null;
      }
      return d;
    }
    // Offsets are only meaningful when authored; computed values for abs/relative boxes are just resolved layout.
    if ((p === 'top' || p === 'right' || p === 'bottom' || p === 'left') && (!d || d === 'auto')) return null;
    if (p === 'transform-origin') return cs.getPropertyValue('transform') === 'none' ? null : comp;
    {
      const m = /^border-(top|right|bottom|left)-color$/.exec(p);
      if (m && (cs.getPropertyValue(`border-${m[1]}-style`) === 'none' || parseFloat(cs.getPropertyValue(`border-${m[1]}-width`)) === 0)) return null;
    }
    if (declOk.includes(p) && d && !/var\(/.test(d) && !/^(inherit|initial|unset|revert)/.test(d)) {
      if (p === 'transform' || p === 'filter' || p === 'backdrop-filter' || FLUID.test(d)) return d;
    }
    return comp;
  };
  const serializeSvg = svg => {
    const clone = svg.cloneNode(true);
    const a = [svg, ...svg.querySelectorAll('*')], b = [clone, ...clone.querySelectorAll('*')];
    a.forEach((src, i) => {
      const cs = getComputedStyle(src); const out = [];
      const dflt = { fill: 'rgb(0, 0, 0)', stroke: 'none', 'stroke-width': '1px', opacity: '1', 'fill-opacity': '1', 'stroke-opacity': '1', 'stop-opacity': '1', transform: 'none', 'text-anchor': 'start', 'stroke-dasharray': 'none', 'stroke-dashoffset': '0px', 'stroke-linecap': 'butt', 'stroke-linejoin': 'miter', 'stop-color': 'rgb(0, 0, 0)', animation: '', 'font-size': '', 'font-family': '', 'font-weight': '', 'letter-spacing': 'normal', 'transform-origin': '' };
      for (const p of svgProps) {
        if (p === 'animation') { const an = anim.get(src); if (an) out.push('animation:' + an.split('|T|')[0]); continue; }
        if (p === 'font-size' || p === 'font-family' || p === 'font-weight' || p === 'letter-spacing') { if (src.tagName.toLowerCase() === 'text' || src.tagName.toLowerCase() === 'tspan') out.push(p + ':' + cs.getPropertyValue(p)); continue; }
        if (p === 'transform-origin') { if (cs.transform !== 'none') out.push(p + ':' + cs.getPropertyValue(p)); continue; }
        const v = cs.getPropertyValue(p);
        if (v && v !== dflt[p]) out.push(p + ':' + v);
      }
      if (i === 0) { const wv = cs.getPropertyValue('width'), hv = cs.getPropertyValue('height'); if (!src.getAttribute('width')) out.push('width:' + wv); if (!src.getAttribute('height')) out.push('height:' + hv); }
      b[i].removeAttribute('class'); b[i].removeAttribute('style');
      if (out.length) b[i].setAttribute('style', out.join(';'));
    });
    return clone.outerHTML;
  };
  const pseudoOf = (el, which, cs) => {
    const pc = getComputedStyle(el, which); const content = pc.getPropertyValue('content');
    if (!content || content === 'none' || content === 'normal') return null;
    const decl = declaredFor(el, which); const o = {}; const bl = baseline('span');
    for (const p of props) {
      let v = fin(el, p, pc, decl);
      if (v == null || v === '') continue;
      const def = INH(p) ? cs.getPropertyValue(p) : bl[p];
      if (v === def) continue;
      if (p === 'display' && v === 'inline') continue;
      o[p] = v;
    }
    return { content, st: o };
  };
  const INH = p => ['color', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'text-align', 'text-transform', 'white-space', 'word-break', 'overflow-wrap', 'cursor', 'visibility', 'list-style-type', '-webkit-text-fill-color', 'text-shadow', 'font-variant-numeric', 'text-decoration-line'].includes(p);

  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'LINK', 'META', 'TEMPLATE', 'TITLE']);
  const build = (el, parentCs) => {
    if (SKIP.has(el.tagName)) return null;
    const tag = el.tagName.toLowerCase();
    const cs = getComputedStyle(el);
    if (tag === 'svg') {
      const o = { t: 'svg', html: serializeSvg(el), st: {}, tag };
      const decl = declaredFor(el); const bl = baseline('span');
      for (const p of props) { const v = fin(el, p, cs, decl); if (v == null || v === '') continue; const def = INH(p) ? parentCs.getPropertyValue(p) : bl[p]; if (v !== def) o.st[p] = v; }
      o.cls = el.getAttribute('class') || '';
      return o;
    }
    const decl = declaredFor(el); const bl = baseline(tag); const o = { t: 'el', tag, st: {}, attrs: {}, ch: [] };
    for (const p of props) {
      const v = fin(el, p, cs, decl);
      if (v == null || v === '') continue;
      // If the browser's default stylesheet sets this property on this tag (em italic, a underline, h2 size...),
      // that default wins over inheritance, so it - not the parent's value - is what we must diff against.
      const def = (INH(p) && bl[p] === bodyBase[p]) ? parentCs.getPropertyValue(p) : bl[p];
      if (v === def || (p === 'box-sizing' && v === 'border-box')) continue;
      if (p === '-webkit-text-fill-color' && v === cs.getPropertyValue('color')) continue;
      o.st[p] = v;
    }
    o.cls = typeof el.className === 'string' ? el.className : '';
    for (const a of keepAttrs) { if (el.hasAttribute(a)) o.attrs[a] = el.getAttribute(a); }
    for (const a of el.getAttributeNames()) { if ((a.startsWith('aria-') || a.startsWith('data-')) && !(a in o.attrs)) o.attrs[a] = el.getAttribute(a); }
    if (tag === 'img') { o.attrs.src = el.currentSrc || el.src; }
    if (tag === 'a') { const raw = el.getAttribute('href'); o.attrs.href = (raw == null || /^(#|mailto:|tel:|javascript:)/.test(raw)) ? raw : el.href; } // resolve relative hrefs against the live URL
    const hv = hoverFor(el); if (Object.keys(hv).length) o.hv = hv;
    const an = anim.get(el); if (an) { const [a, t] = an.split('|T|'); if (a) o.an = a; if (t) o.tr = t; }
    const pb = pseudoOf(el, 'before', cs), pa = pseudoOf(el, 'after', cs);
    if (pb) o.before = pb; if (pa) o.after = pa;
    if (tag === 'textarea') o.text = el.value;
    for (const n of el.childNodes) {
      if (n.nodeType === 3) { if (tag !== 'textarea') o.ch.push({ t: 'text', s: n.textContent }); }
      else if (n.nodeType === 1) { const c = build(n, cs); if (c) o.ch.push(c); }
    }
    o.ws = cs.getPropertyValue('white-space');
    return o;
  };
  const rootsFor = () => {
    if (kind === 'sections') {
      const blocks = [...document.querySelectorAll('#wrapper .wpb_raw_html')].filter(k => !k.closest('header,footer,nav,.fixed-footer-container,#mobile-menu,#side-cart'));
      return blocks.map(b => { const arr = [...(b.querySelector('.wpb_wrapper') || b).children].filter(e => !['STYLE', 'SCRIPT', 'LINK', 'NOSCRIPT', 'META', 'TITLE'].includes(e.tagName)); arr.block = b; return arr; });
    }
    return [[...document.querySelectorAll(selector)][0]].filter(Boolean).map(e => { const arr = [e]; arr.block = e; return arr; });
  };
  const body = getComputedStyle(document.body);
  const sections = rootsFor().map(roots => {
    const nodes = roots.map(r => build(r, { getPropertyValue: p => bodyBase[p] }));
    const h = roots.map(r => r.querySelector('h1,h2,h3')).find(Boolean);
    return { nodes: nodes.filter(Boolean), heading: h ? h.textContent.replace(/\s+/g, ' ').trim() : '', y: Math.round(roots.block.getBoundingClientRect().top + scrollY), h: Math.round(roots.block.getBoundingClientRect().height) };
  });
  return { sections, keyframes, title: document.title, bodyFont: body.fontFamily, baselines: bcache, bodyBase };
}

// ---------- node side ----------
const hash = s => crypto.createHash('md5').update(s).digest('hex').slice(0, 8);
const assetsDir = path.join(ROOT, 'public', 'assets');
fs.mkdirSync(assetsDir, { recursive: true });
const assetMapFile = path.join(ROOT, '.gen', 'assets.json');
const assetMap = fs.existsSync(assetMapFile) ? JSON.parse(fs.readFileSync(assetMapFile, 'utf8')) : {};
const pendingAssets = new Map();
const extFromType = t => ({ 'image/svg+xml': '.svg', 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'image/gif': '.gif', 'image/x-icon': '.ico', 'image/avif': '.avif' }[(t || '').split(';')[0]] || '');
function registerAsset(url) {
  if (!url) return url;
  if (url.startsWith('data:')) {
    const m = url.match(/^data:([^;,]+)(;base64)?,(.*)$/s); if (!m) return url;
    const key = 'data:' + hash(url); if (assetMap[key]) return assetMap[key];
    const buf = m[2] ? Buffer.from(m[3], 'base64') : Buffer.from(decodeURIComponent(m[3]));
    const name = `inline-${hash(url)}${extFromType(m[1]) || '.bin'}`; fs.writeFileSync(path.join(assetsDir, name), buf);
    return (assetMap[key] = '/assets/' + name);
  }
  let abs; try { abs = new URL(url, ORIGIN).href; } catch { return url; }
  if (assetMap[abs]) return assetMap[abs];
  const u = new URL(abs); let base = path.basename(u.pathname).toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '') || 'file';
  const ext = path.extname(base); const stem = ext ? base.slice(0, -ext.length) : base;
  const local = '/assets/' + stem.slice(0, 48) + '-' + hash(abs) + (ext || '');
  assetMap[abs] = local; pendingAssets.set(abs, local); return local;
}
const failed = [];
async function flushAssets() {
  for (const [abs, local] of pendingAssets) {
    try {
      let r; for (let a = 0; a < 6; a++) { r = await fetch(abs, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; site-migration-asset-fetch)' } }); if (r.status !== 429 && r.status !== 503) break; await new Promise(res => setTimeout(res, 3000 * (a + 1))); }
      if (/wikimedia/.test(abs)) await new Promise(res => setTimeout(res, 1200));
      if (!r.ok) throw new Error(r.status);
      let file = local; if (!path.extname(local)) { file = local + extFromType(r.headers.get('content-type')); assetMap[abs] = file; }
      fs.writeFileSync(path.join(ROOT, 'public', file), Buffer.from(await r.arrayBuffer()));
    } catch (e) { console.warn('asset failed', abs, e.message); delete assetMap[abs]; if (/.svg$/.test(local)) fs.writeFileSync(path.join(ROOT, 'public', local), '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'); /* upstream is gone: blank placeholder (blank on live too) instead of a 404 */ failed.push([abs, local]); }
  }
  fs.writeFileSync(assetMapFile, JSON.stringify(assetMap, null, 1));
}
const rewriteUrls = v => v.replace(/url\(\s*(['"]?)(.*?)\1\s*\)/g, (m, _q, u) => { const uu = u.replace(/&quot;/g, '"'); return uu.startsWith('#') ? m : `url(${registerAsset(uu)})`; });

const rgbToHex = v => {
  const m = v.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+%?))?\s*\)$/); if (!m) return null;
  const a = m[4] === undefined ? 1 : (m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]));
  if (a === 0) return 'transparent'; if (a < 1) return `rgba(${m[1]},${m[2]},${m[3]},${+a.toFixed(3)})`;
  return '#' + [m[1], m[2], m[3]].map(x => (+x).toString(16).padStart(2, '0')).join('');
};
const normColors = v => v.replace(/rgba?\([^)]*\)/g, m => rgbToHex(m) || m);
const FONT_MAP = [[/^"?Inter"?$/i, 'var(--font-inter)'], [/^"?Syne"?$/i, 'var(--font-syne)'], [/^"?Outfit"?$/i, 'var(--font-outfit)']];
const normFont = v => v.split(/,\s*(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(f => { f = f.trim(); for (const [re, to] of FONT_MAP) if (re.test(f)) return to; return f.replace(/"/g, "'"); }).join(',');
const esc = v => String(v).trim().replace(/\s*!important/, '').replace(/"/g, "'").replace(/_/g, '\\_').replace(/\s+/g, '_');
const cleanVal = (p, v) => {
  v = v.trim();
  // Recent Chrome serialises flex-start/flex-end as flow-start/flow-end in resolved style; not valid CSS elsewhere.
  v = v.replace(/\bflow-(start|end)\b/g, 'flex-$1');
  if (p === 'font-family') v = normFont(v);
  else if (/color|background|shadow|fill|filter/.test(p)) v = normColors(v);
  if (/image|clip-path/.test(p) && v.includes('url(')) v = rewriteUrls(v);
  return v;
};
const px = v => { const m = /^(-?[\d.]+)px$/.exec(v); return m ? parseFloat(m[1]) : NaN; };
const num = n => (Math.round(n * 1000) / 1000).toString();
const sp = (pre, v, neg = false) => { // spacing utility
  if (v === 'auto') return `${pre}-auto`;
  const n = px(v); if (isNaN(n)) return `${pre}-[${esc(v)}]`;
  if (n === 0) return `${pre}-0`;
  // Tailwind v4 only knows spacing steps that are multiples of 0.25 (= whole px); anything else must be arbitrary.
  if (!Number.isInteger(n)) return `${pre}-[${num(n)}px]`;
  if (n < 0) return `-${pre}-${num(-n / 4)}`;
  return `${pre}-${num(n / 4)}`;
};
const MAP1 = {
  display: { block: 'block', flex: 'flex', grid: 'grid', inline: 'inline', 'inline-block': 'inline-block', 'inline-flex': 'inline-flex', 'inline-grid': 'inline-grid', none: 'hidden', 'list-item': 'list-item', contents: 'contents' },
  position: { relative: 'relative', absolute: 'absolute', fixed: 'fixed', sticky: 'sticky', static: 'static' },
  'flex-direction': { column: 'flex-col', row: 'flex-row', 'row-reverse': 'flex-row-reverse', 'column-reverse': 'flex-col-reverse' },
  'flex-wrap': { wrap: 'flex-wrap', nowrap: 'flex-nowrap', 'wrap-reverse': 'flex-wrap-reverse' },
  'align-items': { center: 'items-center', 'flex-start': 'items-start', 'flex-end': 'items-end', stretch: 'items-stretch', baseline: 'items-baseline', normal: 'items-stretch' },
  'justify-content': { center: 'justify-center', 'flex-start': 'justify-start', 'flex-end': 'justify-end', 'space-between': 'justify-between', 'space-around': 'justify-around', 'space-evenly': 'justify-evenly', normal: 'justify-normal' },
  'align-self': { center: 'self-center', 'flex-start': 'self-start', 'flex-end': 'self-end', stretch: 'self-stretch', auto: 'self-auto' },
  'text-align': { center: 'text-center', left: 'text-left', right: 'text-right', justify: 'text-justify', start: 'text-start', end: 'text-end' },
  'font-weight': { 300: 'font-light', 400: 'font-normal', 500: 'font-medium', 600: 'font-semibold', 700: 'font-bold', 800: 'font-extrabold', 900: 'font-black' },
  'font-style': { italic: 'italic', normal: 'not-italic' },
  'text-transform': { uppercase: 'uppercase', lowercase: 'lowercase', capitalize: 'capitalize', none: 'normal-case' },
  'text-decoration-line': { underline: 'underline', none: 'no-underline', 'line-through': 'line-through' },
  'white-space': { nowrap: 'whitespace-nowrap', normal: 'whitespace-normal', pre: 'whitespace-pre', 'pre-wrap': 'whitespace-pre-wrap', 'pre-line': 'whitespace-pre-line' },
  visibility: { hidden: 'invisible', visible: 'visible' },
  cursor: { pointer: 'cursor-pointer', default: 'cursor-default', auto: 'cursor-auto' },
  'pointer-events': { none: 'pointer-events-none', auto: 'pointer-events-auto' },
  'overflow-x': { hidden: 'overflow-x-hidden', auto: 'overflow-x-auto', visible: 'overflow-x-visible', scroll: 'overflow-x-scroll', clip: 'overflow-x-clip' },
  'overflow-y': { hidden: 'overflow-y-hidden', auto: 'overflow-y-auto', visible: 'overflow-y-visible', scroll: 'overflow-y-scroll', clip: 'overflow-y-clip' },
  'object-fit': { cover: 'object-cover', contain: 'object-contain', fill: 'object-fill', none: 'object-none' },
  'background-size': { cover: 'bg-cover', contain: 'bg-contain' },
  'background-repeat': { 'no-repeat': 'bg-no-repeat', repeat: 'bg-repeat', 'repeat-x': 'bg-repeat-x', 'repeat-y': 'bg-repeat-y' },
  'word-break': { 'break-all': 'break-all', 'keep-all': 'break-keep', normal: 'break-normal' },
};
function classesFor(decls, pre) {
  // decls: Map prop -> value (already cleaned)
  const out = []; const d = new Map(decls); const take = p => { const v = d.get(p); d.delete(p); return v; };
  const group4 = (props, fn) => { // top,right,bottom,left
    const vals = props.map(p => d.get(p)); if (!vals.some(v => v !== undefined)) return;
    const [t, r, b, l] = vals;
    if (vals.every(v => v !== undefined) && t === r && r === b && b === l) { props.forEach(p => d.delete(p)); out.push(...fn('all', t)); return; }
    if (t !== undefined && t === b) { d.delete(props[0]); d.delete(props[2]); out.push(...fn('y', t)); }
    if (l !== undefined && r === l) { d.delete(props[1]); d.delete(props[3]); out.push(...fn('x', l)); }
  };
  const spacing = (props, base) => group4(props, (k, v) => [sp(base + (k === 'all' ? '' : k), v)]);
  spacing(['padding-top', 'padding-right', 'padding-bottom', 'padding-left'], 'p');
  spacing(['margin-top', 'margin-right', 'margin-bottom', 'margin-left'], 'm');
  const sides = { top: 't', right: 'r', bottom: 'b', left: 'l' };
  for (const [side, ch] of Object.entries(sides)) {
    for (const [p, base] of [[`padding-${side}`, 'p'], [`margin-${side}`, 'm']]) { const v = take(p); if (v !== undefined) out.push(sp(base + ch, v)); }
    const v = take(side); if (v !== undefined) out.push(v === 'auto' ? `${side}-auto` : (px(v) === 0 ? `${side}-0` : sp(side, v)));
  }
  // gap
  const rg = d.get('row-gap'), cg = d.get('column-gap');
  if (rg !== undefined && rg === cg) { take('row-gap'); take('column-gap'); out.push(rg === 'normal' ? '' : sp('gap', rg)); }
  else { if (rg !== undefined) out.push(sp('gap-y', take('row-gap'))); if (cg !== undefined) out.push(sp('gap-x', take('column-gap'))); }
  // border width / style / color
  const bw = ['top', 'right', 'bottom', 'left'].map(s => d.get(`border-${s}-width`));
  const bs = ['top', 'right', 'bottom', 'left'].map(s => d.get(`border-${s}-style`));
  const bc = ['top', 'right', 'bottom', 'left'].map(s => d.get(`border-${s}-color`));
  const allEq = a => a.every(x => x !== undefined) && a.every(x => x === a[0]);
  if (allEq(bw)) { ['top', 'right', 'bottom', 'left'].forEach(s => d.delete(`border-${s}-width`)); out.push(`border-[${esc(bw[0])}]`); }
  else ['top', 'right', 'bottom', 'left'].forEach(s => { const v = take(`border-${s}-width`); if (v !== undefined) out.push(`border-${sides[s]}-[${esc(v)}]`); });
  if (allEq(bs)) { ['top', 'right', 'bottom', 'left'].forEach(s => d.delete(`border-${s}-style`)); out.push(`border-${bs[0]}`); }
  else ['top', 'right', 'bottom', 'left'].forEach(s => { const v = take(`border-${s}-style`); if (v !== undefined) out.push(`[border-${s}-style:${v}]`); });
  if (allEq(bc)) { ['top', 'right', 'bottom', 'left'].forEach(s => d.delete(`border-${s}-color`)); out.push(`border-[${esc(bc[0])}]`); }
  else ['top', 'right', 'bottom', 'left'].forEach(s => { const v = take(`border-${s}-color`); if (v !== undefined) out.push(`border-${sides[s]}-[${esc(v)}]`); });
  // radius
  const rc = ['top-left', 'top-right', 'bottom-right', 'bottom-left'].map(c => d.get(`border-${c}-radius`));
  if (allEq(rc)) { ['top-left', 'top-right', 'bottom-right', 'bottom-left'].forEach(c => d.delete(`border-${c}-radius`)); const n = px(rc[0]); out.push(n >= 999 ? 'rounded-full' : `rounded-[${esc(rc[0])}]`); }
  else if (rc.some(x => x !== undefined)) { const vals = rc.map((x, i) => x ?? '0px'); ['top-left', 'top-right', 'bottom-right', 'bottom-left'].forEach(c => d.delete(`border-${c}-radius`)); out.push(`[border-radius:${vals.map(esc).join('_')}]`); }
  for (const [p, v] of d) {
    let c = null;
    if (MAP1[p] && MAP1[p][v] !== undefined) c = MAP1[p][v];
    else if (p === 'width') c = v === '100%' ? 'w-full' : `w-[${esc(v)}]`;
    else if (p === 'height') c = v === '100%' ? 'h-full' : `h-[${esc(v)}]`;
    else if (p === 'min-width') c = `min-w-[${esc(v)}]`;
    else if (p === 'min-height') c = v === '100vh' ? 'min-h-screen' : `min-h-[${esc(v)}]`;
    else if (p === 'max-width') c = v === '100%' ? 'max-w-full' : `max-w-[${esc(v)}]`;
    else if (p === 'max-height') c = `max-h-[${esc(v)}]`;
    else if (p === 'color') c = `text-[${esc(v)}]`;
    else if (p === 'background-color') c = `bg-[${esc(v)}]`;
    else if (p === 'font-size') c = /^[\d.]+px$/.test(v) ? `text-[${esc(v)}]` : `[font-size:${esc(v)}]`;
    else if (p === 'line-height') c = `leading-[${esc(v)}]`;
    else if (p === 'letter-spacing') c = `tracking-[${esc(v)}]`;
    else if (p === 'opacity') c = `opacity-[${esc(v)}]`;
    else if (p === 'z-index') c = `z-[${esc(v)}]`;
    else if (p === 'flex-grow') c = v === '1' ? 'grow' : `grow-[${esc(v)}]`;
    else if (p === 'flex-shrink') c = v === '0' ? 'shrink-0' : `shrink-[${esc(v)}]`;
    else if (p === 'font-family') c = `[font-family:${esc(v)}]`;
    else c = `[${p}:${esc(v)}]`;
    if (c) out.push(c);
  }
  return out.filter(Boolean).map(c => pre + c);
}

// ----- merging three widths -----
function eff(node, w, prop, parent) { // effective value at width w
  const st = node.byW[w]?.st; if (st && prop in st) return st[prop];
  if (INHERITED.has(prop)) return parent ? eff(parent, w, prop, parent.parent) : node.root.bodyBase?.[prop];
  return node.baseline?.[prop];
}
const KFRAMES = new Map();
function mergeTrees(trees) { // trees: [t390, t820, t1440] aligned
  const ref = trees[2] || trees[1] || trees[0];
  const kids = ref.ch ? ref.ch.map((c, i) => trees.map(t => (t && t.ch && t.ch[i] && t.ch[i].t === c.t && t.ch[i].tag === c.tag ? t.ch[i] : null))) : [];
  return { ref, trees, kids };
}
function jsxText(s, ws) {
  if (!/^(pre|pre-wrap|pre-line)/.test(ws || '')) s = s.replace(/[ \t\r\n]+/g, ' ');
  s = s.replace(/ /g, ' ');
  if (/[{}<>& ]|^\s|\s$/.test(s) || /\n/.test(s)) return `{${JSON.stringify(s)}}`;
  if (/['"]|\/\/|\/\*/.test(s)) return `{${JSON.stringify(s)}}`; // keep eslint (unescaped entities / comment-like text) happy
  return s;
}
const ATTR = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', colspan: 'colSpan', rowspan: 'rowSpan', maxlength: 'maxLength', autocomplete: 'autoComplete', viewbox: 'viewBox', value: 'defaultValue', checked: 'defaultChecked', selected: 'defaultSelected' };
function attrStr(attrs, tag) {
  const out = [];
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    if (tag === 'img' && (k === 'loading')) continue;
    if (tag === 'select' && k === 'value') continue;
    let name = ATTR[k] || k; let val = v;
    if (k === 'value' && tag !== 'input') name = 'value';
    if (k === 'selected') continue;
    if (k === 'src' && tag === 'img') val = registerAsset(v);
    if (k === 'href' && typeof val === 'string') { val = val.replace(/^https?:\/\/(www\.)?adept-tech\.us/, '') || '/'; if (val === '/index.php/category/careers/') val = '/index.php/careers/'; if (/^\/[^?#.]*[^/?#.]$/.test(val)) val += '/'; if (val.startsWith('/')) { const seg = val.split(/[?#]/)[0].split('/').filter(Boolean).pop(); const hit = PAGES.find(p => p.route && p.route.split('/').pop() === seg); if (hit && !val.startsWith('/' + hit.route + '/')) val = '/' + hit.route + '/'; } }
    if (tag === 'img' && k === 'src' && !('alt' in attrs)) out.push('alt=""');
    if (['required', 'checked', 'selected', 'disabled'].includes(k)) { out.push(name); continue; }
    if (k === 'aria-required' && v === 'true') out.push('required');
    if (['maxlength', 'rows', 'cols', 'size', 'colspan', 'rowspan', 'tabindex'].includes(k) && /^\d+$/.test(v)) { out.push(`${name}={${v}}`); continue; }
    if (/[&"<>{}\\\n]/.test(val)) out.push(`${name}={${JSON.stringify(val)}}`); else out.push(`${name}="${val}"`);
  }
  return out.length ? ' ' + out.join(' ') : '';
}
const camel = s => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
function svgToJsx(html) {
  html = html.replace(/<!--[\s\S]*?-->/g, '');
  html = html.replace(/\s(style)="([^"]*)"/g, (_, __, s) => {
    const obj = s.replace(/&quot;/g, '"').replace(/&amp;/g, '&').split(';').filter(Boolean).map(x => { const i = x.indexOf(':'); const k = x.slice(0, i).trim(); let v = x.slice(i + 1).trim(); v = rewriteUrls(v); return `${JSON.stringify(camel(k.startsWith('-') ? k.replace(/^-/, '') : k))}:${JSON.stringify(v)}`; }).join(',');
    return ` style={{${obj}}}`;
  });
  html = html.replace(/\s([a-zA-Z:][\w:.-]*)=("[^"]*")/g, (m, k, v) => {
    if (k === 'style') return m;
    if (k.startsWith('data-') || k.startsWith('aria-')) return m;
    if (k === 'xmlns:xlink') return ` xmlnsXlink=${v}`;
    if (k === 'xlink:href') return ` xlinkHref=${v}`;
    if (k === 'class') return ` className=${v}`;
    if (k === 'viewBox' || k === 'preserveAspectRatio') return m;
    return ` ${camel(k)}=${v}`;
  });
  html = html.replace(/<(path|circle|rect|line|polyline|polygon|ellipse|stop|use)\b([^>]*?)><\/\1>/g, '<$1$2 />');
  html = html.replace(/>([^<]+)</g, (m, t) => /[{}]/.test(t) ? `>{${JSON.stringify(t)}}<` : m);
  return html;
}

let usesLink = false, usesForm = false, KFMAP = {};
const renameAn = s => s.replace(/(^|,\s*)([\w-]+)(?=\s)/g, (m, pre, nm) => pre + (KFMAP[nm] || nm));
function emit(m, ind, parentCtx) {
  const { ref, trees, kids } = m; const pad = '  '.repeat(ind);
  if (ref.t === 'text') return null;
  const get = i => trees[i];
  // hidden at every width?
  if (trees.every(t => !t || (t.st && t.st.display === 'none'))) return '';
  const cs = [];
  const sByW = [0, 1, 2].map(i => get(i));
  const uaOwn = p => { const b = parentCtx.bl[ref.tag || 'span']; return b && b[p] !== UA.body[p]; };
  const effv = (i, p) => { const t = sByW[i]; if (!t) return undefined; if (t.st && p in t.st) return t.st[p]; if (INHERITED.has(p) && !uaOwn(p)) return parentCtx.eff(i, p); return parentCtx.bl[ref.tag || 'span']?.[p]; };
  const props = new Set(); sByW.forEach(t => t && t.st && Object.keys(t.st).forEach(p => props.add(p)));
  const clsParts = [];
  const prev = new Map();
  for (let i = 0; i < 3; i++) {
    if (!sByW[i]) continue;
    const decls = new Map();
    for (const p of props) {
      let v = effv(i, p); if (v === undefined || v === '') continue;
      v = cleanVal(p, v);
      const pv = i === 0 ? cleanVal(p, (parentCtx.bl[ref.tag || 'span'] || {})[p] ?? '') : prev.get(p);
      if (i === 0 && (v === pv || (INHERITED.has(p) && !uaOwn(p) && v === cleanVal(p, parentCtx.eff(0, p) ?? '')))) { prev.set(p, v); continue; }
      if (i > 0 && v === pv) continue;
      decls.set(p, v); prev.set(p, v);
    }
    // position-needed resets (md: / lg: classes already carry explicit values since pv compared against previous width)
    clsParts.push(...classesFor(decls, PREFIX[i]));
  }
  // pseudo + hover + animation
  const pseudo = (node, name) => {
    if (!node) return;
    const decls = new Map(); for (const [p, v] of Object.entries(node.st)) decls.set(p, cleanVal(p, v));
    const raw = node.content.replace(/^"(.*)"$/s, '$1').replace(/\\"/g, '"');
    clsParts.push(`${name}:content-['${esc(raw === '' ? '' : raw).replace(/'/g, "\\'")}']`);
    clsParts.push(...classesFor(decls, name + ':'));
  };
  const t0 = trees[2] || trees[1] || trees[0];
  pseudo(t0.before, 'before'); pseudo(t0.after, 'after');
  if (t0.hv) { const decls = new Map(); for (const [p, v] of Object.entries(t0.hv)) decls.set(p, cleanVal(p, v)); clsParts.push(...classesFor(decls, 'hover:')); }
  if (t0.an) clsParts.push(`[animation:${esc(renameAn(t0.an))}]`);
  if (t0.tr) clsParts.push(`[transition:${esc(t0.tr)}]`);
  const orig = (ref.cls || '').split(/\s+/).filter(Boolean);
  const className = [...orig, ...clsParts].join(' ');
  if (ref.t === 'svg') {
    let html = svgToJsx(ref.html);
    const cl = className ? ` className="${className}"` : '';
    html = html.replace(/^<svg/, '<svg' + cl);
    return pad + html;
  }
  const tag = ref.tag; const attrs = { ...ref.attrs };
  let attrOut = className ? ` className="${className}"` : '';
  let openTag = tag;
  if (tag === 'form') { openTag = 'ApiForm'; usesForm = true; }
  if (tag === 'a' && attrs.href && /^\/(?!\/)/.test(attrs.href.replace(/^https?:\/\/(www\.)?adept-tech\.us/, '')) && !attrs.target) { openTag = 'Link'; usesLink = true; }
  attrOut += attrStr(attrs, tag);
  if (['img', 'br', 'hr', 'input', 'wbr'].includes(tag)) return `${pad}<${tag}${attrOut} />`;
  const lines = [];
  const disp = (i) => (effv(2, 'display') || 'inline');
  let children = [];
  kids.forEach((k, idx) => {
    const c = k[2] || k[1] || k[0]; const refc = ref.ch[idx];
    if (!c) return;
    if (refc.t === 'text') {
      let s = refc.s; const empty = !s.trim();
      const pD = effv(2, 'display') || 'block';
      const blockish = /^(block|flex|grid|list-item|table-cell|inline-flex|inline-grid)$/.test(pD) && !/^pre/.test(ref.ws || '');
      const isWs = n => n && n.t === 'text' && !n.s.trim();
      const nearest = dir => { let j = idx + dir; while (ref.ch[j] && (isWs(ref.ch[j]) || (ref.ch[j].t === 'el' && (ref.ch[j].st || {}).display === 'none' && false))) j += dir; return ref.ch[j]; };
      const inlineish = n => n && (n.t === 'text' || /^inline/.test((n.st && n.st.display) || (n.t === 'svg' ? 'inline' : 'block')) || (n.t === 'el' && ['span', 'a', 'strong', 'b', 'em', 'i', 'small', 'code', 'sup', 'sub', 'img', 'label', 'br'].includes(n.tag) && !(n.st && /^(block|flex|grid|list-item)$/.test(n.st.display))));
      if (empty) {
        const pk = nearest(-1), nk = nearest(1);
        if (pk && nk && inlineish(pk) && inlineish(nk) && !/flex|grid/.test(pD) && !/^pre/.test(ref.ws || '') && !(pk.t === 'el' && pk.tag === 'br')) children.push(`${pad}  {" "}`);
        return;
      }
      if (blockish) { if (!ref.ch.slice(0, idx).some(n => !isWs(n))) s = s.replace(/^\s+/, ''); if (!ref.ch.slice(idx + 1).some(n => !isWs(n))) s = s.replace(/\s+$/, ''); }
      if (!s) return;
      children.push(`${pad}  ${jsxText(s, ref.ws)}`);
    } else {
      const child = mergeTrees(k.map(x => x));
      const ctx = { eff: (i, p) => effv(i, p), bl: parentCtx.bl };
      const r = emit({ ...child, ref: refc, trees: k }, ind + 1, ctx);
      if (r) children.push(r);
    }
  });
  if (tag === 'textarea') return `${pad}<textarea${attrOut}${ref.text ? ` defaultValue={${JSON.stringify(ref.text)}}` : ''} />`;
  if (!children.length) return `${pad}<${openTag}${attrOut}></${openTag}>`;
  return `${pad}<${openTag}${attrOut}>\n${children.join('\n')}\n${pad}</${openTag}>`;
}

// ---------- run ----------
const selectorFor = { sections: '#wrapper .wpb_raw_html', header: 'header.header', footer: '.fixed-footer-container' };
(async () => {
  let browser;
  for (const channel of ['chrome', 'msedge']) { try { browser = await chromium.launch({ headless: true, channel }); break; } catch { /* next */ } }
  const results = [];
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    await page.route('**/*', r => { const u = r.request().url(); if (/google-analytics|googletagmanager/.test(u)) return r.abort(); return r.continue(); });
    await page.goto(ORIGIN + urlPath, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
    let last = 0; for (let i = 0; i < 60; i++) { await page.mouse.wheel(0, 700); await page.waitForTimeout(150); const h = await page.evaluate(() => document.documentElement.scrollHeight); if (i > 8 && h === last && await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 5)) break; last = h; }
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(1500);
    await page.evaluate(async () => { await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 5000); }))); });
    const r = await page.evaluate(extractInPage, { props: PROPS, declOk: [...DECL_OK], sizeOnly: [...SIZE_ONLY_DECLARED], hoverProps: HOVER_PROPS, svgProps: SVG_PROPS, selector: selectorFor[target] || target, kind: target === 'sections' ? 'sections' : 'single' });
    results.push(r); await ctx.close();
    console.log(`[${slug}] ${w}px: ${r.sections.length} sections`);
  }
  await browser.close();
  if (flags.includes('--dump')) fs.writeFileSync(path.join(ROOT, '.gen', 'dump.json'), JSON.stringify(results[2], null, 1));
  const counts = results.map(r => r.sections.length);
  if (new Set(counts).size > 1) console.warn('WARNING section count differs across widths', counts);
  const n = results[2].sections.length;
  // Keyframe registry: pages reuse names (fadeIn, pulse, ...) with different bodies, so conflicting
  // variants get a suffix and this page's animation references are rewritten to match.
  const kfReg = path.join(ROOT, '.gen', 'keyframes.json'); fs.mkdirSync(path.dirname(kfReg), { recursive: true });
  const reg = fs.existsSync(kfReg) ? JSON.parse(fs.readFileSync(kfReg, 'utf8')) : {};
  const regKey = nameFlag ? `${slug}:${nameFlag}` : `${slug}:${target}`;
  for (const nm of Object.keys(reg)) { reg[nm].forEach(v => { v.owners = v.owners.filter(o => o !== regKey); }); reg[nm] = reg[nm].filter(v => v.owners.length); if (!reg[nm].length) delete reg[nm]; }
  KFMAP = {};
  for (const r of results) for (const k of r.keyframes) {
    const nm = k.match(/@keyframes\s+([^\s{]+)/)?.[1]; if (!nm) continue;
    const body = k.slice(k.indexOf('{') + 1).replace(/\s+/g, ' ').trim();
    reg[nm] = reg[nm] || [];
    let idx = reg[nm].findIndex(v => v.body === body);
    if (idx < 0) { reg[nm].push({ body, owners: [] }); idx = reg[nm].length - 1; }
    if (!reg[nm][idx].owners.includes(regKey)) reg[nm][idx].owners.push(regKey);
    KFMAP[nm] = idx === 0 ? nm : `${nm}--v${idx}`;
  }
  fs.writeFileSync(kfReg, JSON.stringify(reg, null, 1));
  fs.mkdirSync(path.join(ROOT, 'src', 'styles'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', 'styles', 'keyframes.css'), Object.entries(reg).flatMap(([nm, vs]) => vs.map((v, i) => `@keyframes ${i === 0 ? nm : `${nm}--v${i}`} { ${v.body}`)).join('\n') + '\n');
  // baselines: reuse from in-page via a dummy tag table (computed lazily here from first width's UA defaults)
  const bl = new Proxy({}, { get: (_, tag) => results[2].baselines[tag] || UA[tag] || results[2].baselines.div || UA.div });
  UA.body = { ...UA.body, ...results[2].bodyBase };
  const outDir = path.join(ROOT, 'src', (target === 'sections' || nameFlag) ? `sections/${slug}` : 'components/generated');
  fs.mkdirSync(outDir, { recursive: true });
  const meta = [];
  for (let i = 0; i < n; i++) {
    const secs = results.map(r => r.sections[i]);
    usesLink = false; usesForm = false;
    const nodesAt = k => secs.map(s => s && s.nodes[k]);
    const nRoots = secs[2].nodes.length;
    const bodies = [];
    for (let k = 0; k < nRoots; k++) {
      const trees = nodesAt(k);
      const m = mergeTrees(trees);
      const ctx = { eff: (_i, p) => UA.body[p], bl };
      const code = emit({ ...m, ref: trees[2] || trees[1] || trees[0], trees }, 3, ctx);
      if (code) bodies.push(code);
    }
    const heading = secs[2].heading || '';
    const nameSlug = (heading || (target === 'sections' ? 'section' : target)).toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/^-+|-+$/g, '') || 'section';
    const file = nameFlag ? nameFlag : target === 'sections' ? `s${String(i + 1).padStart(2, '0')}-${nameSlug}` : (target === 'header' ? 'generated-header' : 'generated-footer');
    const compName = nameFlag ? nameFlag.split('-').filter(Boolean).map(x => x[0].toUpperCase() + x.slice(1)).join('') : target === 'sections' ? `S${String(i + 1).padStart(2, '0')}` + nameSlug.split('-').filter(Boolean).map(x => x[0].toUpperCase() + x.slice(1)).join('') : (target === 'header' ? 'GeneratedHeader' : 'GeneratedFooter');
    const code = `${usesLink ? 'import Link from "next/link";\n' : ''}${usesForm ? 'import ApiForm from "@/components/ApiForm";\n' : ''}${usesLink || usesForm ? '\n' : ''}// Generated by scripts/convert.mjs from the rendered live page (${slug}). Hand edits are fine.\nexport default function ${compName}() {\n  return (\n    <>\n${bodies.join('\n')}\n    </>\n  );\n}\n`;
    fs.writeFileSync(path.join(outDir, file + '.tsx'), code);
    meta.push({ i: i + 1, file, comp: compName, heading, y: secs[2].y, h: secs[2].h });
  }
  await flushAssets();
  fs.mkdirSync(path.join(ROOT, '.gen'), { recursive: true });
  if (nameFlag) { const mf = path.join(ROOT, '.gen', `${slug}-extra-${nameFlag}.json`); fs.writeFileSync(mf, JSON.stringify({ title: results[2].title, sections: meta }, null, 1)); }
  else fs.writeFileSync(path.join(ROOT, '.gen', `${slug}-${target}.json`), JSON.stringify({ title: results[2].title, sections: meta }, null, 1));
  console.log(`[${slug}] wrote ${meta.length} files to ${path.relative(ROOT, outDir)}; title: ${results[2].title}`);
  console.log(meta.map(m => `${m.comp} y=${m.y} h=${m.h} "${m.heading.slice(0, 50)}"`).join('\n'));
})();

// UA defaults needed on the node side (approximation of Chrome's UA stylesheet for tags we meet)
const U = (o = {}) => ({ display: 'block', position: 'static', 'overflow-x': 'visible', 'overflow-y': 'visible', opacity: '1', visibility: 'visible', 'box-sizing': 'border-box', 'flex-direction': 'row', 'flex-wrap': 'nowrap', 'justify-content': 'normal', 'align-items': 'normal', 'flex-grow': '0', 'flex-shrink': '1', 'row-gap': 'normal', 'column-gap': 'normal', 'margin-top': '0px', 'margin-right': '0px', 'margin-bottom': '0px', 'margin-left': '0px', 'padding-top': '0px', 'padding-right': '0px', 'padding-bottom': '0px', 'padding-left': '0px', 'border-top-style': 'none', 'border-right-style': 'none', 'border-bottom-style': 'none', 'border-left-style': 'none', 'z-index': 'auto', 'background-image': 'none', 'background-color': 'rgba(0, 0, 0, 0)', 'background-repeat': 'repeat', cursor: 'auto', 'list-style-type': 'disc', 'text-decoration-line': 'none', 'pointer-events': 'auto', ...o });
const UA = {
  body: { ...U({ display: 'block', 'margin-top': '8px', 'margin-right': '8px', 'margin-bottom': '8px', 'margin-left': '8px' }), color: 'rgb(0, 0, 0)', 'font-family': 'Times New Roman', 'font-size': '16px', 'font-weight': '400', 'font-style': 'normal', 'line-height': 'normal', 'letter-spacing': 'normal', 'text-align': 'start', 'text-transform': 'none', 'white-space': 'normal', 'word-break': 'normal', 'overflow-wrap': 'normal', 'text-shadow': 'none', 'font-variant-numeric': 'normal' },
  div: U(), section: U(), header: U(), footer: U(), nav: U(), main: U(), article: U(), aside: U(), figure: U({ 'margin-top': '16px', 'margin-bottom': '16px', 'margin-left': '40px', 'margin-right': '40px' }),
  span: U({ display: 'inline' }), a: U({ display: 'inline', color: 'rgb(0, 0, 238)', cursor: 'pointer', 'text-decoration-line': 'underline' }), strong: U({ display: 'inline', 'font-weight': '700' }), b: U({ display: 'inline', 'font-weight': '700' }), em: U({ display: 'inline', 'font-style': 'italic' }), i: U({ display: 'inline', 'font-style': 'italic' }), small: U({ display: 'inline', 'font-size': '13.3333px' }), label: U({ display: 'inline', cursor: 'default' }), sup: U({ display: 'inline' }), sub: U({ display: 'inline' }), br: U({ display: 'inline' }), code: U({ display: 'inline', 'font-family': 'monospace' }), kbd: U({ display: 'inline' }),
  p: U({ 'margin-top': '16px', 'margin-bottom': '16px' }),
  h1: U({ 'font-size': '32px', 'font-weight': '700', 'margin-top': '21.44px', 'margin-bottom': '21.44px' }), h2: U({ 'font-size': '24px', 'font-weight': '700', 'margin-top': '19.92px', 'margin-bottom': '19.92px' }), h3: U({ 'font-size': '18.72px', 'font-weight': '700', 'margin-top': '18.72px', 'margin-bottom': '18.72px' }), h4: U({ 'font-size': '16px', 'font-weight': '700', 'margin-top': '21.28px', 'margin-bottom': '21.28px' }), h5: U({ 'font-size': '13.28px', 'font-weight': '700', 'margin-top': '22.1776px', 'margin-bottom': '22.1776px' }), h6: U({ 'font-size': '10.72px', 'font-weight': '700', 'margin-top': '24.9264px', 'margin-bottom': '24.9264px' }),
  ul: U({ 'margin-top': '16px', 'margin-bottom': '16px', 'padding-left': '40px' }), ol: U({ 'margin-top': '16px', 'margin-bottom': '16px', 'padding-left': '40px', 'list-style-type': 'decimal' }), li: U({ display: 'list-item' }),
  img: U({ display: 'inline' }), button: U({ display: 'inline-block', cursor: 'default', 'text-align': 'center', 'padding-top': '1px', 'padding-bottom': '1px', 'padding-left': '6px', 'padding-right': '6px', 'background-color': 'rgb(239, 239, 239)', 'font-size': '13.3333px', 'border-top-style': 'outset', 'border-right-style': 'outset', 'border-bottom-style': 'outset', 'border-left-style': 'outset' }),
  input: U({ display: 'inline-block', 'padding-top': '1px', 'padding-bottom': '1px', 'padding-left': '2px', 'padding-right': '2px', 'font-size': '13.3333px', 'border-top-style': 'inset', 'border-right-style': 'inset', 'border-bottom-style': 'inset', 'border-left-style': 'inset', cursor: 'text' }), textarea: U({ display: 'inline-block', cursor: 'text', 'font-size': '13.3333px', 'border-top-style': 'solid', 'border-right-style': 'solid', 'border-bottom-style': 'solid', 'border-left-style': 'solid', 'padding-top': '2px', 'padding-bottom': '2px', 'padding-left': '2px', 'padding-right': '2px' }), select: U({ display: 'inline-block', cursor: 'default', 'font-size': '13.3333px' }), option: U(), form: U(), table: U({ display: 'table' }), tr: U({ display: 'table-row' }), td: U({ display: 'table-cell' }), th: U({ display: 'table-cell', 'font-weight': '700' }), hr: U({ 'margin-top': '8px', 'margin-bottom': '8px', 'border-top-style': 'inset' }), blockquote: U({ 'margin-top': '16px', 'margin-bottom': '16px', 'margin-left': '40px', 'margin-right': '40px' }),
};
