// Lays screenshots out the way the judge's contact sheet does (RULES, "The dossier"): the first by
// name fitted in 768x480 on top, the others beneath in a row of smaller cells, 4 px apart, never enlarged.
// usage: node dev/contact-sheet.mjs <screenshot dir> <out.jpg>
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from './shoot.mjs';

const [dir = 'screenshots', out = 'out/sheet.jpg'] = process.argv.slice(2);
const names = readdirSync(dir).filter((n) => /\.(jpe?g|png)$/.test(n)).sort();
const uri = (n) => `data:image/${n.endsWith('png') ? 'png' : 'jpeg'};base64,${readFileSync(join(dir, n)).toString('base64')}`;
const columns = Math.min(Math.max(names.length - 1, 2), 4);
const width = Math.floor((768 - (columns - 1) * 4) / columns), height = Math.floor((width * 5) / 8);
const cell = (n, w, h) => `<div style="width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center"><img src="${uri(n)}" style="max-width:${w}px;max-height:${h}px"></div>`;
const html = `<body style="margin:0;background:#000"><div id="sheet" style="width:768px;display:flex;flex-direction:column;gap:4px;align-items:center">
${cell(names[0], 768, 480)}<div style="display:flex;gap:4px">${names.slice(1).map((n) => cell(n, width, height)).join('')}</div></div></body>`;

const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 768, height: 800 } });
await page.setContent(html);
await page.locator('#sheet').screenshot({ path: out, type: 'jpeg', quality: 82 });
await browser.close();
console.log(names.join(', '), '->', out, `${columns} cells of ${width}x${height}`);
