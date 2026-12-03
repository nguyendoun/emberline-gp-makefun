// Tries Chromium's GL backends and reports the renderer and frame rate the game gets on each.
import { createRequire } from 'node:module';
import { openGame } from './shoot.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/dung/LapTrinh/supover-beta/node_modules/playwright');
const { base, close } = await openGame();
const sets = {
  gl: ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu'],
  egl: ['--use-gl=egl', '--ignore-gpu-blocklist', '--enable-gpu'],
  vulkan: ['--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist', '--enable-gpu'],
};
for (const [name, args] of Object.entries(sets)) {
  const browser = await chromium.launch({ args, channel: 'chromium' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(base);
  await page.waitForTimeout(3000);
  const info = await page.evaluate(async () => {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return 'no webgl2';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    let n = 0;
    const from = performance.now();
    await new Promise((ok) => {
      const tick = () => (performance.now() - from < 4000 ? (n++, requestAnimationFrame(tick)) : ok());
      requestAnimationFrame(tick);
    });
    return `${ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '?'} fps ${(n / ((performance.now() - from) / 1000)).toFixed(1)}`;
  }).catch((e) => e.message);
  console.log(name, info);
  await browser.close();
}
await close();
