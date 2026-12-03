// Hands the entry in twice into a clean out/, checks both dossiers are the same bytes, and lists
// which sources the dossier's text holds and what, if anything, was cut at its cap.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = (p) => fileURLToPath(new URL(p, import.meta.url));
const run = () => {
  // main.ts copies over what out/ already holds, so files deleted from game/ would linger there.
  for (const old of ['../out/game', '../out/screenshots', '../out/dossier.json']) rmSync(path(old), { recursive: true, force: true });
  execFileSync(process.execPath, [path('../main.ts')], { env: { ...process.env, MAKEFUN_OUTPUT_DIR: path('../out') }, stdio: 'inherit' });
  return readFileSync(path('../out/dossier.json'));
};
const first = run(), second = run();
console.log('two runs identical:', first.equals(second), `(${first.length} bytes)`);

const { text } = JSON.parse(second.toString('utf8'));
const files = [...text.matchAll(/^### (game\/\S+) \((\d+) lines?, (\d+) bytes\)/gm)];
console.log('text bytes', Buffer.byteLength(text), 'of 163840;', files.length, 'source files shown');
console.log(text.slice(0, text.indexOf('## Sources')));
console.log(files.map((m) => `${m[1]} ${m[3]}`).join('\n'));
const cut = text.match(/^\[Cut at .*$/m);
console.log(cut ? cut[0] : 'nothing cut: every source file is in the text whole');
