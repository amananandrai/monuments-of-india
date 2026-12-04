// The Anatomy view's coverage: builds each monument and lists the components it has tagged
// (js/anatomy.js), its builder's own and those the shared parts tag by default, with how many of
// each. A monument with none has no Anatomy button; they are listed at the end.
//   node check-anatomy.mjs [id ...] [--json file]
import fs from 'node:fs';
import { openPage, PRELUDE } from './lib/browser.mjs';

const argv = process.argv.slice(2), json = argv.includes('--json') ? argv[argv.indexOf('--json') + 1] : null;
const ids = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--json');
const page = await openPage();
const all = ids.length ? ids : await page.run(PRELUDE + 'return MONUMENTS.map((m) => m.id);');
const out = {}, none = [], failed = [];
for (const id of all) {
  try {
    const parts = await page.run(PRELUDE + `
      const { resetParts, collectParts } = await import('/js/anatomy.js');
      const { GLOSSARY } = await import('/js/glossary.js');
      resetParts();
      const r = await build(args.id, 'high');
      const a = collectParts(r.group), own = new Map((r.parts || []).map((p) => [p.key, p.kind]));
      if (!a) return {};
      const o = {};
      // As the site lists them: the builder's own kinds, then the corrections of js/anatomy-fixes.js.
      const { kindOf } = await import('/js/anatomy-fixes.js'), mo = MONUMENTS.find((x) => x.id === args.id);
      a.boxes.forEach((list, key) => { const kind = own.get(key) || kindOf(mo, key); if (kind && GLOSSARY[kind]) o[kind === key ? key : key + '→' + kind] = list.length; });
      return o;
    `, { id });
    out[id] = parts;
    const n = Object.keys(parts).length;
    if (!n) none.push(id);
    console.log(`  ${id.padEnd(34)} ${String(n).padStart(2)}  ${Object.entries(parts).map(([k, c]) => (c > 1 ? `${k}×${c}` : k)).join(' ')}`);
  } catch (e) { failed.push(id); console.error(`  ${id}: ${e.message.split('\n')[0]}`); }
}
await page.close();
if (json) fs.writeFileSync(json, JSON.stringify(out, null, 1));
console.log(`\n${all.length - none.length - failed.length} of ${all.length} monuments have components.`);
if (none.length) console.log(`None: ${none.join(', ')}`);
if (failed.length) { console.log(`Failed to build: ${failed.join(', ')}`); process.exit(1); }
