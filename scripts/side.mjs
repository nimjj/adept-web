// Usage: node scripts/side.mjs <slug> [y0] [y1] [width=1440]  -> .gen/cmp/<slug>-side.png (live | next, scaled 50%)
import fs from 'node:fs';
import { PNG } from 'pngjs';
const [slug, y0s = '0', y1s = '99999', ws = '1440'] = process.argv.slice(2);
const W = +ws; const A = PNG.sync.read(fs.readFileSync(`.gen/cmp/${slug}-${W}-live.png`)), B = PNG.sync.read(fs.readFileSync(`.gen/cmp/${slug}-${W}-next.png`));
const y0 = +y0s, y1 = Math.min(+y1s, Math.max(A.height, B.height)); const H = y1 - y0; const S = 0.5;
const out = new PNG({ width: Math.round(W * S) * 2 + 10, height: Math.round(H * S) }); out.data.fill(255);
const put = (img, ox) => { for (let y = 0; y < Math.round(H * S); y++) { const sy = y0 + Math.round(y / S); if (sy >= img.height) break; for (let x = 0; x < Math.round(W * S); x++) { const sx = Math.round(x / S); const si = (sy * W + sx) * 4, di = (y * out.width + ox + x) * 4; out.data[di] = img.data[si]; out.data[di + 1] = img.data[si + 1]; out.data[di + 2] = img.data[si + 2]; out.data[di + 3] = 255; } } };
put(A, 0); put(B, Math.round(W * S) + 10);
fs.writeFileSync(`.gen/cmp/${slug}-side.png`, PNG.sync.write(out));
console.log('wrote', out.width, out.height);
