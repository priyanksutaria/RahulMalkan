// Renders a 1200x630 share image for every course to public/covers/<slug>.jpg.
//
//   MSYS_NO_PATHCONV=1 node scripts/render-posters.cjs            all courses
//   MSYS_NO_PATHCONV=1 node scripts/render-posters.cjs ca-final-fr one course
//
// Uses the dev-only harness (poster-harness.html + src/dev-poster.tsx), which
// draws <CoursePoster size="share"> for each course. It uses the dev server on
// :5190 when it is running; otherwise it starts vite on :5191 and stops it after.
// Reduced motion is emulated so the entry animation never shows in a frame.
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const puppeteer = require('d:/Personal/Prepnovate_V2/Prepnovate_AI/node_modules/puppeteer-core');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'public', 'covers');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MAX_BYTES = 150 * 1024;
const only = process.argv.slice(2);

const up = async (url) => { try { const r = await fetch(url); return r.ok; } catch { return false; } };

async function server() {
  if (await up('http://localhost:5190/poster-harness.html')) return { base: 'http://localhost:5190', stop: () => {} };
  console.log('dev server on :5190 is down, starting vite on :5191');
  const child = spawn('npx', ['vite', '--port', '5191', '--strictPort'], { cwd: ROOT, shell: true, stdio: 'ignore' });
  const stop = () => { try { execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' }); } catch { child.kill(); } };
  for (let i = 0; i < 60; i++) {
    if (await up('http://localhost:5191/poster-harness.html')) return { base: 'http://localhost:5191', stop };
    await new Promise((r) => setTimeout(r, 500));
  }
  stop();
  throw new Error('vite did not start on :5191');
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { base, stop } = await server();
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${base}/poster-harness.html?all=1&size=share`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))));
    await new Promise((r) => setTimeout(r, 800));

    const slugs = await page.$$eval('[data-slug]', (els) => els.map((e) => e.getAttribute('data-slug')));
    const todo = only.length ? slugs.filter((s) => only.includes(s)) : slugs;
    for (const slug of todo) {
      const el = await page.$(`[data-slug="${slug}"]`);
      await el.scrollIntoView();
      await new Promise((r) => setTimeout(r, 250));
      const file = path.join(OUT, `${slug}.jpg`);
      let q = 82, buf;
      do {
        buf = await el.screenshot({ type: 'jpeg', quality: q });
        q -= 6;
      } while (buf.length > MAX_BYTES && q >= 50);
      fs.writeFileSync(file, buf);
      console.log(`${slug}.jpg  ${(buf.length / 1024).toFixed(0)} KB  q${q + 6}`);
    }
    if (errors.length) console.log('page errors:\n' + errors.join('\n'));
  } finally {
    await browser.close();
    stop();
  }
})().catch((e) => { console.error(e); process.exit(1); });
