// The stylesheets are written in dev/styles/ and shipped minified in game/styles/*.min.css.
// Run this after editing one: node dev/minify-css.mjs (add --check to only compare).
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const from = fileURLToPath(new URL('./styles/', import.meta.url));
const to = fileURLToPath(new URL('../game/styles/', import.meta.url));
const check = process.argv.includes('--check');

const minify = (css) => css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/ ?([{};:,>]) ?/g, '$1')
  .replace(/;}/g, '}')
  .trim();

let stale = 0;
for (const name of readdirSync(from).filter((n) => n.endsWith('.css'))) {
  const out = `${to}${name.replace(/\.css$/, '.min.css')}`;
  const small = `${minify(readFileSync(from + name, 'utf8'))}\n`;
  const same = existsSync(out) && readFileSync(out, 'utf8') === small;
  if (!same && !check) writeFileSync(out, small);
  if (!same && check) stale++;
  console.log(name, '->', out.split('/').pop(), small.length, 'bytes', same ? '(unchanged)' : check ? 'STALE' : '(written)');
}
process.exit(stale ? 1 : 0);
