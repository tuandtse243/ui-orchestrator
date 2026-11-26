#!/usr/bin/env node
// Build data.js for the blind comparison page.
// Usage: node make-data.mjs --brief landing --a <dirA> --a-label skill --b <dirB> --b-label baseline [--out data.js]
// Each dir is scanned recursively for .png/.jpg/.webp; images are paired by relative path when
// both sides have it, otherwise listed per side. Paths are stored relative to this folder.
import { readdirSync, statSync, writeFileSync, mkdirSync, copyFileSync, readFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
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
const keys = [...new Set([...Object.keys(A), ...Object.keys(B)])].sort();
const data = {
  brief: args.brief,
  sets: [
    { label: args['a-label'] || 'A', images: keys.map((k) => A[k] || null) },
    { label: args['b-label'] || 'B', images: keys.map((k) => B[k] || null) },
  ],
  keys,
};
const out = resolve(here, args.out || 'data.js');
writeFileSync(out, `window.COMPARE_DATA = ${JSON.stringify(data, null, 2)};\n`);
console.log(`wrote ${relative(process.cwd(), out)}: ${keys.length} image slots`);
