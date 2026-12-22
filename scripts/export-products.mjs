// Writes ../rahulmalkan-api/data/products.json from src/data/catalog.ts, so the
// API charges exactly the prices the site shows. Run: node scripts/export-products.mjs
import { build } from 'esbuild';
import { writeFileSync } from 'node:fs';
const out = await build({ entryPoints: ['src/data/catalog.ts'], bundle: true, write: false, format: 'esm', platform: 'node' });
const mod = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
const PHYSICAL = /hard|printed|pendrive/i;
const products = mod.COURSES
  .filter(mod.sellsHere)
  .map((c) => {
    const modes = c.modes?.length ? c.modes : ['Standard'];
    return {
      slug: c.slug, code: c.code, title: c.title, exam: c.exam, kind: c.kind,
      gstRate: mod.GST, // prices below exclude GST
      variants: modes.map((m, i) => ({
        key: String(i), label: m,
        price: c.modePrice?.[i] ?? c.price[0],
        ships: c.kind === 'book' || PHYSICAL.test(m), // needs a delivery address
      })),
    };
  });
writeFileSync('../rahulmalkan-api/data/products.json', JSON.stringify({ generatedFrom: 'rahulmalkan-web/src/data/catalog.ts', generatedAt: new Date().toISOString(), products }, null, 1));
console.log(products.length, 'products');
for (const p of products) console.log(p.slug.padEnd(34), p.variants.map((v) => `${v.label}=${v.price}${v.ships ? '*' : ''}`).join(' | '));
