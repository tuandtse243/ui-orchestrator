// Quick tests for scripts/lint-tokens.ts and scripts/tokens.ts.   npm run test:scripts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lintPaths } from './lint-tokens';
import { checkTokenFile, extractTokensFromHtml, readTokenSource } from './tokens';

const fx = (p: string) => new URL(`./__fixtures__/${p}`, import.meta.url).pathname;

test('lint:tokens passes on the starter itself', () => {
  const root = new URL('..', import.meta.url).pathname;
  assert.deepEqual(lintPaths([root]).map((v) => `${v.file}:${v.line} ${v.message}`), []);
});

test('lint:tokens reports every hard-coded value in the SCSS fixture with its line', () => {
  const lines = lintPaths([fx('lint-tokens/bad.module.scss')]).map((v) => v.line);
  assert.deepEqual(lines, [15, 16, 17, 18, 19, 20, 21]);
});

test('lint:tokens reports inline-style colors and font sizes in TSX', () => {
  const v = lintPaths([fx('lint-tokens/Bad.tsx')]);
  assert.deepEqual(v.map((x) => x.line), [5, 5, 6, 6]);
  assert.ok(v.every((x) => x.col > 0 && x.message.startsWith('inline style:')));
});

test('tokens: extracts <style id="tokens"> from a direction page and it validates', () => {
  const css = readTokenSource(fx('direction/index.html'));
  assert.match(css, /^\/\* direction: fixture \*\//);
  assert.doesNotMatch(css, /body \{/);
  assert.deepEqual(checkTokenFile(css).errors, []);
});

test('tokens: a page without (or with two) tokens blocks is rejected', () => {
  assert.throws(() => extractTokensFromHtml('<style>:root{}</style>'), /found 0/);
  const html = readFileSync(fx('direction/index.html'), 'utf8');
  const doubled = html.replace('</head>', '<style id="tokens">:root{}</style></head>');
  assert.throws(() => extractTokensFromHtml(doubled), /found 2/);
});
