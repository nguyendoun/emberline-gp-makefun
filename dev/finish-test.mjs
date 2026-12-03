// Live check of a whole Ember Cup round in the real page: pause, three laps with the gas held, the
// results and cup boards, on to round two, back to the garage and the saved cup.
import { openGame } from './shoot.mjs';
import { mkdirSync } from 'node:fs';

mkdirSync(new URL('../out/play', import.meta.url), { recursive: true });
const shot = (name) => page.screenshot({ path: new URL(`../out/play/${name}.jpg`, import.meta.url).pathname, type: 'jpeg', quality: 70, timeout: 120000 });
const { page, base, problems, close } = await openGame();
const text = (id) => page.evaluate((i) => document.getElementById(i).textContent, id);
await page.goto(base);
await page.waitForTimeout(2500);
await page.keyboard.press('KeyE');
await page.waitForTimeout(3500);
await page.keyboard.down('KeyW');
await page.waitForTimeout(4000);
await page.keyboard.press('KeyP');
await page.waitForTimeout(500);
const before = await text('clock');
await page.waitForTimeout(2000);
console.log('paused: clock', before, '->', await text('clock'), 'overlay', await page.isVisible('#paused'));
await shot('paused');
await page.keyboard.press('KeyP');
const started = Date.now();
while (!(await page.isVisible('#results')) && Date.now() - started < 480000) {
  await page.waitForTimeout(30000);
  console.log('lap', await text('lap'), 'place', await text('place'), 'clock', await text('clock'), 'ghost', await text('ghostTime'), '|', await text('headline'));
}
console.log('results visible', await page.isVisible('#results'), 'cup board', await page.isVisible('.board.cup'));
console.log(await page.evaluate(() => document.querySelector('.board.cup p').textContent));
await shot('results');
await page.keyboard.up('KeyW');
await page.keyboard.press('KeyR');
await page.waitForTimeout(2500);
console.log('next round: results hidden', !(await page.isVisible('#results')), 'track', await text('trackName'), 'lap', await text('lap'));
await page.keyboard.press('Escape');
await page.waitForTimeout(2500);
console.log('garage cup button:', await page.evaluate(() => document.querySelector('.cupStart').textContent));
await page.keyboard.press('ArrowRight');
await page.waitForTimeout(1500);
console.log('other car picked:', await page.evaluate(() => document.querySelector('.cupStart').textContent));
await page.reload();
await page.waitForTimeout(2500);
console.log('after reload:', await page.evaluate(() => document.querySelector('.cupStart').textContent));
console.log(problems.slice(0, 10).join('\n') || 'no console problems');
await close();
