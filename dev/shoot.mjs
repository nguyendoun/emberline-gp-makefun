// Serves game/ locally, opens it in headless Chromium and saves screenshots of the studio scenes.
// usage: node dev/shoot.mjs <outDir> <scene>[?key=value&...][@<width>x<height>]:<fileName> ...
// A scene is shot in a window of the given size (1280x800 when left out) on a display dense enough
// that the picture is always 1280 pixels wide: a smaller window shows the game's compact HUD, larger in the frame.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
// An untracked file beside this one may point at a playwright package installed elsewhere.
const local = fileURLToPath(new URL('./playwright-path.local', import.meta.url));
export const { chromium } = require(existsSync(local) ? readFileSync(local, 'utf8').trim() : 'playwright');
const root = fileURLToPath(new URL('../game', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

export async function openGame(width = 1280, height = 800) {
  const server = createServer((req, res) => {
    let path = new URL(req.url, 'http://x').pathname;
    if (path.endsWith('/')) path += 'index.html';
    const file = path === '/__dev/studio.js' ? fileURLToPath(new URL('./studio.js', import.meta.url)) : join(root, normalize(path));
    try {
      statSync(file);
      res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
      res.end(readFileSync(file));
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  // The machine's own GPU through ANGLE's OpenGL backend; software GL is far too slow to play on.
  const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'] });
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1280 / width });
  const problems = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.stack ?? e.message}`));
  page.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) problems.push(`external request: ${r.url()}`); });
  const base = `http://127.0.0.1:${server.address().port}/`;
  return { page, base, problems, close: async () => { await browser.close(); server.close(); } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [outDir, ...scenes] = process.argv.slice(2);
  mkdirSync(outDir, { recursive: true });
  const trouble = [];
  for (const item of scenes) {
    const [spec, file] = item.split(':');
    const [staged, size = '1280x800'] = spec.split('@');
    const [scene, query = ''] = staged.split('?');
    const overrides = Object.fromEntries([...new URLSearchParams(query)].map(([k, v]) => [k, Number.isNaN(Number(v)) ? v : Number(v)]));
    const started = Date.now();
    const { page, base, problems, close } = await openGame(...size.split('x').map(Number));
    // Every scene starts from a clean browser store, so its ghost lap comes from its own race alone.
    await page.goto(`${base}?studio`);
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${base}?studio`);
    try {
      await page.waitForFunction(() => window.emberline, null, { timeout: 60000 });
      await page.evaluate(async ([name, extra]) => (await import('/__dev/studio.js')).stage(name, extra), [scene, overrides]);
      await page.waitForFunction(() => document.body.dataset.ready === 'yes', null, { timeout: 120000 });
    } catch (err) {
      console.log(scene, 'not ready', err.message);
    }
    const path = join(outDir, `${file}.jpg`);
    await page.screenshot({ path, type: 'jpeg', quality: 86 });
    console.log(scene, size, statSync(path).size, 'bytes', await page.evaluate(() => document.body.dataset.moment ?? ''), `${Date.now() - started} ms`);
    trouble.push(...problems);
    await close();
  }
  console.log(trouble.slice(0, 15).join('\n') || 'no console problems');
}
