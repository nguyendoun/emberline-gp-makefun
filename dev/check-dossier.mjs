// Hands the entry in twice into out/, checks both dossiers are the same bytes, and lists which
// sources the dossier's text holds and what, if anything, was cut at its cap.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = (p) => fileURLToPath(new URL(p, import.meta.url));
const run = () => {
  execFileSync(process.execPath, [path('../main.ts')], { env: { ...process.env, MAKEFUN_OUTPUT_DIR: path('../out') }, stdio: 'inherit' });
  return readFileSync(path('../out/dossier.json'));
};
const first = run(), second = run();
console.log('two runs identical:', first.equals(second), `(${first.length} bytes)`);

const texts = [];
const walk = (value) => {
  if (typeof value === 'string') {
    if (value.includes('## Sources')) texts.push(value);
  } else if (value && typeof value === 'object') Object.values(value).forEach(walk);
};
walk(JSON.parse(second.toString('utf8')));
for (const text of texts) {
  console.log('text bytes', Buffer.byteLength(text));
  console.log(text.slice(0, text.indexOf('## Sources')));
  console.log([...text.matchAll(/^### (game\/\S+) \((\d+) lines?, (\d+) bytes\)/gm)].map((m) => `${m[1]} ${m[3]}`).join('\n'));
  console.log('--- tail ---');
  console.log(text.slice(-400));
}
