// Counts the source text the dossier has to hold, by the kit's definition of source: .html, .js,
// .css and .json under game/, leaving out vendor/ and *.min.* files. Prints bytes, indentation and comments.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../game', import.meta.url));
let total = 0, indent = 0, comments = 0, files = 0;
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'vendor') walk(path); continue; }
    if (!/\.(js|css|html|json)$/.test(e.name) || /\.min\.(js|mjs|css)$/.test(e.name)) continue;
    const text = readFileSync(path, 'utf8');
    files++;
    total += Buffer.byteLength(text);
    for (const line of text.split('\n')) {
      indent += line.length - line.trimStart().length;
      if (/^\s*(\/\/|\/\*|\*)/.test(line)) comments += line.length + 1;
    }
  }
};
walk(root);
console.log({ files, total, indent, comments, cap: 163840 });
