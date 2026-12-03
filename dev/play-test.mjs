// Plays the real game with the keyboard and mouse in headless Chromium and reports what happened.
import { openGame } from './shoot.mjs';
import { mkdirSync } from 'node:fs';

const dir = new URL('../out/play/', import.meta.url).pathname;
mkdirSync(dir, { recursive: true });
const { page, base, problems, close } = await openGame();
const shot = (name) => page.screenshot({ path: `${dir}${name}.jpg`, type: 'jpeg', quality: 80, timeout: 120000 });
const hud = () => page.evaluate(() => ['headline', 'speed', 'lap', 'place', 'clock', 'boostLabel'].map((id) => `${id}=${document.getElementById(id).textContent}`).join(' | '));
const wait = (ms) => page.waitForTimeout(ms);

await page.goto(base);
await wait(6000);
await shot('1-garage');
await page.keyboard.press('ArrowDown');
await page.keyboard.press('ArrowRight');
await wait(5000);
await shot('2-garage-picked');
await page.keyboard.press('Enter');
await wait(2000);
await shot('3-countdown');
console.log(await hud());
await page.keyboard.down('KeyW');
for (let i = 0; i < 5; i++) {
  await wait(4000);
  console.log(await hud());
}
await page.keyboard.down('KeyA');
await page.keyboard.down('Space');
await wait(1500);
await shot('4-drift');
console.log(await hud());
await page.keyboard.up('Space');
await page.keyboard.up('KeyA');
await wait(1500);
await page.keyboard.press('KeyC');
await page.keyboard.press('KeyM');
await wait(1500);
await shot('5-close-camera');
await page.keyboard.up('KeyW');
await page.keyboard.press('KeyR');
await wait(2500);
console.log('after restart', await hud());
await page.keyboard.press('Escape');
await wait(3000);
await shot('6-back');
await page.mouse.click(1000, 700);
await page.click('#menu .start', { timeout: 60000 });
await wait(2000);
await page.mouse.move(700, 500);
await page.mouse.down();
await wait(14000);
console.log('mouse drive', await hud());
await page.mouse.up();
const fps = await page.evaluate(() => new Promise((ok) => {
  let n = 0;
  const from = performance.now();
  const tick = () => (performance.now() - from < 3000 ? (n++, requestAnimationFrame(tick)) : ok(n / 3));
  requestAnimationFrame(tick);
}));
console.log('frames per second in software GL', fps.toFixed(1));
console.log(problems.slice(0, 20).join('\n') || 'no console problems');
await close();
