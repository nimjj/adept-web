// Writes src/app/<route>/page.tsx for every page that has a .gen/<slug>-sections.json.
// A page file containing "// @manual" on its first line is left alone.
import fs from 'node:fs';
import path from 'node:path';
import { PAGES } from './pages.mjs';
import { readFileSync } from 'node:fs';
const DESC = JSON.parse(readFileSync(new URL('../src/lib/descriptions.ts', import.meta.url), 'utf8').replace(/^[\s\S]*?= /, '').replace(/;\s*$/, ''));

const ROOT = path.resolve(import.meta.dirname, '..');
const only = process.argv.slice(2);
// Client components that drive behaviour (timers, canvas, measuring) on the converted static markup.
const BEHAVIORS = {
  home: ['HomeHeroBehavior', 'WorldMapBehavior'],
  'cognitive-ai': ['CognitiveBehavior'],
};
for (const p of PAGES) {
  if (only.length && !only.includes(p.slug)) continue;
  const f = path.join(ROOT, '.gen', `${p.slug}-sections.json`);
  if (!fs.existsSync(f)) continue;
  const { title, sections } = JSON.parse(fs.readFileSync(f, 'utf8'));
  const dir = path.join(ROOT, 'src', 'app', p.route);
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, 'page.tsx');
  if (fs.existsSync(out) && fs.readFileSync(out, 'utf8').startsWith('// @manual')) { console.log('skip manual', p.slug); continue; }
  const beh = BEHAVIORS[p.slug] || [];
  const imports = [...sections.map(s => `import ${s.comp} from "@/sections/${p.slug}/${s.file}";`), ...beh.map(b => `import ${b} from "@/components/behaviors/${b}";`)].join('\n');
  // Reproduce the spacing the live WPBakery rows put between blocks (top offset + margins).
  const top = sections[0].y;
  const body = sections.map((s, i) => {
    const gap = i < sections.length - 1 ? Math.max(0, sections[i + 1].y - (s.y + s.h)) : 0;
    const cls = [i === 0 && top > 0 ? `pt-[${top}px]` : '', gap ? `mb-[${gap}px]` : ''].filter(Boolean).join(' ');
    return cls ? `      <div className="${cls}">\n        <${s.comp} />\n      </div>` : `      <${s.comp} />`;
  }).join('\n') + beh.map(b => `\n      <${b} />`).join('');
  const canonical = p.path;
  const src = `${imports}\nimport type { Metadata } from "next";\n\nexport const metadata: Metadata = {\n  title: ${JSON.stringify(title)},\n  description: ${JSON.stringify(DESC[p.slug] || '')},\n  alternates: { canonical: ${JSON.stringify(canonical)} },\n};\n\nexport default function Page() {\n  return (\n    <>\n${body}\n    </>\n  );\n}\n`;
  fs.writeFileSync(out, src);
  console.log('wrote', path.relative(ROOT, out));
}
