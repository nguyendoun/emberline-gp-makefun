// Starts a race on each circuit in a real browser and measures the frame rate while driving.
import { openGame } from './shoot.mjs';

const { page, base, problems, close } = await openGame();
await page.goto(base);
await page.waitForTimeout(3000);
for (let track = 0; track < 8; track++) {
  if (track) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(2500);
  } else await page.screenshot({ path: new URL('../out/play/garage.jpg', import.meta.url).pathname, type: 'jpeg', quality: 80 });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(5000);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(3000);
  const fps = await page.evaluate(() => new Promise((ok) => {
    let n = 0;
    const from = performance.now();
    const tick = () => (performance.now() - from < 5000 ? (n++, requestAnimationFrame(tick)) : ok(n / 5));
    requestAnimationFrame(tick);
  }));
  await page.keyboard.up('KeyW');
  console.log('track', track, 'fps', fps.toFixed(1), await page.evaluate(() => `${document.getElementById('trackName').textContent} speed ${document.getElementById('speed').textContent}`));
}
console.log(problems.slice(0, 10).join('\n') || 'no console problems');
await close();
