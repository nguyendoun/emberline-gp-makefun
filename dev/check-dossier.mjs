// Shows how much of the source text the dossier holds and whether anything was cut off.
import { readFileSync } from 'node:fs';

const dossier = JSON.parse(readFileSync(new URL('../out/dossier.json', import.meta.url), 'utf8'));
const texts = [];
const walk = (value) => {
  if (typeof value === 'string') {
    if (value.length < 400000 && !value.startsWith('data:') && value.includes('\n')) texts.push(value);
  } else if (value && typeof value === 'object') Object.values(value).forEach(walk);
};
walk(dossier);
console.log('top-level keys', Object.keys(dossier).join(', '));
for (const text of texts) {
  console.log('text of', Buffer.byteLength(text), 'bytes');
  console.log(text.slice(0, 700));
  console.log('--- tail ---');
  console.log(text.slice(-500));
}
