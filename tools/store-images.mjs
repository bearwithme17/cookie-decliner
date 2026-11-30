// Makes the Chrome Web Store images in assets/chrome-store/ from the real
// extension (Playwright's Chromium, extension loaded unpacked):
//   screenshot-1.png  1280x800  demo page with a cookie banner, before and after
//   screenshot-2.png  1280x800  the options page
//   promo-small.png    440x280  small promo tile
//
//   node tools/store-images.mjs

import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXT = path.join(ROOT, 'extension');
const OUT = path.join(ROOT, 'assets', 'chrome-store');
const ICON = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(ROOT, 'assets', 'icon.svg')).toString('base64');
fs.mkdirSync(OUT, { recursive: true });

// A made-up news site with a generic banner, so no real brand appears in the store.
const DEMO = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The Daily Example</title>
<style>
  body { margin: 0; font: 17px/1.55 Georgia, serif; color: #1d1d1f; background: #fff; }
  header { padding: 18px 40px; border-bottom: 3px solid #1d1d1f; font: 700 30px/1 Georgia, serif; }
  nav { padding: 10px 40px; font: 14px system-ui, sans-serif; color: #555; border-bottom: 1px solid #ddd; }
  main { padding: 24px 40px; max-width: 760px; }
  h1 { font-size: 34px; line-height: 1.15; margin: 0 0 12px; }
  .lede { color: #444; }
  .img { height: 190px; background: linear-gradient(135deg, #c9d6df, #e8eef2); border-radius: 4px; margin: 18px 0; }
  #cookie-banner { position: fixed; left: 0; right: 0; bottom: 0; padding: 22px 40px; background: #1f2937; color: #f9fafb;
    font: 15px/1.45 system-ui, sans-serif; z-index: 9999; box-shadow: 0 -4px 24px rgba(0,0,0,.25); }
  #cookie-banner p { margin: 0 0 14px; max-width: 900px; }
  #cookie-banner button { font: 600 15px system-ui, sans-serif; padding: 10px 18px; margin-right: 10px; border-radius: 6px; border: 1px solid #9ca3af; background: transparent; color: #f9fafb; cursor: pointer; }
  #cookie-banner button.primary { background: #2563eb; border-color: #2563eb; }
</style></head><body>
<header>The Daily Example</header>
<nav>World · Politics · Business · Science · Culture · Sport</nav>
<main>
  <h1>City council approves new cycling lanes for the old town</h1>
  <p class="lede">After two years of debate, the council voted on Tuesday to close three streets to through traffic.</p>
  <div class="img"></div>
  <p>The plan adds eleven kilometres of protected lanes and widens the pavements on the main shopping street. Work begins in the spring.</p>
</main>
<script>function clicked(b) { document.documentElement.dataset.clicked = b.textContent; b.parentNode.remove(); }</script>
<div id="cookie-banner" role="dialog" aria-label="Cookie consent">
  <p>We and our 312 partners use cookies and similar technologies to store and access information on your device, show personalised ads and measure their performance. You can change your choice at any time.</p>
  <button type="button" onclick="clicked(this)">Settings</button>
  <button type="button" onclick="clicked(this)">Reject all</button>
  <button type="button" class="primary" onclick="clicked(this)">Accept all</button>
</div>
</body></html>`;

const server = http.createServer((_req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(DEMO); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const demoUrl = `http://127.0.0.1:${server.address().port}/`;

const shotSize = { width: 820, height: 680 };
const dataUrl = (buf) => 'data:image/png;base64,' + buf.toString('base64');

// Before: plain browser.
const plain = await chromium.launch();
const p0 = await plain.newPage({ viewport: shotSize });
await p0.goto(demoUrl);
const before = await p0.screenshot();
await plain.close();

// After: with the extension.
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cd-store-'));
const ctx = await chromium.launchPersistentContext(profile, {
  channel: 'chromium',
  headless: true,
  viewport: shotSize,
  args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`],
});
let [worker] = ctx.serviceWorkers();
if (!worker) worker = await ctx.waitForEvent('serviceworker');
const extId = new URL(worker.url()).host;
const p1 = await ctx.newPage();
await p1.goto(demoUrl);
await p1.waitForSelector('#cookie-banner', { state: 'detached', timeout: 15000 });
const clicked = await p1.evaluate(() => document.documentElement.dataset.clicked);
if (clicked !== 'Reject all') throw new Error('expected the extension to click "Reject all", it clicked: ' + clicked);
const after = await p1.screenshot();

const opt = await ctx.newPage();
await opt.setViewportSize({ width: 600, height: 290 });
await opt.goto(`chrome-extension://${extId}/options/options.html`);
await opt.check('#wipeWalls');
const options = await opt.screenshot();
await ctx.close();
fs.rmSync(profile, { recursive: true, force: true });
server.close();

const FRAME = `body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; background: #fbf5ec; color: #2b1a0c; }
  .brand { display: flex; align-items: center; gap: 12px; font-weight: 700; font-size: 22px; }
  .brand img { width: 40px; height: 40px; }
  .shot { border-radius: 10px; box-shadow: 0 6px 28px rgba(60,30,0,.22); display: block; }`;

const browser = await chromium.launch();
async function render(file, size, html) {
  const page = await browser.newPage({ viewport: size });
  await page.setContent(html);
  await page.screenshot({ path: path.join(OUT, file) });
  await page.close();
}

await render('screenshot-1.png', { width: 1280, height: 800 }, `<style>${FRAME}
  .wrap { padding: 30px 48px; }
  h2 { font-size: 34px; margin: 14px 0 20px; }
  .pair { display: flex; gap: 32px; }
  .col { flex: 1; }
  .label { font-weight: 700; font-size: 18px; margin-bottom: 10px; }
  .shot { width: 100%; }</style>
  <div class="wrap"><div class="brand"><img src="${ICON}">Cookie Decliner</div>
  <h2>Cookie banners answered with “no”. Never “accept”.</h2>
  <div class="pair">
    <div class="col"><div class="label">Without the extension</div><img class="shot" src="${dataUrl(before)}"></div>
    <div class="col"><div class="label">With Cookie Decliner: “Reject all” was clicked for you</div><img class="shot" src="${dataUrl(after)}"></div>
  </div></div>`);

await render('screenshot-2.png', { width: 1280, height: 800 }, `<style>${FRAME}
  .wrap { padding: 56px 72px; display: flex; gap: 64px; align-items: center; height: 688px; box-sizing: border-box; }
  .text { flex: 1; }
  h2 { font-size: 36px; margin: 22px 0 18px; line-height: 1.15; }
  ul { font-size: 20px; line-height: 1.6; padding-left: 22px; }
  .shot { width: 600px; background: #fff; }</style>
  <div class="wrap"><div class="text"><div class="brand"><img src="${ICON}">Cookie Decliner</div>
  <h2>Two switches. Nothing else to set up.</h2>
  <ul><li>Declining is always on</li><li>Optional: delete the cookies of pay-or-accept sites when you leave</li><li>No account, no tracking, sends nothing anywhere</li></ul></div>
  <img class="shot" src="${dataUrl(options)}"></div>`);

await render('promo-small.png', { width: 440, height: 280 }, `<style>${FRAME}
  .tile { height: 280px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 14px; text-align: center; }
  img { width: 96px; height: 96px; }
  .name { font-size: 30px; font-weight: 800; }
  .tag { font-size: 17px; color: #6b4423; }</style>
  <div class="tile"><img src="${ICON}"><div class="name">Cookie Decliner</div><div class="tag">Says “no” to cookie banners for you</div></div>`);

await browser.close();
console.log('written to ' + path.relative(ROOT, OUT));
