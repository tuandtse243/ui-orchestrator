#!/usr/bin/env node
// Build data.js for the blind comparison page.
// Usage: node make-data.mjs --brief landing --a <dirA> --a-label skill --b <dirB> --b-label baseline [--out data.js]
// Each dir is scanned recursively for .png/.jpg/.webp; images are paired by relative path when
// both sides have it, otherwise listed per side. Paths are stored relative to this folder.
import { readdirSync, statSync, writeFileSync, mkdirSync, copyFileSync, readFileSync, rmSync } from 'node:fs';
import { createHash, randomInt } from 'node:crypto';
import { join, relative, resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, v, i, arr) => (v.startsWith('--') ? [...acc, [v.slice(2), arr[i + 1]]] : acc), [])
);
for (const k of ['brief', 'a', 'b']) if (!args[k]) { console.error(`missing --${k}`); process.exit(2); }

const walk = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : ['.png', '.jpg', '.jpeg', '.webp'].includes(extname(n).toLowerCase()) ? [p] : [];
});
// Copy images to content-hashed names so src paths never reveal which side is which.
const assets = join(here, 'assets');
rmSync(assets, { recursive: true, force: true });
mkdirSync(assets, { recursive: true });
const side = (dir) => {
  const abs = resolve(dir);
  return Object.fromEntries(walk(abs).sort().map((p) => {
    const name = createHash('sha1').update(readFileSync(p)).update(p).digest('hex').slice(0, 16) + extname(p).toLowerCase();
    copyFileSync(p, join(assets, name));
    return [relative(abs, p), `assets/${name}`];
  }));
};
const A = side(args.a), B = side(args.b);
// Only slots present on BOTH sides: a slot missing on one side would reveal which run it is.
const keys = Object.keys(A).filter((k) => k in B).sort();
const dropped = [...Object.keys(A), ...Object.keys(B)].filter((k) => !(k in A && k in B));
if (dropped.length) console.warn(`skipped ${dropped.length} unpaired image(s): ${[...new Set(dropped)].slice(0, 10).join(', ')}${dropped.length > 10 ? ' ...' : ''}`);
if (!keys.length) { console.error('no paired images (same relative path on both sides)'); process.exit(1); }
// Random set order on disk too, and labels kept out of data.js (written to reveal.js, loaded only after the pick).
const sides = [
  { label: args['a-label'] || 'A', map: A },
  { label: args['b-label'] || 'B', map: B },
];
if (randomInt(2)) sides.reverse();
const data = { brief: args.brief, keys, sets: sides.map((s) => ({ images: keys.map((k) => s.map[k]) })) };
const out = resolve(here, args.out || 'data.js');
writeFileSync(out, `window.COMPARE_DATA = ${JSON.stringify(data, null, 2)};\n`);
writeFileSync(resolve(dirname(out), 'reveal.js'), `window.COMPARE_LABELS = ${JSON.stringify(sides.map((s) => s.label))};\n`);
console.log(`wrote ${relative(process.cwd(), out)} + reveal.js: ${keys.length} paired image slots`);
