// Runs after `vite build`. For every route it writes dist/<route>.html: the built
// index.html with that route's <head> (title, description, canonical, Open Graph,
// schema.org), so search engines and link previews see real metadata without
// running JavaScript. Vercel serves them through "cleanUrls" (/courses/x -> courses/x.html).
// Also writes dist/sitemap.xml. Metadata lives in src/data/seo.ts.
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const out = await build({ entryPoints: ['src/data/seo.ts'], bundle: true, write: false, format: 'esm', platform: 'node' });
const seo = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));

const DIST = 'dist';
const base = readFileSync(join(DIST, 'index.html'), 'utf8');
const BLOCK = /<!--seo-->[\s\S]*?<!--\/seo-->/;
const PRELOAD = /<!--hero-preload-->([\s\S]*?)<!--\/hero-preload-->/;
if (!BLOCK.test(base)) throw new Error('dist/index.html has no <!--seo--> block');

function page(path) {
  const s = seo.seoFor(path);
  if (s.path !== path) throw new Error(`seoFor(${path}) answered for ${s.path}`);
  let html = base.replace(BLOCK, seo.headTags(s));
  // the hero photo is only above the fold on the home page
  html = html.replace(PRELOAD, path === '/' ? '$1' : '');
  return html;
}

const paths = seo.prerenderPaths();
for (const path of paths) {
  const file = path === '/' ? join(DIST, 'index.html') : join(DIST, `${path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page(path));
}

// What any other URL gets (the Vercel rewrite falls back to it): home's head would
// make every unknown URL claim to be the home page, so the fallback is noindex.
writeFileSync(join(DIST, '404.html'), page('/404').replace(/<link rel="canonical"[^>]*>\n?/, ''));

const today = new Date().toISOString().slice(0, 10);
const urls = seo.indexablePaths().map((p) => {
  const s = seo.seoFor(p);
  return `  <url><loc>${seo.abs(p)}</loc><lastmod>${today}</lastmod>${s.changefreq ? `<changefreq>${s.changefreq}</changefreq>` : ''}${s.priority != null ? `<priority>${s.priority.toFixed(1)}</priority>` : ''}</url>`;
});
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);

console.log(`[seo] ${paths.length} pages with their own <head>, sitemap with ${urls.length} URLs`);
