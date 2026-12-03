// Live check of a whole race in the real page: pause, three laps with the gas held, the results
// board, the saved ghost lap and racing again.
import { openGame } from './shoot.mjs';

const { page, base, problems, close } = await openGame();
const text = (id) => page.evaluate((i) => document.getElementById(i).textContent, id);
await page.goto(base);
await page.waitForTimeout(1500);
await page.keyboard.press('Enter');
await page.waitForTimeout(3200);
await page.keyboard.down('KeyW');
await page.waitForTimeout(4000);
await page.keyboard.press('KeyP');
const before = await text('clock');
await page.waitForTimeout(2000);
console.log('paused: clock', before, '->', await text('clock'), 'overlay', await page.isVisible('#paused'));
await page.screenshot({ path: 'out/play/paused.jpg', type: 'jpeg', quality: 70 });
await page.keyboard.press('KeyP');
const started = Date.now();
while (!(await page.isVisible('#results')) && Date.now() - started < 460000) {
  await page.waitForTimeout(30000);
  console.log('lap', await text('lap'), 'clock', await text('clock'), 'ghost', await text('ghostTime'), '|', await text('headline'));
}
console.log('results visible', await page.isVisible('#results'));
await page.screenshot({ path: 'out/play/results.jpg', type: 'jpeg', quality: 70 });
await page.keyboard.up('KeyW');
await page.keyboard.press('KeyR');
await page.waitForTimeout(1500);
console.log('again: results hidden', !(await page.isVisible('#results')), 'lap', await text('lap'), 'ghost', await text('ghostTime'));
console.log(problems.slice(0, 10).join('\n') || 'no console problems');
await close();
